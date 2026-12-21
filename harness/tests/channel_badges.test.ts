import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  mapValue,
  must,
  ok,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// channel-badges in the helper: the open server's channels get badges (NSFW, the rules channel, a room's kind), the
// switches, labels, colours and the one-badge choice change them, and a channel that lost its badges loses its mark.
const SERVER = "1500000000000000100";
const GENERAL = "discord:1500000000000000100:1500000000000000011";
const RULES = "discord:1500000000000000100:1500000000000000012";
const LOUNGE = "discord:1500000000000000100:1500000000000000013";
const SPICY = "discord:1500000000000000100:1500000000000000014";
const OTHER = "discord:1500000000000000200:1500000000000000021";
function build() {
  return new Builder("channel-badges")
    .answer("rooms.selected", () =>
      ok({ id: "discord:1500000000000000100:1500000000000000011", name: "general", server: "1500000000000000100" }),
    )
    .answer("rooms.list", () =>
      ok([
        {
          id: "discord:1500000000000000100:1500000000000000011",
          name: "general",
          server: "1500000000000000100",
          kind: "text",
        },
        {
          id: "discord:1500000000000000100:1500000000000000012",
          name: "rules",
          server: "1500000000000000100",
          kind: "text",
        },
        {
          id: "discord:1500000000000000100:1500000000000000013",
          name: "Lounge",
          server: "1500000000000000100",
          voice: [{ id: "1", name: "A" }],
        },
        {
          id: "discord:1500000000000000100:1500000000000000014",
          name: "spicy",
          server: "1500000000000000100",
          nsfw: true,
          kind: "text",
        },
        {
          id: "discord:1500000000000000200:1500000000000000021",
          name: "elsewhere",
          server: "1500000000000000200",
          kind: "text",
        },
        { id: "discord:@me:5", name: "Ada", dm: true },
      ]),
    )
    .server_details({
      rules_channel: "1500000000000000012",
      created_ms: 1,
      boosts: 0,
      boost_tier: 0,
      text_channels: 1,
      voice_channels: 1,
      categories: 1,
      role_count: 1,
    });
}

// The last mark each room got.
function makeMarks(fake: Fake) {
  const out = Object.create(null);
  for (const mark of fake.called_with("ui.mark_row")) {
    out[must(asString(mark?.room))] = mark;
  }
  return out;
}

function words(mark) {
  return mapValue(asArray(mark?.badges), (list) => list.map((b) => asString(b.text) ?? "")) ?? [];
}

test("the_open_servers_channels_wear_their_badges", async () => {
  const fake = await build().start();
  await fake.settle();
  const marks = makeMarks(fake);
  assert.deepEqual(words(marks[GENERAL]), ["Text"]);
  assert.deepEqual(words(marks[RULES]), ["Rules", "Text"]);
  assert.deepEqual(words(marks[LOUNGE]), ["Voice"], `someone is in it`);
  assert.deepEqual(words(marks[SPICY]), ["NSFW", "Text"]);
  assert(
    includes(stringify(marks[SPICY]?.badges), "#e91e63"),
    `the original's NSFW colour to start with: ${marks[SPICY]}`,
  );
  assert(!Object.hasOwn(marks, OTHER), `another server's channel is not marked`);
  assert(
    Object.keys(marks).every((room) => !includes(room, "@me")),
    `no DM`,
  );
  assert(includes(must(asString(marks[SPICY]?.tooltip)), "This channel is marked as NSFW."), `${marks[SPICY]}`);
  assert.deepEqual(fake.last("servers.details").server, SERVER, `asked by the bare id`);
  fake.assert_clean();
});

test("a_channel_with_no_known_type_gets_no_type_badge", async () => {
  const fake = await new Builder("channel-badges")
    .answer("rooms.selected", () =>
      ok({ id: "discord:1500000000000000100:1500000000000000011", server: "1500000000000000100" }),
    )
    .answer("rooms.list", () =>
      ok([{ id: "discord:1500000000000000100:1500000000000000011", name: "general", server: "1500000000000000100" }]),
    )
    .start();
  assert(isEmpty(makeMarks(fake)), `Yapfast sends no type, so nothing is guessed: ${inspect(makeMarks(fake))}`);
});

test("the_choices_change_the_badges", async () => {
  const fake = await build().start();
  await fake.change({ one_badge: true });
  assert.deepEqual(words(makeMarks(fake)[SPICY]), ["NSFW"]);
  await fake.change({
    one_badge: false,
    show_nsfw: false,
    label_text: "Chat",
    colour_text: "#112233",
    badge_look: "tint",
  });
  const shown = makeMarks(fake);
  assert.deepEqual(words(shown[SPICY]), ["Chat"]);
  assert(includes(stringify(shown[SPICY]?.badges?.[0]), "#112233"), `${shown[SPICY]}`);
  await fake.change({ follow_theme: true });
  assert(!includes(stringify(makeMarks(fake)[SPICY]?.badges?.[0]), "#112233"), `the theme's colour`);
  fake.assert_clean();
});

test("a_badge_turned_off_everywhere_takes_the_mark_away", async () => {
  const fake = await build().start();
  await fake.change({ show_text: false, show_voice: false, show_nsfw: false, show_rules: false });
  const cleared = fake
    .called_with("ui.clear_rows")
    .map((c) => mapValue(asString(c.room), String))
    .filter((x) => x != null);
  for (const room of [GENERAL, RULES, LOUNGE, SPICY]) {
    assert(includes(cleared, room), `${room} cleared: ${inspect(cleared)}`);
  }
  fake.assert_clean();
});

test("another_server_opening_marks_its_channels", async () => {
  const fake = await build().start();
  await fake.event("room_selected", OTHER, null, false, {
    id: OTHER,
    name: "elsewhere",
    server: "1500000000000000200",
  });
  assert.deepEqual(words(makeMarks(fake)[OTHER]), ["Text"]);
  const cleared = fake
    .called_with("ui.clear_rows")
    .map((c) => mapValue(asString(c.room), String))
    .filter((x) => x != null);
  assert(includes(cleared, GENERAL), `the old server's marks go: ${inspect(cleared)}`);
});
