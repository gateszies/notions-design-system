// The component rules for Notions Base components. Each rule has a row in
// docs/prototype-code.md that explains why it exists.
//
// To skip a rule on one line, put this on the line or the line above, with a reason:
//   // guardrail-ignore <rule-id>: <why this line is the exception>
// An ignore without a reason is itself a violation.

import { existsSync, readFileSync } from "node:fs";

const PRIMITIVES = ["neutral", "poppy", "mist", "avocado", "cherry", "fern", "marigold"];

// The token names that exist, read from the built token files. unknown-token looks
// names up here instead of matching a pattern, so a plausible name that was never
// defined fails right away.
const ROOT = new URL("../", import.meta.url);
const TOKEN_FILES = ["dist/tokens.css", "dist/theme.css", "src/styles.css"];

export function loadTokens(files = TOKEN_FILES.map((f) => new URL(f, ROOT))) {
  const names = new Set();
  for (const file of files) {
    if (!existsSync(file)) continue;
    for (const m of readFileSync(file, "utf8").matchAll(/(--[\w-]+)\s*:/g)) names.add(m[1]);
  }
  return names;
}

let tokens;
const known = (name) => (tokens ??= loadTokens()).has(name);

const COLOR_ROOTS = /^(surface|ink|line|primary|danger|success|warning|accent|on|hover|pressed|selected|focus|backdrop)(-|$)/;
const COLOR_UTILS = "bg|text|border|ring|outline|fill|stroke|divide|placeholder|caret|accent|decoration";
const SIZE_UTILS = "size|h|w|min-h|min-w|max-h|max-w|p[xytrbl]?|m[xytrbl]?|gap(?:-[xy])?|inset|top|right|bottom|left|translate-[xy]";
const FONT_WEIGHTS = /^(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/;

function unknownTokens(line) {
  const misses = [];
  for (const [, name] of line.matchAll(/var\((--[\w-]+)/g)) {
    if (!name.startsWith("--tw-") && !known(name)) misses.push(`var(${name})`);
  }
  for (const m of line.matchAll(new RegExp(`(?<![\\w-])(${COLOR_UTILS})-([a-z][\\w-]*)`, "g"))) {
    const value = m[2];
    if (COLOR_ROOTS.test(value) && !known(`--color-${value}`)) misses.push(m[0]);
  }
  for (const m of line.matchAll(new RegExp(`(?<![\\w-])-?(?:${SIZE_UTILS})-((?:control|icon)-[\\w-]+)`, "g"))) {
    if (!known(`--spacing-${m[1]}`)) misses.push(m[0]);
  }
  for (const m of line.matchAll(/(?<![\w-])rounded-(?:[tblrse]{1,2}-)?([a-z0-9]+)\b/g)) {
    if (m[1] !== "none" && !known(`--radius-${m[1]}`)) misses.push(m[0]);
  }
  for (const m of line.matchAll(/(?<![\w-])font-([a-z]+)\b/g)) {
    if (!FONT_WEIGHTS.test(m[1]) && !known(`--font-${m[1]}`)) misses.push(m[0]);
  }
  return misses.length ? misses : undefined;
}

// Words that date a comment, point at a tracker, or say nothing. Comments say why the
// code is the way it is; history belongs in git and tickets belong in the PR.
const TICKET = /\b[A-Z][A-Z0-9]+-\d+\b|(?:^|\s)#\d+\b|\b(?:jira|linear|ticket)\b/i;
const DATED = /\b(?:for now|temporar(?:y|ily)|recently|no longer|used to|old way|new way|at the moment|as of now|this sprint|until we|will be removed|soon)\b/i;
const FILLER = /\b(?:simply|basically|obviously|clearly|note that|as you can see|it's worth noting|in order to|this (?:function|component|code|hook) (?:is|does|will))\b/i;

/** `applies(path)` limits a rule to some files. */
export const lineRules = [
  {
    id: "arbitrary-value",
    applies: (path) => isComponent(path),
    test: (line) => [...line.matchAll(/(?<![\w[])[a-z][\w-]*-\[[^\]\s]+\]/g)].map((m) => `\`${m[0]}\``).join(", ") || undefined,
    message: (hits) => `Arbitrary Tailwind value ${hits}. Use a token utility (spacing scale, size-control-*, size-icon-*, text-*) or add a token.`,
  },
  {
    id: "raw-color",
    applies: (path) => isComponent(path),
    test: (line) =>
      line.match(/(?<![\w&/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/)?.[0] ??
      line.match(/\b(?:rgba?|hsla?|oklch|oklab)\(/)?.[0],
    message: (hit) => `Raw color \`${hit}\`. Use a semantic color utility like bg-surface-raised or text-ink-subtle.`,
  },
  {
    id: "primitive-token",
    applies: (path) => isComponent(path),
    test: (line) => line.match(new RegExp(`--color-(?:${PRIMITIVES.join("|")})-[\\w-]+`))?.[0],
    message: (hit) => `Primitive token \`${hit}\`. Components use semantic tokens only, so themes and app overrides keep working.`,
  },
  {
    id: "inline-style",
    applies: (path) => isComponent(path),
    test: (line) => (/\bstyle=\{\{/.test(line) ? "style={{" : undefined),
    message: () => "Inline style. It skips the tokens and can't follow the theme. Use utilities.",
  },
  {
    id: "clickable-non-control",
    applies: (path) => isComponent(path) || isStory(path),
    test: (line) => line.match(/<(?:div|span|li|p|img)\b[^>]*\sonClick=/)?.[0],
    message: () => "onClick on an element that isn't a control. Use Button or IconButton so it works with a keyboard and a screen reader.",
  },
  {
    id: "fake-native-control",
    applies: (path) => isComponent(path),
    test: (line) => line.match(/<(?:div|span)\b[^>]*\srole=["'](?:button|checkbox|link|radio)["']/)?.[0],
    message: () => "A div or span pretending to be a native control. Use the real element (<button>, <input type=\"checkbox\">, <a>) and get keyboard support for free.",
  },
  {
    id: "positive-tabindex",
    applies: (path) => isComponent(path) || isStory(path),
    test: (line) => line.match(/tabIndex=\{?["']?[1-9]/)?.[0],
    message: () => "Positive tabIndex reorders the whole page's tab order. Use 0, -1, or source order.",
  },
  {
    id: "self-contained",
    applies: (path) => isComponent(path),
    test: (line) => {
      const from = line.match(/from\s+["'](\.{1,2}\/[^"']*)["']/)?.[1];
      return from && !/^\.\/|^\.\.\/\.\.\/lib\//.test(from) ? from : undefined;
    },
    message: (hit) => `Imports \`${hit}\` from outside the library. Base components only import other Base components and src/lib, so any app can use them.`,
  },
  {
    id: "unknown-token",
    applies: (path) => isComponent(path),
    test: unknownTokens,
    message: (hits) => `${hits.map((h) => `\`${h}\``).join(", ")} ${hits.length === 1 ? "isn't a token" : "aren't tokens"}. Check the name in dist/theme.css or dist/tokens.css, or add the token in tokens/.`,
  },
  {
    id: "comment-ticket",
    on: "comment",
    applies: (path) => isComponent(path) || isStory(path),
    test: (comment) => comment.match(TICKET)?.[0].trim(),
    message: (hit) => `Comment cites \`${hit}\`. Say why the code is this way; link tickets in the PR, not the code.`,
  },
  {
    id: "comment-dated",
    on: "comment",
    applies: (path) => isComponent(path) || isStory(path),
    test: (comment) => comment.match(DATED)?.[0],
    message: (hit) => `Comment says \`${hit}\`, which goes stale. Describe the code as it is; history lives in git.`,
  },
  {
    id: "comment-filler",
    on: "comment",
    applies: (path) => isComponent(path) || isStory(path),
    test: (comment) => comment.match(FILLER)?.[0],
    message: (hit) => `Comment filler \`${hit}\`. Cut it, or cut the comment if the code already says it.`,
  },
];

export const fileRules = [
  {
    id: "story-required",
    applies: (path) => isComponent(path) && /\/[A-Z]\w*\.tsx$/.test(path),
    test: (path, allFiles) => !allFiles.has(path.replace(/\.tsx$/, ".stories.tsx")),
    message: (path) => `No story. Add ${path.replace(/\.tsx$/, ".stories.tsx")} with every variant and state, so the story check can render and test it.`,
  },
];

export function isStory(path) {
  return /src\/components\/base\/.+\.stories\.tsx$/.test(path);
}

export function isComponent(path) {
  return /src\/components\/base\/.+\.(tsx|ts|css)$/.test(path) && !isStory(path);
}

const IGNORE = /guardrail-ignore\s+([\w-]+)(?::\s*(\S.*))?/;

/**
 * Checks one file. `lines` limits line rules to those line numbers (1-based), for diffs.
 * Returns findings: { rule, path, line, message }.
 */
export function checkFile(path, source, { lines = null, allFiles = new Set() } = {}) {
  const findings = [];
  const text = source.split("\n");

  text.forEach((line, i) => {
    const lineNo = i + 1;
    if (lines && !lines.has(lineNo)) return;

    const ignore = line.match(IGNORE) ?? text[i - 1]?.match(IGNORE);
    if (ignore && !ignore[2]) {
      findings.push({ rule: "ignore-without-reason", path, line: lineNo, message: `guardrail-ignore ${ignore[1]} needs a reason after a colon.` });
    }
    const ignored = ignore?.[2] ? ignore[1] : null;

    for (const rule of lineRules) {
      if (rule.id === ignored || !rule.applies(path)) continue;
      const input = rule.on === "comment" ? commentText(line) : stripComment(line);
      if (!input) continue;
      const hit = rule.test(input);
      if (hit) findings.push({ rule: rule.id, path, line: lineNo, message: rule.message(hit) });
    }
  });

  if (!lines || lines.size > 0) {
    for (const rule of fileRules) {
      if (rule.applies(path) && rule.test(path, allFiles)) {
        findings.push({ rule: rule.id, path, line: 1, message: rule.message(path) });
      }
    }
  }
  return findings;
}

export function formatFindings(findings) {
  return findings.map((f) => `✗ ${f.path}:${f.line}  ${f.rule}\n    ${f.message}`).join("\n");
}

function commentText(line) {
  if (IGNORE.test(line)) return "";
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return trimmed.replace(/^(\/\/|\/\*\*?|\*\/?)\s?/, "");
  return line.match(/\s\/\/\s(.*)$/)?.[1] ?? "";
}

// Comments can mention a rule's pattern (like the examples above) without breaking it.
function stripComment(line) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return "";
  return line.replace(/\s\/\/\s.*$/, "");
}
