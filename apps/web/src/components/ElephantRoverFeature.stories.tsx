import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ElephantRoverFeature from "./ElephantRoverFeature";

const meta = {
  title: "Home/Elephant rover feature",
  component: ElephantRoverFeature,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ElephantRoverFeature>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
