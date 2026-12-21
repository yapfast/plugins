import {
  Builder,
  append,
  asArray,
  asObject,
  asString,
  folder,
  http_text,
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
// Timezones in the helper: a time zone picked for someone shows beside
// their name on their messages and on their profile, and the shared list is
// read once and kept.
const ADA = "discord:175928847299117063";
const ME = "discord:175928847299117999";
const BOB = "discord:275928847299117063";
// A message sent 2016-04-30 11:18:25 UTC (its id's time).
const MESSAGE = "d:175928847299117063";
async function start() {
  return await new Builder("timezones")
    .answer("account.me", () => ok({ id: ME, name: "me" }))
    .answer("app.locale", () => ok({ locale: "en-GB", time_zone: "Europe/London", utc_offset_minutes: 0 }))
    .answer("people.get", (payload) => {
      const name = payload?.person === ADA ? "Ada" : "Bob";
      return ok({ id: payload?.person, name: name });
    })
    .answer("people.friends", () =>
      ok([
        { id: ADA, name: "Ada", avatar: "" },
        { id: BOB, name: "Bob", avatar: "" },
      ]),
    )
    .setting("twenty_four", true)
    .start();
}

test("a_picked_zone_shows_on_messages_and_profiles", async () => {
  const fake = await start();
  // The shared list is asked for at start and kept.
  const asked = fake.waiting("http.fetch");
  assert.deepEqual(asked[0]?.url, "https://timezone.creations.works/list");
  await fake.finish("http.fetch", http_text(200, '{"275928847299117063":{"username":"bob","timezone":"Asia/Tokyo"}}'));
  assert(must(asString(fake.storage.database?.data)).startsWith("275928847299117063:"));
  assert(includes(stringify(fake.slots["settings.page"]), "1 person's time zones"));
  // Nobody's zone is known for Ada yet: her messages carry nothing.
  assert((await fake.decorate("discord:1:2", MESSAGE, ADA, "hi", false))?.author == null);
  // Bob's comes from the shared list: 20:18 in Tokyo when the message was sent.
  const bob = await fake.decorate("discord:1:2", "d:175928847299117064", BOB, "yo", false);
  assert.deepEqual(bob.author?.[0]?.text, "20:18 JST", `${bob}`);
  // Her menu's Set local timezone opens the original's Timezones dialog; a search finds Berlin.
  await fake.menu("set", ADA);
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Timezones") && includes(dialog, "Select Timezone"), `${dialog}`);
  assert.deepEqual(fake.last("ui.open_dialog").subject, ADA);
  await fake.set_widget("dialog", "search", "berlin", ADA);
  const tree = stringify(fake.slots.dialog);
  assert(includes(tree, "Europe/Berlin (CE"), `${tree}`);
  await fake.set_widget("dialog", "zone", "Europe/Berlin (CET)", ADA);
  assert(includes(stringify(fake.slots.dialog), '"value":"Europe/Berlin (CE'));
  await fake.click("dialog", "save", ADA);
  assert(!Object.hasOwn(fake.slots, "dialog"), `saving closes the picker`);
  assert.deepEqual(fake.storage.zones?.["175928847299117063"]?.zone, "Europe/Berlin");
  assert(size(fake.called_with("ui.redecorate")) >= 1);
  const ada = await fake.decorate("discord:1:2", MESSAGE, ADA, "hi", false);
  assert.deepEqual(ada.author?.[0]?.text, "13:18 CEST", `${ada}`);
  assert(includes(must(asString(ada.author?.[0]?.tooltip)), "Saturday 30 April 2016"), `${ada}`);
  // A profile that opens gets its person's time, for them alone, ticking each minute.
  assert(fake.slots["profile.section"] == null, `nothing for everyone`);
  await fake.profile_open(ADA, "1");
  const section = words(must(fake.person_slot("profile.section", ADA), "Ada's section"));
  assert(includes(section, ":") && includes(section, "CE"), `${section}`);
  assert.deepEqual(fake.last("timers.every").tag, "clock");
  fake.clear();
  await fake.tick("clock");
  assert.deepEqual(size(fake.called_with("ui.set_slot")), 1, `drawn again each minute`);
  // Someone with no timezone known gets nothing, as the original.
  await fake.profile_open("42", "1");
  assert(fake.person_slot("profile.section", "42") == null);
  // The page lists her with Change and Delete; Delete forgets her zone.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Ada") && includes(stringify(fake.slots["settings.page"]), "Europe/Berlin"), `${page}`);
  const captions = sections_cover_every_setting(fake.slots["settings.page"], "timezones");
  assert.deepEqual(captions.slice(0, 3), ["Time", "Database", "More"], `${inspect(captions)}`);
  assert(includes(page, "Set a friend's timezone"), `${page}`);
  assert(includes(stringify(fake.slots["settings.page"]), '"options":["Ada","Bob"]'));
  fake.keep_drawings("timezones");
  await fake.click("settings.page", "forget.0", "");
  assert(isEmpty(must(asObject(fake.storage.zones))));
  fake.assert_clean();
});

test("own_messages_and_dms", async () => {
  const fake = await new Builder("timezones")
    .answer("account.me", () => ok({ id: ME, name: "me" }))
    .answer("app.locale", () => ok({ locale: "en-GB", time_zone: "Europe/London" }))
    .setting("recipient_in_dms", true)
    .setting("use_database", false)
    .stored("zones", {
      "175928847299117063": { zone: "America/New_York", name: "Ada" },
      "175928847299117999": { zone: "Europe/London", name: "me" },
    })
    .start();
  assert(isEmpty(fake.waiting("http.fetch")), `the shared list is off`);
  // In a server, your own message says your own time: local.
  let mine = await fake.decorate("discord:1:2", MESSAGE, ME, "hi", true);
  assert.deepEqual(mine.author?.[0]?.text, "local");
  // In a DM, once Ada wrote, your messages say her time.
  await fake.decorate("discord:@me:9", "d:175928847299117070", ADA, "hey", false);
  mine = await fake.decorate("discord:@me:9", MESSAGE, ME, "hi", true);
  assert.deepEqual(mine.author?.[0]?.text, "7:18 AM EDT", `${mine}`);
  // Times beside names can be turned off.
  await fake.change({ message_time: false });
  assert((await fake.decorate("discord:1:2", MESSAGE, ADA, "hi", false))?.author == null);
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

test("a_zone_saved_under_the_old_account_word_moves_to_the_real_id_once", async () => {
  const mine = "175928847299117999";
  const fake = await new Builder("timezones")
    .answer("account.me", () => ok({ id: mine, name: "me" }))
    .answer("app.locale", () => ok({ locale: "en-GB", time_zone: "Europe/London" }))
    .setting("use_database", false)
    .stored("zones", {
      Discord: { zone: "America/New_York", name: "me" },
      "175928847299117063": { zone: "Europe/London", name: "Ada" },
    })
    .start();
  const zones = must(asObject(fake.storage.zones));
  assert(!Object.hasOwn(zones, "Discord"), `${inspect(zones)}`);
  assert.deepEqual(zones[mine]?.zone, "America/New_York");
  assert.deepEqual(zones["175928847299117063"]?.zone, "Europe/London", `others stay`);
  fake.assert_clean();
});
