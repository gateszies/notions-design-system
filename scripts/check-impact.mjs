// When a PR changes a Base component that many files use, the PR has to say what
// it checked in those callers. A change to Icon reaches everything built on Icon.
//
//   PR_BODY="..." node scripts/check-impact.mjs --base origin/main [--github]
//
// Fails when a changed component has IMPACT_THRESHOLD or more callers and the PR
// body has no "## Impact" section. Stories and src/index.ts don't count as callers.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

export const IMPACT_THRESHOLD = 3;
const COMPONENT = /^src\/components\/base\/[A-Z]\w*\.tsx$/;

/** Files that import `target`, given a map of path -> source. */
export function callersOf(target, sources) {
  const callers = [];
  for (const [path, source] of sources) {
    if (path === target || path.endsWith(".stories.tsx") || path === "src/index.ts") continue;
    for (const [, spec] of source.matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)) {
      const resolved = normalize(join(dirname(path), spec));
      if (resolved === target.replace(/\.tsx?$/, "") || resolved === target) {
        callers.push(path);
        break;
      }
    }
  }
  return callers;
}

export const hasImpactSection = (body) => /^##\s+Impact\b/im.test(body ?? "");

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "origin/main";
  const github = args.includes("--github");
  const git = (...a) => execFileSync("git", a, { encoding: "utf8" });

  const files = git("ls-files", "src").split("\n").filter((f) => /\.(tsx?|mjs)$/.test(f));
  const sources = new Map(files.map((f) => [f, readFileSync(f, "utf8")]));
  const changed = git("diff", "--name-only", "--diff-filter=M", `${base}...HEAD`).split("\n").filter((f) => COMPONENT.test(f));

  const wide = changed
    .map((path) => ({ path, callers: callersOf(path, sources) }))
    .filter((c) => c.callers.length >= IMPACT_THRESHOLD);

  if (!wide.length) {
    console.log(`Impact: no changed component has ${IMPACT_THRESHOLD}+ callers.`);
    process.exit(0);
  }
  for (const { path, callers } of wide) console.log(`${path} has ${callers.length} callers: ${callers.join(", ")}`);
  if (hasImpactSection(process.env.PR_BODY)) {
    console.log("The PR body has an Impact section.");
    process.exit(0);
  }
  const message = `This PR changes a component with ${IMPACT_THRESHOLD}+ callers. Add a "## Impact" section to the PR body listing the callers you checked and how.`;
  if (github) console.log(`::error file=${wide[0].path},line=1,title=impact::${message}`);
  console.log(message);
  process.exit(1);
}
