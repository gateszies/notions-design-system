import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta = {
  title: "Base/Button",
  component: Button,
  args: { children: "Next: Top" },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { trailingIcon: "arrow-right" } };
export const Secondary: Story = { args: { variant: "secondary", leadingIcon: "list", children: "Thumb gusset", meta: "3/6" } };
export const Ghost: Story = { args: { variant: "ghost", leadingIcon: "arrow-left", children: "My patterns", size: "sm" } };
export const Danger: Story = { args: { variant: "danger", leadingIcon: "trash", children: "Delete pattern" } };
export const Disabled: Story = { args: { disabled: true } };
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
    </div>
  ),
};
