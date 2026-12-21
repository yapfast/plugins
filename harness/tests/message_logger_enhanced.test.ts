import fs from "node:fs";
import {
  Builder,
  asArray,
  asNumber,
  asObject,
  asString,
  base64,
  denied,
  includes,
  isEmpty,
  mapValue,
  must,
  occurrences,
  ok,
  pending,
  position,
  range,
  root,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import path from "node:path";
import { inspect } from "node:util";
// Message Logger Enhanced in the helper: what is logged and what is left out,
// edits, ghost pings, the log window, the lists, export and import.
const ROOM = "discord:1:2";
// A message id as the host sends it: `d:<snowflake>`.
function d(id) {
  return includes(id, ":") ? id : `d:${id}`;
}

function said(id, room, author, body) {
  return {
    id: d(id),
    room: room,
    body: body,
    body_raw: body,
    at: 1_767_225_600_000,
    author: { id: author, name: `user${author}`, display_name: `User ${author}` },
  };
}

async function create(fake: Fake, id, room, author, body) {
  await fake.event("message_create", room, author, false, said(id, room, author, body));
}

async function edit(fake: Fake, id, room, author, body) {
  let message: Record<string, any> = said(id, room, author, body);
  message.edited = true;
  await fake.event("message_update", room, author, false, message);
}

async function removeMessage(fake: Fake, id, room) {
  await fake.event("message_delete", room, null, false, { id: d(id) });
}

// A fake with the open conversation `ROOM` selected, so what is said in it is remembered.
async function open(fake: Fake) {
  await fake.event("room_selected", ROOM, null, false, { id: ROOM, name: "general", network: "discord", server: "1" });
  return fake;
}

// The log as stored, in its pieces: `logs.n` of them, `logs.0` on.
function records(fake: Fake) {
  const count = mapValue(fake.storage["logs.n"], asNumber) ?? 0;
  return range(0, count).flatMap((index) => mapValue(fake.storage[`logs.${index}`], asArray) ?? []);
}

// A builder holding `log` as the plugin stores it.
function with_log(builder, log) {
  return builder.stored("logs.n", 1).stored("logs.0", log);
}

function status_of(fake: Fake, id) {
  return mapValue(
    records(fake).find((rec) => rec.id === id),
    (rec) => mapValue(asString(rec.status), String),
  );
}

// Says `body` in `room` as `author`, deletes it, and whether it was logged.
async function logged(fake: Fake, id, room, author) {
  await create(fake, id, room, author, "hello");
  await removeMessage(fake, id, room);
  return status_of(fake, `d:${id}`) != null;
}

function rooms() {
  return [
    { id: "discord:1:2", name: "general", network: "discord", server: "1" },
    { id: "discord:1:3", name: "memes", network: "discord", server: "1" },
    { id: "discord:5:6", name: "dev", network: "discord", server: "5" },
    { id: "discord:@me:30", name: "Ada", network: "discord", dm: true },
  ];
}

function servers() {
  return [
    { id: "1", name: "The Hangout", muted: false, icon: "https://cdn.discordapp.com/icons/1/a.png" },
    { id: "5", name: "Dev Den", muted: true },
    { id: "9", name: "Quiet", muted: false, muted_channels: ["33"] },
  ];
}

function with_rooms(builder) {
  return builder.answer("rooms.list", () => ok(rooms())).answer("servers.list", () => ok(servers()));
}

test("it_starts_with_no_settings_and_says_nothing", async () => {
  const fake = await new Builder("message-logger-enhanced").start();
  // The look goes to Yapfast once, the default Delete Style being red text.
  assert.deepEqual(fake.last("messages.retain_style"), {
    red_text: true,
    red_ground: false,
    strike: false,
    faded: false,
    tag: false,
  });
  const page = stringify(fake.slots["settings.page"]);
  for (const caption of [
    "Deleted and edited messages",
    "What is logged",
    "Whitelist",
    "Blacklist",
    "Saved logs",
    "The log window",
    "Logs",
  ]) {
    assert(includes(page, caption), `${caption}: ${page}`);
  }
  assert(includes(page, "running both logs every message twice"), `the warning is on the page`);
  assert.deepEqual(occurrences(page, '"settings_form"').length, 4, `four forms, one for each section's keys`);
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices));
  assert(fake.storage["logs.n"] == null, `nothing is written until something is logged`);
  // A page of nothing logged opens on Empty eh.
  await fake.command("messagelog", {});
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Empty eh") && includes(shown, "Import logs"), `${shown}`);
  fake.keep_drawings("message-logger-enhanced-start");
  fake.assert_clean();
});

test("deleted_edited_and_ghost_pinged_messages_are_kept_apart", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").start());
  await create(fake, "100", ROOM, "42", "first words");
  await edit(fake, "100", ROOM, "42", "second words");
  await edit(fake, "100", ROOM, "42", "third words");
  const log = records(fake);
  assert.deepEqual(size(log), 1);
  assert.deepEqual(log[0]?.status, "EDITED");
  assert.deepEqual(log[0]?.body, "third words");
  assert.deepEqual(
    must(asArray(log[0]?.edits)).map((edit) => must(asString(edit.body))),
    ["first words", "second words"],
  );
  // Deleted after edits: one record, now DELETED, its history kept.
  await removeMessage(fake, "100", ROOM);
  assert.deepEqual(status_of(fake, "d:100"), "DELETED");
  assert.deepEqual(size(must(asArray(records(fake)[0]?.edits))), 2);
  // A deleted message that mentioned you is a ghost ping, and on its own tab only.
  await fake.event("message_create", ROOM, "7", false, {
    id: "d:101",
    room: ROOM,
    body: "@you hi",
    at: 1,
    mentions_me: true,
    author: { id: "7", name: "zed" },
  });
  await removeMessage(fake, "101", ROOM);
  assert.deepEqual(status_of(fake, "d:101"), "GHOST_PINGED");
  await create(fake, "102", ROOM, "8", "plain");
  await edit(fake, "102", ROOM, "8", "plain, edited");
  // The window's tabs.
  await fake.command("messagelog", {});
  assert(includes(words(fake.slots.dialog), "third words"), `Deleted tab: ${words(fake.slots.dialog)}`);
  assert(!includes(words(fake.slots.dialog), "@you hi"));
  await fake.set_widget("dialog", "tab", "Ghost Pinged", "");
  assert(includes(words(fake.slots.dialog), "@you hi"));
  await fake.set_widget("dialog", "tab", "Edited", "");
  const edited = words(fake.slots.dialog);
  assert(
    includes(edited, "plain, edited") && includes(edited, "plain ("),
    `the earlier version shows above the new one: ${edited}`,
  );
  await fake.set_widget("dialog", "tab", "Deleted", "");
  fake.assert_clean();
});

