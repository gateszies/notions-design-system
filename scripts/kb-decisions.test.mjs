import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addToInbox, findDecisions, readInbox, userMessages } from "./kb-decisions.mjs";

test("finds sentences that set a direction", () => {
  const text = "Looks close. Use display grid instead of flex so the card list can grow. Thanks!";
  assert.deepEqual(findDecisions(text), ["Use display grid instead of flex so the card list can grow."]);
});

test("ignores short replies and plain questions", () => {
  assert.deepEqual(findDecisions("ok, ship it"), []);
  assert.deepEqual(findDecisions("What does the meta prop do here?"), []);
});

test("reads only what the person typed, not tool results", () => {
  const jsonl = [
    JSON.stringify({ type: "user", message: { content: "Always give icon buttons an aria-label." } }),
    JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", content: "never mind this" }] } }),
    JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text: "I'll never do that." }] } }),
    "not json",
  ].join("\n");
  assert.deepEqual(userMessages(jsonl), ["Always give icon buttons an aria-label."]);
});

test("the inbox skips decisions it already has", () => {
  const path = join(mkdtempSync(join(tmpdir(), "kb-")), "inbox.jsonl");
  addToInbox(["Prefer one icon prop over leading and trailing props."], { session: "a", path });
  const added = addToInbox(["prefer one icon prop over leading and trailing props."], { session: "b", path });
  assert.equal(added.length, 0);
  assert.equal(readInbox(path).length, 1);
});
