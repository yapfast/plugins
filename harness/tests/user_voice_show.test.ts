import {
  Builder,
  asArray,
  asString,
  denied,
  includes,
  isEmpty,
  mapValue,
  must,
  noneOr,
  ok,
  pending,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// User Voice Show in the helper: people in a voice channel get an icon in the
// member list and after their name in chat, a section on their profile, and
// every setting changes what is drawn.
// Ann (you) and Bo (muted, camera) in Lounge on server 1; Cy alone in a DM call; Di in a hidden-away channel of server 2.
function rooms() {
  return [
    {
      id: "discord:1:2",
      name: "Lounge",
      network: "discord",
      server: "1",
      voice: [
        {
          id: "100000000000000010",
          name: "Ann",
          own: true,
          muted: false,
          deafened: false,
          speaking: false,
          streaming: false,
          video: false,
        },
        {
          id: "100000000000000011",
          name: "Bo",
          own: false,
          muted: true,
          deafened: false,
          speaking: false,
          streaming: false,
          video: false,
        },
        {
          id: "100000000000000013",
          name: "Ed",
          own: false,
          muted: false,
          deafened: false,
          speaking: false,
          streaming: true,
          video: false,
        },
      ],
    },
    {
      id: "discord:@me:5",
      name: "Cy",
      network: "discord",
      dm: true,
      voice: [
        {
          id: "100000000000000012",
          name: "Cy",
          own: false,
          muted: false,
          deafened: true,
          speaking: false,
          streaming: false,
          video: false,
        },
      ],
    },
    {
      id: "discord:2:3",
      name: "Quiet",
      network: "discord",
      server: "2",
      voice: [
        {
          id: "100000000000000014",
          name: "Di",
          own: false,
          muted: false,
          deafened: false,
          speaking: false,
          streaming: false,
          video: false,
        },
      ],
    },
    { id: "discord:1:9", name: "general", network: "discord", server: "1", voice: [] },
  ];
}

async function start(settings) {
  const side: { value: any[] } = { value: rooms() };
  const again = side;
  let builder = new Builder("user-voice-show")
    .answer("rooms.list", () => ok(structuredClone(again.value)))
    .answer("messages.get", (payload) => {
      const author = (asString(payload?.message) ?? "").split(".")[0] ?? "";
      return ok({ id: payload?.message, author: { id: author } });
    })
    .answer("servers.list", () =>
      ok([
        { id: "1", name: "Fox Den", muted: false },
        { id: "2", name: "Memes", muted: false },
      ]),
    );
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return [await builder.start(), side] as const;
}

async function badge(fake: Fake, id) {
  return await fake.member(id, "someone", false, []);
}

async function author(fake: Fake, room, id, own) {
  // The host names an author by display name: the plugin reads the message once (`<id>.m`) for the id.
  const message = `${id}.m`;
  await fake.decorate(room, message, id, "hi", own);
  return await fake.decorate(room, message, id, "hi", own);
}

test("start_is_quiet_and_asks_the_sidebar", async () => {
  const [fake] = await start([]);
  assert(fake.has("servers.read") && fake.has("voice.read") && fake.has("people.read"));
  assert(!fake.has("messages.send"), `it sends nothing (messages.read is for the author id of a row)`);
  assert(!isEmpty(fake.called_with("rooms.list")) && !isEmpty(fake.called_with("servers.list")));
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices));
  const page = stringify(fake.slots["settings.page"]);
  for (const key of [
    "profile",
    "members",
    "messages",
    "private_calls",
    "own",
    "words",
    "status_icons",
    "live",
    "tone",
    "current_channel_colour",
    "tone_here",
    "badge_look",
    "profile_people",
    "ignore_menus",
    "refresh",
    "show_time",
    "time_profile",
    "time_messages",
    "time_members",
    "time_format",
    "time_unknown",
  ]) {
    assert(includes(page, `\"${key}\"`), `${key} isn't on the page`);
  }
  assert(includes(page, "scope.mode"), `the servers and channels picker is there`);
  fake.assert_clean();
});