test("an_edit_is_seen_only_for_a_message_that_was_remembered", async () => {
  // Nothing is open and the message is from a server: not cached, so not logged.
  let fake = await new Builder("message-logger-enhanced").start();
  await create(fake, "1", ROOM, "9", "before");
  await edit(fake, "1", ROOM, "9", "after");
  assert(isEmpty(records(fake)));
  // Cache Messages From Servers asks for every server's.
  fake = await new Builder("message-logger-enhanced").setting("cache_messages_from_servers", true).start();
  await create(fake, "1", ROOM, "9", "before");
  await edit(fake, "1", ROOM, "9", "after");
  assert.deepEqual(status_of(fake, "d:1"), "EDITED");
  // A DM is always remembered.
  fake = await new Builder("message-logger-enhanced").start();
  await create(fake, "2", "discord:@me:30", "9", "before");
  await edit(fake, "2", "discord:@me:30", "9", "after");
  assert.deepEqual(status_of(fake, "d:2"), "EDITED");
  // An embed arriving changes no words: not an edit.
  await edit(fake, "2", "discord:@me:30", "9", "after");
  assert.deepEqual(size(must(asArray(records(fake)[0]?.edits))), 1);
});

test("opening_a_conversation_remembers_what_yapfast_has_loaded_of_it", async () => {
  const fake = await new Builder("message-logger-enhanced")
    .answer("messages.history", () => ok([said("50", ROOM, "9", "old message")]))
    .start();
  await fake.event("room_selected", ROOM, null, false, { id: ROOM, name: "general" });
  assert.deepEqual(fake.last("messages.history").room, ROOM);
  await edit(fake, "50", ROOM, "9", "old message, fixed");
  assert.deepEqual(status_of(fake, "d:50"), "EDITED");
  assert.deepEqual(records(fake)[0]?.edits?.[0]?.body, "old message");
});

test("a_deletion_carries_the_message_when_yapfast_had_it_loaded", async () => {
  const fake = await new Builder("message-logger-enhanced").setting("cache_messages_from_servers", false).start();
  await fake.event("message_delete", ROOM, null, false, { id: "d:300", message: said("d:300", ROOM, "9", "look") });
  assert.deepEqual(status_of(fake, "d:300"), "DELETED");
  assert.deepEqual(records(fake)[0]?.body, "look");
  // A deletion of something never seen, and with no message: nothing to log.
  await removeMessage(fake, "999", ROOM);
  assert.deepEqual(size(records(fake)), 1);
  fake.assert_clean();
});

test("the_ignore_switches_leave_messages_out", async () => {
  const fake = await new Builder("message-logger-enhanced").setting("cache_messages_from_servers", true).start();
  const bot = async (fake, id, extra) => {
    let message: Record<string, any> = said(id, ROOM, "8", "beep");
    message.author.bot = true;
    {
      if (asObject(extra) != null) {
        for (const [key, value] of Object.entries(extra)) {
          message[key] = value;
        }
      }
    }
    await fake.event("message_create", ROOM, "8", false, message);
    await removeMessage(fake, id, ROOM);
    return status_of(fake, `d:${id}`) != null;
  };
  assert(await bot(fake, "1", {}), `bots are logged by default`);
  await fake.change({ ignore_bots: true });
  assert(!(await bot(fake, "2", {})), `Ignore Bots`);
  await fake.change({ ignore_bots: false, ignore_webhooks: true });
  assert(!(await bot(fake, "3", { webhook: true })), `Ignore Webhooks`);
  assert(await bot(fake, "4", {}), `a bot is not a webhook`);
  // Ignore Self, and Ignore Self Edits alone.
  await fake.event("message_create", ROOM, "me", true, {
    id: "d:5",
    room: ROOM,
    body: "mine",
    at: 1,
    edited: true,
    author: { id: "me", name: "me", own: true },
  });
  await fake.event("message_update", ROOM, "me", true, {
    id: "d:5",
    room: ROOM,
    body: "mine, fixed",
    at: 1,
    edited: true,
    author: { id: "me", name: "me", own: true },
  });
  assert.deepEqual(status_of(fake, "d:5"), "EDITED", `your own edits are logged by default`);
  await fake.change({ ignore_self_edits: true });
  await fake.event("message_update", ROOM, "me", true, {
    id: "d:5",
    room: ROOM,
    body: "mine, fixed again",
    at: 1,
    edited: true,
    author: { id: "me", name: "me", own: true },
  });
  assert.deepEqual(size(must(asArray(must(records(fake).find((rec) => rec.id === "d:5")).edits))), 1);
  await fake.change({ ignore_self: true });
  await fake.event("message_delete", ROOM, null, false, {
    id: "d:5",
    message: { id: "d:5", room: ROOM, body: "x", at: 1, author: { id: "me", name: "me", own: true } },
  });
  assert.deepEqual(status_of(fake, "d:5"), "EDITED", `an ignored deletion is not logged`);
  // Log Deletes and Log Edits, and Save Messages off.
  await fake.change({ ignore_self: false, log_deletes: false });
  assert(!(await logged(fake, "6", ROOM, "9")));
  await fake.change({ log_deletes: true, save_messages: false });
  assert(!(await logged(fake, "7", ROOM, "9")));
  await fake.change({ save_messages: true });
  assert(await logged(fake, "8", ROOM, "9"));
  fake.assert_clean();
});

test("deleted_rows_the_rules_leave_out_are_hidden_again", async () => {
  const fake = await new Builder("message-logger-enhanced")
    .setting("cache_messages_from_servers", true)
    .setting("ignore_bots", true)
    .start();
  let message: Record<string, any> = said("1", ROOM, "8", "beep");
  message.author.bot = true;
  await fake.event("message_create", ROOM, "8", false, message);
  await removeMessage(fake, "1", ROOM);
  assert(isEmpty(records(fake)));
  assert.deepEqual(
    (await fake.decorate(ROOM, "d:1", "8", "", false))?.hide,
    true,
    `Yapfast keeps a deleted row; the plugin hides it`,
  );
  assert((await fake.decorate(ROOM, "d:2", "8", "", false)) == null);
  assert(includes(fake.methods(), "ui.redecorate"));
});

test("the_whitelist_and_blacklist_decide_in_order", async () => {
  const named = (id) => ({ id: id, name: id });
  const fake = await with_rooms(new Builder("message-logger-enhanced"))
    .setting("cache_messages_from_servers", true)
    .stored("black_scope", { allow: false, servers: [named("5")], channels: [named("discord:1:3")] })
    .stored("white_scope", { allow: true, servers: [], channels: [named("discord:5:6")] })
    .stored("black_people", { allow: false, people: [named("40")] })
    .stored("white_people", { allow: true, people: [named("41")] })
    .start();
  assert(!(await logged(fake, "1", "discord:1:3", "9")), `a blacklisted channel`);
  assert(await logged(fake, "2", "discord:1:2", "9"), `its sibling`);
  assert(await logged(fake, "3", "discord:5:6", "9"), `a whitelisted channel in a blacklisted server`);
  assert(!(await logged(fake, "4", "discord:5:7", "9")), `the blacklisted server`);
  assert(!(await logged(fake, "5", "discord:1:2", "40")), `a blacklisted user`);
  assert(await logged(fake, "6", "discord:1:3", "41"), `a whitelisted user in a blacklisted channel`);
  assert(!(await logged(fake, "7", "discord:5:6", "40")), `a blacklisted user in a whitelisted channel`);
  // Always Log Direct Messages comes first, as Enhanced's does.
  assert(await logged(fake, "8", "discord:@me:30", "40"));
  await fake.change({ always_log_dms: false });
  assert(!(await logged(fake, "9", "discord:@me:30", "40")));
  fake.assert_clean();
});

