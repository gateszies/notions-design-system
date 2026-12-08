import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { Switch } from "./Switch";

const meta = {
  title: "Base/Switch",
  component: Switch,
  args: { label: "Keep screen on", checked: false, onCheckedChange: () => {} },
  argTypes: {
    // A handler, not something to set from the controls panel.
    onCheckedChange: { table: { disable: true } },
  },
  render: function Render(args) {
    // Keeps the switch and the "checked" control in sync both ways.
    const [{ checked }, updateArgs] = useArgs<{ checked: boolean }>();
    return <Switch {...args} checked={checked} onCheckedChange={(next) => updateArgs({ checked: next })} />;
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { checked: true } };
export const Disabled: Story = { args: { disabled: true } };
