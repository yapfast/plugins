import { Builder, asString, includes, indexOf, must, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Implicit Relationships with the real shapes: Discord's affinity list names people by their bare
// snowflake; `people.get` finds bare ids only; Copy user ID must put the snowflake on the clipboard.
async function start() {
  return await new Builder("implicit-relationships")
    .answer("people.get", (p) => {
      // Real host: only bare ids are found.
      return p.person === real.ALICE
        ? ok({
            id: real.ALICE,
            name: "alice",
            display_name: "Alice",
            avatar: "https://cdn.discordapp.com/avatars/1/a.webp",
          })
        : ok(null);
    })
    .start();
}

function affinities() {
  return ok({
    users: [
      {
        person: real.BOB,
        affinity: 0.3,
        is_friend: false,
        communication_probability: 0.3,
        dm_probability: 0.9,
        vc_probability: 0.1,
        server_message_probability: 0.2,
      },
      {
        person: real.ALICE,
        affinity: 0.8,
        is_friend: false,
        communication_probability: 0.8,
        dm_probability: 0.2,
        vc_probability: 0.9,
        server_message_probability: 0.5,
      },
      { person: real.ME, affinity: 0.9, is_friend: true, communication_probability: 0.9 },
    ],
  });
}

test("names_come_from_bare_ids_and_the_buttons_hand_over_the_snowflake", async () => {
  const fake = await start();
  await fake.menu("open", "");
  await fake.finish("relationships.affinities", affinities());
  const asked = fake.called_with("people.get");
  assert(
    asked.every((a) => !includes(must(asString(a.person)), ":")),
    `${inspect(asked)}`,
  );
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Alice") && must(indexOf(shown, "Alice")) < must(indexOf(shown, "Unknown user")), `${shown}`);
  assert(!includes(shown, "discord:") && !includes(shown, real.ALICE), `no id in the text: ${shown}`);
  await fake.click("dialog", "copy.0", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: real.ALICE });
  await fake.click("dialog", "profile.1", "");
  assert.deepEqual(fake.last("ui.open_profile"), { person: real.BOB });
});

test("each_setting_changes_the_list", async () => {
  const fake = await start();
  await fake.menu("open", "");
  await fake.finish("relationships.affinities", affinities());
  // friends off (default): the friend is not listed; on: they are
  assert(includes(words(fake.slots.dialog), "Implicit: 2"));
  await fake.change({ friends: true, sort: "dm" });
  await fake.menu("open", "");
  await fake.finish("relationships.affinities", affinities());
  assert(includes(words(fake.slots.dialog), "Implicit: 3"), `${words(fake.slots.dialog)}`);
  await fake.change({ friends: false, sort: "dm" });
  await fake.menu("open", "");
  await fake.finish("relationships.affinities", affinities());
  await fake.click("dialog", "copy.0", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: real.BOB }, `dm sort puts Bob (0.9) before Alice (0.2)`);
});
