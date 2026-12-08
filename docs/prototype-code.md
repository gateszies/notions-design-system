# Catching prototype code

A lot of code starts as a prototype: an AI-generated demo, a spike to test an idea, a screen built fast to show a stakeholder. It works on screen, so it looks finished. It isn't built to be reused, and agents copy whatever they find. This page is how to tell prototype code apart before it spreads.

## The tells

Each row is a habit of prototype code and what the production version does instead. Where a rule in `scripts/component-rules.mjs` catches it, the rule id is in the last column; when the check fails, find the id here to see why.

| Prototype code | Production code | Why it matters | Caught by |
|---|---|---|---|
| `p-[13px]`, `w-[120%]` | `px-4`, `h-control-md`, `size-icon-sm` | A one-off value is a design decision nobody made. If the scale is missing a size, add a token. | `arbitrary-value` |
| `#ff550c`, `rgba(0,0,0,.5)` | `bg-surface-raised`, `text-ink-subtle` | Raw colors ignore the theme and drift from the palette. | `raw-color` |
| `bg-surface-muted`, `var(--focus-ring-width)` | Names from `dist/theme.css` and `dist/tokens.css` | A name that sounds right but was never defined renders as nothing. The check looks each name up in the token files. | `unknown-token` |
| `var(--color-poppy-400)` | `var(--color-focus)` | Primitives are the palette, not decisions. Semantic tokens let a theme or an app's primary color change the component. | `primitive-token` |
| `style={{ padding: 4 }}` | `className={cx(...)}` | Inline styles skip the tokens and the theme. | `inline-style` |
| `<div onClick>` | `<Button onClick>` | A div can't be focused, has no role, and ignores Enter and Space. | `clickable-non-control` |
| `<div role="button">` | `<button>`, `<input type="checkbox">` | The real element brings keyboard support, form behavior, and the right announcement for free. | `fake-native-control` |
| `tabIndex={2}` | `tabIndex={0}` or source order | A positive value reorders the tab order of the whole page. | `positive-tabindex` |
| Imports from an app or `prototypes/` | `./Icon`, `../../lib/cx` | Base components can't depend on one app or on throwaway code. | `self-contained` |
| A component with no story | `Name.tsx` next to `Name.stories.tsx` | The story is what the accessibility check renders. No story, no check. | `story-required` |
| `// ENG-1234 workaround`, `// see #42` | A comment that says why | Ticket numbers mean nothing to the next reader. Link tickets in the PR. | `comment-ticket` |
| `// temporary`, `// for now`, `// no longer used` | The code as it is today | Dated words go stale the day they merge. History lives in git. | `comment-dated` |
| `// This component simply…`, `// Note that…` | Fewer, shorter comments | Filler pads a comment without saying anything the code doesn't. | `comment-filler` |
| Sample data inside the component (`const items = [...]`) | Data comes in through props | Hard-coded data means it was built for one screen. | Review |
| Several near-copies (`CardNew`, `CardV2`, `CardOld`) | One component with a variant | Copies drift, and agents can't tell which one is current. | Review |
| Props typed `any`, or one big `data` or `config` prop | Named, typed props | Loose props hide what the component needs and break silently. | Review |
| A component that fetches its own data | A Base component that only renders | Fetching ties it to one app's API. | Review |
| Layout built for one screen size | Works from a phone up | Prototypes are often only checked at the size they were demoed at. | Review |

## Changes with a wide reach

A change to a component that 3 or more files use reaches all of them. The PR template has an **Impact** section for that: list the callers and how you checked each one. CI (`scripts/check-impact.mjs`) fails the PR when that section is missing.

## Where prototype code lives

Prototypes go in a `prototypes/` folder in the app that's trying the idea, never in this library. Base components can't import from it; the `self-contained` rule fails the build if they try.

## When you find it

Don't copy it, and don't use it as the example for new work. Don't clean it up in passing either: say what you found in the PR, and fix it in a change of its own, with a story, so the accessibility check covers it.

## When a rule is wrong for one line

Say why on that line:

```tsx
<div style={{ gridArea: area }} /> // guardrail-ignore inline-style: grid area comes from props
```

An ignore with no reason fails the check.
