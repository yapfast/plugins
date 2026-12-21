import {
  Builder,
  append,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  range,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Call Timer in the helper: each person's time in a voice channel is a badge on
// their own row under the channel (`ui.mark_row` with `person`), in every server
// voice channel the sidebar lists, re-sent only when its words changed and taken
// away when they leave. Your own row is never badged (the voice dock has your time).
const T0 = 1_767_225_600_000;
const LOUNGE = "discord:1500000000000000100:1500000000000000009";
const GAMING = "discord:1500000000000000100:1500000000000000010";
const OTHER_SERVER = "discord:1500000000000000200:1500000000000000020";
const DM_CALL = "discord:@me:1500000000000000030";
function who(id, own) {
  return {
    id: id,
    name: `P${id}`,
    own: own,
    muted: false,
    deafened: false,
    server_muted: false,
    speaking: false,
    streaming: false,
    video: false,
  };
}

function room(id, people) {
  return {
    id: id,
    name: "Lounge",
    network: "discord",
    server: "1500000000000000100",
    dm: false,
    kind: "voice",
    voice: people,
  };
}

async function makeFake(rooms) {
  return await new Builder("call-timer")
    .answer("rooms.list", () => ok(rooms))
    .setting("show_without_hover", true)
    .setting("show_seconds", true)
    .start();
}

function marks(fake: Fake) {
  return fake.called_with("ui.mark_row");
}

function text_of(mark) {
  return asString(mark?.badges?.[0]?.text) ?? "";
}

async function join(fake: Fake, room, person) {
  await fake.event("voice_join", room, person, false, { person: person, name: "Someone", room: room });
}

async function leave(fake: Fake, room, person) {
  await fake.event("voice_leave", room, person, false, { person: person, room: room });
}

test("nobody_in_a_voice_channel_marks_nothing_and_ticks_nothing", async () => {
  const fake = await makeFake([room(LOUNGE, [])]);
  assert(isEmpty(marks(fake)));
  assert(isEmpty(fake.called_with("timers.every")), `no tick for nothing to time`);
  assert(!Object.hasOwn(fake.slots, "account.panel"), `nothing over the account any more`);
  fake.assert_clean();
});

test("people_already_in_voice_channels_are_timed_from_the_start_and_you_are_not", async () => {
  const fake = await makeFake([room(LOUNGE, [who("2", false), who("1", true)]), room(GAMING, [who("3", false)])]);
  const first = marks(fake);
  const on = first.map((m) => [must(asString(m.room)), must(asString(m.person))]);
  assert(includes(on, [LOUNGE, "2"]) && includes(on, [GAMING, "3"]), `${inspect(on)}`);
  assert(!on.some(([, person]) => person === "1"), `your own row is the dock's: ${inspect(on)}`);
  assert(
    first.every((m) => text_of(m) === "00:00"),
    `${inspect(first)}`,
  );
  assert.deepEqual(fake.called_with("timers.every")[0]?.interval_ms, 1000);
  fake.clock_ms += 65_000;
  await fake.tick("tick");
  const later = marks(fake);
  assert(
    later.some((m) => m.person === "2" && text_of(m) === "01:05"),
    `${inspect(later)}`,
  );
  fake.assert_clean();
});

test("someone_joining_any_channel_gets_a_badge_and_leaving_takes_it_away", async () => {
  const fake = await makeFake([]);
  fake.clock_ms = T0;
  await join(fake, OTHER_SERVER, "7");
  const one = marks(fake);
  assert.deepEqual(
    [asString(one[0]?.room), asString(one[0]?.person)],
    [OTHER_SERVER, "7"],
    `a channel of another server too: ${inspect(one)}`,
  );
  fake.clock_ms = T0 + 125_000;
  await fake.tick("tick");
  assert.deepEqual(text_of(must(marks(fake).at(-1))), "02:05", `${inspect(marks(fake))}`);
  await leave(fake, OTHER_SERVER, "7");
  const gone = marks(fake);
  const last = must(gone.at(-1));
  assert.deepEqual(
    [asString(last.person), last.badges == null],
    ["7", true],
    `a mark of nothing takes it away: ${last}`,
  );
  const calls = size(marks(fake));
  fake.clock_ms += 5_000;
  await fake.tick("tick");
  assert.deepEqual(size(marks(fake)), calls, `no one left to time`);
  assert(!isEmpty(fake.called_with("timers.cancel")), `no tick runs for an empty list`);
  fake.assert_clean();
});

test("moving_channels_starts_the_time_again_in_the_new_one", async () => {
  const fake = await makeFake([]);
  fake.clock_ms = T0;
  await join(fake, LOUNGE, "2");
  fake.clock_ms = T0 + 60_000;
  await fake.tick("tick");
  await leave(fake, LOUNGE, "2");
  await join(fake, GAMING, "2");
  const moved = marks(fake);
  const last = must(moved.at(-1));
  assert.deepEqual([asString(last.room), asString(text_of(last))], [GAMING, "00:00"], `${inspect(moved)}`);
  fake.assert_clean();
});

test("dm_calls_and_your_own_comings_and_goings_are_not_timed", async () => {
  const fake = await makeFake([]);
  await join(fake, DM_CALL, "2");
  await fake.event("voice_join", LOUNGE, "1", true, { person: "1", name: "Me", room: LOUNGE });
  assert(
    isEmpty(marks(fake)),
    `the original times server voice channels, and your row is the dock's: ${inspect(marks(fake))}`,
  );
  fake.assert_clean();
});

test("only_rows_whose_words_changed_are_marked_again", async () => {
  // Without seconds a time changes once a minute: a tick in between sends nothing.
  const fake = await new Builder("call-timer")
    .answer("rooms.list", () => ok([room(LOUNGE, [who("2", false), who("3", false)])]))
    .setting("show_without_hover", true)
    .start();
  assert.deepEqual(fake.called_with("timers.every")[0]?.interval_ms, 5000, `no second to show, so no tick each second`);
  const start = size(marks(fake));
  assert.deepEqual(start, 2);
  fake.clock_ms += 20_000;
  await fake.tick("tick");
  assert.deepEqual(size(marks(fake)), start, `00:00 is still 00:00`);
  fake.clock_ms += 45_000;
  await fake.tick("tick");
  assert.deepEqual(size(marks(fake)), start + 2, `a minute passed for both`);
  assert(
    marks(fake)
      .slice(start)
      .every((m) => text_of(m) === "00:01"),
  );
  fake.assert_clean();
});

test("the_settings_change_every_badge", async () => {
  const fake = await makeFake([room(LOUNGE, [who("2", false)])]);
  fake.clock_ms += 5 * 60_000 + 3_000;
  await fake.tick("tick");
  assert.deepEqual(text_of(must(marks(fake).at(-1))), "05:03");
  await fake.change({ format: "human" });
  assert.deepEqual(text_of(must(marks(fake).at(-1))), "5m 3s", `${inspect(marks(fake).at(-1))}`);
  // Off: a clock on the row and the time on hover.
  await fake.change({ show_without_hover: false });
  const badge = structuredClone(must(marks(fake).at(-1)).badges?.[0]);
  assert.deepEqual(
    [asString(badge?.icon), asString(badge?.tooltip), asString(badge?.text) ?? ""],
    ["clock", "5m 3s", ""],
    `${badge}`,
  );
  await fake.change({ show_without_hover: true, show_seconds: false, format: "stopwatch" });
  assert.deepEqual(text_of(must(marks(fake).at(-1))), "00:05", `to the minute`);
  assert.deepEqual(must(fake.called_with("timers.every").at(-1)).interval_ms, 5000);
  fake.assert_clean();
});

test("a_long_busy_list_is_marked_in_turns_under_yapfasts_call_limit", async () => {
  const people = range(0, 1500).map((n) => who(`${1000 + n}`, false));
  const fake = await makeFake([room(LOUNGE, people)]);
  const before = size(marks(fake));
  assert(before <= 500, `${before} marks at the start, Yapfast takes 1024 calls a second`);
  fake.clock_ms += 1_000;
  await fake.tick("tick");
  const sent = size(marks(fake)) - before;
  assert(sent <= 500, `${sent} marks in one tick, Yapfast takes 1024 calls a second`);
  // The production worker enforces its per-second budget with a real clock.
  await Bun.sleep(1000);
  await fake.tick("tick");
  assert(size(marks(fake)) - before > sent, `the rest follow on the next tick`);
  fake.assert_clean();
});

test("the_settings_are_only_the_peoples_times", async () => {
  const fake = await new Builder("call-timer").answer("rooms.list", () => ok([])).start();
  let keys = must(asArray(fake.manifest.settings)).map((s) => must(asString(s.key)));
  keys.sort();
  assert.deepEqual(
    keys,
    ["format", "show_seconds", "show_without_hover"],
    `no own-time settings: the voice dock has that`,
  );
});

test("the_page_groups_every_setting_once", async () => {
  const fake = await new Builder("call-timer").answer("rooms.list", () => ok([])).start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = fake.slots["settings.page"];
  const keys = must(asArray(fake.manifest.settings)).map((s) => must(asString(s.key)));
  const drawn: string[] = [],
    captions: string[] = [];
  for (const row of must(asArray(page.rows))) {
    for (const cell of must(asArray(row?.cells))) {
      {
        const matchValue = asString(cell.kind);
        if (matchValue === "caption") {
          captions.push(must(asString(cell.text)));
        } else if (matchValue === "settings_form") {
          append(
            drawn,
            must(asArray(cell.options)).map((k) => must(asString(k))),
          );
        } else {
          {
          }
        }
      }
    }
  }
  drawn.sort();
  keys.sort();
  assert.deepEqual(drawn, keys, `each setting drawn once`);
  assert.deepEqual(captions, ["Format", "Everyone in a voice channel"]);
  fake.assert_clean();
});

test("real_ids_the_room_and_person_go_to_the_row_as_the_sidebar_names_them", async () => {
  const room_id = real.room(real.GUILD, real.CHANNEL);
  const fake = await makeFake([]);
  await fake.event("voice_join", room_id, real.ALICE, false, { person: real.ALICE, name: "Alice", room: room_id });
  const mark = must(marks(fake).pop());
  assert.deepEqual([asString(mark?.room), asString(mark?.person)], [asString(room_id), real.ALICE], `${mark}`);
  assert(!includes(stringify(mark), "discord:") || must(asString(mark?.room)).startsWith("discord:"), `${mark}`);
  fake.assert_clean();
});
