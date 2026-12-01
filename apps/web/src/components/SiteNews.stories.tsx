import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { releases } from "@/lib/releases";
import SiteNews from "./SiteNews";

const meta = { component: SiteNews } satisfies Meta<typeof SiteNews>;
export default meta;

export const WelcomeBack: StoryObj<typeof meta> = {
  beforeEach: () => window.localStorage.setItem("furball-news-seen", releases[releases.length - 1].id),
};
