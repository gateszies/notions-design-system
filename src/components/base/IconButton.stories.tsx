import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from "./IconButton";

const meta = {
  title: "Base/IconButton",
  component: IconButton,
  args: { icon: "more", label: "Pattern options" },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ThemeToggle: Story = { args: { icon: "moon", label: "Switch to light mode" } };
export const Disabled: Story = { args: { disabled: true } };
