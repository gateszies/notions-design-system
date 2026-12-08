import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";

export type TagProps = HTMLAttributes<HTMLSpanElement> & {
  /** Short label in the label font, like "size". */
  label: string;
  children: ReactNode;
};

/** A read-only label and value pair, like "size Adult S". Not interactive. */
export function Tag({ label, className, children, ...props }: TagProps) {
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-1.5 rounded-full bg-surface-raised px-3 py-1 text-sm",
        className,
      )}
      {...props}
    >
      <span className="font-label text-xs text-ink-subtle">{label}</span>
      <span className="font-body font-bold text-ink">{children}</span>
    </span>
  );
}
