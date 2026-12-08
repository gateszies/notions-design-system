# Notions Design System: agent guide

Base design tokens and React components shared by alygates.com and my small apps. React 19, TypeScript, Tailwind v4, Storybook.

## Commands

- `npm run check`: component rules, rule tests, and typecheck. Run it before every commit.
- `npm run build-storybook && npm run check:stories`: render every story in both themes and run axe.
- `npm run build:tokens`: rebuild `dist/` from `tokens/`. Never edit `dist/` by hand.

## Rules

- Read `docs/prototype-code.md` before writing a component. Never copy or extend prototype code.
- Semantic token utilities only: `bg-surface-raised`, `text-ink-subtle`, `h-control-md`. No arbitrary values, raw colors, primitive tokens, or inline styles.
- The real HTML element for each control. Never `<div onClick>` or `<div role="button">`.
- Base components import only other Base components and `src/lib`.
- Every component has a story for every variant and state.
- Adding a component: use the `new-base-component` skill. Changing one: finish with the `a11y-review` skill.
- Product-specific components don't belong here. They live in the product's repo.

## What checks your work

- **While you edit:** a Claude Code hook runs the rules on each component file you change and sends you anything that breaks them.
- **At commit:** `.githooks/pre-commit` runs the rules on the lines being added and blocks the commit.
- **On the PR:** CI runs the rules on the changed lines with annotations, the tests, typecheck, and the story check. If you change a component with 3 or more callers, fill in the PR's **Impact** section or CI fails.

- **After the session:** a Stop hook saves the directions you were given to `.claude/kb-inbox.jsonl`. The `update-kb` skill turns the ones worth keeping into docs, skills, and rules.

If a rule is wrong for one line, add `// guardrail-ignore <rule>: <reason>`. Don't turn off a rule or skip the hook.
