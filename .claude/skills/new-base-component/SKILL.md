---
name: new-base-component
description: Add a Base component to Notions. Use when a task needs a new shared control or display component that more than one app will use.
---

# New Base component

1. **Make sure it belongs here.** Go through `docs/base-checklist.md`. A component that knows about one product, or arranges other components into a layout, belongs in that product's repo.
2. **Look for one to extend.** Search `src/components/base/`. A new variant on an existing component beats a near-copy.
3. **Start from the closest example.** `Button.tsx` for something you click, `Checkbox.tsx` for a form control, `Tag.tsx` for display only. Never start from prototype code; `docs/prototype-code.md` lists the tells.
4. **Write the story first.** `Name.stories.tsx`, one story per variant and state. The rules check fails without it, and the story is what the accessibility check renders.
5. **Build it.** Semantic token utilities, the real HTML element for the job, and a required `aria-label` when there's no visible text.
6. **Export it** from `src/index.ts`.
7. **Check it.** `npm run check`, then the `a11y-review` skill.
