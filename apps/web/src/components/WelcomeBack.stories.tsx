import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import WelcomeBack from "./WelcomeBack";

const meta = { component: WelcomeBack } satisfies Meta<typeof WelcomeBack>;
export default meta;

export const ReturningVisitor: StoryObj<typeof meta> = {
  beforeEach: () => {
    const previous = new Map<string, string | null>();
    for (const key of ["furball-news-seen", "furball-welcome-dismissed"]) {
      previous.set(key, window.localStorage.getItem(key));
    }
    window.localStorage.removeItem("furball-welcome-dismissed");
    window.localStorage.setItem("furball-news-seen", "2026-12-02-last-seen-release-news");
    return () => {
      for (const [key, value] of previous) {
        if (value === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, value);
      }
    };
  },
};