test("the_open_conversation_and_muted_places", async () => {
  const fake = await with_rooms(new Builder("message-logger-enhanced"))
    .setting("cache_messages_from_servers", true)
    .stored("black_scope", { allow: false, servers: [{ id: "1", name: "The Hangout" }], channels: [] })
    .start();
  assert(!(await logged(fake, "1", "discord:1:2", "9")), `a blacklisted server`);
  await fake.event("room_selected", "discord:1:2", null, false, { id: "discord:1:2", name: "general" });
  assert(await logged(fake, "2", "discord:1:2", "9"), `Always Log Current Channel`);
  await fake.change({ always_log_current_channel: false });
  assert(!(await logged(fake, "3", "discord:1:2", "9")));
  // Muted guilds and channels, as servers.list says.
  await fake.change({ ignore_muted_guilds: true, ignore_muted_channels: true });
  assert(!(await logged(fake, "4", "discord:5:6", "9")), `a muted guild`);
  assert(!(await logged(fake, "5", "discord:9:33", "9")), `a muted channel`);
  assert(await logged(fake, "6", "discord:9:34", "9"), `its sibling`);
  fake.assert_clean();
});

test("edits_show_under_the_message_as_inline_edits_says", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").start());
  await create(fake, "1", ROOM, "9", "first");
  await edit(fake, "1", ROOM, "9", "second");
  await edit(fake, "1", ROOM, "9", "third");
  const shown = await fake.decorate(ROOM, "d:1", "9", "third", false);
  const words_shown = words(shown);
  assert(includes(words_shown, "first (edited)") && includes(words_shown, "second (edited)"), `Inline: ${shown}`);
  assert(
    (await fake.decorate(ROOM, "d:2", "9", "unrelated", false)) == null,
    `a message with no history draws nothing`,
  );
  await fake.change({ inline_edits: "line" });
  assert.deepEqual((await fake.decorate(ROOM, "d:1", "9", "third", false))?.annotation, {
    text: "Before the edit: second",
    tone: "muted",
  });
  await fake.change({ inline_edits: "card" });
  const card = await fake.decorate(ROOM, "d:1", "9", "third", false);
  assert(includes(words(card), "Earlier versions") && includes(words(card), "first (edited)"), `${card}`);
  await fake.change({ inline_edits: "menu" });
  assert((await fake.decorate(ROOM, "d:1", "9", "third", false)) == null, `Only in the menu`);
  // Edits Shown keeps the newest.
  await fake.change({ inline_edits: "inline", max_edits: 1 });
  const one = words(await fake.decorate(ROOM, "d:1", "9", "third", false));
  assert(includes(one, "second (edited)") && !includes(one, "first"), `${one}`);
  // The menu's history window: a tab for each version.
  await fake.menu("history", "d:1");
  const history = stringify(fake.slots.dialog);
  assert(
    includes(history, "Message edit history") && includes(history, "Version 1") && includes(history, "Current"),
    `${history}`,
  );
  await fake.change({ max_edits: 5 });
  await fake.decorate(ROOM, "d:1", "9", "third", false);
  fake.keep_drawings("message-logger-enhanced-edits");
  fake.assert_clean();
});

test("edit_diffs_mark_what_changed", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").setting("show_edit_diffs", true).start());
  await create(fake, "1", ROOM, "9", "the cat sat");
  await edit(fake, "1", ROOM, "9", "the dog sat");
  const both = stringify(await fake.decorate(ROOM, "d:1", "9", "the dog sat", false));
  assert(includes(both, '"tone":"danger"') && includes(both, '"tone":"success"') && includes(both, "~~"), `${both}`);
  assert(!includes(both, "(edited)"), `a diff replaces the plain line: ${both}`);
  await fake.change({ separated_diffs: true });
  const separated = stringify(await fake.decorate(ROOM, "d:1", "9", "the dog sat", false));
  assert(
    includes(separated, "danger") && !includes(separated, "success"),
    `the earlier text, with what went marked: ${separated}`,
  );
});

test("deleted_messages_are_drawn_as_the_look_says", async () => {
  const fake = await new Builder("message-logger-enhanced").start();
  await fake.change({ delete_style: "overlay", strike_deleted: true, deleted_tag: true });
  assert.deepEqual(fake.last("messages.retain_style"), {
    red_text: false,
    red_ground: true,
    strike: true,
    faded: false,
    tag: true,
  });
  await fake.change({ delete_style: "text", fade_deleted: true });
  assert.deepEqual(fake.last("messages.retain_style"), {
    red_text: true,
    red_ground: false,
    strike: true,
    faded: true,
    tag: true,
  });
});

test("collapse_deleted_hides_rows_and_a_strip_opens_them", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").setting("collapse_deleted", true).start());
  await create(fake, "1", ROOM, "9", "gone");
  await removeMessage(fake, "1", ROOM);
  assert.deepEqual((await fake.decorate(ROOM, "d:1", "9", "", false))?.hide, true);
  const strip = stringify(fake.slots.banner);
  assert(
    includes(strip, "1 deleted message collapsed") && includes(strip, "banner.toggle") && includes(strip, "Show"),
    `${strip}`,
  );
  fake.keep_drawings("message-logger-enhanced-banner");
  await fake.click("banner", "banner.toggle", "");
  assert((await fake.decorate(ROOM, "d:1", "9", "", false))?.hide == null, `the conversation's deleted rows are open`);
  assert(includes(stringify(fake.slots.banner), "shown") && includes(stringify(fake.slots.banner), "Hide"));
  await fake.click("banner", "banner.toggle", "");
  assert.deepEqual((await fake.decorate(ROOM, "d:1", "9", "", false))?.hide, true);
  await fake.click("banner", "banner.logs", "");
  assert(includes(stringify(fake.slots.dialog), "channel:discord:1:2") || includes(words(fake.slots.dialog), "gone"));
  // Off: no strip.
  await fake.change({ collapse_deleted: false });
  assert(!Object.hasOwn(fake.slots, "banner"));
  assert((await fake.decorate(ROOM, "d:1", "9", "", false)) == null);
  fake.assert_clean();
});

