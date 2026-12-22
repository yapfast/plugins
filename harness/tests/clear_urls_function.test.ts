import { Builder, asString, http_text, includes, occurrences, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as real from "../src/real";
// Clear URLs, function test with the real hook shapes: pre_send holds what was
// typed (`@Name`, `:emoji:`, links possibly in `<...>`), pre_edit holds the
// timeline text of the message; what comes back is the body the host wires.
const DIRTY = "https://example.com/page?ga_source=abc123&keep=1";
const CLEAN = "https://example.com/page?keep=1";
async function run(fake: Fake, hook, room, body) {
  const subject =
    hook === "message_pre_send"
      ? real.pre_send(room, body, null)
      : { draft: { room: room, body: body, attachments: [] } };
  const outcome = await fake.hook(hook, subject);
  return asString(outcome?.changed?.draft?.body) ?? body;
}

test("links_are_cleaned_and_everything_around_them_is_left_as_typed", async () => {
  const fake = await new Builder("clear-urls")
    .answer("http.fetch", () =>
      http_text(200, fs.readFileSync(path.resolve(import.meta.dir, "../../packages/clear-urls/rules.json"), "utf8")),
    )
    .start();
  const room = real.room(real.GUILD, real.CHANNEL);
  const typed = `hey @Bob :wave: <@${real.BOB}> <:cat:${real.EMOJI}> ${DIRTY} <${DIRTY}> [site](${DIRTY}) ||${DIRTY}||`;
  const out = await run(fake, "message_pre_send", room, typed);
  assert(!includes(out, "ga_source"), `${out}`);
  assert(includes(out, "hey @Bob :wave: ") && includes(out, `<@${real.BOB}> <:cat:${real.EMOJI}>`), `${out}`);
  assert.deepEqual(occurrences(out, CLEAN).length, 4, `${out}`);
  assert(includes(out, `<${CLEAN}>`) && includes(out, `[site](${CLEAN})`) && includes(out, `||${CLEAN}||`), `${out}`);
  // A message with no link is left alone entirely.
  assert.deepEqual(await fake.hook("message_pre_send", real.pre_send(room, "hi @Bob :wave:", null)), "unchanged");
  fake.assert_clean();
});

test("edits_follow_the_setting_and_the_scope_uses_room_ids", async () => {
  const fake = await new Builder("clear-urls")
    .answer("http.fetch", () =>
      http_text(200, fs.readFileSync(path.resolve(import.meta.dir, "../../packages/clear-urls/rules.json"), "utf8")),
    )
    .start();
  const room = real.room(real.GUILD, real.CHANNEL);
  const dm = real.dm_room(real.DM_CHANNEL);
  // pre_edit body is the timeline's text of the message being edited.
  const timeline = real.shown_text([
    real.Text("see "),
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(` ${DIRTY}`),
  ]);
  let out = await run(fake, "message_pre_edit", room, timeline);
  assert.deepEqual(out, `see @Bob ${CLEAN}`);
  await fake.change({ edits: false });
  assert.deepEqual(await run(fake, "message_pre_edit", room, timeline), timeline);
  assert(includes(await run(fake, "message_pre_send", dm, DIRTY), CLEAN), `a DM room works the same`);
  await fake.change({ skip_code: true });
  const code = `\`${DIRTY}\` and ${DIRTY}`;
  out = await run(fake, "message_pre_send", room, code);
  assert(out.startsWith(`\`${DIRTY}\``) && out.endsWith(CLEAN), `${out}`);
  fake.assert_clean();
});