test("the_member_list_gets_an_icon_by_what_they_are_doing", async () => {
  let [fake] = await start([]);
  // Ann is in the channel, so the others there are in your channel: green.
  const bo = await badge(fake, "discord:100000000000000011");
  assert.deepEqual([asString(bo.icon), asString(bo.tone), asString(bo.look)], ["mic-off", "success", "plain"], `${bo}`);
  assert(
    noneOr(bo.text, (text) => text === ""),
    `icon alone`,
  );
  const cy = await badge(fake, "100000000000000012");
  assert.deepEqual(
    [asString(cy.icon), asString(cy.tone)],
    ["volume-off", "muted"],
    `a DM call isn't your channel: ${cy}`,
  );
  const ed = await badge(fake, "100000000000000013");
  assert.deepEqual([asString(ed.text), asString(ed.tone), asString(ed.look)], ["LIVE", "danger", "solid"], `${ed}`);
  assert((await badge(fake, "100000000000000099")) == null, `nobody in voice`);
  assert((await badge(fake, "discord:100000000000000015")) == null);
  fake.assert_clean();
});

test("author_line_icon_has_a_tooltip", async () => {
  let [fake] = await start([]);
  const bo = await author(fake, "discord:1:9", "100000000000000011", false);
  const one = bo.author?.[0];
  assert.deepEqual([asString(one.icon), asString(one.tone)], ["mic-off", "success"], `${bo}`);
  const tip = must(asString(one.tooltip));
  assert(
    includes(tip, "In a Voice Channel: Fox Den \u{b7} Lounge") &&
      includes(tip, "muted") &&
      includes(tip, "With Ann and Ed"),
    `${tip}`,
  );
  const cy = await author(fake, "discord:1:9", "100000000000000012", false);
  assert(must(asString(cy.author?.[0]?.tooltip)).startsWith("In a Call: Cy"), `${cy}`);
  assert((await author(fake, "discord:1:9", "100000000000000099", false)) == null);
  // Yourself: shown unless the setting says not.
  assert((await author(fake, "discord:1:9", "100000000000000010", true))?.author != null);
  await fake.change({ own: false });
  assert((await author(fake, "discord:1:9", "100000000000000010", true)) == null, `your own icon is off`);
  assert((await author(fake, "discord:1:9", "100000000000000011", false))?.author != null, `others still show`);
  fake.assert_clean();
});

test("where_to_show_switches", async () => {
  let [fake] = await start([]);
  await fake.change({ members: false });
  assert((await badge(fake, "100000000000000011")) == null, `member list off`);
  assert((await author(fake, "discord:1:9", "100000000000000011", false))?.author != null, `messages still on`);
  await fake.change({ members: true, messages: false });
  assert((await author(fake, "discord:1:9", "100000000000000011", false)) == null, `messages off`);
  assert(!((await badge(fake, "100000000000000011")) == null));
  await fake.change({ private_calls: false });
  assert(
    (await badge(fake, "100000000000000012")) == null &&
      (await author(fake, "discord:1:9", "100000000000000012", false)) == null,
    `DM and group calls off`,
  );
  assert(!((await badge(fake, "100000000000000011")) == null), `a server's channel stays`);
  fake.assert_clean();
});

test("look_settings", async () => {
  let [fake] = await start([]);
  await fake.change({ status_icons: false });
  assert.deepEqual((await badge(fake, "100000000000000011"))?.icon, "volume", `no status icons: the speaker`);
  await fake.change({ status_icons: true, live: false });
  const ed = await badge(fake, "100000000000000013");
  assert.deepEqual(ed.icon, "volume");
  assert.notDeepEqual(ed.text, "LIVE");
  await fake.change({ live: true, tone: "accent", current_channel_colour: false });
  assert.deepEqual(
    (await badge(fake, "100000000000000011"))?.tone,
    "accent",
    `no colour for your own channel: the plain tone`,
  );
  await fake.change({ current_channel_colour: true, tone_here: "warning" });
  assert.deepEqual((await badge(fake, "100000000000000011"))?.tone, "warning");
  await fake.change({ tone_here: "success", badge_look: "tint" });
  assert.deepEqual((await badge(fake, "100000000000000011"))?.look, "tint");
  await fake.change({ badge_look: "solid", words: "channel" });
  const bo = await badge(fake, "100000000000000011");
  assert.deepEqual([asString(bo.look), asString(bo.text)], ["solid", "Lounge"], `${bo}`);
  await fake.change({ words: "server" });
  assert.deepEqual(
    (await badge(fake, "100000000000000011"))?.text,
    Array.from("Fox Den \u{b7} Lounge").slice(0, 16).join(""),
  );
  const author_badge = await author(fake, "discord:1:9", "100000000000000011", false);
  assert.deepEqual(author_badge.author?.[0]?.text, "Fox Den \u{b7} Lounge", `${author_badge}`);
  fake.assert_clean();
});

