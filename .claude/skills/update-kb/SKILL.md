---
name: update-kb
description: Turn decisions captured from agent sessions into updates to the Notions docs, skills, and rules. Use when the KB inbox has entries, or when asked to update the knowledge base.
---

# Update the knowledge base

The Stop hook collects directions people gave agents into `.claude/kb-inbox.jsonl`. This skill decides which ones become part of how the library is built.

1. **Read the inbox.** `node scripts/kb-decisions.mjs --list`.
2. **Sort each entry.**
   - **Already written down:** search `docs/`, `AGENTS.md`, and `.claude/skills/`. Drop it.
   - **One-off:** about one task or one screen, not a standard. Drop it.
   - **A standard:** it would apply to the next component too. Keep it.
3. **Put each standard where an agent will read it first.**
   - A habit of prototype code: a row in `docs/prototype-code.md`.
   - Something every Base component must do: `docs/base-checklist.md`.
   - Accessibility: `docs/accessibility.md`.
   - A step in building a component: the `new-base-component` skill.
   - Write it the way the docs already read: what to do, then why, in a sentence each.
4. **Check it automatically if you can.** If a script could catch it, add a rule to `scripts/component-rules.mjs` with a test in `scripts/component-rules.test.mjs`, and name the rule id in the doc row.
5. **Clear what you handled.** Remove those entries from the inbox, including the ones you dropped.
6. **Open one PR** titled "Update KB from session decisions", listing each entry and where it went or why it was dropped. A person approves the wording before it becomes a standard.
