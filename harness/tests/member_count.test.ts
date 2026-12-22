import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  range,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
// member-count in the helper: the server tile gets a tooltip of the counts (total from servers.details asked by the BARE id,
// online counted from the open member list, voice from rooms.list), a menu row opens a dialog, settings change both.
const SERVER = "1500000000000000100";
async function start(settings) {
  let builder = new Builder("member-count")
    .answer("servers.list", () => ok([{ id: "1500000000000000100", name: "Hangout", muted: false }]))
    .server_details({
      member_count: 12_345,
      created_ms: 1_709_424_000_000,
      boosts: 1,
      boost_tier: 0,
      text_channels: 1,
      voice_channels: 1,
      categories: 1,
      role_count: 1,
    })
    .answer("people.members", () =>
      ok([
        { person: "1", server: SERVER, roles: [], presence: "online" },
        { person: "2", server: SERVER, roles: [], presence: "idle" },
        { person: "3", server: SERVER, roles: [], presence: "dnd" },
        { person: "4", server: SERVER, roles: [], presence: "offline" },
      ]),
    )
    .answer("rooms.list", () =>
      ok([
        {
          id: "discord:1500000000000000100:7",
          name: "Lounge",
          server: SERVER,
          voice: [
            { id: "1", name: "A" },
            { id: "2", name: "B" },
          ],
        },
        { id: "discord:1500000000000000100:8", name: "general", server: SERVER },
        {
          id: "discord:1500000000000000200:9",
          name: "elsewhere",
          server: "1500000000000000200",
          voice: [{ id: "3", name: "C" }],
        },
      ]),
    );
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

function tooltip(fake: Fake) {
  const matchedMark = fake.place("server", SERVER);
  return (matchedMark == null ? null : (asString(matchedMark?.tooltip) ?? "")) ?? "";
}

async function settle(fake: Fake) {
  for (const _ of range(0, 3)) {
    await fake.tick("pump");
  }
}

test("the_tile_tooltip_says_online_and_members", async () => {
  const fake = await start([]);
  await settle(fake);
  const words = tooltip(fake);
  assert.deepEqual(words, "3 online\n12,345 members", `${words}: idle and dnd count, offline does not`);
  assert.deepEqual(fake.last("servers.details").server, SERVER, `asked by the bare id`);
  fake.assert_clean();
});

test("the_switches_change_what_counts", async () => {
  const fake = await start([
    ["count_idle", false],
    ["count_dnd", false],
    ["tooltip_voice", true],
  ]);
  await settle(fake);
  const words = tooltip(fake);
  assert(
    words.startsWith("1 online") && includes(words, "12,345 members") && includes(words, "2 in voice"),
    `${words}`,
  );
  await fake.change({ show_total: false, number_style: "compact" });
  assert(!includes(tooltip(fake), "members"), `${tooltip(fake)}`);
  fake.assert_clean();
});

test("the_rail_badge_follows_its_choice", async () => {
  const fake = await start([
    ["rail_badge", "total"],
    ["number_style", "compact"],
  ]);
  await settle(fake);
  let mark = must(fake.place("server", SERVER), "a mark");
  assert(includes(stringify(mark?.badges), "12K"), `${mark}`);
  await fake.change({ rail_badge: "off" });
  mark = must(fake.place("server", SERVER), "a mark");
  const matchedValue = asArray(mark?.badges);
  assert(matchedValue == null || isEmpty(matchedValue), `${mark}`);
  fake.assert_clean();
});

test("the_menu_row_opens_a_dialog_of_the_counts", async () => {
  const fake = await start([]);
  await fake.menu("count", "discord:1500000000000000100");
  const shown = words(fake.slots.dialog);
  for (const want of [
    "Member count",
    "Hangout",
    "3",
    "online in this channel",
    "12,345",
    "total server members",
    "2",
    "members in voice",
  ]) {
    assert(includes(shown, want), `missing ${want}: ${shown}`);
  }
  assert(!includes(shown, "discord:"), `${shown}`);
  await fake.change({ voice_activity: false });
  assert(!includes(words(fake.slots.dialog), "in voice"));
  fake.keep_drawings("member-count");
  fake.assert_clean();
});