test("a_channel_that_is_not_yours_is_not_green", async () => {
  let [fake, side] = await start([]);
  // Ann leaves; Bo isn't in your channel any more.
  side.value = (() => {
    const now = rooms();
    must(asArray(now[0]?.voice)).shift();
    return now;
  })();
  await fake.tick("poll");
  assert.deepEqual((await badge(fake, "100000000000000011"))?.tone, "muted");
  // A call event names your channel: green again, with no new read needed to know.
  await fake.event("voice_state", null, null, true, {
    room: "discord:1:2",
    name: "Lounge",
    phase: "connected",
    people: [],
  });
  assert.deepEqual((await badge(fake, "100000000000000011"))?.tone, "success");
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  assert.deepEqual((await badge(fake, "100000000000000011"))?.tone, "muted", `the call ended`);
  fake.assert_clean();
});

test("a_mute_in_your_call_does_not_redraw_everything", async () => {
  let [fake] = await start([]);
  // Joining a call changes which channel is yours: everything is drawn again.
  fake.clear();
  await fake.event("voice_state", null, null, true, {
    room: "discord:1:2",
    name: "Lounge",
    phase: "connected",
    people: [],
  });
  assert(
    !isEmpty(fake.called_with("ui.redecorate")) && !isEmpty(fake.called_with("ui.redecorate_members")),
    `the call changed`,
  );
  // A mute, a camera or someone arriving in the same call: the sidebar is the same, nothing is redrawn.
  fake.clear();
  await fake.event("voice_state", null, null, true, {
    room: "discord:1:2",
    name: "Lounge",
    phase: "connected",
    people: [{ id: "x", muted: true }],
  });
  await fake.event("voice_state", null, null, true, {
    room: "discord:1:2",
    name: "Lounge",
    phase: "connected",
    people: [{ id: "x", video: true }],
  });
  assert(
    isEmpty(fake.called_with("ui.redecorate")) && isEmpty(fake.called_with("ui.redecorate_members")),
    `nothing moved: ${inspect(fake.methods())}`,
  );
  assert(
    fake.called_with("rooms.list").every((call) => Bun.deepEquals(call, {})),
    `no limit sent: ${inspect(fake.called_with("rooms.list"))}`,
  );
  // Leaving it is a change again.
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  assert(!isEmpty(fake.called_with("ui.redecorate_members")), `the call ended`);
  fake.assert_clean();
});

test("a_change_in_who_is_where_asks_again", async () => {
  let [fake, side] = await start([]);
  fake.clear();
  await fake.tick("poll");
  assert(
    isEmpty(fake.called_with("ui.redecorate")) && isEmpty(fake.called_with("ui.redecorate_members")),
    `nothing changed, nothing redrawn`,
  );
  side.value = [{ id: "discord:1:2", name: "Lounge", server: "1", voice: [{ id: "100000000000000077", name: "Zed" }] }];
  await fake.tick("poll");
  assert(!isEmpty(fake.called_with("ui.redecorate")) && !isEmpty(fake.called_with("ui.redecorate_members")));
  assert(!((await badge(fake, "100000000000000077")) == null));
  assert((await badge(fake, "100000000000000011")) == null, `Bo left`);
  fake.assert_clean();
});

test("a_late_or_failed_read_is_quiet", async () => {
  const fake = await new Builder("user-voice-show")
    .answer("rooms.list", () => pending("later"))
    .answer("servers.list", () => denied("no"))
    .start();
  assert((await badge(fake, "100000000000000011")) == null);
  await fake.finish("rooms.list", ok(rooms()));
  assert(!((await badge(fake, "100000000000000011")) == null), `the late answer arrived`);
  await fake.tick("poll");
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices));
  // A broken answer changes nothing.
  await fake.finish("rooms.list", ok("nonsense"));
  assert((await badge(fake, "100000000000000011")) == null, `an answer with no rooms means nobody is in voice`);
  fake.assert_clean();
});

