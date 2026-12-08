---
name: a11y-review
description: Review a Notions Base component for accessibility after changing it. Use before calling any component change done.
---

# Accessibility review

1. **Cover every state in a story.** For each state you added or changed (disabled, checked, danger, long text), make sure a story renders it. The automated check can only test what a story shows.
2. **Run the automated check** on the stories you touched, in both themes:
   ```
   npm run build-storybook
   node scripts/check-stories.mjs --story base-button--primary
   ```
   Fix what it finds. Don't turn off an axe rule or drop a story to get it passing.
3. **Do the manual pass** in `docs/accessibility.md`. Axe can't tell you whether focus order makes sense or what a screen reader says.
4. **Say what you checked.** In your summary, list the stories you ran and anything from the manual pass you couldn't verify.