test("the_window_filters_sorts_pages_and_acts_on_a_message", async () => {
  const fake = await with_rooms(new Builder("message-logger-enhanced"))
    .setting("messages_to_display_at_once", 2)
    .setting("show_where_message_is_from", true)
    .answer("messages.jump_to", () => ok(true))
    .start();
  await fake.event("room_selected", ROOM, null, false, { id: ROOM });
  for (const [n, [author, body]] of Array.from(
    [
      ["40", "alpha one"],
      ["41", "beta two"],
      ["40", "gamma three"],
      ["42", "delta four"],
    ].entries(),
  )) {
    let message: Record<string, any> = said(`${10 + n}`, ROOM, author, body);
    message.at = 1_767_225_600_000 + n * 60_000;
    await fake.event("message_create", ROOM, author, false, message);
    await removeMessage(fake, `${10 + n}`, ROOM);
  }
  await fake.command("messagelog", {});
  const first = words(fake.slots.dialog);
  assert(
    includes(first, "delta four") && includes(first, "gamma three") && !includes(first, "beta two"),
    `newest first, two at a time: ${first}`,
  );
  assert(includes(first, "From #general in The Hangout"), `Show Where Message Is From: ${first}`);
  assert(includes(stringify(fake.slots.dialog), "Showing 1\u{2013}2 of 4"));
  await fake.click("dialog", "more", "");
  const second = words(fake.slots.dialog);
  assert(includes(second, "beta two") && includes(second, "alpha one") && !includes(second, "delta four"), `${second}`);
  await fake.click("dialog", "previous", "");
  assert(includes(words(fake.slots.dialog), "delta four"));
  // Sort writes the setting and draws the oldest first.
  await fake.click("dialog", "sort", "");
  assert.deepEqual(fake.last("settings.set"), { key: "sort_newest", value: false });
  assert(includes(words(fake.slots.dialog), "alpha one") && !includes(words(fake.slots.dialog), "delta four"));
  // Filter Messages: words, and Enhanced's key:value.
  await fake.set_widget("dialog", "filter", "user:40", "");
  const by_user = words(fake.slots.dialog);
  assert(
    includes(by_user, "alpha one") && includes(by_user, "gamma three") && !includes(by_user, "beta two"),
    `${by_user}`,
  );
  await fake.set_widget("dialog", "filter", "!user:40 has:link", "");
  assert(includes(words(fake.slots.dialog), "No results in Deleted."), `${words(fake.slots.dialog)}`);
  await fake.set_widget("dialog", "filter", "delta", "");
  assert(includes(words(fake.slots.dialog), "delta four"));
  // A message's actions open when it is chosen.
  await fake.click("dialog", "row.0", "");
  const open = stringify(fake.slots.dialog);
  assert(
    includes(open, "act.jump.0") &&
      includes(open, "act.copy.0") &&
      includes(open, "act.delete.0") &&
      includes(open, "act.profile.0"),
    `${open}`,
  );
  await fake.set_widget("dialog", "act.copy.0", "Message ID", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "13" });
  await fake.set_widget("dialog", "act.copy.0", "Content", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "delta four" });
  await fake.set_widget("dialog", "act.copy.0", "Server ID", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "1" });
  await fake.click("dialog", "act.jump.0", "");
  assert.deepEqual(fake.last("messages.jump_to"), { room: ROOM, message: "d:13" });
  await fake.command("messagelog", { search: "delta" });
  await fake.click("dialog", "row.0", "");
  await fake.click("dialog", "act.profile.0", "");
  assert.deepEqual(fake.last("ui.open_profile"), { person: "42", server: "1" });
  await fake.command("messagelog", { search: "delta" });
  await fake.click("dialog", "row.0", "");
  await fake.click("dialog", "act.delete.0", "");
  assert(status_of(fake, "d:13") == null && size(records(fake)) === 3);
  fake.keep_drawings("message-logger-enhanced-window");
  fake.assert_clean();
});

