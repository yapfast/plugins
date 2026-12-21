import {
  Builder,
  append,
  asArray,
  asString,
  folder,
  includes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// Show Roles In Chat in the helper: the member list and profiles say who has
// which role, and the author line and member rows show the highest.
async function makeFake() {
  return await new Builder("show-roles-in-chat")
    .answer("rooms.selected", () =>
      ok({ id: "discord:1001:2001", name: "general", network: "discord", server: "1001" }),
    )
    .answer("servers.details", () =>
      ok({
        roles: [
          { id: "201", name: "Members", position: 1, permissions: "0", mentionable: false, managed: false },
          {
            id: "203",
            name: "Art",
            colour: 0x2ecc71,
            position: 3,
            permissions: "0",
            mentionable: false,
            managed: false,
          },
          {
            id: "202",
            name: "Moderator",
            colour: 0x3498db,
            position: 5,
            permissions: "0",
            mentionable: true,
            managed: false,
          },
        ],
        emojis: [],
        stickers: [],
      }),
    )
    .answer("people.members", () =>
      ok([
        { id: "100", name: "Ada", roles: ["201", "202"] },
        { id: "101", name: "Bob", roles: ["201"] },
        { id: "102", name: "Robo", bot: true, roles: ["202"] },
      ]),
    )
    .answer("people.profile", (payload) =>
      ok({
        id: payload?.person,
        name: "Cy",
        username: "cy",
        created_ms: 1,
        role_names: ["Art", "Members"],
        mutual_servers: [],
        mutual_friends: [],
        connections: [],
        activities: [],
      }),
    )
    .answer("servers.list", () => ok([{ id: "1001", name: "Cats", muted: false }]))
    .start();
}

function author(decoration) {
  return structuredClone(decoration?.author);
}

test("roles_beside_names", async () => {
  const fake = await makeFake();
  const ada = await fake.decorate("discord:1001:2001", "d:1", "100", "hi", false);
  assert.deepEqual(author(ada), [
    { text: "Moderator", tone: "muted", text_colour: "#3498db", tooltip: "Moderator · role, #3498db" },
  ]);
  assert.deepEqual(author(await fake.decorate("discord:1001:2001", "d:2", "101", "hey", false))[0]?.text, "Members");
  assert(author(await fake.decorate("discord:1001:2001", "d:3", "102", "beep", false)) == null, `no bots by default`);
  assert(author(await fake.decorate("discord:@me:9", "d:4", "100", "dm", false)) == null, `no roles in a DM`);
  // Someone the member list hasn't sent: their profile, read once.
  assert(author(await fake.decorate("discord:1001:2001", "d:5", "104000000000000000", "new here", false)) == null);
  assert.deepEqual(fake.last("people.profile"), { person: "104000000000000000", server: "1001" });
  assert.deepEqual(
    author(await fake.decorate("discord:1001:2001", "d:6", "104000000000000000", "again", false))[0]?.text,
    "Art",
  );
  assert.deepEqual(size(fake.called_with("people.profile")), 1);
  const badge = await fake.member_in("1001", "100", "Ada", false, ["201", "202"], ["Moderator", "Members"], true, "0");
  assert.deepEqual(badge, { text: "Moderator", tone: "muted", text_colour: "#3498db" });
  fake.keep_drawings("show-roles-in-chat");
  await fake.change({ which: "all", owner: true, user_id: "before", dot: false });
  const all = author(await fake.decorate("discord:1001:2001", "d:7", "100", "hi", false));
  const texts = must(asArray(all)).map((badge) => must(asString(badge?.text)));
  assert.deepEqual(texts, ["100", "Owner", "Moderator"]);
  assert(all[2]?.text_colour == null, `Use Role Color is off`);
  fake.assert_clean();
});

test("hidden_roles_and_servers", async () => {
  const fake = await makeFake();
  await fake.decorate("discord:1001:2001", "d:1", "100", "hi", false);
  await fake.menu("toggle-role", "1001:202");
  assert(includes(must(fake.toasts.at(-1)), "Moderator is hidden"), `${inspect(fake.toasts)}`);
  assert.deepEqual(fake.storage.lists?.["1001"]?.[0]?.name, "Moderator");
  // A role of a server that isn't open: its menu names the server.
  await fake.menu("toggle-role", "1002:203");
  assert.deepEqual(fake.last("servers.details").server, "1002");
  assert.deepEqual(fake.storage.lists?.["1002"]?.[0]?.name, "Art");
  await fake.menu("toggle-role", "1002:203");
  assert(fake.storage.lists?.["1002"] == null);
  assert.deepEqual(author(await fake.decorate("discord:1001:2001", "d:2", "100", "hi", false))[0]?.text, "Members");
  const captions = sections_cover_every_setting(fake.slots["settings.page"], "show-roles-in-chat");
  assert.deepEqual(captions.slice(0, 3), ["Where", "Which roles", "How it looks"], `${inspect(captions)}`);
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "Roles hidden \u{b7} 1") &&
      includes(page, "Moderator") &&
      includes(stringify(fake.slots["settings.page"]), '"description":"Cats"'),
    `${page}`,
  );
  await fake.click("settings.page", "remove.1001.0", "");
  assert(fake.storage.lists?.["1001"] == null);
  await fake.set_widget("settings.page", "pick-role", "Art", "");
  await fake.click("settings.page", "add-role", "");
  assert.deepEqual(fake.storage.lists?.["1001"]?.[0]?.id, "203");
  await fake.change({ mode: "only" });
  assert(author(await fake.decorate("discord:1001:2001", "d:3", "100", "hi", false)) == null, `Ada has no listed role`);
  await fake.click("settings.page", "add-off", "");
  assert.deepEqual(fake.storage.off?.[0]?.id, "1001");
  await fake.change({ mode: "hide" });
  assert(author(await fake.decorate("discord:1001:2001", "d:4", "100", "hi", false)) == null, `off in this server`);
  fake.assert_clean();
});

