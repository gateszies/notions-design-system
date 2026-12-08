import { test } from "node:test";
import assert from "node:assert/strict";
import { checkFile } from "./component-rules.mjs";

const COMP = "src/components/base/Thing.tsx";
const STORY = "src/components/base/Thing.stories.tsx";
const withStory = new Set([STORY]);

const rules = (path, source, opts = {}) => checkFile(path, source, { allFiles: withStory, ...opts }).map((f) => f.rule);

test("arbitrary values are caught, token utilities pass", () => {
  assert.deepEqual(rules(COMP, `<div className="p-[13px]" />`), ["arbitrary-value"]);
  assert.deepEqual(rules(COMP, `<div className="hover:w-[120%]" />`), ["arbitrary-value"]);
  assert.deepEqual(rules(COMP, `<div className="h-control-md px-4 size-icon-sm" />`), []);
});

test("every arbitrary value on a line is named, not just the first", () => {
  const [finding] = checkFile(COMP, `<span className="bg-[var(--x)] px-3 py-[5px]" />`, { allFiles: withStory });
  assert.match(finding.message, /bg-\[var\(--x\)\].*py-\[5px\]/);
});

test("raw colors are caught", () => {
  assert.deepEqual(rules(COMP, `const c = "#ff550c";`), ["raw-color"]);
  assert.deepEqual(rules(COMP, `color: rgba(0, 0, 0, 0.5);`), ["raw-color"]);
  assert.deepEqual(rules(COMP, `<a href="#main">Skip</a>`), []);
});

test("primitive tokens are caught, semantic tokens pass", () => {
  assert.deepEqual(rules(COMP, `outline-color: var(--color-poppy-400);`), ["primitive-token"]);
  assert.deepEqual(rules(COMP, `outline-color: var(--color-focus);`), []);
});

test("inline styles are caught", () => {
  assert.deepEqual(rules(COMP, `<div style={{ padding: 4 }} />`), ["inline-style"]);
});

test("onClick on a non-control is caught, on Button it passes", () => {
  assert.deepEqual(rules(COMP, `<div className="row" onClick={open}>`), ["clickable-non-control"]);
  assert.deepEqual(rules(STORY, `<span onClick={open}>`), ["clickable-non-control"]);
  assert.deepEqual(rules(COMP, `<Button onClick={open}>`), []);
});

test("a div with a native control's role is caught", () => {
  assert.deepEqual(rules(COMP, `<div role="button" tabIndex={0}>`), ["fake-native-control"]);
  assert.deepEqual(rules(COMP, `<span role="checkbox" aria-checked={on}>`), ["fake-native-control"]);
  assert.deepEqual(rules(COMP, `<button type="button" role="switch">`), []);
});

test("positive tabIndex is caught, 0 and -1 pass", () => {
  assert.deepEqual(rules(COMP, `<button tabIndex={2} />`), ["positive-tabindex"]);
  assert.deepEqual(rules(COMP, `<button tabIndex={-1} />`), []);
});

test("Base components only import Base and src/lib", () => {
  assert.deepEqual(rules(COMP, `import { Icon } from "./Icon";`), []);
  assert.deepEqual(rules(COMP, `import { cx } from "../../lib/cx";`), []);
  assert.deepEqual(rules(COMP, `import { usePattern } from "../../../app/hooks";`), ["self-contained"]);
  assert.deepEqual(rules(COMP, `import { useState } from "react";`), []);
});

test("every component needs a story", () => {
  assert.deepEqual(checkFile(COMP, `export function Thing() {}`, { allFiles: new Set() }).map((f) => f.rule), ["story-required"]);
  assert.deepEqual(rules(COMP, `export function Thing() {}`), []);
  assert.deepEqual(checkFile("src/components/base/helpers.ts", ``, { allFiles: new Set() }), []);
});

test("diff mode checks only the changed lines", () => {
  const source = `const old = "#000";\nconst added = "#fff";`;
  const findings = checkFile(COMP, source, { lines: new Set([2]), allFiles: withStory });
  assert.deepEqual(findings.map((f) => [f.rule, f.line]), [["raw-color", 2]]);
});

test("an ignore with a reason skips one rule on that line", () => {
  assert.deepEqual(rules(COMP, `<div style={{ gridArea: area }} /> // guardrail-ignore inline-style: area comes from props`), []);
  assert.deepEqual(rules(COMP, `// guardrail-ignore inline-style: area comes from props\n<div style={{ gridArea: area }} />`), []);
});

test("an ignore without a reason is a violation", () => {
  assert.deepEqual(rules(COMP, `<div style={{ gridArea: area }} /> // guardrail-ignore inline-style`), ["ignore-without-reason", "inline-style"]);
});

test("rules don't apply outside the component library", () => {
  assert.deepEqual(rules("scripts/build-tokens.mjs", `const c = "#fff";`), []);
});

test("comments can describe a pattern without tripping the rule", () => {
  assert.deepEqual(rules(COMP, `// Don't write p-[13px] here.`), []);
});

test("token names are looked up, so a plausible name that doesn't exist fails", () => {
  assert.deepEqual(rules(COMP, `<div className="bg-surface-muted h-control-xl" />`), ["unknown-token"]);
  assert.deepEqual(rules(COMP, `outline: var(--focus-ring-width) solid var(--color-focus);`), ["unknown-token"]);
  assert.deepEqual(rules(COMP, `<div className="bg-surface-raised text-ink-subtle h-control-md rounded-full font-label font-bold text-sm" />`), []);
});

test("comments that cite tickets, go stale, or pad are caught", () => {
  assert.deepEqual(rules(COMP, `// ENG-1234 workaround`), ["comment-ticket"]);
  assert.deepEqual(rules(COMP, `const a = 1; // remove this for now`), ["comment-dated"]);
  assert.deepEqual(rules(COMP, `/** This component is simply a wrapper. */`), ["comment-filler"]);
  assert.deepEqual(rules(COMP, `/** Decorative by default. Give the control around it the accessible name. */`), []);
});
