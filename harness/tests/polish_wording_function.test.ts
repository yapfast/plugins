import { Builder, asString, mapValue, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Polish Wording, function pass: the pre_send draft is what was typed (`@Name`, `:emoji:`),
// which the host wires to `<@id>` / `<:name:id>` after the hook. The polish must not touch a
// typed mention or emoji (a capital or an apostrophe or a full stop would stop it matching).
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

async function polished(fake: Fake, typed) {
  const out = await fake.hook("message_pre_send", real.pre_send(room(), typed, null));
  return mapValue(asString(out?.changed?.draft?.body), String) ?? (() => typed)();
}

test("text_is_polished_but_a_typed_mention_and_emoji_are_not", async () => {
  const fake = await new Builder("polish-wording").setting("capitals", true).setting("punctuate", true).start();
  assert.deepEqual(await polished(fake, "i dont know"), "I don't know.");
  assert.deepEqual(await polished(fake, "@bob what is up"), "@bob what is up.", `a typed name keeps its case`);
  assert.deepEqual(await polished(fake, "hello @bob"), "Hello @bob", `no full stop after a typed name`);
  assert.deepEqual(await polished(fake, "thanks :wave:"), "Thanks :wave:");
  assert.deepEqual(await polished(fake, "see <@1206166457415639041> its fine"), "See <@1206166457415639041> its fine.");
  assert.deepEqual(await polished(fake, "go to https://example.com/dont"), "Go to https://example.com/dont");
  assert.deepEqual(await polished(fake, "```\ndont\n```"), "```\ndont\n```");
  fake.assert_clean();
});

test("settings_switch_the_polish", async () => {
  const fake = await new Builder("polish-wording").start();
  assert.deepEqual(await polished(fake, "i dont care"), "i don't care", `apostrophes only by default`);
  await fake.change({ expand: true, capitals: true, blocked: "lol" });
  assert.deepEqual(await polished(fake, "dont go. lol ok"), "Do not go. lol ok");
  await fake.change({ off: true });
  assert.deepEqual(await polished(fake, "i dont care"), "i dont care");
  await fake.change({ off: false, apostrophes: false, expand: false, capitals: false });
  assert.deepEqual(await polished(fake, "i dont care"), "i dont care");
});
