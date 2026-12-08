# Accessibility

Target: WCAG 2.1 AA. On every PR, `scripts/check-stories.mjs` renders each story in dark and light and runs axe on it. Axe covers contrast, names, roles, and ARIA. It can't cover what's below, so check these by hand when you change a component.

## Keyboard

- [ ] Tab reaches it, with a visible focus ring in both themes.
- [ ] Shift+Tab goes back the same way.
- [ ] Enter and Space work on buttons. Space toggles checkboxes and switches.
- [ ] Focus never gets stuck.
- [ ] Disabled controls are skipped and look disabled.

## Screen reader

- [ ] It announces a name, a role, and a state ("Keep screen on, switch, on").
- [ ] Icons are hidden from it (`aria-hidden`), and the control around them carries the name.

## Which element

| To | Use |
|---|---|
| Do something | `Button` or `IconButton` |
| Pick something that's submitted later | `Checkbox` |
| Change a setting right away | `Switch` |
| Go somewhere | a link, `<a href>` |
