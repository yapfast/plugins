import {
  Builder,
  asArray,
  asObject,
  asString,
  includes,
  isEmpty,
  message,
  must,
  ok,
  pending,
  person,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// The kit's settings pieces in the helper, through its test-only demo plugin
// (kit/demo; build it with bun run build): a sectioned form, a colour
// written with settings.set, values migrated once, two people lists picked by
// name with avatars (one also from a user menu), a role list and a second
// list of servers. Late answers only redraw.
const BOB = "https://cdn.discordapp.com/avatars/2/b.png";
const CATS = "https://cdn.discordapp.com/icons/s1/a.png";
function details() {
  return {
    permissions: "0",
    emojis: [],
    stickers: [],
    roles: [
      { id: "s1", name: "@everyone", position: 0, permissions: "0", mentionable: false, managed: false },
      { id: "r1", name: "Moderator", position: 1, permissions: "0", mentionable: false, managed: false },
      {
        id: "r2",
        name: "Moderator",
        colour: 0x3498db,
        position: 5,
        permissions: "0",
        mentionable: true,
        managed: false,
      },
    ],
  };
}

async function start(stored) {
  let fake = new Builder("../kit/demo")
    .setting("old_tint", "#ABC")
    .answer("account.me", () => ok({ id: "1", name: "Me", username: "me", trusted: true }))
    .answer("people.friends", () => pending("later"))
    .answer("people.members", () => ok([{ id: "3", name: "ann", display_name: "Ann" }]))
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === "13") {
          return ok(person("13", "Zed", "https://cdn.discordapp.com/avatars/13/z.png"));
        } else {
          return ok(null);
        }
      })(),
    )
    .answer("rooms.list", () => ok([{ id: "discord:s1:c1", name: "general", network: "discord", server: "s1" }]))
    .answer("servers.list", () =>
      ok([
        { id: "s1", name: "Cats", muted: false, icon: CATS },
        { id: "s2", name: "Dogs", muted: false },
      ]),
    )
    .answer("servers.details", () => pending("later"));
  {
    const matchValue = stored;
    if (asObject(matchValue) != null) {
      const stored = matchValue;
      {
        for (const [key, value] of Object.entries(stored)) {
          fake = fake.stored(key, value);
        }
      }
    } else {
      fake = fake.stored("ignored_ids", "11, 12");
    }
  }
  return await fake.start();
}

function page(fake: Fake) {
  return stringify(fake.slots["settings.page"]);
}

