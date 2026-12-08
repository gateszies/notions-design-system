import type { Meta, StoryObj } from "@storybook/react-vite";
import { BUTTON_SIZES, BUTTON_VARIANTS, Button } from "./Button";
import { ICONS } from "./Icon";

const meta = {
  title: "Base/Button",
  component: Button,
  args: { children: "Next: Top", variant: "primary", size: "md", iconPosition: "start" },
  argTypes: {
    variant: { control: "select", options: BUTTON_VARIANTS },
    size: { control: "inline-radio", options: BUTTON_SIZES },
    icon: { control: "select", options: [undefined, ...ICONS] },
    iconPosition: { control: "inline-radio", options: ["start", "end"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { icon: "arrow-right", iconPosition: "end" } };
export const Secondary: Story = { args: { variant: "secondary", icon: "list", children: "Thumb gusset" } };
export const Ghost: Story = { args: { variant: "ghost", icon: "arrow-left", children: "My patterns" } };
export const Danger: Story = { args: { variant: "danger", icon: "trash", children: "Delete pattern" } };
export const Disabled: Story = { args: { disabled: true } };
