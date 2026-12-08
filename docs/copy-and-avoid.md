# Copy and avoid

Every rule in `scripts/component-rules.mjs` has a row here. When the check fails, find the rule id below to see why it exists.

| Copy | Avoid | Why | Rule |
|---|---|---|---|
| `px-4`, `h-control-md`, `size-icon-sm` | `p-[13px]`, `w-[120%]` | A one-off value is a design decision nobody made. If the scale is missing a size, add a token. | `arbitrary-value` |
| `bg-surface-raised`, `text-ink-subtle` | `#ff550c`, `rgba(0,0,0,.5)` | Raw colors don't follow the theme, and they drift from the palette. | `raw-color` |
| `var(--color-focus)` | `var(--color-poppy-400)` | Primitives are the palette, not decisions. Semantic tokens let a theme, or an app's primary color, change the component. | `primitive-token` |
| `className={cx(...)}` | `style={{ padding: 4 }}` | Inline styles skip the tokens and the theme. | `inline-style` |
| `<Button onClick>` | `<div onClick>` | A div can't be focused, has no role, and ignores Enter and Space. | `clickable-non-control` |
| `<button>`, `<input type="checkbox">` | `<div role="button">` | The real element brings keyboard support, form behavior, and the right announcement for free. | `fake-native-control` |
| `tabIndex={0}` or source order | `tabIndex={2}` | A positive value reorders the tab order of the whole page. | `positive-tabindex` |
| `./Icon`, `../../lib/cx` | `../../../app/hooks` | Base components can't depend on any one app, or no other app can use them. | `self-contained` |
| `Name.tsx` next to `Name.stories.tsx` | A component with no story | The story is what the accessibility check renders. No story, no check. | `story-required` |

## What lives here

This library is **Base** components only: one job each, no knowledge of the product using them. Components that combine Base pieces for one product's job, and the screens built from them, live in that product's repo, next to the code that uses them.

## When a rule is wrong for one line

Say why on that line:

```tsx
<div style={{ gridArea: area }} /> // guardrail-ignore inline-style: grid area comes from props
```

An ignore with no reason fails the check.
