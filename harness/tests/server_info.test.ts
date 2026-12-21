import {
  Builder,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  range,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Server Info in the helper: a "Server Info" row in the server's menu and its
// header menu opens a dialog of the server's facts (servers.details); the
// rail tooltip option puts some of them on the server's tile.
const ICON = "https://cdn.discordapp.com/icons/10/abc.png";
const BANNER = "https://cdn.discordapp.com/banners/10/ban.png";
function details() {
  return {
    owner: "175928847299117063",
    created_ms: 1_709_424_000_000,
    joined_ms: 1_600_000_000_000,
    member_count: 12_345,
    banner: BANNER,
    boosts: 14,
    boost_tier: 2,
    verified: true,
    community: true,
    invites_disabled: false,
    age_restricted: false,
    mfa: true,
    text_channels: 5,
    voice_channels: 3,
    categories: 2,
    role_count: 9,
  };
}

function makeFake() {
  return new Builder("server-info")
    .server_details(details())
    .answer("servers.list", () =>
      ok([
        { id: "1500000000000000100", name: "Rustaceans", icon: ICON, muted: false },
        { id: "1500000000000000200", name: "Lovelace Fans", muted: false },
      ]),
    )
    .answer("people.get", () => ok({ id: "175928847299117063", name: "ada", display_name: "Ada" }))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }));
}

test("starts_with_no_settings_and_reads_nothing", async () => {
  const fake = await new Builder("server-info").start();
  assert(isEmpty(fake.called_with("servers.details")));
  assert(isEmpty(fake.places), `no tooltip until asked for`);
  fake.assert_clean();
});

test("both_menus_open_the_dialog_with_every_fact", async () => {
  const fake = await makeFake().start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  assert(Object.hasOwn(fake.slots, "settings.page"));
  for (const target of ["server", "server_header"]) {
    await fake.menu("info", "discord:1500000000000000100");
    const tree = structuredClone(fake.slots.dialog);
    const shown = words(tree);
    for (const want of [
      "Rustaceans",
      "Server owner",
      "Ada",
      "Created",
      "03/03/2024",
      "Joined",
      "13/09/2020",
      "14 boosts, level 2",
      "12,345",
      "5 text, 3 voice, 2 categories",
      "Roles",
      "Verified",
      "Community",
      "Two-factor for moderators",
    ]) {
      assert(includes(shown, want), `${target}: missing ${want}: ${shown}`);
    }
    const json = stringify(tree);
    assert(includes(json, "icons/10/abc.png?size=128") && includes(json, "banners/10/ban.png?size=1024"), `${json}`);
    assert(!includes(shown, "discord:"), `${shown}`);
  }
  assert.deepEqual(fake.last("servers.details").server, "1500000000000000100", `the bare id`);
  fake.keep_drawings("server-info");
  fake.assert_clean();
});

test("the_owner_link_opens_their_profile", async () => {
  const fake = await makeFake().start();
  await fake.menu("info", "discord:1500000000000000100");
  await fake.click("dialog", "owner", "");
  const opened = fake.called_with("ui.open_profile");
  assert.deepEqual(size(opened), 1, `${inspect(fake.methods())}`);
  assert.deepEqual(opened[0]?.person, "175928847299117063");
  fake.assert_clean();
});

test("every_item_and_look_setting_changes_the_dialog", async () => {
  const fake = await makeFake().start();
  await fake.menu("info", "discord:1500000000000000100");
  const off = [
    ["owner", "Server owner"],
    ["creation_date", "Created"],
    ["join_date", "Joined"],
    ["boosts", "Server boosts"],
    ["members", "Members"],
    ["channels", "Channels"],
    ["roles", "Roles"],
    ["features", "Verified"],
  ];
  for (const [key, word] of off) {
    assert(includes(words(fake.slots.dialog), word), `${key}`);
    await fake.change({ [key]: false });
    assert(!includes(words(fake.slots.dialog), word), `${key} off hides ${word}: ${words(fake.slots.dialog)}`);
    await fake.change({ [key]: true });
  }
  await fake.change({ show_banner: false, show_icon: false });
  const json = stringify(fake.slots.dialog);
  assert(!includes(json, "banners") && !includes(json, "icons/10"), `${json}`);
  assert(includes(words(fake.slots.dialog), "Rustaceans"), `the name stays`);
  await fake.change({ date_format: "dmy" });
  assert(includes(words(fake.slots.dialog), "3 Mar 2024"), `${words(fake.slots.dialog)}`);
  await fake.change({ date_format: "mdy", show_time: true });
  assert(includes(words(fake.slots.dialog), "Mar 3, 2024 00:00"), `${words(fake.slots.dialog)}`);
  await fake.change({ date_format: "iso", show_time: false });
  assert(includes(words(fake.slots.dialog), "2024-03-03"));
  fake.assert_clean();
});

test("the_dates_follow_the_computers_offset", async () => {
  const fake = await makeFake()
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: -60 }))
    .start();
  await fake.menu("info", "1500000000000000100");
  assert(includes(words(fake.slots.dialog), "02/03/2024"), `${words(fake.slots.dialog)}`);
});

