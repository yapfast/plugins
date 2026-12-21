import { Builder, asString, includes, mapValue, occurrences, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Ingtoninator on the wire: the typed draft holds `@Name` and `:name:` (the host turns them
// into `<@id>` / `<:name:id>` after the hook), so a name or emoji word must never be changed.
async function sent(fake: Fake, typed) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const out = await fake.hook("message_pre_send", real.pre_send(room, typed, null));
  return mapValue(asString(out?.changed?.draft?.body), String) ?? (() => typed)();
}

async function start(words) {
  return await new Builder("ingtoninator").setting("words", words).setting("is_enabled", true).start();
}

test("a_typed_mention_or_emoji_name_is_never_changed", async () => {
  const fake = await start(30);
  const body = await sent(fake, "hello @Marcus look at :cat: and <@1206166457415639041> https://x.test/dog #general");
  assert(includes(body, "@Marcus ") && !includes(body, "Marcusington"), `${body}`);
  assert(includes(body, ":cat:") && !includes(body, "catington"), `${body}`);
  assert(includes(body, "#general") && !includes(body, "generalington"), `${body}`);
  assert(includes(body, "<@1206166457415639041>") && includes(body, "https://x.test/dog "), `${body}`);
  assert(includes(body, "lookington"), `plain words still change: ${body}`);
});

test("the_suffix_words_and_switch_settings_change_the_wire", async () => {
  const fake = await start(1);
  let body = await sent(fake, "dog cat");
  assert.deepEqual(occurrences(body, "ington").length, 1, `${body}`);
  await fake.change({ suffix: "ly", words: 30 });
  body = await sent(fake, "dog cat");
  assert.deepEqual(body, "dogly catly");
  await fake.change({ skip_code: false });
  assert(includes(await sent(fake, "`cat`"), "catly"));
  await fake.click("composer", "toggle", "");
  assert.deepEqual(await sent(fake, "dog cat"), "dog cat", `off: nothing changes`);
});
