# Notions Design System

Design tokens and React components behind [alygates.com](https://www.alygates.com) and the small apps I build. 

In sewing, notions are the small parts that finish a garment like buttons, zippers, and snaps.

- **Figma:** the Notions Design System file (Tokens, Components, Exploration)
- **Package:** `@alygates/notions`
- **Built for:** React and Tailwind v4

## What's here

| Folder | What it is |
|---|---|
| `tokens/` | The source of truth, in the W3C design token format. See [tokens/README.md](tokens/README.md). |
| `dist/` | The built CSS that apps import: `tokens.css` and `theme.css`. |
| `src/components/base/` | Base components: Button, IconButton, Checkbox, Switch, Tag, Icon. One job each. |
| `scripts/` | The token build, the component rules check, and the story and accessibility check. |
| `docs/` | Copy and avoid, the Base checklist, and the accessibility checklist. |
| `AGENTS.md`, `.claude/` | What AI agents read before working here, a hook, and two skills. |

Components that only one product needs live in that product's repo, not here.

## Guardrails

Most of this library is written with AI agents, so the standards can't live only in my head or in review comments. They're written down, then checked at three points:

1. **Written down.** [`docs/copy-and-avoid.md`](docs/copy-and-avoid.md) says what to copy, what to avoid, and why. [`AGENTS.md`](AGENTS.md) sends agents there first.
2. **While the agent works.** A Claude Code hook runs the rules on every component file the agent edits and sends the violations straight back, so it fixes them in the same step.
3. **Before a commit.** A pre-commit hook runs the same rules on the lines being added and blocks the commit if any break.
4. **On every PR.** CI runs the rules on the changed lines and annotates them, runs the rule tests and typecheck, then renders every story in both themes and runs axe on each.

The rules: no arbitrary values, raw colors, primitive tokens, or inline styles; no click handlers or control roles on divs; no positive tabIndex; Base components stay self-contained; and every component has a story. Only new and changed lines are checked, so old code never blocks new work. When a rule is wrong for one line, the line says why: `// guardrail-ignore inline-style: grid area comes from props`.

## How I work with agents here

I run several Claude Code sessions at once, each in its own git worktree and branch named for the task, so they don't step on each other. The checks are what make that safe: each agent's work meets the same rules before it can land.

## Develop

```
npm install                 # also turns on the pre-commit hook
npm run storybook           # http://localhost:6006
npm run check               # component rules, rule tests, typecheck
npm run build-storybook && npm run check:stories
```

## Build the tokens

```
npm run build:tokens
```

## Use it in an app

```css
@import "tailwindcss";
@import "@alygates/notions/tokens.css";
@import "@alygates/notions/theme.css";
```

Then use the semantic classes: `bg-surface-raised`, `text-ink-subtle`, `border-line-strong`, `bg-primary text-on-primary`.

## How the tokens are organized

- **Primitives** are raw values: color scales (neutral, poppy, mist, avocado, cherry, fern, marigold), alpha scales, radius, spacing, sizes. They aren't Tailwind classes.
- **Semantic tokens** name a job and point at a primitive. Backgrounds are `surface`, text is `ink`, borders are `line`. `subtle` means less contrast and `strong` means more.
- **Components** use semantic tokens only.

Dark mode is the default. Add `.light` to switch, or leave it to the system setting.
