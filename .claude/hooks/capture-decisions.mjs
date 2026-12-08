#!/usr/bin/env node
// Stop hook. When a session ends, pull the directions the person gave the agent
// ("use grid instead of flex") into the KB inbox, so the update-kb skill can turn
// the ones worth keeping into docs and skills. Never blocks the session.
import { readFileSync } from "node:fs";
import { addToInbox, findDecisions, INBOX, userMessages } from "../../scripts/kb-decisions.mjs";

try {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  const event = JSON.parse(input || "{}");
  if (!event.transcript_path) process.exit(0);

  process.chdir(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const decisions = userMessages(readFileSync(event.transcript_path, "utf8")).flatMap(findDecisions);
  const added = addToInbox(decisions, { session: event.session_id });
  if (added.length) console.error(`${added.length} decision(s) added to ${INBOX}. Run the update-kb skill to review them.`);
} catch {
  // Capturing is best effort. A failure here shouldn't stop anyone's work.
}
process.exit(0);
