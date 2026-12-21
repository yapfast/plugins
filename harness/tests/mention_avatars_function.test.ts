import { Builder, asArray, asString, denied, includes, isEmpty, must, ok, size, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Mention Avatars with the real host's shapes: who is mentioned comes from the
// raw text (live `body_raw`, or the timeline's restored `<@id>`), the picture
// sits beside the mention by the bare snowflake, and "me" is `account.me`'s id.
const PIC = "https://cdn.discordapp.com/avatars/1206166457415639042/b.png?size=128";
function makeFake() {
  return new Builder("mention-avatars")
    .answer("account.me", () =>
      ok({
        id: real.ACCOUNT_ID,
        name: "me",
        avatar: "https://cdn.discordapp.com/avatars/1100000000000000001/m.png?size=128",
      }),
    )
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === real.BOB) {
          return ok({ id: real.BOB, name: "bob", display_name: "Bob", avatar: PIC });
        } else if (matchValue === real.ME) {
          return ok({
            id: real.ME,
            name: "me",
            avatar: "https://cdn.discordapp.com/avatars/1100000000000000001/m.png?size=128",
          });
        } else {
          return denied("nobody");
        }
      })(),
    );
}

function parts() {
  return [
    real.Text("hey "),
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" and "),
    { kind: "User", id: real.ME, name: "Me" },
  ];
}

test("a_live_message_puts_avatars_beside_the_bare_ids", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await makeFake().start();
  const live = real.message(room, real.MESSAGE, real.ALICE, "Alice", parts());
  await fake.event("message_create", room, real.ALICE, false, live);
  const asked = fake.called_with("people.get").map((p) => must(asString(p.person)));
  assert(
    asked.every((id) => !includes(id, "discord:")),
    `people.get only finds bare ids: ${inspect(asked)}`,
  );
  const shown = real.shown_text(parts());
  const decoration = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", shown, false);
  const pictures = must(asArray(decoration?.pictures), "pictures");
  assert.deepEqual(pictures[0]?.mention, real.BOB, `${decoration}`);
  assert.deepEqual(pictures[0]?.src, "https://cdn.discordapp.com/avatars/1206166457415639042/b.png?size=32");
});

test("a_row_loaded_before_the_plugin_is_read_from_its_discord_text", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await makeFake().start();
  const request = real.decorate_request(room, real.MESSAGE, real.ALICE, "Alice", parts());
  let decoration = await fake.decorate_request(structuredClone(request));
  assert(isEmpty(fake.called_with("messages.get")), `the request has Discord's text`);
  // The answer lands for the next draw of the row.
  decoration = decoration == null ? await fake.decorate_request(request) : decoration;
  const pictures = must(asArray(decoration?.pictures), "pictures");
  assert.deepEqual(pictures[0]?.mention, real.BOB, `${decoration}`);
});

test("my_own_mentions_follow_the_setting", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await makeFake().setting("own", false).start();
  const live = real.message(room, real.MESSAGE, real.ALICE, "Alice", parts());
  await fake.event("message_create", room, real.ALICE, false, live);
  let decoration = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", real.shown_text(parts()), false);
  const mentions = must(asArray(decoration?.pictures)).map((p) => must(asString(p.mention)));
  assert.deepEqual(mentions, [real.BOB], `my own avatar is off: ${decoration}`);
  await fake.change({ own: true });
  decoration = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", real.shown_text(parts()), false);
  assert.deepEqual(size(must(asArray(decoration?.pictures))), 2);
});
