import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { releases } from "@/lib/releases";
import SiteNews from "./SiteNews";

const next = { id: "2099-01-01-next", date: "2099-01-01", title: "Something newer", detail: "x" };
const serve = (version: string) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ version, releases: [next, ...releases] }) }));
const focus = () => act(async () => { window.dispatchEvent(new Event("focus")); });

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("site news", () => {
  it("says nothing on a first visit", () => {
    const { container } = render(<SiteNews />);
    expect(container).toBeEmptyDOMElement();
    expect(window.localStorage.getItem("furball-news-seen")).toBe(releases[0].id);
  });

  it("tells a returning visitor what is new, once", () => {
    window.localStorage.setItem("furball-news-seen", releases[1].id);
    window.localStorage.setItem("furball-last-visit", String(Date.now() - 2 * 86400000));
    render(<SiteNews />);
    expect(screen.getByRole("complementary", { name: "Welcome back" })).toHaveTextContent(releases[0].title);
    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(window.localStorage.getItem("furball-news-seen")).toBe(releases[0].id);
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
