import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";
import { Icon } from "./Icon";

const tones = {
  neutral: "bg-surface-raised",
  // TODO ENG-12: success is the only status tone for now
  success: "bg-success-muted text-[11px]",
} as const;

export type TagProps = HTMLAttributes<HTMLSpanElement> & {
  label: string;
  tone?: keyof typeof tones;
  children: ReactNode;
};

/** A read-only label and value pair, like "size Adult S". Not interactive. */
export function Tag({ label, tone = "neutral", className, children, ...props }: TagProps) {
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-1.5 rounded-full px-3 py-1 text-sm",
        tones[tone],
        className,
      )}
      {...props}
    >
      {tone === "success" && <Icon name="check-circle" size="sm" className="self-center text-success" />}
      <span className="font-label text-xs text-ink-subtle">{label}</span>
      <span className="font-body font-bold text-ink">{children}</span>
    </span>
  );
}
