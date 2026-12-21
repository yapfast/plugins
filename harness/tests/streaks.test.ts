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
  range,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
// Streaks in the helper: days both wrote make a badge after their name.
const DAY = 86_400_000;
// The harness's clock: 2026-01-01 00:00 UTC.
const TODAY = 1_767_225_600_000;
const ROOM = "discord:@me:77";
function message(days_ago, own) {
  return {
    id: `d:${days_ago}${own}`,
    room: ROOM,
    body: "hi",
    at: TODAY - days_ago * DAY + 3_600_000,
    author: { id: own ? "1" : "2", name: "x", own: own },
  };
}

function history() {
  let all: any[] = [];
  for (const ago of [3, 2, 1]) {
    all.push(message(ago, true));
    all.push(message(ago, false));
  }
  return all;
}

test("history_makes_a_streak_and_it_shows_on_their_messages", async () => {
  const fake = await new Builder("streaks")
    .setting("outside_dms", false)
    .answer("messages.history", () => ok(history()))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "Ada", dm: true });
  const line = await fake.decorate(ROOM, "d:1false", "2", "hello", false);
  assert.deepEqual(
    line.author,
    [{ text: "🔥 3", tone: "muted", tooltip: "3 day streak" }],
    `grey until today is done: ${line}`,
  );
  assert(
    (await fake.decorate(ROOM, "d:2false", "2", "older", false))?.author != null,
    `on every one of their messages`,
  );
  assert((await fake.decorate(ROOM, "d:1true", "1", "mine", true))?.author == null);
  assert((await fake.decorate("discord:1:2", "d:7", "2", "server", false))?.author == null);
  await fake.change({ every: false });
  assert((await fake.decorate(ROOM, "d:2false", "2", "older", false))?.author == null, `only their latest`);
  assert.deepEqual(
    (await fake.command_in("streak", {}, ROOM))?.notice?.text,
    "🔥 3 days in a row; write to each other today to keep it going",
  );
  fake.assert_clean();
});

test("new_messages_today_complete_the_day", async () => {
  const fake = await new Builder("streaks").answer("messages.history", () => ok(history())).start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "Ada", dm: true });
  for (const own of [true, false]) {
    await fake.event("message_create", ROOM, null, own, message(0, own));
  }
  assert.deepEqual((await fake.command_in("streak", {}, ROOM))?.notice?.text, "🔥 4 days in a row, and today is done");
  const quiet = await new Builder("streaks").setting("min", 5).start();
  await quiet.event("message_create", ROOM, null, false, message(0, false));
  assert((await quiet.decorate(ROOM, "d:0false", "2", "x", false))?.author == null);
  assert.deepEqual(
    (await fake.decorate(ROOM, "d:0false", "2", "x", false))?.author?.[0]?.tone,
    "warning",
    `both wrote today: its colour`,
  );
  assert.deepEqual((await quiet.command_in("streak", {}, ROOM))?.notice?.text, "No streak here yet");
});

test("their_messages_in_servers_carry_the_dm_streak_when_asked", async () => {
  const ADA = "559426966151757824";
  const history = range(1, 3 + 1)
    .toReversed()
    .flatMap((ago) =>
      [true, false].map((own) => ({
        id: `d:${ago}${own}`,
        room: ROOM,
        body: "hi",
        at: TODAY - ago * DAY + 3_600_000,
        author: { id: own ? "1" : ADA, name: own ? "me" : "Ada Lovelace-Byron of a very long name", own: own },
      })),
    );
  const fake = await new Builder("streaks").answer("messages.history", () => ok(structuredClone(history))).start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "Ada", dm: true });
  const there = await fake.decorate("discord:1:2", "d:900", ADA, "hello server", false);
  assert.deepEqual(there.author?.[0]?.text, "🔥 3", `on by default, as the original: ${there}`);
  assert((await fake.decorate("discord:1:2", "d:901", "659426966151757824", "someone else", false))?.author == null);
  const home = await fake.decorate(ROOM, "d:1false", ADA, "hello", false);
  assert.deepEqual(home.author?.[0]?.tooltip, "3 day streak", `${home}`);
  const captions = sections_cover_every_setting(fake.slots["settings.page"], "streaks");
  assert.deepEqual(captions, ["Where it shows", "Colours", "Counting"]);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  assert(includes(words(fake.slots["settings.page"]), "Elite #9b39fe"));
  fake.assert_clean();
  fake.keep_drawings("streaks");
  const off = await new Builder("streaks")
    .answer("messages.history", () => ok(history_with(ADA)))
    .setting("outside_dms", false)
    .start();
  await off.event("room_selected", ROOM, null, true, { id: ROOM, name: "Ada", dm: true });
  assert((await off.decorate("discord:1:2", "d:900", ADA, "hello server", false))?.author == null, `off when asked`);
});

function history_with(person) {
  const all = history();
  for (const message of must(asArray(all))) {
    if (message.author?.own === false) {
      message.author.id = person;
    }
  }
  return all;
}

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
