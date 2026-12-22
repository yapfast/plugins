import { Builder, includes, ok, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Keyword Notify with real shapes: live `body` is Discord's raw text (`<@id>`, `<:e:id>`, `<t:..>`),
// the person reads the toast and the system notification, so they must read as words; the
// open room may never have been announced to the plugin; lists compare bare ids.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

async function start(extra) {
  let b = new Builder("keyword-notify")
    .setting("keywords", [
      { find: "party", ignore_case: true, bots: true, only_in: "", never_in: "", priority: "blacklist" },
    ])
    .answer("rooms.get", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .answer("servers.list", () => ok([{ id: real.GUILD, name: "The Hangout" }]));
  for (const [k, v] of extra) {
    b = b.setting(k, structuredClone(v));
  }
  return await b.start();
}

async function arrive(fake: Fake, parts) {
  const view = real.message(room(), real.MESSAGE, real.ALICE, "Alice", parts);
  await fake.event("message_create", room(), real.ALICE, false, view);
}

test("the_toast_and_the_notification_read_as_words_not_discord_markup", async () => {
  const fake = await start([["also_system", true]]);
  await arrive(fake, [
    real.Text("party for "),
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
    real.Text(" at "),
    { kind: "Time", unix: 1_767_225_600, style: "R", shown: "x" },
    real.Text(" in "),
    { kind: "Channel", id: real.CHANNEL, name: "general" },
  ]);
  const toast = stringify(fake.slots.toast);
  const sent = stringify(fake.last("notify.send"));
  const log = stringify(fake.storage.log);
  for (const text of [toast, sent, log]) {
    assert(
      !includes(text, "<@") &&
        !includes(text, "<:") &&
        !includes(text, "<t:") &&
        !includes(text, "<#") &&
        !includes(text, real.BOB) &&
        !includes(text, real.EMOJI),
      `${text}`,
    );
  }
  assert(includes(toast, ":wave:") && includes(toast, "party for"), `${toast}`);
});

test("skip_open_knows_the_open_room_even_without_room_selected", async () => {
  const fake = await start([["skip_open", true]]);
  await arrive(fake, [real.Text("party in the room I am looking at")]);
  assert(
    fake.slots.toast == null || fake.slots.toast == null || !includes(stringify(fake.slots.toast), "party"),
    `${inspect(fake.slots.toast)}`,
  );
  // another room still toasts
  const other = real.room(real.GUILD, real.THREAD);
  const view = real.message(other, real.MESSAGE, real.ALICE, "Alice", [real.Text("party elsewhere")]);
  await fake.event("message_create", other, real.ALICE, false, view);
  assert(includes(stringify(fake.slots.toast), "party elsewhere"));
});

test("the_lists_match_bare_ids_of_live_authors_and_servers", async () => {
  const fake = await new Builder("keyword-notify")
    .stored("entries", [
      {
        find: "party",
        ignore_case: true,
        ignore_bots: true,
        whitelist: [{ id: real.ALICE, name: "Alice", kind: "person" }],
        blacklist: [{ id: real.GUILD, name: "The Hangout", kind: "server" }],
        whitelist_first: false,
      },
    ])
    .answer("rooms.get", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .start();
  await arrive(fake, [real.Text("party")]);
  assert(
    fake.slots.toast == null || fake.slots.toast == null,
    `whitelisted person and blacklisted server: the blacklist wins`,
  );
});