test("every_piece_on_one_page", async () => {
  const fake = await start(null);
  assert(isEmpty(fake.refusals) && isEmpty(fake.faults), `${inspect(fake.refusals)} ${inspect(fake.faults)}`);
  // Migrated once: the old colour into the setting, typed ids into the list.
  assert.deepEqual(fake.called_with("settings.set"), [{ key: "tint", value: "#aabbcc" }]);
  assert.deepEqual(fake.storage["kit.migrated.old_tint.tint"], true);
  assert.deepEqual(fake.storage.ignored, {
    allow: false,
    people: [
      { id: "11", name: "User 11" },
      { id: "12", name: "User 12" },
    ],
  });
  // The sections: each caption right over its form, the colour at a row's end.
  const tree = fake.slots["settings.page"];
  const rows = must(asArray(tree?.rows));
  const at = (kind, text) => {
    const index = rows.findIndex(
      (row) => row?.cells?.[0]?.kind === kind && (!text || row.cells[0].text === text),
    );
    assert(index >= 0, `missing ${kind} ${text}`);
    return index;
  };
  assert.deepEqual(rows[at("caption", "General") + 1]?.cells?.[0], {
    kind: "settings_form",
    options: ["first", "style"],
  });
  assert.deepEqual(rows[at("caption", "Advanced") + 1]?.cells?.[0], { kind: "settings_form", options: ["delay"] });
  const look = rows[at("caption", "Look") + 1]?.cells?.[0];
  assert.deepEqual(look.kind, "setting");
  assert.deepEqual(look.cells?.[0], { kind: "color", id: "tint", value: "#aabbcc" }, `the moved colour, kept at once`);
  // People: you and the open conversation's members now, friends later.
  let text = page(fake);
  assert(
    includes(text, "Ignored users · 2") && includes(text, "ignored.remove.1") && !includes(text, "ignored.mode"),
    `${text}`,
  );
  assert(
    includes(text, "notify.mode") && includes(text, "Only these") && includes(text, '"Ann"') && includes(text, '"Me"'),
    `${text}`,
  );
  assert.deepEqual(size(fake.waiting("people.friends")), 2, `each list asks once`);
  await fake.finish("people.friends", ok([{ id: "2", name: "Bob", username: "bob", avatar: BOB }]));
  await fake.finish("people.friends", ok([{ id: "2", name: "Bob", username: "bob", avatar: BOB }]));
  assert.deepEqual(size(fake.called_with("people.friends")), 2, `a late answer only redraws`);
  assert(includes(page(fake), BOB), `Bob's avatar on the picker`);
  // Notify only for Bob, picked by name.
  await fake.set_widget("settings.page", "notify.pick", "Bob", "");
  await fake.click("settings.page", "notify.add", "");
  assert.deepEqual(fake.storage.notify, {
    allow: true,
    people: [{ id: "2", name: "Bob", avatar: BOB, username: "bob" }],
  });
  text = page(fake);
  assert(includes(text, "@bob") && includes(text, "notify.remove.0"), `${text}`);
  // Someone who writes is offered from then on; a user menu adds by name.
  await fake.event(
    "message_create",
    "discord:s1:c1",
    "7",
    false,
    message("discord:s1:c1", "m1", person("7", "cat", "https://cdn.discordapp.com/avatars/7/c.png"), "hi", "hi"),
  );
  await fake.click("settings.page", "#opened", "");
  assert(includes(page(fake), '"cat"'), `${page(fake)}`);
  await fake.menu("ignore", "13");
  assert.deepEqual(fake.storage.ignored?.people?.[2], {
    id: "13",
    name: "Zed",
    avatar: "https://cdn.discordapp.com/avatars/13/z.png",
  });
  await fake.menu("ignore", "13");
  assert.deepEqual(size(must(asArray(fake.storage.ignored?.people))), 3, `listed once`);
  await fake.click("settings.page", "ignored.remove.0", "");
  assert.deepEqual(fake.storage.ignored?.people?.[0]?.id, "12");
  // Roles: a server picked by name, its roles asked for once, late.
  assert(isEmpty(fake.called_with("servers.details")), `nothing asked before a server is picked`);
  await fake.set_widget("settings.page", "roles.server", "Cats", "");
  assert.deepEqual(fake.called_with("servers.details"), [{ server: "s1" }]);
  assert(includes(page(fake), "Reading the server's roles"));
  await fake.finish("servers.details", ok(details()));
  text = page(fake);
  assert(includes(text, "roles.pick") && includes(text, "Moderator") && !includes(text, "@everyone"), `${text}`);
  await fake.click("settings.page", "roles.add", "");
  assert.deepEqual(fake.storage.roles?.roles?.[0], {
    server: "s1",
    server_name: "Cats",
    id: "r2",
    name: "Moderator",
    colour: 0x3498db,
  });
  assert(includes(page(fake), "Cats · #3498db") && includes(page(fake), CATS));
  // The other moderator must keep its label after the first one was added.
  assert(includes(page(fake), "Moderator (2)"));
  await fake.set_widget("settings.page", "roles.pick", "Moderator (2)", "");
  await fake.click("settings.page", "roles.add", "");
  assert.equal(fake.storage.roles?.roles?.[1]?.id, "r1");
  await fake.set_widget("settings.page", "roles.server", "Dogs", "");
  await fake.set_widget("settings.page", "roles.server", "Cats", "");
  assert.deepEqual(size(fake.called_with("servers.details")), 2, `Dogs asked once, Cats kept`);
  // A second list of servers beside the others, under its own key.
  text = page(fake);
  assert(
    includes(text, "Always in these servers") &&
      includes(text, "always.pick.servers") &&
      !includes(text, "always.mode"),
    `${text}`,
  );
  await fake.set_widget("settings.page", "always.pick.servers", "Dogs", "");
  await fake.click("settings.page", "always.add.servers", "");
  assert.deepEqual(fake.storage.always, { allow: true, servers: [{ id: "s2", name: "Dogs" }], channels: [] });
  // The colour: half-typed codes aren't kept, a whole one is.
  fake.clear();
  await fake.set_widget("settings.page", "tint", "#12", "");
  assert(isEmpty(fake.called_with("settings.set")));
  await fake.set_widget("settings.page", "tint", "#123ABC", "");
  assert.deepEqual(fake.called_with("settings.set"), [{ key: "tint", value: "#123abc" }]);
  fake.keep_drawings("kit-demo");
  fake.assert_clean();
});

test("a_move_happens_once", async () => {
  const fake = await start({
    "kit.migrated.old_tint.tint": true,
    "kit.migrated.ignored_ids.ignored": true,
    ignored_ids: "99",
  });
  assert(isEmpty(fake.called_with("settings.set")), `moved before`);
  assert(!Object.hasOwn(fake.storage, "ignored"));
});
