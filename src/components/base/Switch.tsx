import type { ButtonHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

export type SwitchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "children"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Accessible name. Pass it even when a visible label sits next to the switch. */
  label: string;
};

/** An on/off setting that takes effect right away. For a choice that's submitted later, use Checkbox. */
export function Switch({ checked, onCheckedChange, label, className, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cx(
        "relative inline-flex h-control-sm w-14 shrink-0 items-center rounded-full p-1",
        "transition-colors duration-150 ease-out focus-visible:focus-ring",
        checked ? "bg-primary" : "bg-surface-sunken border border-line-strong",
        disabled && "pointer-events-none bg-surface-sunken",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cx(
          "size-6 rounded-full transition-transform duration-150 ease-out",
          checked ? "translate-x-6 bg-on-primary" : "bg-ink-subtle",
        )}
      />
    </button>
  );
}
