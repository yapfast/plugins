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
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
// Show Timeout Duration in the helper: a timed-out member of the open
// member list gets a countdown after their name on their messages, when it
// ends in the member list, and a toast from their profile's button; the
// timer reads the list again and asks the rows on screen to count down.
// 2026-01-01 00:00 UTC, the harness's clock.
const NOW = 1_767_225_600_000;
const ADA = "500000000000000005";
const BOB = "600000000000000006";
function makeFake() {
  return new Builder("show-timeout-duration")
    .answer("rooms.selected", () => ok({ id: "discord:1:2", name: "general", network: "discord", server: "1" }))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("people.members", () => {
      return ok([
        { id: ADA, name: "ada", roles: [], timed_out_until: NOW + 2 * 3_600_000 + 13 * 60_000 },
        { id: BOB, name: "bob", roles: [] },
      ]);
    });
}

test("a_timeout_counts_down_where_it_shows", async () => {
  const fake = await makeFake().start();
  assert.deepEqual(fake.last("timers.every"), { interval_ms: 60000, tag: "tick" });
  const badge = await fake.decorate("discord:1:2", "d:1", ADA, "hi", false);
  assert.deepEqual(badge, {
    author: [
      {
        text: "2h 13m timeout remaining",
        tone: "accent",
        colour: "#ed4245",
        text_colour: "#ffffff",
        tooltip: "Timed out for 2 hours 13 minutes more, until 02:13",
      },
    ],
  });
  assert((await fake.decorate("discord:1:2", "d:2", BOB, "hi", false)) == null, `not timed out`);
  assert.deepEqual(await fake.member(ADA, "ada", false, []), { text: "until 02:13", tone: "danger" });
  assert((await fake.member(BOB, "bob", false, [])) == null);
  // Each tick reads the list again and redraws the rows while anyone is timed out.
  fake.clear();
  await fake.tick("tick");
  assert.deepEqual(size(fake.called_with("people.members")), 1);
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  assert(isEmpty(fake.called_with("ui.redecorate_members")), `the same people are timed out: the badges stand`);
  // The time kept in the tooltip, written long; the member list's badges are asked again.
  fake.clear();
  await fake.change({ style: "tooltip", every: "15" });
  assert.deepEqual(fake.last("timers.every"), { interval_ms: 15000, tag: "tick" });
  assert.deepEqual(size(fake.called_with("ui.redecorate_members")), 1);
  assert.deepEqual((await fake.decorate("discord:1:2", "d:3", ADA, "hi", false))?.author?.[0]?.text, "Timed out");
  // A profile that opens gets a line when its person is timed out, for them alone.
  await fake.profile_open(ADA, "1");
  const line = words(must(fake.person_slot("profile.section", ADA), "a line for Ada"));
  assert(includes(line, "Timed out") && includes(line, "2 hours 13 minutes more, until 02:13"), `${line}`);
  assert(fake.slots["profile.section"] == null, `nothing for everyone`);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const captions = sections_cover_every_setting(fake.slots["settings.page"], "show-timeout-duration");
  assert.deepEqual(captions, ["On messages", "Member list and profiles", "Badge and countdown"]);
  fake.keep_drawings("show-timeout-duration");
  await fake.profile_open(BOB, "1");
  assert(fake.person_slot("profile.section", BOB) == null, `Bob isn't timed out`);
  assert(
    fake.calls.some((call) => call.method === "ui.clear_slot" && call.payload.person === BOB),
    `his old line is taken away`,
  );
  await fake.change({ profile: false });
  await fake.profile_open(ADA, "1");
  assert(fake.person_slot("profile.section", ADA) == null, `off: no line`);
  fake.assert_clean();
});

test("off_where_turned_off", async () => {
  const fake = await makeFake().setting("chat", false).setting("members", false).start();
  assert((await fake.decorate("discord:1:2", "d:1", ADA, "hi", false)) == null);
  assert((await fake.member(ADA, "ada", false, [])) == null);
  fake.assert_clean();
});

test("the_member_list_is_asked_again_when_who_is_timed_out_changes", async () => {
  const timed = { value: false };
  const seen = timed;
  const fake = await new Builder("show-timeout-duration")
    .answer("rooms.selected", () => ok({ id: "discord:1:2", name: "general", network: "discord", server: "1" }))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("people.members", () => {
      return seen.value
        ? ok([{ id: BOB, name: "bob", roles: [], timed_out_until: NOW + 3_600_000 }])
        : ok([{ id: BOB, name: "bob", roles: [] }]);
    })
    .start();
  assert((await fake.member(BOB, "bob", false, [])) == null);
  fake.clear();
  await fake.tick("tick");
  assert(isEmpty(fake.called_with("ui.redecorate_members")), `nothing changed`);
  timed.value = true;
  await fake.tick("tick");
  assert.deepEqual(size(fake.called_with("ui.redecorate_members")), 1, `Bob was timed out meanwhile`);
  assert.deepEqual((await fake.member(BOB, "bob", false, []))?.text, "until 01:00");
  await fake.change({ members: false });
  fake.clear();
  timed.value = false;
  await fake.tick("tick");
  assert(isEmpty(fake.called_with("ui.redecorate_members")), `the member list is off`);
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
