# Base checklist

A component goes in this library only if every box is checked. Otherwise it belongs in the product's repo.

- [ ] **More than one app will use it**, or will soon.
- [ ] **It does one job.** It doesn't lay out other components.
- [ ] **It knows nothing about the product.** No product copy, routes, or data shapes in its props.
- [ ] **Semantic tokens only.** `npm run check:components` passes.
- [ ] **One story per variant and state**, including disabled and long text.
- [ ] **The real HTML element.** Buttons are `<button>`, checkboxes are `<input type="checkbox">`.
- [ ] **A required accessible name** when there's no visible text (`label` on IconButton and Switch).
- [ ] **The shared focus ring**, `focus-visible:focus-ring`.
- [ ] **The story check passes** in both themes, and the manual pass in `docs/accessibility.md` is done.
- [ ] **Exported** from `src/index.ts`.