test("clear_asks_first_and_clears_what_it_says", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").start());
  for (const n of range(0, 3)) {
    await create(fake, `${n}`, ROOM, "9", `message ${n}`);
    await removeMessage(fake, `${n}`, ROOM);
  }
  await fake.command("messagelog", { search: "message 1" });
  await fake.click("dialog", "clear.visible", "");
  assert(includes(words(fake.slots.dialog), "Are you sure you want to clear 1 logs"));
  await fake.click("dialog", "clear.cancel", "");
  assert.deepEqual(size(records(fake)), 3, `cancelled`);
  assert(includes(words(fake.slots.dialog), "message 1"), `back in the window`);
  await fake.click("dialog", "clear.visible", "");
  await fake.click("dialog", "clear.confirm", "");
  assert.deepEqual(size(records(fake)), 2);
  await fake.click("dialog", "clear.all", "");
  assert(includes(words(fake.slots.dialog), "Are you sure you want to clear all the logs"));
  await fake.click("dialog", "clear.confirm", "");
  assert(isEmpty(records(fake)));
  assert(includes(words(fake.slots.dialog), "Empty eh"));
  // The settings page's Clear logs.
  await create(fake, "9", ROOM, "9", "again");
  await removeMessage(fake, "9", ROOM);
  await fake.click("settings.page", "clear", "");
  assert(includes(words(fake.slots.dialog), "Are you sure you want to clear all logs?"));
  await fake.click("dialog", "clear.confirm", "");
  assert(isEmpty(records(fake)) && !Object.hasOwn(fake.slots, "dialog"));
  assert(
    fake.toasts.some((toast) => includes(toast, "Cleared")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("a_channel_menus_clear_message_log_clears_that_conversation", async () => {
  const fake = await new Builder("message-logger-enhanced").setting("cache_messages_from_servers", true).start();
  for (const [id, room] of [
    ["1", "discord:1:2"],
    ["2", "discord:1:2"],
    ["3", "discord:1:3"],
  ] as const) {
    await create(fake, id, room, "9", "x");
    await removeMessage(fake, id, room);
  }
  await fake.menu("c_clear", "discord:1:2");
  await fake.click("dialog", "clear.confirm", "");
  assert.deepEqual(
    records(fake).map((rec) => must(asString(rec.room))),
    ["discord:1:3"],
  );
});

test("clear_logs_on_restart_waits_for_yapfast_to_sign_in", async () => {
  const fake = await with_log(new Builder("message-logger-enhanced").setting("clear_logs_on_restart", true), [
    { id: "d:1", room: ROOM, status: "DELETED", author: "4", name: "x", body: "y", at: 1 },
  ]).start();
  assert.deepEqual(size(records(fake)), 1, `starting the plugin is not a restart`);
  await fake.event("account_ready", null, null, true, { account: "me" });
  assert(fake.storage["logs.n"] == null && fake.storage["logs.0"] == null);
  fake.assert_clean();
});

test("message_limit_and_time_based_cleanup", async () => {
  let fake = await new Builder("message-logger-enhanced")
    .setting("message_limit", 2)
    .setting("cache_messages_from_servers", true)
    .start();
  for (const n of range(0, 4)) {
    let message: Record<string, any> = said(`${n}`, ROOM, "9", `m${n}`);
    message.at = 1_767_225_600_000 + n * 1000;
    await fake.event("message_create", ROOM, "9", false, message);
    await removeMessage(fake, `${n}`, ROOM);
  }
  const bodies = records(fake).map((rec) => must(asString(rec.body)));
  assert.deepEqual(bodies, ["m2", "m3"], `the oldest go`);
  // Time based cleanup removes old server messages and keeps DMs and the open channel.
  const day = 86_400_000;
  fake = await new Builder("message-logger-enhanced")
    .setting("cache_messages_from_servers", true)
    .setting("time_cleanup_minutes", 60)
    .start();
  for (const [id, room, age] of [
    ["1", "discord:1:2", 5 * day],
    ["3", "discord:@me:30", 5 * day],
    ["4", "discord:1:3", 0],
  ] as const) {
    let message: Record<string, any> = said(id, room, "9", "x");
    message.at = 1_767_225_600_000 - age;
    await fake.event("message_create", room, "9", false, message);
    // The event's own time is "now"; deletion is what triggers the cleanup.
    await removeMessage(fake, id, room);
  }
  const rooms = records(fake).map((rec) => must(asString(rec.id)));
  rooms.sort();
  assert(includes(rooms, "d:3") && includes(rooms, "d:4"), `a DM and a fresh message stay: ${inspect(rooms)}`);
  assert(!includes(rooms, "d:1"), `an old server message goes: ${inspect(rooms)}`);
});

test("pictures_of_deleted_messages_are_kept_as_asked", async () => {
  const fake = await new Builder("message-logger-enhanced")
    .setting("save_images", true)
    .setting("cache_messages_from_servers", true)
    .answer("media.get", (payload) => {
      return payload?.url === "discord://too-big"
        ? ok({ bytes: 5_000_000, bytes_base64: "R0lG" })
        : ok({ bytes: 3, bytes_base64: "R0lG" });
    })
    .start();
  const files = [
    { id: "a", name: "cat.gif", bytes: 3, media: "discord://cat" },
    { id: "b", name: "notes.txt", bytes: 10, media: "discord://notes" },
    { id: "c", name: "huge.png", bytes: 900_000_000, media: "discord://too-big" },
  ];
  let message: Record<string, any> = said("77", ROOM, "9", "look");
  message.attachments = files;
  await fake.event("message_create", ROOM, "9", false, message);
  await removeMessage(fake, "77", ROOM);
  const asked = fake.called_with("media.get").map((p) => must(asString(p.url)));
  assert.deepEqual(asked, ["discord://cat"], `only a listed kind, under the size limit, is fetched`);
  assert.deepEqual(fake.storage["file:d:77:0"]?.bytes_base64, "R0lG");
  const rec = records(fake)[0];
  assert.deepEqual(rec.files?.[0]?.kept, "file:d:77:0");
  assert(rec.files?.[1]?.kept == null);
  // Save it from the window.
  await fake.command("messagelog", {});
  await fake.click("dialog", "row.0", "");
  assert(includes(stringify(fake.slots.dialog), "save.0.0"));
  await fake.click("dialog", "save.0.0", "");
  assert.deepEqual(fake.last("files.save"), { name: "cat.gif", bytes_base64: "R0lG" });
  // Deleting the log forgets the copy.
  await fake.click("dialog", "act.delete.0", "");
  assert(fake.storage["file:d:77:0"] == null);
  fake.assert_clean();
});

test("a_denied_picture_is_a_quiet_miss", async () => {
  const fake = await new Builder("message-logger-enhanced")
    .setting("save_images", true)
    .setting("cache_messages_from_servers", true)
    .answer("media.get", () => denied("no"))
    .start();
  let message: Record<string, any> = said("5", ROOM, "9", "look");
  message.attachments = [{ id: "a", name: "cat.png", bytes: 3, media: "discord://cat" }];
  await fake.event("message_create", ROOM, "9", false, message);
  await removeMessage(fake, "5", ROOM);
  assert.deepEqual(status_of(fake, "d:5"), "DELETED");
  assert(isEmpty(fake.toasts));
  assert(fake.storage["file:d:5:0"] == null);
});

test("ghost_pings_notify_when_asked", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").start());
  const ping = async (fake, id) => {
    await fake.event("message_create", ROOM, "7", false, {
      id: d(id),
      room: ROOM,
      body: "@you",
      at: 1,
      mentions_me: true,
      author: { id: "7", name: "zed" },
    });
    await removeMessage(fake, id, ROOM);
  };
  await ping(fake, "1");
  assert(isEmpty(fake.called_with("notify.send")), `no notification unless asked`);
  await fake.change({ notify_ghost_pings: true });
  await ping(fake, "2");
  const sent = fake.last("notify.send");
  assert(must(asString(sent.text)).startsWith("Ghost ping: zed"), `${sent}`);
  assert.deepEqual(sent.room, ROOM);
});

test("menus_put_things_on_the_lists_and_move_them", async () => {
  const fake = await with_rooms(new Builder("message-logger-enhanced"))
    .answer("people.get", (payload) => ok({ id: payload?.person, name: "zed" }))
    .start();
  await fake.event("room_selected", ROOM, null, false, { id: ROOM });
  await create(fake, "50", ROOM, "40", "hi");
  // A message menu's Blacklist channel, and again to take it off.
  await fake.menu("m_black_channel", "d:50");
  assert.deepEqual(fake.storage.black_scope?.channels?.[0]?.id, ROOM);
  assert.deepEqual(fake.storage.black_scope?.channels?.[0]?.name, "#general \u{b7} The Hangout");
  assert(includes(must(fake.toasts.at(-1)), "Put the channel on the blacklist"), `${inspect(fake.toasts)}`);
  assert(!(await logged(fake, "51", ROOM, "9")), `a blacklisted channel, though it is the open one`);
  await fake.menu("m_white_channel", "d:50");
  assert.deepEqual(fake.storage.white_scope?.channels?.[0]?.id, ROOM);
  assert.deepEqual(fake.storage.black_scope?.channels, [], `a whitelist takes it off the blacklist`);
  assert(includes(must(fake.toasts.at(-1)), "Moved the channel from the blacklist to the whitelist"));
  await fake.menu("m_white_channel", "d:50");
  assert.deepEqual(fake.storage.white_scope?.channels, []);
  assert(includes(must(fake.toasts.at(-1)), "Removed the channel from the whitelist"));
  // A user, from a message and from a person's own menu.
  await fake.menu("m_black_user", "d:50");
  assert.deepEqual(fake.storage.black_people?.people?.[0]?.id, "40");
  assert.deepEqual(fake.storage.black_people?.people?.[0]?.name, "User 40");
  await fake.menu("u_white", "40");
  assert.deepEqual(fake.storage.white_people?.people?.[0]?.id, "40");
  assert.deepEqual(fake.storage.black_people?.people, []);
  await fake.menu("u_black", "77");
  assert.deepEqual(fake.storage.black_people?.people?.[0]?.name, "zed", `a person nobody saw is looked up`);
  // A server's menu, with or without the `discord:` in front of the id.
  await fake.menu("s_black", "discord:5");
  assert.deepEqual(fake.storage.black_scope?.servers?.[0], { id: "5", name: "Dev Den" });
  await fake.menu("s_white", "1");
  assert.deepEqual(fake.storage.white_scope?.servers?.[0]?.name, "The Hangout");
  assert.deepEqual(fake.storage.white_scope?.servers?.[0]?.icon, "https://cdn.discordapp.com/icons/1/a.png");
  // A group DM or channel from its own menu.
  await fake.menu("c_black", "discord:@me:30");
  assert.deepEqual(fake.storage.black_scope?.channels?.[0]?.name, "Ada");
  // Open logs for ... opens the window on a filter.
  await fake.menu("c_open", "discord:5:6");
  assert(includes(stringify(fake.slots.dialog), "channel:discord:5:6"));
  await fake.menu("u_open", "40");
  assert(includes(stringify(fake.slots.dialog), "user:40"));
  await fake.menu("s_open", "discord:5");
  assert(includes(stringify(fake.slots.dialog), "server:5"));
  fake.keep_drawings("message-logger-enhanced-lists");
  fake.assert_clean();
});

test("the_page_edits_the_lists", async () => {
  const fake = await with_rooms(new Builder("message-logger-enhanced")).start();
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "white_scope.add.servers") &&
      includes(page, "black_scope.add.channels") &&
      includes(page, "The Hangout"),
    `${page}`,
  );
  await fake.set_widget("settings.page", "black_scope.pick.servers", "Dev Den", "");
  await fake.click("settings.page", "black_scope.add.servers", "");
  assert.deepEqual(fake.storage.black_scope?.servers?.[0]?.id, "5");
  await fake.click("settings.page", "black_scope.remove.servers.0", "");
  assert.deepEqual(fake.storage.black_scope?.servers, []);
  fake.assert_clean();
});

