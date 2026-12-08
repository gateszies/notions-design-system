import type { Meta, StoryObj } from "@storybook/react-vite";
import { ICONS, Icon } from "./Icon";

const meta = {
  title: "Base/Icon",
  component: Icon,
  args: { name: "check", size: "md" },
  argTypes: {
    name: { control: "select", options: ICONS },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const All: Story = {
  render: (args) => (
    <ul className="grid grid-cols-4 gap-4">
      {ICONS.map((name) => (
        <li key={name} className="flex flex-col items-center gap-2 text-ink">
          <Icon name={name} size={args.size} />
          <span className="font-label text-xs text-ink-subtle">{name}</span>
        </li>
      ))}
    </ul>
  ),
};
