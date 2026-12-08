import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { Icon } from "./Icon";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Visible label. Clicking it toggles the checkbox. */
  label: ReactNode;
};

/**
 * A native checkbox, styled. Keeps keyboard and screen reader behavior for free.
 *
 * Keyboard: Tab moves focus to it, Space toggles it. Enter does not toggle a
 * checkbox (native or ARIA); inside a form, Enter submits the form instead.
 */
export function Checkbox({ label, id, className, disabled, ...props }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className={cx("flex items-start gap-3", className)}>
      <span className="relative mt-0.5 flex size-icon-md shrink-0">
        <input
          id={inputId}
          type="checkbox"
          disabled={disabled}
          className={cx(
            "peer size-icon-md appearance-none rounded-xs border-2 border-line-strong",
            "transition-colors duration-150 ease-out",
            "checked:border-primary checked:bg-primary",
            "focus-visible:focus-ring disabled:border-line-subtle",
          )}
          {...props}
        />
        <Icon
          name="check"
          size="sm"
          className="pointer-events-none absolute inset-0.5 hidden text-on-primary peer-checked:block"
        />
      </span>
      <label htmlFor={inputId} className={cx("font-body text-base text-ink", disabled && "text-ink-disabled")}>
        {label}
      </label>
    </div>
  );
}
