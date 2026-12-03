import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SiteHeader from "./SiteHeader";

const meta = {
  component: SiteHeader,
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: "/whats-new" } } },
} satisfies Meta<typeof SiteHeader>;
export default meta;

export const ReleasePage: StoryObj<typeof meta> = {};
