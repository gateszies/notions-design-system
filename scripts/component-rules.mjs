// The component rules for Notions Base components. Each rule has a row in
// docs/copy-and-avoid.md that explains why it exists.
//
// To skip a rule on one line, put this on the line or the line above, with a reason:
//   // guardrail-ignore <rule-id>: <why this line is the exception>
// An ignore without a reason is itself a violation.

const PRIMITIVES = ["neutral", "poppy", "mist", "avocado", "cherry", "fern", "marigold"];

/** Rules that look at one line at a time. `applies(path)` limits a rule to some files. */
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
];

/** Rules that look at a whole file. They get the set of files in the repo. */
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
      const hit = rule.test(stripComment(line));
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

/** Formats findings for a terminal or an agent. */
export function formatFindings(findings) {
  return findings.map((f) => `✗ ${f.path}:${f.line}  ${f.rule}\n    ${f.message}`).join("\n");
}

// Comments can mention a rule's pattern (like the examples above) without breaking it.
function stripComment(line) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return "";
  return line.replace(/\s\/\/\s.*$/, "");
}
