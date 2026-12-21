import { Builder, asString, includes, must, ok, size, someValue, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Mod View Lite with the real host's shapes: the person menu names a member
// by the bare snowflake, the open room comes from `room_selected` (server bare), and
// `messages.search` takes the bare server; what it copies is
// Discord's own id and mention.
const KICK = 1 << 1;
async function makeFake(search_only_prefixed) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const view = real.room_view(room, "general");
  const selected = structuredClone(view);
  return await new Builder("mod-view-lite")
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("rooms.selected", () => ok(structuredClone(selected)))
    .answer("rooms.list", () => ok([structuredClone(view)]))
    .answer("servers.list", () => ok([{ id: real.GUILD, name: "Den", muted: false, permissions: stringify(KICK) }]))
    .answer("servers.details", () =>
      ok({
        roles: [
          {
            id: real.ROLE,
            name: "Mods",
            colour: 0x2ecc71,
            position: 2,
            permissions: stringify(KICK),
            mentionable: false,
            managed: false,
          },
        ],
        emojis: [],
        stickers: [],
        permissions: "0",
      }),
    )
    .answer("people.member", (payload) => {
      return payload?.person === real.BOB && payload?.server === real.GUILD
        ? ok({ id: real.BOB, name: "Bob", roles: [real.ROLE], presence: "online" })
        : ok(null);
    })
    .answer("people.profile", () =>
      ok({
        id: real.BOB,
        name: "Bob",
        created_ms: 1_753_876_800_000,
        joined_ms: 1_757_894_400_000,
        role_names: ["Mods"],
        mutual_servers: [],
      }),
    )
    .answer("messages.search", (payload) => {
      // The host: a place is a room id or the guild, bare or `discord:<guild>`.
      const place = asString(payload?.place) ?? "";
      if (search_only_prefixed && !place.startsWith("discord:")) {
        return { error: { message: `${place} isn't a Discord conversation or server to search` } };
      }
      return ok({ total: 3, hits: [], indexing: false });
    })
    .start();
}

test("the_panel_reads_by_the_ids_the_host_takes", async () => {
  const fake = await makeFake(false);
  assert(
    someValue(fake.slots["menu.user"], (tree) => includes(words(tree), "Open in Mod View")),
    `Kick lets the account open it`,
  );
  await fake.click("menu.user", "open", real.menu_person(real.BOB));
  assert.deepEqual(fake.called_with("people.member"), [{ server: real.GUILD, person: real.BOB }]);
  assert.deepEqual(fake.last("people.profile").person, real.BOB);
  assert.deepEqual(size(fake.called_with("messages.search")), 1, `one search on open`);
  await fake.click("aside", "count", real.BOB);
  const searches = fake.called_with("messages.search");
  assert.deepEqual(size(searches), 4, `the Count press asks the other three: ${inspect(searches)}`);
  for (const search of searches) {
    assert.deepEqual(search.place, real.GUILD, `a server to the search is the bare guild`);
    assert(
      must(asString(search.query)).startsWith(`from:${real.BOB} `) || search.query === `from:${real.BOB}`,
      `${search}`,
    );
  }
  const shown = words(fake.slots.aside);
  assert(includes(shown, "Bob") && includes(shown, "Mods"), `${shown}`);
  assert(includes(shown, "3"), `the counts the search answered: ${shown}`);
  assert(!includes(shown, "isn't a Discord"), `${shown}`);
});

test("copy_id_and_mention_are_snowflakes", async () => {
  const fake = await makeFake(false);
  await fake.click("menu.user", "open", real.menu_person(real.BOB));
  await fake.click("aside", "copy_id", real.BOB);
  assert.deepEqual(fake.last("clipboard.write").text, real.BOB);
  await fake.click("aside", "copy_mention", real.BOB);
  assert.deepEqual(fake.last("clipboard.write").text, `<@${real.BOB}>`);
});
