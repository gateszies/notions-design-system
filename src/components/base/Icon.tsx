import type { SVGProps } from "react";
import { cx } from "../../lib/cx";

const paths = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  "arrow-left": <path d="M19 12H5m6-6l-6 6 6 6" />,
  "arrow-right": <path d="M5 12h14m-6-6l6 6-6 6" />,
  "chevron-right": <path d="M9 6l6 6-6 6" />,
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  moon: <path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z" fill="currentColor" />,
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </>
  ),
  trash: <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
} as const;

export type IconName = keyof typeof paths;

export const ICONS = Object.keys(paths) as IconName[];

const sizes = { sm: "size-icon-sm", md: "size-icon-md", lg: "size-icon-lg" } as const;

export type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  name: IconName;
  size?: keyof typeof sizes;
};

/** Decorative by default. Give the control around it the accessible name. */
export function Icon({ name, size = "md", className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cx(sizes[size], "shrink-0", className)}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
