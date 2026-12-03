import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readSeenNews, releases } from "@/lib/releases";
import SiteNews from "./SiteNews";

const next = { id: "2099-01-01-next", date: "2099-01-01", title: "Something newer", detail: "x" };
const serve = (version: string) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ version, releases: [next, ...releases] }) }));
const focus = () => act(async () => { window.dispatchEvent(new Event("focus")); });

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe("site news", () => {
  beforeEach(() => window.localStorage.clear());

  it("says nothing while the version matches and records the current release for a first visit", () => {
    const { container } = render(<SiteNews />);
    expect(container).toBeEmptyDOMElement();
    expect(readSeenNews()).toBe(releases[0].id);
  });

  it("welcomes a returning visitor with the releases they have not seen", () => {
    window.localStorage.setItem("furball-news-seen", "2026-12-02-last-seen-release-news");
    render(<SiteNews />);

    const welcome = screen.getByRole("status", { name: "Welcome back" });
    expect(screen.getByRole("img", { name: "The Polish elephants riding their lunar rover" })).toBeInTheDocument();
    expect(welcome).toHaveTextContent("Cześć, friend! We’ve been busy since your last visit:");
    expect(welcome).toHaveTextContent("Love, the Polish elephants 🐘🐘");
    expect(welcome).toHaveTextContent("Shared links now show a wide portrait of the Polish elephants and their lunar rover.");
    expect(welcome).toHaveTextContent("A rover portrait for link previews");
    expect(welcome).toHaveTextContent("The elephants take their rover for a spin");
    expect(welcome).toHaveTextContent("What's new returns to Mission Control");
    expect(welcome).toHaveTextContent("and 1 more");
    expect(screen.getByRole("link", { name: "See what's new" })).toHaveAttribute("href", "/whats-new");

    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(readSeenNews()).toBe(releases[0].id);
  });

  it("offers a refresh for a newer version, never reloading by itself, and can be put off", async () => {
    const reload = vi.fn();
    serve("999.0.0");
    render(<SiteNews reload={reload} />);
    await focus();
    expect(screen.getByRole("status")).toHaveTextContent("v999.0.0");
    expect(screen.getByRole("status")).toHaveTextContent("Something newer");
    expect(reload).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(reload).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(screen.queryByRole("status")).toBeNull();
  });
});
