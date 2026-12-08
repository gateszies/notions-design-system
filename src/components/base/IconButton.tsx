import type { ButtonHTMLAttributes } from "react";
import { cx } from "../../lib/cx";
import { Icon, type IconName } from "./Icon";

const sizes = {
  sm: "size-control-sm",
  md: "size-control-md",
  lg: "size-control-lg",
} as const;

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
  icon: IconName;
  /** Accessible name, also shown as a tooltip. */
  "aria-label": string;
  size?: keyof typeof sizes;
};

export function IconButton({ icon, "aria-label": label, size = "md", type = "button", className, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex items-center justify-center rounded-full text-ink",
        "transition-colors duration-150 ease-out hover:bg-hover active:scale-98",
        "focus-visible:focus-ring disabled:text-ink-disabled",
        sizes[size],
        className,
      )}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}