test("the_profile_names_the_channel", async () => {
  let [fake, side] = await start([]);
  await fake.profile_open("discord:100000000000000011", "1");
  const section = structuredClone(
    must(fake.person_slot("profile.section", "discord:100000000000000011"), "a section for Bo"),
  );
  const text = words(section);
  for (const want of ["In a Voice Channel", "Lounge", "Fox Den", "Muted", "With Ann and Ed", "View Channel"]) {
    assert(includes(text, want), `${want} missing: ${text}`);
  }
  assert(includes(stringify(section), "mic-off"), `the status icon leads the channel`);
  assert(!includes(text, "#Lounge"), `a voice channel has no hash: ${text}`);
  // Nobody in voice: no section.
  await fake.profile_open("discord:100000000000000099", null);
  assert(fake.person_slot("profile.section", "discord:100000000000000099") == null);
  assert(fake.slots["profile.section"] == null, `never drawn for everyone`);
  // The DM call.
  await fake.profile_open("100000000000000012", null);
  const dm = words(must(fake.person_slot("profile.section", "100000000000000012")));
  assert(includes(dm, "In a Call") && includes(dm, "View Call") && includes(dm, "Deafened"), `${dm}`);
  // The button opens the channel.
  await fake.click("profile.section", "view.1:2", "discord:100000000000000011");
  assert.deepEqual(fake.last("discord.open_room"), { room: "discord:1:2" });
  // Bo leaves while the card is open: the section goes.
  side.value = [];
  await fake.tick("poll");
  assert(fake.person_slot("profile.section", "discord:100000000000000011") == null, `Bo left`);
  fake.assert_clean();
});

test("profile_settings", async () => {
  let [fake] = await start([]);
  await fake.change({ profile_people: 1 });
  await fake.profile_open("discord:100000000000000011", "1");
  assert(
    includes(words(must(fake.person_slot("profile.section", "discord:100000000000000011"))), "With Ann and 1 more"),
  );
  await fake.change({ profile_people: 0 });
  assert(
    !includes(words(must(fake.person_slot("profile.section", "discord:100000000000000011"))), "With "),
    `no names`,
  );
  await fake.change({ profile: false });
  assert(fake.person_slot("profile.section", "discord:100000000000000011") == null, `the section is off`);
  await fake.profile_open("discord:100000000000000011", "1");
  assert(fake.person_slot("profile.section", "discord:100000000000000011") == null);
  fake.assert_clean();
});

test("the_menu_goes_to_their_channel", async () => {
  let [fake] = await start([]);
  await fake.menu("goto", "discord:100000000000000011");
  assert.deepEqual(fake.last("discord.open_room"), { room: "discord:1:2" });
  fake.clear();
  await fake.menu("goto", "100000000000000099");
  assert(isEmpty(fake.called_with("discord.open_room")));
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "They aren't in a voice channel");
  fake.assert_clean();
});

test("ignoring_channels_and_servers", async () => {
  let [fake] = await start([]);
  // The channel's menu adds it to the list: nobody there shows now.
  await fake.menu("ignore_channel", "discord:1:2");
  assert.deepEqual(fake.storage.scope?.channels?.[0]?.id, "discord:1:2");
  assert(
    (await badge(fake, "100000000000000011")) == null &&
      (await author(fake, "discord:1:9", "100000000000000011", false)) == null,
  );
  assert(!((await badge(fake, "100000000000000014")) == null), `other channels stay`);
  assert(includes(must(fake.toasts.at(-1)), "ignored"), `${inspect(fake.toasts)}`);
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "#Lounge"), `the list names it: ${page}`);
  // Again takes it off.
  await fake.menu("ignore_channel", "discord:1:2");
  assert(!((await badge(fake, "100000000000000011")) == null));
  assert(includes(must(fake.toasts.at(-1)), "shows"));
  // A whole server.
  await fake.menu("ignore_server", "2");
  assert.deepEqual(fake.storage.scope?.servers?.[0], { id: "2", name: "Memes" });
  assert((await badge(fake, "100000000000000014")) == null && !((await badge(fake, "100000000000000011")) == null));
  // Only in listed places.
  await fake.set_widget("settings.page", "scope.mode", "Only in these", "");
  assert((await badge(fake, "100000000000000011")) == null, `an only-list with nothing else covers nothing`);
  assert(!((await badge(fake, "100000000000000014")) == null), `server 2 is the one listed`);
  fake.assert_clean();
});