test("a_server_never_opened_has_no_member_count_and_a_failed_read_is_said", async () => {
  const fake = await new Builder("server-info")
    .server_details({
      created_ms: 1_709_424_000_000,
      boosts: 0,
      boost_tier: 0,
      text_channels: 1,
      voice_channels: 0,
      categories: 0,
      role_count: 1,
    })
    .answer("servers.list", () => ok([]))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .start();
  await fake.menu("info", "discord:1500000000000000999");
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "Server 1500000000000000999") && includes(shown, "Members") && includes(shown, "-"),
    `${shown}`,
  );
  assert(includes(shown, "0 boosts, level 0") && includes(shown, "None"), `${shown}`);
  const bad = await new Builder("server-info").answer("servers.details", () => denied("not in that server")).start();
  await bad.menu("info", "1500000000000000005");
  assert(includes(words(bad.slots.dialog), "Couldn't read this server: not in that server"));
  bad.assert_clean();
  fake.assert_clean();
});

test("a_late_answer_fills_the_open_dialog", async () => {
  const fake = await new Builder("server-info").answer("servers.details", (p) => pending(stringify(p))).start();
  await fake.menu("info", "1500000000000000100");
  assert(includes(words(fake.slots.dialog), "Reading the server"));
  await fake.finish("servers.details", ok(details()));
  assert(includes(words(fake.slots.dialog), "14 boosts, level 2"));
  await fake.input({ kind: "dismissed", slot: "dialog" });
  fake.assert_clean();
});

test("the_rail_tooltip_lists_the_chosen_facts_and_goes_when_off", async () => {
  const a = "1500000000000000100";
  const fake = await makeFake().setting("rail_tooltip", true).start();
  await fake.tick("pump");
  for (const id of ["1500000000000000100", "1500000000000000200"]) {
    const mark = fake.place("server", id) ?? (() => assert.fail(`a tooltip on ${id}: ${inspect(fake.places)}`))();
    let tip = must(asString(mark?.tooltip));
    assert.deepEqual(tip, "Created: 03/03/2024\nBoosts: 14 boosts, level 2\nMembers: 12,345", `${tip}`);
  }
  await fake.change({ tip_owner: true, tip_channels: true });
  let tip = must(asString(must(fake.place("server", a)).tooltip));
  assert.deepEqual(
    tip,
    "Owner: Ada\nCreated: 03/03/2024\nBoosts: 14 boosts, level 2\nMembers: 12,345",
    `four lines at most: the fifth fact (Channels) is cut by Yapfast's limit: ${tip}`,
  );
  await fake.change({ tip_boosts: false });
  tip = must(asString(must(fake.place("server", a)).tooltip));
  assert(tip.endsWith("Channels: 8"), `${tip}`);
  await fake.change({
    tip_creation_date: false,
    tip_boosts: false,
    tip_members: false,
    tip_owner: false,
    tip_channels: false,
  });
  assert(fake.place("server", a) == null, `nothing to say, no mark`);
  await fake.change({ tip_members: true });
  assert.deepEqual(must(fake.place("server", a)).tooltip, "Members: 12,345");
  await fake.change({ rail_tooltip: false });
  assert(isEmpty(fake.places), `${inspect(fake.places)}`);
  fake.assert_clean();
});

test("a_big_list_is_read_five_at_a_time", async () => {
  const ids = range(1, 12 + 1).map((n) => ({
    id: String(1_500_000_000_000_000_000n + BigInt(n)),
    name: `S${n}`,
    muted: false,
  }));
  const fake = await new Builder("server-info")
    .setting("rail_tooltip", true)
    .server_details(details())
    .answer("servers.list", () => ok(ids))
    .start();
  assert.deepEqual(size(fake.called_with("servers.details")), 5);
  await fake.tick("pump");
  assert.deepEqual(size(fake.called_with("servers.details")), 10);
  await fake.tick("pump");
  assert.deepEqual(size(fake.called_with("servers.details")), 12);
  assert.deepEqual(size(fake.places), 12);
  fake.assert_clean();
});

test("an_owner_people_get_cannot_name_falls_back_to_the_profile", async () => {
  const fake = await makeFake()
    .answer("people.get", () => denied("not known"))
    .answer("people.profile", () => ok({ id: "175928847299117063", name: "Grace" }))
    .start();
  await fake.menu("info", "1500000000000000100");
  assert(includes(words(fake.slots.dialog), "Grace"), `${words(fake.slots.dialog)}`);
  assert.deepEqual(fake.last("people.profile").server, "1500000000000000100");
  await fake.input({ kind: "dismissed", slot: "dialog" });
  fake.assert_clean();
});

test("no_owner_lookups_while_both_owner_lines_are_off", async () => {
  const fake = await makeFake().setting("owner", false).setting("rail_tooltip", true).start();
  await fake.tick("pump");
  assert(isEmpty(fake.called_with("people.get")) && isEmpty(fake.called_with("people.profile")));
  fake.assert_clean();
});
