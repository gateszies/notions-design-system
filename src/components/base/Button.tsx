import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";
import { Icon, type IconName } from "./Icon";

export const BUTTON_VARIANTS = ["primary", "secondary", "ghost", "danger"] as const;
export const BUTTON_SIZES = ["sm", "md", "lg"] as const;

const variants = {
  primary: "bg-primary text-on-primary hover:bg-primary-strong",
  secondary: "border border-line-strong text-ink hover:bg-hover",
  ghost: "text-ink hover:bg-hover",
  danger: "text-danger hover:bg-danger-subtle",
} as const;

const sizes = {
  sm: "h-control-sm px-3 text-sm gap-1.5",
  md: "h-control-md px-4 text-base gap-2",
  lg: "h-control-lg px-6 text-base gap-2",
} as const;

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  icon?: IconName;
  /** Which side of the label the icon sits on. */
  iconPosition?: "start" | "end";
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "start",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex items-center justify-center rounded-full font-body font-bold",
        "transition-colors duration-150 ease-out active:scale-98",
        "focus-visible:focus-ring",
        "disabled:pointer-events-none disabled:bg-surface-sunken disabled:text-ink-disabled disabled:border-line-subtle",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {icon && iconPosition === "start" && <Icon name={icon} size="sm" />}
      {children}
      {icon && iconPosition === "end" && <Icon name={icon} size="sm" />}
    </button>
  );
}
