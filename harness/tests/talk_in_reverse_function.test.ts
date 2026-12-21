import { Builder, asString, mapValue, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Talk In Reverse on the wire: what the composer holds is what was typed
// (`@Name` for a picked mention, `:name:` for a custom emoji), and those, raw
// Discord tags, links and code must reach Discord readable, not backwards.
// "Keep Code And Links" (which says it also keeps mentions) on.
async function on(mode) {
  const fake = await new Builder("talk-in-reverse").setting("mode", mode).setting("keep", true).start();
  await fake.click("composer", "toggle", "");
  return fake;
}

async function sent(fake: Fake, typed) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const out = await fake.hook("message_pre_send", real.pre_send(room, typed, null));
  return mapValue(asString(out?.changed?.draft?.body), String) ?? (() => typed)();
}

test("typed_mentions_and_emoji_survive_every_mode", async () => {
  const typed = "hey @Bob look :wave: now";
  assert.deepEqual(await sent(await on("each_word"), typed), "yeh @Bob kool :wave: won");
  assert.deepEqual(await sent(await on("words"), typed), "now @Bob look :wave: hey");
  assert.deepEqual(await sent(await on("letters"), typed), "won :wave: kool @Bob yeh");
});

test("raw_discord_tags_links_and_code_survive", async () => {
  const raw = real.raw_text([
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" "),
    { kind: "Role", id: real.ROLE, name: "Mods" },
    real.Text(" "),
    { kind: "Channel", id: real.CHANNEL, name: "c" },
    real.Text(" "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: true },
    real.Text(" "),
    { kind: "Time", unix: 1_767_225_600, style: "R", shown: "x" },
  ]);
  const typed = `abc ${raw} https://discord.com/channels/1/2/3 \`code\` def`;
  const body = await sent(await on("each_word"), typed);
  assert.deepEqual(body, typed.replaceAll("abc", "cba").replaceAll("def", "fed"));
  // Off: nothing changes. The switch off again too.
  const fake = await new Builder("talk-in-reverse").start();
  assert.deepEqual(await sent(fake, "hello"), "hello");
  await fake.click("composer", "toggle", "");
  assert.deepEqual(await sent(fake, "hello"), "olleh");
  await fake.click("composer", "toggle", "");
  assert.deepEqual(await sent(fake, "hello"), "hello");
});

test("without_keep_it_is_the_originals_everything_backwards", async () => {
  const fake = await new Builder("talk-in-reverse").start();
  await fake.click("composer", "toggle", "");
  assert.deepEqual(await sent(fake, "hi @Bob"), "boB@ ih");
});
