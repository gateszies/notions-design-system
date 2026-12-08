import type { Meta, StoryObj } from "@storybook/react-vite";
import { ICONS } from "./Icon";
import { IconButton } from "./IconButton";

const meta = {
  title: "Base/IconButton",
  component: IconButton,
  args: { icon: "more", "aria-label": "Pattern options" },
  argTypes: {
    icon: { control: "select", options: ICONS },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
