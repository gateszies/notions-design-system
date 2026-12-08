#!/usr/bin/env node
// PostToolUse hook. After an agent edits a Base component, run the component rules
// on that file and hand any violations straight back to the agent, so it fixes them
// while it's still working instead of finding out at commit time.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { checkFile, formatFindings } from "../../scripts/component-rules.mjs";

let input = "";
for await (const chunk of process.stdin) input += chunk;
const event = JSON.parse(input || "{}");
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const absolute = event.tool_input?.file_path;
if (!absolute) process.exit(0);

const path = relative(root, absolute);
if (!path.startsWith("src/components/base/")) process.exit(0);

let source;
try {
  source = readFileSync(absolute, "utf8");
} catch {
  process.exit(0); // the file was deleted
}

const tracked = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" });
const findings = checkFile(path, source, { allFiles: new Set(tracked.split("\n").filter(Boolean)) });
if (findings.length === 0) process.exit(0);

console.log(
  JSON.stringify({
    decision: "block",
    reason: `This edit breaks the Notions component rules. Fix these before moving on (docs/copy-and-avoid.md explains each):\n${formatFindings(findings)}`,
  }),
);
