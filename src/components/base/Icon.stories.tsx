import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon, type IconName } from "./Icon";

const names: IconName[] = ["check", "arrow-left", "arrow-right", "chevron-right", "more", "list", "moon", "trash"];

const meta = {
  title: "Base/Icon",
  component: Icon,
  args: { name: "check" },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const All: Story = {
  render: () => (
    <ul className="grid grid-cols-4 gap-4">
      {names.map((name) => (
        <li key={name} className="flex flex-col items-center gap-2 text-ink">
          <Icon name={name} size="lg" />
          <span className="font-label text-xs text-ink-subtle">{name}</span>
        </li>
      ))}
    </ul>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4 text-ink">
      <Icon name="moon" size="sm" />
      <Icon name="moon" size="md" />
      <Icon name="moon" size="lg" />
    </div>
  ),
};
