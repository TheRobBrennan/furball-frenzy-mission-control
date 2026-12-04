import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { captureNews } from "@/lib/analytics";
import { readSeenNews, readWelcomeDismissed, releases } from "@/lib/releases";
import WelcomeBack from "./WelcomeBack";

vi.mock("@/lib/analytics", () => ({ captureNews: vi.fn() }));

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("home page welcome back", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(captureNews).mockClear();
  });

  it("shows the current dispatch when there is no prior release marker", async () => {
    render(<WelcomeBack />);
    await screen.findByRole("complementary", { name: "Welcome back" });
    expect(captureNews).toHaveBeenCalledWith("welcome_back_shown");
    expect(readSeenNews()).toBeNull();
    expect(readWelcomeDismissed()).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(captureNews).toHaveBeenCalledWith("welcome_back_dismissed");
    expect(readSeenNews()).toBe(releases[0].id);
    expect(readWelcomeDismissed()).toBe(releases[0].id);
  });

  it("greets returning visitors on the home page with the rover and a short release summary", async () => {
    window.localStorage.setItem("furball-news-seen", "2026-12-02-last-seen-release-news");
    render(<WelcomeBack />);
    const welcome = await screen.findByRole("complementary", { name: "Welcome back" });
    expect(captureNews).toHaveBeenCalledWith("welcome_back_shown");

    expect(screen.getByRole("img", { name: "The Polish elephants riding their lunar rover" })).toBeInTheDocument();
    expect(welcome).toHaveTextContent("Cześć, friend! New since your last visit:");
    expect(welcome).toHaveTextContent("Love, the Polish elephants 🐘🐘");
    expect(welcome).toHaveTextContent("A rover portrait for link previews");
    expect(welcome).toHaveTextContent("The elephants take their rover for a spin");
    expect(welcome).toHaveTextContent("and 1 more");
    expect(screen.getByRole("link", { name: "See what's new" })).toHaveAttribute("href", "/whats-new");

    const whatsNewLink = screen.getByRole("link", { name: "See what's new" });
    whatsNewLink.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(whatsNewLink);
    expect(captureNews).toHaveBeenCalledWith("welcome_back_opened");

    expect(readSeenNews()).toBe(releases[0].id);
    expect(screen.queryByRole("complementary", { name: "Welcome back" })).toBeNull();
  });

  it("shows the first welcome even if an earlier build silently marked the current release seen", async () => {
    window.localStorage.setItem("furball-news-seen", releases[0].id);
    render(<WelcomeBack />);
    expect(await screen.findByRole("complementary", { name: "Welcome back" })).toBeInTheDocument();
    expect(captureNews).toHaveBeenCalledWith("welcome_back_shown");
  });
});