test("removing_a_message_from_the_log", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").start());
  await create(fake, "1", ROOM, "9", "one");
  await removeMessage(fake, "1", ROOM);
  await create(fake, "2", ROOM, "9", "two");
  await edit(fake, "2", ROOM, "9", "two, edited");
  await fake.menu("m_remove_temp", "d:2");
  assert((await fake.decorate(ROOM, "d:2", "9", "two, edited", false)) == null, `its edit lines are gone for now`);
  assert.deepEqual(size(records(fake)), 2, `but still logged`);
  await fake.menu("m_remove_temp", "d:1");
  assert.deepEqual((await fake.decorate(ROOM, "d:1", "9", "", false))?.hide, true, `a deleted row is hidden`);
  assert.deepEqual(size(records(fake)), 2);
  await fake.menu("m_remove_perm", "d:1");
  assert.deepEqual(size(records(fake)), 1);
  await fake.menu("m_remove_perm", "d:404");
  assert(includes(must(fake.toasts.at(-1)), "Nothing was logged"));
  await fake.change({ permanently_remove_log_by_default: true });
  await fake.menu("m_remove_temp", "d:2");
  assert(isEmpty(records(fake)), `Permanently Remove Log By Default`);
  fake.assert_clean();
});

test("hiding_a_message_from_other_loggers_edits_then_deletes_it", async () => {
  const fake = await open(
    await new Builder("message-logger-enhanced")
      .setting("hide_message_from_message_loggers", true)
      .setting("hide_message_replacement", "nothing to see")
      .start(),
  );
  await fake.event("message_create", ROOM, "me", true, {
    id: "d:9",
    room: ROOM,
    body: "secret",
    at: 1,
    edited: true,
    author: { id: "me", name: "me", own: true },
  });
  await fake.menu("m_hide", "d:9");
  const calls = fake.methods();
  const edit_at = must(
    position(calls, (method) => method === "messages.edit"),
    "an edit",
  );
  const delete_at = must(
    position(calls, (method) => method === "messages.delete"),
    "a delete",
  );
  assert(edit_at < delete_at);
  assert.deepEqual(fake.last("messages.edit"), { room: ROOM, message: "d:9", body: "nothing to see" });
  assert.deepEqual(fake.last("messages.delete"), { room: ROOM, message: "d:9" });
  // The edit and the deletion that come back are not logged.
  await fake.event("message_update", ROOM, "me", true, {
    id: "d:9",
    room: ROOM,
    body: "nothing to see",
    at: 1,
    edited: true,
    author: { id: "me", name: "me", own: true },
  });
  await fake.event("message_delete", ROOM, null, true, { id: "d:9" });
  assert(isEmpty(records(fake)));
  assert.deepEqual((await fake.decorate(ROOM, "d:9", "me", "", true))?.hide, true, `its kept row is hidden too`);
  // The row is in the message menu only when asked and for your own messages.
  const rows = must(asArray(fake.manifest.menus));
  const hide = must(rows.find((row) => row?.action === "m_hide"));
  assert.deepEqual(hide.when?.own, true);
  assert.deepEqual(hide.when?.setting?.setting, "hide_message_from_message_loggers");
  fake.assert_clean();
});

test("a_refused_edit_leaves_the_message_alone", async () => {
  const fake = await open(
    await new Builder("message-logger-enhanced")
      .setting("hide_message_from_message_loggers", true)
      .answer("messages.edit", () => denied("no gesture"))
      .start(),
  );
  await fake.event("message_create", ROOM, "me", true, {
    id: "d:9",
    room: ROOM,
    body: "secret",
    at: 1,
    edited: true,
    author: { id: "me", name: "me", own: true },
  });
  await fake.menu("m_hide", "d:9");
  assert(isEmpty(fake.called_with("messages.delete")));
  assert(includes(must(fake.toasts.at(-1)), "left alone"), `${inspect(fake.toasts)}`);
});

function stored_log() {
  return [
    {
      id: "d:900",
      room: "discord:1:2",
      status: "GHOST_PINGED",
      author: "42",
      name: "Ada",
      username: "ada_l",
      avatar: "https://cdn.discordapp.com/avatars/42/abc123.png",
      body: "hey @you",
      at: 1_767_225_600_000,
      edits: [{ at: 1_767_225_660_000, body: "hey" }],
      deleted_at: 1_767_225_720_000,
      mentions_me: true,
      files: [{ name: "cat.png", bytes: 5, content_type: "image/png" }],
    },
    {
      id: "d:901",
      room: "discord:@me:30",
      status: "DELETED",
      author: "7",
      name: "Zed",
      body: "see you",
      at: 1_767_225_700_000,
    },
  ];
}

test("export_writes_equicords_file", async () => {
  const fake = await with_log(new Builder("message-logger-enhanced"), stored_log()).start();
  await fake.click("settings.page", "export", "");
  const saved = fake.last("files.save");
  assert.deepEqual(saved.name, "message-logger-logs-idb.json");
  const file = must(JSON.parse(must(asString(saved.text))), "the file is JSON");
  const first = file.messages?.[0];
  assert.deepEqual(
    [asString(first.message_id), asString(first.channel_id), asString(first.status)],
    ["900", "2", "GHOST_PINGED"],
  );
  assert.deepEqual(first.message?.guildId, "1");
  assert.deepEqual(first.message?.author?.avatar, "abc123");
  assert.deepEqual(first.message?.editHistory?.[0]?.content, "hey");
  assert(file.messages?.[1]?.message?.guildId == null, `a DM has no server`);
  await fake.finish("files.save", ok({ saved: true, name: "message-logger-logs-idb.json" }));
  assert(
    fake.toasts.some((toast) => toast === "Successfully exported 2 logs"),
    `${inspect(fake.toasts)}`,
  );
  await fake.change({ export_format: "text" });
  await fake.click("settings.page", "export", "");
  const text = fake.last("files.save");
  assert.deepEqual(text.name, "message-logger-logs-idb.txt");
  assert(includes(must(asString(text.text)), "Ada in discord:1:2 ghost pinged and deleted"));
  fake.assert_clean();
});