// A failed servers.list answer is asked once, not on every event, and a setting change still works.
test("failed_server_list_is_quiet", async () => {
  const fake = await new Builder("show-roles-in-chat")
    .answer("rooms.selected", () =>
      ok({ id: "discord:1001:2001", name: "general", network: "discord", server: "1001" }),
    )
    .answer("servers.list", () => ({ error: { message: "no" } }))
    .answer("servers.details", () => ({ error: { message: "no" } }))
    .answer("people.members", () => ({ error: { message: "no" } }))
    .start();
  await fake.decorate("discord:1001:2001", "d:1", "100", "hi", false);
  await fake.change({ everyone: true });
  await fake.change({ mode: "only" });
  assert(fake.called_with("servers.list").length > 0);
  assert.deepEqual(fake.toasts, []);
  fake.assert_clean();
});

// Every manifest setting is drawn once, in a section's form under a caption
// (or, for the mode, the page's segmented control),
// and the page has no catch-all form.
function sections_cover_every_setting(page, port) {
  const manifest = must(JSON.parse(must(fs.readFileSync(path.join(folder(port), "yapfast-plugin.json"), "utf8"))));
  const keys = must(asArray(manifest.settings)).map((s) => must(asString(s.key)));
  const drawn: any[] = [];
  const captions: any[] = [];
  for (const row of must(asArray(page.rows))) {
    for (const cell of must(asArray(row?.cells))) {
      {
        const matchValue = asString(cell.kind);
        if (matchValue === "caption") {
          captions.push(must(asString(cell.text)));
        } else if (matchValue === "settings_form") {
          {
            const options = must(asArray(cell.options));
            assert(!isEmpty(options), `a form of every setting: ${cell}`);
            append(
              drawn,
              options.map((key) => must(asString(key))),
            );
          }
        } else if (
          matchValue === "setting" &&
          (asArray(cell.cells) ?? []).flat().some((c) => c.kind === "segmented" && c.id === "seg.mode")
        ) {
          {
            drawn.push("mode");
          }
        } else {
          {
          }
        }
      }
    }
  }
  const sorted = structuredClone(drawn);
  sorted.sort();
  keys.sort();
  assert.deepEqual(sorted, keys, `each setting drawn once`);
  return captions;
}
