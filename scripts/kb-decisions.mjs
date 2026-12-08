// Captures decisions from agent sessions so they can be added to the docs and skills.
//
// STUB: candidates are found with a keyword heuristic. In a real setup this step
// would ask a model which messages set a standard worth keeping.
//
//   node scripts/kb-decisions.mjs --list     show what's waiting in the inbox
//
// The Stop hook in .claude/hooks/capture-decisions.mjs adds to the inbox after each
// session. The update-kb skill works through it.
import { existsSync, readFileSync, appendFileSync } from "node:fs";
import { createHash } from "node:crypto";

export const INBOX = ".claude/kb-inbox.jsonl";

const DIRECTION = /\b(prefer|instead of|rather than|always|never|don'?t use|do not use|should use|make sure|from now on)\b/i;

export function findDecisions(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 20 && s.length <= 300 && DIRECTION.test(s));
}

/** Text the person typed in a Claude Code transcript, skipping tool results. */
export function userMessages(jsonl) {
  const messages = [];
  for (const line of jsonl.split("\n")) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.type !== "user" || entry.isMeta) continue;
    const content = entry.message?.content;
    if (typeof content === "string") messages.push(content);
    else if (Array.isArray(content)) {
      for (const block of content) if (block.type === "text") messages.push(block.text);
    }
  }
  return messages;
}

export const idFor = (text) => createHash("sha1").update(text.toLowerCase()).digest("hex").slice(0, 10);

export function readInbox(path = INBOX) {
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

export function addToInbox(decisions, { session, path = INBOX } = {}) {
  const seen = new Set(readInbox(path).map((d) => d.id));
  const added = [];
  for (const text of decisions) {
    const id = idFor(text);
    if (seen.has(id)) continue;
    seen.add(id);
    const entry = { id, text, session, date: new Date().toISOString().slice(0, 10) };
    appendFileSync(path, JSON.stringify(entry) + "\n");
    added.push(entry);
  }
  return added;
}

if (import.meta.url === `file://${process.argv[1]}` && process.argv.includes("--list")) {
  const inbox = readInbox();
  if (!inbox.length) console.log("KB inbox is empty.");
  for (const d of inbox) console.log(`${d.id}  ${d.date}  ${d.text}`);
}