// Keep each burst below the bridge limits of 64 events and 256 KiB,
// including the test with 9,000 bytes of UTF-8 per message.
async function bulk(fake: Fake, count, body) {
  const events: any[] = [];
  for (const n of range(0, count)) {
    const message: Record<string, any> = {
      id: `d:${n}`,
      room: ROOM,
      body: body,
      at: 1_767_225_600_000 + n,
      author: { id: "4", name: "x" },
    };
    events.push({
      kind: "message_create",
      network: "discord",
      at: fake.clock_ms,
      room: ROOM,
      author: "4",
      own: false,
      payload: message,
    });
    events.push({
      kind: "message_delete",
      network: "discord",
      at: fake.clock_ms,
      room: ROOM,
      own: false,
      payload: { id: `d:${n}` },
    });
    if (size(events) === 32) {
      await fake.events(events);
      events.length = 0;
    }
  }
  if (!isEmpty(events)) {
    await fake.events(events);
  }
}

async function save_parts(fake: Fake) {
  const before = size(fake.calls);
  await fake.tick("save");
  // The logger writes the part count last. A previous flush may have
  // left a count in storage already.
  await fake.wait_for("the new log part count", (f) => {
    return f.calls.slice(before).some((c) => c.method === "storage.set" && c.payload.key === "logs.n");
  });
}

async function export_part(fake: Fake, part) {
  await fake.click("settings.page", "export", "");
  await fake.wait_for("the export dialog", (f) => Object.hasOwn(f.slots, "dialog"));
  assert(isEmpty(fake.called_with("files.save")), `the person picks each part`);
  const dialog = stringify(fake.slots.dialog);
  assert(
    includes(dialog, "export.part.0") && includes(dialog, "export.part.1") && includes(dialog, "Part 1 of"),
    `${dialog}`,
  );
  await fake.click("dialog", part, "");
  await fake.wait_for("the selected file", (f) => f.calls.some((c) => c.method === "files.save"));
}

// These large log operations share a worker deadline with the parent IPC.
// Run each on its own so concurrent exports cannot starve the worker on CI.
test.serial("a_log_too_big_for_one_save_goes_in_parts", async () => {
  const fake = await new Builder("message-logger-enhanced")
    .setting("message_limit", 5000)
    .setting("cache_messages_from_servers", true)
    .setting("cache_limit", 5000)
    .start();
  await bulk(fake, 300, "x".repeat(3000));
  // A light log is written at once; a burst past that waits for its timer, one write for all.
  const before = size(fake.called_with("storage.set"));
  assert(before < 100, `${before} writes for 300 deletions`);
  assert(size(records(fake)) < 300, `the rest waits for its timer`);
  await save_parts(fake);
  const count = must(asNumber(fake.storage["logs.n"]));
  assert(count >= 3, `the log is stored in pieces, one value being one answer: ${count}`);
  for (const index of range(0, count)) {
    assert(size(stringify(fake.storage[`logs.${index}`])) < 400_000, `piece ${index}`);
  }
  assert.deepEqual(size(records(fake)), 300);
  await export_part(fake, "export.part.1");
  const saved = fake.last("files.save");
  assert(must(asString(saved.name)).startsWith("message-logger-logs-idb-2"), `${saved}`);
  assert(size(must(asString(saved.text))) <= 768 * 1024);
  fake.assert_clean();
});

test.serial("a_restart_reads_the_log_back_from_its_pieces", async () => {
  const first = await new Builder("message-logger-enhanced")
    .setting("message_limit", 5000)
    .setting("cache_messages_from_servers", true)
    .setting("cache_limit", 5000)
    .start();
  await bulk(first, 120, "y".repeat(3000));
  await save_parts(first);
  const pieces = must(asNumber(first.storage["logs.n"]));
  assert(pieces >= 2);
  const builder = new Builder("message-logger-enhanced");
  for (const [key, value] of Object.entries(first.storage)) {
    builder.stored(key, value);
  }
  const again = await builder.start();
  await again.command("messagelog", {});
  await again.wait_for("the restored log dialog", (f) => Object.hasOwn(f.slots, "dialog"));
  assert(includes(stringify(again.slots.dialog), "Showing 1"), `the log came back`);
  assert.deepEqual(size(records(again)), 120);
});

test("a_piece_that_cannot_be_read_is_never_written_over", async () => {
  const fake = await new Builder("message-logger-enhanced")
    .stored("logs.n", 2)
    .stored("logs.0", [{ id: "d:1", room: ROOM, status: "DELETED", author: "4", name: "x", body: "y", at: 1 }])
    .answer("storage.get", (payload) => (payload?.key === "logs.1" ? pending("later") : ok(null)))
    .start();
  await create(fake, "2", "discord:@me:3", "9", "x");
  await removeMessage(fake, "2", "discord:@me:3");
  assert(
    fake.storage["logs.1"] == null && Bun.deepEquals(fake.storage["logs.n"], 2),
    `the stored log is left as it was`,
  );
  assert(
    fake.called_with("storage.set").every((set) => !must(asString(set.key)).startsWith("logs")),
    `nothing of it was written`,
  );
});

function chunked(file) {
  const bytes = base64(Buffer.from(stringify(file)));
  return new Builder("message-logger-enhanced").answer("http.read", () =>
    ok({ data_base64: structuredClone(bytes), eof: true }),
  );
}

