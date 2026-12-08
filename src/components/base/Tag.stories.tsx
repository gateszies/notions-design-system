import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "./Tag";

const meta = {
  title: "Base/Tag",
  component: Tag,
  args: { label: "size", children: "Adult S" },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Group: Story = {
  render: () => (
    <div className="flex gap-2">
      <Tag label="size">Adult S</Tag>
      <Tag label="yarn">Chunky</Tag>
    </div>
  ),
};
