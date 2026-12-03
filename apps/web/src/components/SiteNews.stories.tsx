import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SiteNews from "./SiteNews";

const meta = { component: SiteNews } satisfies Meta<typeof SiteNews>;
export default meta;

export const NewVersion: StoryObj<typeof meta> = {
  beforeEach: () => {
    const real = window.fetch;
    window.fetch = async () => new Response(JSON.stringify({ version: "99.0.0", releases: [{ id: "next", date: "2099-01-01", title: "A sample of what comes next" }] }));
    // The card asks when the window regains focus
    const timer = setTimeout(() => window.dispatchEvent(new Event("focus")), 300);
    return () => {
      clearTimeout(timer);
      window.fetch = real;
    };
  },
};

export const WelcomeBack: StoryObj<typeof meta> = {
  beforeEach: () => {
    const key = "furball-news-seen";
    const previous = window.localStorage.getItem(key);
    window.localStorage.setItem(key, "2026-12-02-last-seen-release-news");
    return () => {
      if (previous === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, previous);
    };
  },
};
