// Runs the component rules (scripts/component-rules.mjs).
//
//   node scripts/check-components.mjs              every component file
//   node scripts/check-components.mjs --staged     lines added in staged changes (the pre-commit hook)
//   node scripts/check-components.mjs --base main  lines added since main (CI on a pull request)
//   add --github to print GitHub annotations on the PR's changed lines
//
// Only new and changed lines are checked in --staged and --base modes, so old code
// doesn't block new work. It gets fixed when someone touches it.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { checkFile, formatFindings } from "./component-rules.mjs";

const args = process.argv.slice(2);
const staged = args.includes("--staged");
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : null;
const github = args.includes("--github");

const git = (...a) => execFileSync("git", a, { encoding: "utf8" });
const allFiles = new Set(git("ls-files", "--cached", "--others", "--exclude-standard").split("\n").filter(Boolean));

/** Map of path -> Set of added line numbers, or null for "check every line". */
function changedLines() {
  if (!staged && !base) return null;
  const diff = staged
    ? git("diff", "--cached", "-U0", "--no-color", "--diff-filter=AM")
    : git("diff", "-U0", "--no-color", "--diff-filter=AM", `${base}...HEAD`);
  const map = new Map();
  let file = null;
  for (const line of diff.split("\n")) {
    const header = line.match(/^\+\+\+ b\/(.+)$/);
    if (header) {
      file = header[1];
      map.set(file, new Set());
      continue;
    }
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);
    if (hunk && file) {
      const start = Number(hunk[1]);
      const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
      for (let n = start; n < start + count; n++) map.get(file).add(n);
    }
  }
  return map;
}

const changed = changedLines();
const paths = changed ? [...changed.keys()] : [...allFiles];
const read = (path) => (staged ? git("show", `:${path}`) : readFileSync(path, "utf8"));

const findings = paths
  .filter((path) => path.startsWith("src/components/"))
  .flatMap((path) => checkFile(path, read(path), { lines: changed?.get(path) ?? null, allFiles }));

if (github) {
  for (const f of findings) console.log(`::error file=${f.path},line=${f.line},title=${f.rule}::${f.message}`);
}

const checked = paths.filter((p) => p.startsWith("src/components/")).length;
if (findings.length) {
  console.log(formatFindings(findings));
  console.log(`\n${findings.length} component rule ${findings.length === 1 ? "violation" : "violations"} in ${checked} ${checked === 1 ? "file" : "files"}. docs/prototype-code.md explains each rule.`);
  process.exit(1);
}
console.log(`Component rules: ${checked} ${checked === 1 ? "file" : "files"} checked, all clear.`);
