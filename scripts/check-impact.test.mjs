import { test } from "node:test";
import assert from "node:assert/strict";
import { callersOf, hasImpactSection } from "./check-impact.mjs";

const sources = new Map([
  ["src/components/base/Icon.tsx", `export function Icon() {}`],
  ["src/components/base/Button.tsx", `import { Icon } from "./Icon";`],
  ["src/components/base/IconButton.tsx", `import { Icon, type IconName } from "./Icon";`],
  ["src/components/base/Icon.stories.tsx", `import { Icon } from "./Icon";`],
  ["src/index.ts", `export { Icon } from "./components/base/Icon";`],
  ["src/components/base/Tag.tsx", `import { cx } from "../../lib/cx";`],
]);

test("counts the files that import a component, not its stories or the index", () => {
  assert.deepEqual(callersOf("src/components/base/Icon.tsx", sources), [
    "src/components/base/Button.tsx",
    "src/components/base/IconButton.tsx",
  ]);
});

test("finds the Impact section in a PR body", () => {
  assert.equal(hasImpactSection("## Summary\nx\n\n## Impact\nChecked Button and IconButton stories."), true);
  assert.equal(hasImpactSection("## Summary\nimpact is small"), false);
  assert.equal(hasImpactSection(undefined), false);
});
