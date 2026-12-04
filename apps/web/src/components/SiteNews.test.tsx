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
  beforeEach(() => {
    window.localStorage.clear();
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
  });

  it("says nothing while the version matches", () => {
    const { container } = render(<SiteNews />);
    expect(container).toBeEmptyDOMElement();
  });

  it("offers a refresh for a newer version, never reloading by itself, and can be put off", async () => {
    const reload = vi.fn();
    window.localStorage.setItem("furball-news-seen", "2026-12-02-last-seen-release-news");
    serve("999.0.0");
    render(<SiteNews reload={reload} />);
    await focus();
    expect(fetch).toHaveBeenCalled();
    const notice = await screen.findByRole("status");
    expect(notice).toHaveTextContent("v999.0.0");
    expect(notice).toHaveTextContent("Something newer");
    expect(reload).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(reload).toHaveBeenCalled();
    expect(readSeenNews()).toBe("2026-12-02-last-seen-release-news");
    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("keeps the What's new link available when a release changes only the app version", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ version: "999.0.0", releases }) }));
    render(<SiteNews />);
    await focus();

    const notice = await screen.findByRole("status");
    expect(notice).toHaveTextContent("You have v");
    expect(notice).not.toHaveTextContent("A sample");
    expect(screen.getByRole("link", { name: "What's new" })).toHaveAttribute("href", "/whats-new");
  });
});