test("the_menu_rows_follow_their_setting_and_the_pace_is_kept", async () => {
  let [fake] = await start([["refresh", "60"]]);
  const menus = structuredClone(must(asArray(fake.manifest.menus)));
  assert.deepEqual(menus.filter((row) => row?.when?.setting?.setting === "ignore_menus").length, 2);
  assert(
    fake.called_with("timers.every").some((call) => includes(stringify(call), "60000")),
    `${inspect(fake.methods())}`,
  );
  await fake.change({ refresh: "10" });
  assert(
    fake.called_with("timers.every").some((call) => includes(stringify(call), "10000")),
    `re-armed at the new pace`,
  );
  fake.assert_clean();
});

// Zed arrives in Lounge a minute and a half after the first look.
async function zed_joins(fake: Fake, side) {
  const now = rooms();
  must(asArray(now[0]?.voice)).push({
    id: "100000000000000077",
    name: "Zed",
    own: false,
    muted: false,
    deafened: false,
    speaking: false,
    streaming: false,
    video: false,
  });
  side.value = now;
  fake.clock_ms += 20_000;
  await fake.tick("poll");
}

const ZED = "discord:100000000000000077";
const BO = "discord:100000000000000011";
test("time_in_voice_is_told_for_arrivals_only", async () => {
  let [fake, side] = await start([]);
  await zed_joins(fake, side);
  fake.clock_ms += 12 * 60_000;
  await fake.tick("poll");
  let tip = must(asString((await author(fake, "discord:1:9", "100000000000000077", false))?.author?.[0]?.tooltip));
  assert(tip.startsWith("In a Voice Channel: Fox Den \u{b7} Lounge") && tip.endsWith(". In voice for 12m"), `${tip}`);
  // Bo was there at the first look: no time, as in the PR.
  const bo = must(asString((await author(fake, "discord:1:9", "100000000000000011", false))?.author?.[0]?.tooltip));
  assert(!includes(bo, "In voice for"), `${bo}`);
  await fake.profile_open(ZED, "1");
  const text = words(must(fake.person_slot("profile.section", ZED)));
  assert(includes(text, "In voice for 12m"), `${text}`);
  assert(includes(stringify(must(fake.person_slot("profile.section", ZED))), "clock"), `native clock icon`);
  await fake.profile_open(BO, "1");
  assert(!includes(words(must(fake.person_slot("profile.section", BO))), "In voice for"));
  // The member list says nothing of it unless asked.
  assert(noneOr((await badge(fake, "100000000000000077"))?.text, (t) => t === ""));
  fake.assert_clean();
});

test("time_settings_change_what_is_drawn", async () => {
  let [fake, side] = await start([]);
  await zed_joins(fake, side);
  fake.clock_ms += 65 * 60_000;
  await fake.tick("poll");
  await fake.change({ time_members: true });
  assert.deepEqual((await badge(fake, "100000000000000077"))?.text, "1h 05m");
  await fake.change({ time_format: "words" });
  assert.deepEqual((await badge(fake, "100000000000000077"))?.text, "1 hour 5 minutes");
  await fake.change({ time_format: "clock", words: "channel" });
  assert.deepEqual((await badge(fake, "100000000000000077"))?.text, "Lounge \u{b7} 1:05");
  await fake.profile_open(ZED, "1");
  assert(includes(words(must(fake.person_slot("profile.section", ZED))), "In voice for 1:05"));
  // LIVE keeps its word.
  assert.deepEqual((await badge(fake, "100000000000000013"))?.text, "LIVE");
  // Each surface has its own switch.
  await fake.change({ time_members: false, time_messages: false, time_format: "yapfast" });
  assert(
    !includes(
      must(asString((await author(fake, "discord:1:9", "100000000000000077", false))?.author?.[0]?.tooltip)),
      "In voice for",
    ),
  );
  await fake.change({ time_profile: false });
  await fake.profile_open(ZED, "1");
  assert(!includes(words(must(fake.person_slot("profile.section", ZED))), "In voice for"));
  // The master switch.
  await fake.change({ time_profile: true, time_messages: true, show_time: false });
  assert(
    !includes(
      must(asString((await author(fake, "discord:1:9", "100000000000000077", false))?.author?.[0]?.tooltip)),
      "In voice for",
    ),
  );
  fake.assert_clean();
});