test("import_reads_equicords_file_and_adds_what_is_missing", async () => {
  const theirs = {
    messages: [
      {
        message_id: "5",
        channel_id: "6",
        status: "DELETED",
        message: {
          id: "5",
          channel_id: "6",
          guild_id: "7",
          content: "from equicord",
          timestamp: "2025-05-05T05:05:05.000Z",
          author: { id: "9", username: "zed", globalName: "Zed", avatar: "ff00" },
          attachments: [],
          deleted: true,
          deletedTimestamp: "2025-05-05T06:00:00.000Z",
        },
      },
      {
        message_id: "d:900",
        channel_id: "2",
        status: "DELETED",
        message: {
          id: "900",
          channel_id: "2",
          guildId: "1",
          content: "already here",
          timestamp: "2026-01-01T00:00:00.000Z",
          author: { id: "42", username: "ada" },
        },
      },
      { nonsense: true },
      {
        message_id: "8",
        channel_id: "6",
        status: "EDITED",
        message: { id: "8", channel_id: "6", content: "x", timestamp: "2025-05-05" },
      },
    ],
  };
  const fake = await with_log(chunked(theirs), stored_log()).start();
  await fake.click("settings.page", "import", "");
  assert.deepEqual(fake.last("files.open").extensions, ["json"]);
  await fake.finish("files.open", ok({ opened: true, body: 3, name: "x.json", bytes: 800 }));
  assert.deepEqual(fake.last("http.release"), { body: 3 });
  const log = records(fake);
  assert.deepEqual(size(log), 3, `one new record: ${inspect(log)}`);
  const create = must(log.find((rec) => rec.id === "d:5"));
  assert.deepEqual(
    [asString(create.room), asString(create.name), asString(create.body)],
    ["discord:7:6", "Zed", "from equicord"],
  );
  assert.deepEqual(create.avatar, "https://cdn.discordapp.com/avatars/9/ff00.png");
  assert.deepEqual(log[0]?.id, "d:5", `kept by date, oldest first`);
  assert(
    fake.toasts.some((toast) => toast === "Successfully imported 1 logs"),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("import_says_when_it_found_nothing_and_when_it_cannot_read", async () => {
  const fake = await chunked({ other: 1 }).start();
  await fake.click("settings.page", "import", "");
  await fake.finish("files.open", ok({ opened: true, body: 3, bytes: 8 }));
  assert(
    fake.toasts.some((toast) => toast === "No messages found in log file"),
    `${inspect(fake.toasts)}`,
  );
  // A cancel is quiet, a refusal is said, and a file too big is refused before it is read.
  await fake.click("settings.page", "import", "");
  await fake.finish("files.open", ok({ opened: false }));
  const said = size(fake.toasts);
  await fake.click("settings.page", "import", "");
  await fake.finish("files.open", denied("not now"));
  assert.deepEqual(size(fake.toasts), said + 1);
  assert(includes(must(fake.toasts.at(-1)), "Couldn't import the logs: not now"));
  await fake.click("settings.page", "import", "");
  await fake.finish("files.open", ok({ opened: true, body: 4, bytes: 60_000_000 }));
  assert(includes(must(fake.toasts.at(-1)), "more than 24 MB"));
  assert.deepEqual(fake.last("http.release"), { body: 4 });
  fake.assert_clean();
});

test("a_log_the_window_shows_empty_offers_import", async () => {
  const fake = await chunked({ messages: [] }).start();
  await fake.command("messagelog", {});
  await fake.click("dialog", "import", "");
  assert.deepEqual(fake.last("files.open").title, "Import logs");
});

test("the_page_has_every_setting_and_its_buttons", async () => {
  const fake = await new Builder("message-logger-enhanced").start();
  const page = stringify(fake.slots["settings.page"]);
  const drawn = must(asArray(fake.slots["settings.page"]?.rows))
    .flatMap((row) => (asArray(row?.cells) ?? []).flat())
    .filter((cell) => cell.kind === "settings_form")
    .flatMap((cell) => must(asArray(cell.options)).map((key) => must(asString(key))));
  const declared = must(asArray(fake.manifest.settings)).map((setting) => must(asString(setting.key)));
  for (const key of declared) {
    assert.deepEqual(drawn.filter((drawn) => drawn === key).length, 1, `${key} is drawn once`);
  }
  assert.deepEqual(size(drawn), size(declared));
  for (const button of ['"export"', '"import"', '"clear"', '"open"']) {
    assert(includes(page, button), `${button}`);
  }
  fake.keep_drawings("message-logger-enhanced-page");
});

test("the_page_walk_for_the_pictures", async () => {
  const fake = await with_rooms(with_log(new Builder("message-logger-enhanced"), stored_log()))
    .answer("people.friends", () =>
      ok([
        { id: "40", name: "juno" },
        { id: "41", name: "marcus" },
      ]),
    )
    .start();
  await fake.click("settings.page", "#opened", "");
  const steps = [{ step: "opened", page: fake.slots["settings.page"] }];
  for (const [id, value] of [
    ["white_scope.pick.servers", "Dev Den"],
    ["white_scope.add.servers", ""],
    ["black_scope.pick.channels", "#memes \u{b7} The Hangout"],
    ["black_scope.add.channels", ""],
    ["black_people.pick", "marcus"],
    ["black_people.add", ""],
  ] as const) {
    await fake.set_widget("settings.page", id, value, "");
    steps.push({ step: id, page: fake.slots["settings.page"] });
  }
  fs.mkdirSync(path.join(root(), "harness/out"), { recursive: true });
  fs.writeFileSync(
    path.join(root(), "harness/out/message-logger-enhanced-walk.json"),
    must(JSON.stringify(steps, null, 2)),
  );
  assert.deepEqual(fake.storage.white_scope?.servers?.[0]?.id, "5");
  assert.deepEqual(fake.storage.black_scope?.channels?.[0]?.id, "discord:1:3");
  assert.deepEqual(fake.storage.black_people?.people?.[0]?.id, "41");
});

test("a_very_long_list_still_fits_the_page", async () => {
  const people = range(0, 150).map((n) => ({ id: `${n}`, name: `person ${n}` }));
  const fake = await new Builder("message-logger-enhanced")
    .stored("black_people", { allow: false, people: people })
    .start();
  assert(Object.hasOwn(fake.slots, "settings.page"), `the page drew`);
  assert(isEmpty(fake.refusals));
  assert(includes(stringify(fake.slots["settings.page"]), "More entries are not listed"));
});

test("the_window_stays_inside_the_dialogs_cap", async () => {
  const log = range(0, 300).map((n) => ({
    id: `d:${n}`,
    room: ROOM,
    status: "DELETED",
    author: "4",
    name: "x",
    body: "a message",
    at: 1_000 + n,
    files: [{ name: "a.png", bytes: 1 }],
    edits: [{ at: 1, body: "before" }],
  }));
  const fake = await with_log(
    new Builder("message-logger-enhanced").setting("messages_to_display_at_once", 1000),
    log,
  ).start();
  await fake.command("messagelog", {});
  assert(isEmpty(fake.refusals), `${inspect(fake.refusals)}`);
  assert(includes(stringify(fake.slots.dialog), "Load more"));
  await fake.click("dialog", "more", "");
  assert(includes(stringify(fake.slots.dialog), "Previous"));
  assert(isEmpty(fake.refusals));
});

test("a_preview_arriving_is_not_an_edit", async () => {
  const fake = await open(await new Builder("message-logger-enhanced").start());
  const link = "https://klipy.com/gifs/dance";
  await create(fake, "7", ROOM, "9", link);
  // The updates Discord sends when the link's preview arrives carry no
  // edited_timestamp, whatever words the host draws for the message.
  await fake.event("message_update", ROOM, "9", false, said("7", ROOM, "9", ""));
  await fake.event("message_update", ROOM, "9", false, said("7", ROOM, "9", link));
  assert((await fake.decorate(ROOM, "d:7", "9", link, false)) == null, `no (edited) line`);
  assert(isEmpty(mapValue(fake.storage.log, (log) => asArray(log)) ?? []), `nothing logged`);
  await edit(fake, "7", ROOM, "9", "dance, edited");
  const shown = words(await fake.decorate(ROOM, "d:7", "9", "dance, edited", false));
  assert(includes(shown, link), `the real edit keeps the earlier words, the link: ${shown}`);
});

test.serial("exports_and_storage_shards_count_utf8_bytes", async () => {
  for (const format of ["json", "text"]) {
    const f = await new Builder("message-logger-enhanced")
      .setting("message_limit", 5000)
      .setting("export_format", format)
      .setting("cache_messages_from_servers", true)
      .setting("cache_limit", 5000)
      .start();
    await bulk(f, 90, "界".repeat(3000));
    await save_parts(f);
    assert.deepEqual(size(records(f)), 90);
    for (const n of range(0, must(asNumber(f.storage["logs.n"])))) {
      assert(size(stringify(f.storage[`logs.${n}`])) <= 250_000);
    }
    await export_part(f, "export.part.0");
    assert(size(must(asString(f.last("files.save").text))) <= 700_000);
  }
});
