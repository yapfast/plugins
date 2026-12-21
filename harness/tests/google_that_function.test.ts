import { Builder, asObject, asString, includes, must, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Google That, function pass: what reaches `messages.send` from a real room.
function no_internal_ids(text) {
  for (const bad of ["discord:", "d:1", "n:", "e:", "t:1"]) {
    assert(!includes(text, bad), `\`${bad}\` leaked into ${text}`);
  }
}

test("the_link_goes_to_the_room_the_command_was_typed_in", async () => {
  const channel = real.room(real.GUILD, real.CHANNEL);
  const dm = real.dm_room(real.DM_CHANNEL);
  const fake = await new Builder("google-that").start();
  for (const room of [channel, dm]) {
    fake.clear();
    assert.deepEqual(await fake.command_in("googlethat", { input: "  yapfast plugins  " }, room), "none");
    const sent = fake.last("messages.send");
    assert.deepEqual(sent.room, room, `the exact room id the host handed the command`);
    assert.deepEqual(sent.body, "https://www.google.com/search?q=yapfast%20plugins");
    no_internal_ids(must(asString(sent.body)));
  }
  fake.assert_clean();
});

test("a_query_with_mention_text_is_only_encoded", async () => {
  const fake = await new Builder("google-that").start();
  const channel = real.room(real.GUILD, real.CHANNEL);
  await fake.command_in("googlethat", { input: "<@1206166457415639041> & more?" }, channel);
  const body = must(asString(fake.last("messages.send").body));
  assert.deepEqual(body, "https://www.google.com/search?q=%3C%401206166457415639041%3E%20%26%20more%3F");
});

test("every_setting_changes_the_wire_text", async () => {
  const channel = real.room(real.GUILD, real.CHANNEL);
  const cases = [
    [{ engine: "Bing", hyperlink: false, embed: true }, "https://www.bing.com/search?q=a%20b"],
    [{ engine: "Google", hyperlink: false, embed: false }, "<https://www.google.com/search?q=a%20b>"],
    [{ engine: "Google", hyperlink: true, embed: true }, "[a b](https://www.google.com/search?q=a%20b)"],
    [{ engine: "Google", hyperlink: true, embed: false }, "[a b](<https://www.google.com/search?q=a%20b>)"],
    [{ engine: "Google", custom: "https://x.test/s?q=", hyperlink: false, embed: true }, "https://x.test/s?q=a%20b"],
  ];
  for (const [settings, want] of cases) {
    let builder = new Builder("google-that");
    for (const [key, value] of Object.entries(must(asObject(settings)))) {
      builder = builder.setting(key, value);
    }
    const fake = await builder.start();
    await fake.command_in("googlethat", { input: "a b" }, channel);
    assert.deepEqual(fake.last("messages.send").body, want, `${settings}`);
  }
});
