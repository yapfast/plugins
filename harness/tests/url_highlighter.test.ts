import { Builder, asObject, includes, isEmpty, ok, range, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// URL Highlighter in the helper: links matching a pattern get a tooltip and
// a line under the message; the page lists patterns that can't match, tries
// an address, and picks servers and channels from the sidebar.
const SERVER = "111111111111111111";
const GENERAL = "discord:111111111111111111:222222222222222222";
const MEMES = "discord:111111111111111111:333333333333333333";
function nothing(decoration) {
  const matchedObject = asObject(decoration);
  return matchedObject == null || isEmpty(matchedObject);
}

function makeFake() {
  return new Builder("url-highlighter")
    .setting("patterns", [
      { kind: "domain", pattern: "example.com", label: "Work", colour: "#22c55e", on: true },
      { kind: "glob", pattern: "*youtu*", label: "", on: true },
      { kind: "regex", pattern: "(", label: "Broken", colour: "#f59e0b", on: true },
    ])
    .answer("rooms.list", () =>
      ok([
        { id: GENERAL, name: "general", server: SERVER, network: "discord" },
        { id: MEMES, name: "memes", server: SERVER, network: "discord" },
        { id: "discord:@me:9", name: "Ada", dm: true, network: "discord" },
      ]),
    )
    .answer("servers.list", () => ok([{ id: SERVER, name: "Fox Den", muted: false }]));
}

test("matching_links_are_pointed_out", async () => {
  const fake = await makeFake().start();
  const body = "docs at https://docs.example.com/guide and https://youtu.be/x, not https://other.org";
  let decoration = await fake.decorate(GENERAL, "d:1", "5", body, false);
  // No line under the message by default: the links themselves are coloured.
  assert(decoration?.annotation == null, `${decoration}`);
  assert.deepEqual(decoration?.tooltips, [
    { link: "https://docs.example.com/guide", text: "Matches “Work”" },
    { link: "https://youtu.be/x", text: "Matches “youtu”" },
  ]);
  // Each link's words in its pattern's colour (the original's #eb7396 for none).
  assert.deepEqual(decoration?.marks?.[1], {
    text: "https://youtu.be/x",
    style: "colour",
    colour: "#eb7396",
    tooltip: "Matches “youtu”",
  });
  assert(nothing(await fake.decorate(GENERAL, "d:2", "5", "https://other.org only", false)));
  // A masked link counts only when asked.
  assert(nothing(await fake.decorate(GENERAL, "d:3", "5", "[read this](https://example.com/a)", false)));
  await fake.change({ masked: true, list: "card", plain: true });
  decoration = await fake.decorate(GENERAL, "d:3", "5", "[read this](https://example.com/a) or example.com/b", false);
  assert.deepEqual(decoration?.tooltips?.[0]?.link, "https://example.com/a");
  assert.deepEqual(decoration?.marks?.[0], {
    text: "example.com/b",
    style: "colour",
    colour: "#22c55e",
    tooltip: "Matches “Work”",
  });
  const card = words(decoration?.tree);
  assert(includes(card, "Work") && includes(card, "example.com/a"), `${card}`);
  fake.keep_drawings("url-highlighter");
  fake.assert_clean();
});

test("the_page_tries_addresses_and_picks_where", async () => {
  const fake = await makeFake().start();
  let page = words(fake.slots["settings.page"]);
  assert(includes(page, "Row 3") && includes(page, "Never matches"), `${page}`);
  assert(includes(page, "Fox Den") && includes(page, "#general"), `${page}`);
  await fake.set_widget("settings.page", "probe", "music.youtube.com/watch", "");
  assert(includes(words(fake.slots["settings.page"]), "It matches"));
  // Leave #memes out: pick it and Add.
  await fake.set_widget("settings.page", "pick.channels", "#memes", "");
  await fake.click("settings.page", "add.channels", "");
  assert.deepEqual(fake.storage.scope?.channels, [{ id: MEMES, name: "#memes in Fox Den" }]);
  assert(nothing(await fake.decorate(MEMES, "d:1", "5", "https://example.com", false)));
  assert(!nothing(await fake.decorate(GENERAL, "d:2", "5", "https://example.com", false)));
  // The listed channel's tooltip is Discord's bare channel id, not the room id.
  page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"tooltip":"333333333333333333"') && !includes(page, '"tooltip":"discord:'), `${page}`);
  await fake.click("settings.page", "remove.channels.0", "");
  assert.deepEqual(fake.storage.scope?.channels, []);
  // Only the server, from its menu, in the allow mode.
  await fake.change({ scope: "allow" });
  assert(nothing(await fake.decorate(GENERAL, "d:4", "5", "https://example.com", false)));
  await fake.menu("allow-server", SERVER);
  assert.deepEqual(fake.storage.scope?.servers, [{ id: SERVER, name: "Fox Den" }]);
  assert(!nothing(await fake.decorate(GENERAL, "d:5", "5", "https://example.com", false)));
  await fake.change({ dms: false });
  assert(nothing(await fake.decorate("discord:@me:9", "d:6", "5", "https://example.com", false)));
  // The page's Where is a segmented control writing the setting.
  await fake.set_widget("settings.page", "where", "Everywhere except these", "");
  assert.deepEqual(fake.last("settings.set"), { key: "scope", value: "block" });
  fake.assert_clean();
});

test("a_long_server_list_is_searched", async () => {
  const rooms = range(0, 70).map((n) => ({
    id: `discord:${100 + n}:${900 + n}`,
    name: "general",
    server: `${100 + n}`,
    network: "discord",
  }));
  const servers = range(0, 70).map((n) => ({
    id: `${100 + n}`,
    name: `Server ${String(n).padStart(2, "0")}`,
    muted: false,
  }));
  const fake = await new Builder("url-highlighter")
    .answer("rooms.list", () => ok(structuredClone(rooms)))
    .answer("servers.list", () => ok(structuredClone(servers)))
    .start();
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "6 more: search to find them.") && !includes(page, "Server 69"), `${page}`);
  await fake.set_widget("settings.page", "find.servers", "server 69", "");
  await fake.click("settings.page", "add.servers", "");
  assert.deepEqual(fake.storage.scope?.servers, [{ id: "169", name: "Server 69" }]);
  fake.assert_clean();
});
