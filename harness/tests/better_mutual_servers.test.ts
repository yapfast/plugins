import {
  Builder,
  append,
  asArray,
  asString,
  denied,
  folder,
  includes,
  indexOf,
  isEmpty,
  must,
  ok,
  pending,
  size,
  stringify,
  test,
  words as visibleWords,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// Better Mutual Servers in the helper: the mutual servers from a person's
// menu, in a dialog, each with its icon and, once asked about in turn, its
// join date and roles. Yapfast's own profile already lists the servers, so
// the plugin draws nothing on a profile.
// The words of a tree, the muted lines under list rows' names included.
function words(tree) {
  let out = visibleWords(tree);
  function walk(v) {
    if (!v || typeof v !== "object") return;
    for (const value of Object.values(v)) walk(value);
    if (typeof v.description === "string") out += v.description + "\n";
  }
  walk(tree);
  return out;
}

const ADA = "discord:175928847299117063";
const ICON = "https://cdn.discordapp.com/icons/10/abc.png";
function makeFake() {
  return new Builder("better-mutual-servers")
    .answer("people.get", () => ok({ id: ADA, name: "Ada" }))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("servers.list", () =>
      ok([
        { id: "10", name: "Rustaceans", icon: ICON, muted: false },
        { id: "20", name: "Lovelace Fans", muted: false },
      ]),
    )
    .answer("servers.details", (payload) => {
      const roles =
        payload?.server === "10"
          ? [
              {
                id: "1",
                name: "Admin",
                colour: 0xe74c3c,
                position: 2,
                permissions: "8",
                mentionable: false,
                managed: false,
              },
            ]
          : [];
      return ok({ roles: roles, emojis: [], stickers: [] });
    })
    .answer("people.profile", (payload) =>
      (() => {
        const matchValue = asString(payload?.server);
        if (matchValue == null) {
          return ok({
            id: "1",
            name: "Ada",
            username: "ada",
            created_ms: 0,
            mutual_servers: [{ id: "10", nick: "countess" }, { id: "20" }],
          });
        } else if (matchValue === "10") {
          return ok({
            id: "1",
            name: "Ada",
            username: "ada",
            created_ms: 0,
            joined_ms: 1_709_424_000_000,
            role_names: ["Admin", "Mod", "Helper"],
          });
        } else if (matchValue != null) {
          return ok({
            id: "1",
            name: "Ada",
            username: "ada",
            created_ms: 0,
            joined_ms: 1_600_000_000_000,
            role_names: [],
          });
        }
      })(),
    );
}

test("mutual_servers_with_roles_and_join_dates_in_a_dialog", async () => {
  const fake = await makeFake().start();
  assert(
    fake.slots["profile.section"] == null,
    `no button for everyone, and no section: Yapfast's own list stands on the profile`,
  );
  // The manifest names no profile event, so no profile wakes it (the harness refuses one).
  assert(
    !includes(
      fs.readFileSync(
        path.resolve(import.meta.dir, "../../packages/better-mutual-servers/yapfast-plugin.json"),
        "utf8",
      ),
      "profile_open",
    ),
  );
  assert(isEmpty(fake.called_with("people.profile")), `nothing read until the menu is used`);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const captions = sections_cover_every_setting(fake.slots["settings.page"], "better-mutual-servers");
  assert.deepEqual(captions, ["The list", "Join dates and roles"]);
  fake.keep_drawings("better-mutual-servers");
  // Her menu's row opens the dialog; the profile, then each server in turn.
  await fake.menu("mutual", ADA);
  const asked = fake.called_with("people.profile");
  assert.deepEqual(size(asked), 3, `${inspect(asked)}`);
  assert.deepEqual(asked[1]?.server, "10");
  assert.deepEqual(asked[2]?.server, "20");
  const tree = structuredClone(fake.slots.dialog);
  const shown = words(tree);
  assert(includes(shown, "Mutual Servers with Ada"), `${shown}`);
  assert(includes(shown, "Rustaceans") && includes(shown, "Joined 3 Mar 2024"), `${shown}`);
  assert(
    !includes(shown, "countess"),
    `her nickname is in Yapfast's own Mutual Servers tab, not repeated here: ${shown}`,
  );
  assert(
    includes(shown, "Admin") && includes(shown, "Mod") && includes(shown, "+1") && !includes(shown, "\u{1f534}"),
    `${shown}`,
  );
  assert(
    includes(stringify(tree), '"kind":"swatch"') && includes(stringify(tree), "#e74c3c"),
    `a role's dot is a swatch of its colour: ${tree}`,
  );
  assert(includes(shown, "Lovelace Fans") && includes(shown, "Joined 13 Sep 2020"), `${shown}`);
  assert(includes(stringify(tree), "https://cdn.discordapp.com/icons/10/abc.png?size=64"), `the icon: ${tree}`);
  // Joined earliest first, five roles before +N.
  await fake.change({ sort: "joined", max_roles: 5 });
  const dialog = words(fake.slots.dialog);
  assert(must(indexOf(dialog, "Lovelace")) < must(indexOf(dialog, "Rustaceans")), `${dialog}`);
  assert(includes(dialog, "Helper") && !includes(dialog, "+1"), `${dialog}`);
  // Icons can go.
  await fake.change({ icons: false });
  assert(!includes(stringify(fake.slots.dialog), "discordapp"));
  fake.assert_clean();
});

test("a_late_server_list_only_renames", async () => {
  const fake = await new Builder("better-mutual-servers")
    .answer("people.get", () => ok({ id: ADA, name: "Ada" }))
    .answer("servers.list", (payload) => pending(stringify(payload)))
    .answer("people.profile", (payload) =>
      (() => {
        const matchValue = asString(payload?.server);
        if (matchValue == null) {
          return ok({ id: "1", name: "Ada", username: "ada", created_ms: 0, mutual_servers: [{ id: "10" }] });
        } else if (matchValue != null) {
          return ok({ id: "1", name: "Ada", username: "ada", created_ms: 0, role_names: [] });
        }
      })(),
    )
    .start();
  await fake.menu("mutual", ADA);
  assert(includes(words(fake.slots.dialog), "Server 10"), `the list hasn't come yet`);
  await fake.finish("servers.list", ok([{ id: "10", name: "Rustaceans", muted: false }]));
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Rustaceans") && !includes(shown, "Server 10"), `${shown}`);
  assert.deepEqual(size(fake.called_with("servers.list")), 1, `a late list is never asked for again`);
  fake.assert_clean();
});

test("a_person_with_nothing_to_share_says_so", async () => {
  const fake = await new Builder("better-mutual-servers")
    .answer("people.get", () => ok({ id: ADA, name: "Ada" }))
    .answer("servers.list", () => ok([]))
    .answer("people.profile", () => denied("not someone with mutual servers"))
    .start();
  await fake.menu("mutual", "me");
  assert(includes(words(fake.slots.dialog), "not someone with mutual servers"));
  fake.assert_clean();
});

// Every manifest setting is drawn once, in a section's form under a caption,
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