test("people_already_there_can_be_counted_from_the_first_look", async () => {
  let [fake] = await start([["time_unknown", true]]);
  fake.clock_ms += 5 * 60_000;
  await fake.tick("poll");
  const tip = must(asString((await author(fake, "discord:1:9", "100000000000000011", false))?.author?.[0]?.tooltip));
  assert(tip.endsWith(". In voice for at least 5m"), `${tip}`);
  await fake.change({ time_members: true });
  assert.deepEqual((await badge(fake, "100000000000000011"))?.text, "5m+");
  fake.assert_clean();
});

test("a_move_or_a_return_starts_the_time_again_and_a_leave_ends_it", async () => {
  let [fake, side] = await start([]);
  await zed_joins(fake, side);
  fake.clock_ms += 10 * 60_000;
  // Zed moves to Quiet.
  const now = rooms();
  must(asArray(now[2]?.voice)).push({ id: "100000000000000077", name: "Zed" });
  side.value = now;
  await fake.tick("poll");
  assert(
    must(asString((await author(fake, "discord:1:9", "100000000000000077", false))?.author?.[0]?.tooltip)).endsWith(
      "In voice for <1m",
    ),
  );
  // Zed leaves.
  side.value = rooms();
  await fake.tick("poll");
  assert((await author(fake, "discord:1:9", "100000000000000077", false)) == null);
  fake.assert_clean();
});

test("a_time_is_drawn_again_each_minute_and_not_each_read", async () => {
  let [fake, side] = await start([]);
  await zed_joins(fake, side);
  fake.clear();
  await fake.tick("poll");
  assert(isEmpty(fake.called_with("ui.redecorate")), `same minute, same sidebar: nothing drawn`);
  fake.clock_ms += 61_000;
  await fake.tick("poll");
  assert(!isEmpty(fake.called_with("ui.redecorate")), `a minute on`);
  await fake.change({ show_time: false });
  fake.clear();
  fake.clock_ms += 120_000;
  await fake.tick("poll");
  assert(isEmpty(fake.called_with("ui.redecorate")), `no time shown: no timed redraw`);
  fake.assert_clean();
});

// One run that draws everything for the review's pictures: the member list's
// icons, the author line's, a profile section and the settings page.
test("drawings_for_the_review", async () => {
  let [fake, side] = await start([["words", "channel"]]);
  for (const id of ["100000000000000011", "100000000000000012", "100000000000000013"]) {
    assert(!((await badge(fake, id)) == null));
  }
  assert((await author(fake, "discord:1:9", "100000000000000011", false))?.author != null);
  await fake.profile_open("discord:100000000000000011", "1");
  assert(fake.person_slot("profile.section", "discord:100000000000000011") != null);
  await zed_joins(fake, side);
  fake.clock_ms += 12 * 60_000;
  await fake.tick("poll");
  await fake.change({ time_members: true });
  assert(!((await badge(fake, "100000000000000077")) == null));
  await fake.profile_open(ZED, "1");
  fake.keep_drawings("user-voice-show");
  fake.assert_clean();
});

test("live_after_a_name_in_chat_is_sent_as_accent", async () => {
  let [fake] = await start([]);
  // The member list's LIVE is danger; an author badge can't take it, so the tone drawn is accent.
  const live = await author(fake, "discord:1:9", "100000000000000013", false);
  assert.deepEqual(live.author?.[0]?.text, "LIVE", `${live}`);
  assert.deepEqual(live.author?.[0]?.tone, "accent", `${live}`);
  fake.assert_clean();
});
