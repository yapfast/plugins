import fs from "node:fs";
import {
  Builder,
  asArray,
  asObject,
  asString,
  base64,
  includes,
  isEmpty,
  must,
  ok,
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
// Message Logger in the helper: deletions and edits are logged with what
// was said, an edited row shows its earlier text, and the log exports.
function message(id, body) {
  return {
    id: id,
    room: "discord:1:2",
    body: body,
    at: 1,
    author: { id: "42", name: "ada", display_name: "Ada" },
  };
}

test("deletes_and_edits_are_kept", async () => {
  const fake = await new Builder("message-logger")
    .stored("config", { where_from: true })
    .answer("rooms.list", () => ok([{ id: "discord:1:2", name: "general", network: "discord", server: "1" }]))
    .answer("servers.list", () => ok([{ id: "1", name: "the hangout", muted: false }]))
    .start();
  await fake.event("message_create", "discord:1:2", "42", false, message("100", "first words"));
  const second: Record<string, any> = message("100", "second words");
  second.edited = true;
  await fake.event("message_update", "discord:1:2", "42", false, second);
  const decoration = await fake.decorate("discord:1:2", "100", "42", "second words", false);
  assert.deepEqual(
    decoration?.annotation,
    { text: "first words (edited)", tone: "muted" },
    `Vencord's Inline Edits is on by default`,
  );
  await fake.event("message_create", "discord:1:2", "42", false, message("101", "secret"));
  await fake.event("message_delete", "discord:1:2", null, false, { id: "101" });
  const log = structuredClone(must(asArray(fake.storage.log)));
  assert.deepEqual(size(log), 2);
  assert.deepEqual(log[1]?.kind, "deleted");
  assert.deepEqual(log[1]?.said?.body, "secret");
  await fake.command("logger", {});
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "secret") && includes(shown, "Now: second words"), `${shown}`);
  assert(
    includes(shown, "Deleted in #general (the hangout)") && includes(shown, "Edited in #general"),
    `Show Where Message Is From: ${shown}`,
  );
  fake.keep_drawings("message-logger");
  await fake.click("settings.page", "export", "");
  const saved = fake.last("files.save");
  assert.deepEqual(saved.name, "message-log.txt");
  assert(includes(must(asString(saved.text)), 'Ada in discord:1:2 deleted: "secret"'));
  await fake.menu("history", "100");
  assert(includes(words(fake.slots.dialog), "first words"));
  fake.assert_clean();
});

test("a_deletion_carries_the_message_and_its_files", async () => {
  const fake = await new Builder("message-logger").start();
  await fake.event("message_delete", "discord:1:2", null, false, {
    id: "d:300",
    message: {
      id: "d:300",
      room: "discord:1:2",
      body: "look",
      at: 1,
      author: { id: "9", name: "zed" },
      attachments: [{ id: "a", name: "cat.png", bytes: 10, media: "discord://a" }],
    },
  });
  const log = must(asArray(fake.storage.log));
  assert.deepEqual(log[0]?.said, {
    room: "discord:1:2",
    author: "9",
    name: "zed",
    body: "look",
    at: 1,
    files: ["cat.png"],
    bot: false,
  });
});

function said(id, room, author, body) {
  return { id: id, room: room, body: body, at: 1, author: { id: author, name: `user${author}` } };
}

// Deletes `id` (seen in `room`, by `author`) and says whether it was logged.
async function logged(fake: Fake, id, room, author) {
  await fake.event("message_create", room, author, false, said(id, room, author, "hello"));
  await fake.event("message_delete", room, null, false, { id: id });
  return ((fake.storage.log == null ? null : asArray(fake.storage.log)) ?? []).some((entry) => entry.message === id);
}

function named(id) {
  return { id: id, name: id };
}

test("the_blocklist_leaves_out_each_kind", async () => {
  const fake = await new Builder("message-logger")
    .stored("config", {
      scope: {
        allow: false,
        servers: [named("10")],
        channels: [named("discord:20:21")],
        dms: [named("discord:@me:30")],
        people: [named("40")],
      },
    })
    .start();
  assert(!(await logged(fake, "d:1", "discord:10:11", "5")), `a blocked server`);
  assert(!(await logged(fake, "d:2", "discord:20:21", "5")), `a blocked channel`);
  assert(await logged(fake, "d:3", "discord:20:22", "5"), `the server's other channel`);
  assert(!(await logged(fake, "d:4", "discord:@me:30", "5")), `a blocked DM`);
  assert(await logged(fake, "d:5", "discord:@me:31", "5"));
  assert(!(await logged(fake, "d:6", "discord:50:51", "40")), `a blocked person`);
  fake.assert_clean();
});

test("the_allowlist_logs_only_each_kind", async () => {
  const fake = await new Builder("message-logger")
    .stored("config", {
      scope: {
        allow: true,
        always_dms: false,
        servers: [named("10")],
        channels: [named("discord:20:21")],
        dms: [named("discord:@me:30")],
        people: [named("40")],
      },
    })
    .start();
  assert(await logged(fake, "d:1", "discord:10:11", "5"), `an allowed server`);
  assert(await logged(fake, "d:2", "discord:20:21", "5"), `an allowed channel`);
  assert(!(await logged(fake, "d:3", "discord:20:22", "5")));
  assert(await logged(fake, "d:4", "discord:@me:30", "5"), `an allowed DM`);
  assert(!(await logged(fake, "d:5", "discord:@me:31", "5")));
  assert(await logged(fake, "d:6", "discord:50:51", "40"), `an allowed person`);
  assert(!(await logged(fake, "d:7", "discord:50:51", "41")));
});

test("menus_and_the_pickers_edit_the_lists", async () => {
  const fake = await new Builder("message-logger")
    .answer("rooms.list", () =>
      ok([
        { id: "discord:10:11", name: "general", network: "discord", server: "10" },
        { id: "discord:@me:30", name: "Ada", network: "discord", dm: true },
      ]),
    )
    .answer("rooms.get", (payload) => ok({ id: payload?.room, name: "memes", network: "discord", server: "10" }))
    .start();
  await fake.menu("skip-channel", "discord:10:12");
  const config = fake.storage.config?.scope;
  assert.deepEqual(config.channels, [{ id: "discord:10:12", name: "#memes" }]);
  assert(!(await logged(fake, "d:1", "discord:10:12", "5")));
  // The page's picker adds a server by name, and Remove takes it away.
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "#general") && includes(page, "Delete Style") && includes(page, "Log Deletes"), `${page}`);
  fake.keep_drawings("message-logger-page");
  await fake.click("settings.page", "add.servers", "");
  assert.deepEqual(fake.storage.config?.scope?.servers?.[0]?.id, "10");
  assert(!(await logged(fake, "d:2", "discord:10:11", "5")));
  await fake.click("settings.page", "remove.servers.0", "");
  assert(await logged(fake, "d:3", "discord:10:11", "5"));
  // Switching to the allowlist makes "Log this" add.
  await fake.set_widget("settings.page", "mode", "Only what's listed", "");
  await fake.menu("log-person", "77");
  assert.deepEqual(fake.storage.config?.scope?.people?.[0]?.id, "77");
  assert(await logged(fake, "d:4", "discord:99:98", "77"));
  // The one "Log or stop logging this" row flips it back and forth.
  await fake.menu("toggle-person", "77");
  assert.deepEqual(fake.storage.config?.scope?.people, []);
  assert(!(await logged(fake, "d:5", "discord:99:98", "77")));
  await fake.menu("toggle-person", "77");
  assert(await logged(fake, "d:6", "discord:99:98", "77"));
  await fake.set_widget("settings.page", "mode", "Everything except what's listed", "");
  assert(!(await logged(fake, "d:7", "discord:10:12", "5")), `left out earlier`);
  await fake.menu("toggle-channel", "discord:10:12");
  assert(await logged(fake, "d:8", "discord:10:12", "5"));
});

test("files_ghost_pings_looks_and_collapsing", async () => {
  const fake = await new Builder("message-logger")
    .answer("media.get", () => ok({ bytes: 3, bytes_base64: "R0lG" }))
    .start();
  // The look is sent at start, and again each time one part changes;
  // each call carries the whole look.
  const first = fake.last("messages.retain_style");
  // Vencord's default Delete Style, Red text: the red words only.
  assert.deepEqual(first, { red_text: true, red_ground: false, strike: false, faded: false, tag: false });
  await fake.set_widget("settings.page", "strike", "true", "");
  await fake.set_widget("settings.page", "tag", "true", "");
  assert.deepEqual(fake.last("messages.retain_style"), {
    red_text: true,
    red_ground: false,
    strike: true,
    faded: false,
    tag: true,
  });
  assert.deepEqual(size(fake.called_with("messages.retain_style")), 3);
  assert.deepEqual(fake.storage.config?.look?.strike, true);
  await fake.event("message_delete", "discord:1:2", null, false, {
    id: "d:9",
    message: {
      id: "d:9",
      room: "discord:1:2",
      body: "hey <@me>",
      at: 1,
      mentions_me: true,
      author: { id: "5", name: "zed" },
      attachments: [{ id: "a", name: "cat.gif", bytes: 3, media: "discord://a" }],
    },
  });
  assert(must(asString(fake.last("notify.send").text)).startsWith("Ghost ping: zed"));
  const entry = fake.storage.log?.[0];
  assert.deepEqual(entry.kept?.[0], "file:d:9:0");
  assert.deepEqual(fake.storage["file:d:9:0"]?.bytes_base64, "R0lG");
  await fake.set_widget("settings.page", "collapse", "true", "");
  const collapsed = await fake.decorate("discord:1:2", "d:9", "5", "", false);
  assert.deepEqual(collapsed.hide, true);
  await fake.click("message", "show-deleted", "d:9");
  assert((await fake.decorate("discord:1:2", "d:9", "5", "", false))?.hide == null);
  await fake.command("logger", {});
  await fake.click("dialog", "save.0.0", "discord:1:2");
  assert.deepEqual(fake.last("files.save"), { name: "cat.gif", bytes_base64: "R0lG" });
});

// The settings page used step by step, for the screenshots and the video.
test("a_recorded_walk_through_the_settings_page", async () => {
  const fake = await new Builder("message-logger")
    .answer("rooms.list", () =>
      ok([
        { id: "discord:10:11", name: "general", network: "discord", server: "10" },
        { id: "discord:10:12", name: "memes", network: "discord", server: "10" },
        { id: "discord:20:21", name: "dev", network: "discord", server: "20" },
        { id: "discord:@me:30", name: "Ada", network: "discord", dm: true },
        { id: "discord:@me:31", name: "trip crew", network: "discord", dm: true },
      ]),
    )
    .answer("rooms.get", (payload) => ok({ id: payload?.room, name: "memes", network: "discord", server: "10" }))
    .start();
  for (const [id, name] of [
    ["41", "Juno"],
    ["42", "Marcus"],
    ["43", "Priya"],
  ] as const) {
    await fake.event("message_create", "discord:10:11", id, false, {
      id: `d:${id}`,
      room: "discord:10:11",
      body: "hi",
      at: 1,
      author: { id: id, name: name },
    });
  }
  const steps = [
    ["", "", ""],
    ["pick.servers", "Server · #dev", "scroll"],
    ["add.servers", "", ""],
    ["pick.channels", "#memes", ""],
    ["add.channels", "", ""],
    ["pick.people", "Marcus", ""],
    ["add.people", "", ""],
    ["mode.allow", "", ""],
    ["strike", "true", "scroll"],
    ["collapse", "true", ""],
    ["show_edits.2", "", ""],
    ["file_kb", "640", "scroll"],
  ];
  const out: any[] = [];
  for (const [id, value, how] of steps) {
    if (!isEmpty(id)) {
      await fake.set_widget("settings.page", id, value, "");
    }
    out.push({ step: id, value: value, how: how, page: fake.slots["settings.page"] });
  }
  fs.mkdirSync(path.join(root(), "harness/out"), { recursive: true });
  fs.writeFileSync(path.join(root(), "harness/out/message-logger-walk.json"), must(JSON.stringify(out, null, 2)));
  const scope = fake.storage.config?.scope;
  assert.deepEqual(scope.servers?.[0]?.id, "20");
  assert.deepEqual(scope.channels?.[0]?.id, "discord:10:12");
  assert.deepEqual(scope.people?.[0]?.id, "42");
  assert.deepEqual(scope.allow, true);
});

test("the_added_rows_leave_out_and_keep_as_they_say", async () => {
  const fake = await new Builder("message-logger")
    .stored("config", { days: 2, own_edits: true })
    .answer("servers.list", () =>
      ok([
        { id: "10", name: "Loud", muted: true },
        { id: "20", name: "Calm", muted: false, muted_channels: ["22"] },
      ]),
    )
    .answer("people.blocked", () => ok([{ id: "66", name: "troll" }]))
    .start();
  assert.deepEqual(fake.storage.config?.minutes, 2880, `Days Kept moved into minutes once`);
  assert(fake.storage.config?.days == null);
  assert(!(await logged(fake, "1", "discord:5:6", "66")), `Ignore Blocked Users is on by default`);
  assert(await logged(fake, "2", "discord:10:11", "7"), `muted guilds count only when asked`);
  await fake.set_widget("settings.page", "muted_servers", "true", "");
  await fake.set_widget("settings.page", "muted_channels", "true", "");
  assert(!(await logged(fake, "3", "discord:10:11", "7")), `a muted guild`);
  assert(!(await logged(fake, "4", "discord:20:22", "7")), `a muted channel`);
  assert(await logged(fake, "5", "discord:20:21", "7"));
  await fake.set_widget("settings.page", "webhooks", "true", "");
  await fake.event("message_create", "discord:20:21", "8", false, {
    id: "6",
    room: "discord:20:21",
    body: "hook",
    at: 1,
    webhook: true,
    author: { id: "8", name: "Hook" },
  });
  await fake.event("message_delete", "discord:20:21", null, false, { id: "6" });
  assert(!must(asArray(fake.storage.log)).some((entry) => entry.message === "6"), `Ignore Webhooks`);
  // Ignore Self Edits: your own edit isn't logged.
  await fake.event("message_create", "discord:20:21", "me", true, said("7", "discord:20:21", "me", "mine"));
  const fixed: Record<string, any> = said("7", "discord:20:21", "me", "mine, fixed");
  fixed.edited = true;
  await fake.event("message_update", "discord:20:21", "me", true, fixed);
  assert(!must(asArray(fake.storage.log)).some((entry) => entry.message === "7"));
  // Attachment File Extensions: a .txt isn't kept, a .png is asked for.
  await fake.event("message_delete", "discord:20:21", null, false, {
    id: "8",
    message: {
      id: "8",
      room: "discord:20:21",
      body: "files",
      at: 1,
      author: { id: "9", name: "zed" },
      attachments: [
        { id: "a", name: "notes.txt", bytes: 10, media: "discord://a" },
        { id: "b", name: "cat.png", bytes: 10, media: "discord://b" },
      ],
    },
  });
  const asked = fake.called_with("media.get").map((p) => asString(p.url) ?? "");
  assert.deepEqual(asked, ["discord://b"], `only the listed kinds are fetched`);
  // Save Messages off: nothing more goes in the log.
  await fake.set_widget("settings.page", "save", "false", "");
  assert(!(await logged(fake, "9", "discord:20:21", "7")));
  const page = words(fake.slots["settings.page"]);
  for (const row of [
    "What is logged",
    "Saved logs",
    "Deleted look",
    "Notifications",
    "Ignore Self Edits",
    "Ignore Webhooks",
    "Ignore Muted Guilds",
    "Attachment File Extensions",
    "Time Based Cleanup Minutes",
    "Clear Logs On Restart",
    "Import logs",
    "Toast On Edit",
  ]) {
    assert(includes(page, row), `${row}: ${page}`);
  }
  fake.keep_drawings("message-logger-page");
  fake.assert_clean();
});

test("import_logs_reads_an_exported_file", async () => {
  const exported = [
    {
      kind: "deleted",
      message: "500",
      said: { room: "discord:1:2", author: "4", name: "Old", body: "from before", at: 1 },
      when: 5,
    },
  ];
  const bytes = base64(Buffer.from(stringify(exported)));
  const fake = await new Builder("message-logger")
    .answer("http.read", () => ok({ data_base64: structuredClone(bytes), eof: true }))
    .start();
  await fake.click("settings.page", "import", "");
  assert.deepEqual(fake.last("files.open").extensions, ["json"]);
  await fake.finish("files.open", ok({ opened: true, body: 3 }));
  const log = must(asArray(fake.storage.log));
  assert.deepEqual(size(log), 1);
  assert.deepEqual(log[0]?.said?.body, "from before");
  assert(
    fake.toasts.some((toast) => toast === "Imported 1 logs"),
    `${inspect(fake.toasts)}`,
  );
});

test("clear_logs_on_restart", async () => {
  const fake = await new Builder("message-logger")
    .stored("config", { clear_on_start: true })
    .stored("log", [
      {
        kind: "deleted",
        message: "1",
        said: { room: "r", author: "4", name: "x", body: "y", at: 1 },
        when: 5,
      },
    ])
    .start();
  assert(fake.storage.log == null);
  fake.assert_clean();
});

test("a_preview_arriving_is_not_an_edit", async () => {
  const fake = await new Builder("message-logger").start();
  const link = "https://klipy.com/gifs/dance";
  await fake.event("message_create", "discord:1:2", "42", false, message("300", link));
  // The updates Discord sends when the link's preview arrives carry no
  // edited_timestamp, whatever words the host draws for the message.
  await fake.event("message_update", "discord:1:2", "42", false, message("300", ""));
  await fake.event("message_update", "discord:1:2", "42", false, message("300", link));
  const decoration = await fake.decorate("discord:1:2", "300", "42", link, false);
  assert(decoration == null, `no (edited) line: ${decoration}`);
  assert(isEmpty((fake.storage.log == null ? null : asArray(fake.storage.log)) ?? []), `nothing logged`);
  // The same message really edited is logged.
  const real: Record<string, any> = message("300", "dance, edited");
  real.edited = true;
  await fake.event("message_update", "discord:1:2", "42", false, real);
  assert.deepEqual(size(must(asArray(fake.storage.log))), 1);
  assert.deepEqual(fake.storage.log?.[0]?.said?.body, link);
});

// A deleted row Yapfast keeps goes from the channel's view once its history
// is cleared (Vencord removes the message from the view), and an edited
// message loses its earlier versions.
test("clearing_history_hides_the_kept_rows", async () => {
  const fake = await new Builder("message-logger").start();
  const room = "discord:1:2";
  for (const id of ["d:1", "d:2", "d:3"]) {
    await fake.event("message_create", room, "5", false, said(id, room, "5", "words"));
    await fake.event("message_delete", room, null, false, { id: id });
  }
  // d:9 is deleted in another channel and never logged (a blocked person would do the same).
  await fake.event("message_delete", "discord:1:9", null, false, { id: "d:9" });
  assert.deepEqual(
    (await fake.decorate(room, "d:1", "5", "words", false))?.hide ?? null,
    null,
    `a deleted row shows until cleared`,
  );
  // Clear message history on one message.
  await fake.menu_with("clear-history", "d:1", room, null);
  assert.deepEqual((await fake.decorate(room, "d:1", "5", "words", false))?.hide, true);
  assert.deepEqual((await fake.decorate(room, "d:2", "5", "words", false))?.hide ?? null, null);
  assert.deepEqual(size(must(asArray(fake.storage.log))), 2);
  // Clear message log on a conversation menu: every deleted row of that channel, logged or not.
  await fake.menu_with("clear-log", room, room, null);
  for (const id of ["d:2", "d:3"]) {
    assert.deepEqual((await fake.decorate(room, id, "5", "words", false))?.hide, true, `${id}`);
  }
  assert.deepEqual(
    (await fake.decorate("discord:1:9", "d:9", "5", "words", false))?.hide ?? null,
    null,
    `another channel's row stays`,
  );
  assert(isEmpty(must(asArray(fake.storage.log))));
  // Clear logs: everything Yapfast kept, including the row that was never logged.
  await fake.command("logger-clear", {});
  assert.deepEqual((await fake.decorate("discord:1:9", "d:9", "5", "words", false))?.hide, true);
});

test("clearing_an_edited_message_drops_its_versions", async () => {
  const fake = await new Builder("message-logger").start();
  const room = "discord:1:2";
  await fake.event("message_create", room, "5", false, said("d:7", room, "5", "one"));
  const two: Record<string, any> = said("d:7", room, "5", "two");
  two.edited = true;
  await fake.event("message_update", room, "5", false, two);
  assert.deepEqual(size(must(asArray(fake.storage.log))), 1);
  await fake.menu_with("clear-history", "d:7", room, null);
  assert(isEmpty(must(asArray(fake.storage.log))));
  assert(isEmpty(must(asObject(fake.storage.edits))));
  assert.deepEqual((await fake.decorate(room, "d:7", "5", "two", false))?.annotation ?? null, null);
});

test("a malformed import leaves existing logs untouched", async () => {
  const good = {
    kind: "deleted",
    message: "d:1",
    when: 5,
    said: { room: "r", author: "4", name: "Ada", body: "hi", at: 1 },
  };
  let data = "";
  const fake = await new Builder("message-logger")
    .stored("log", [good])
    .answer("http.read", () => ok({ data_base64: data, eof: true }))
    .start();
  for (const bad of [
    {},
    [1, 2],
    [{ kind: "deleted", message: "d:1", when: 5 }],
    [
      { ...good, message: "d:2" },
      { ...good, said: {} },
    ],
  ]) {
    data = base64(Buffer.from(stringify(bad)));
    await fake.click("settings.page", "import", "");
    await fake.finish("files.open", ok({ opened: true, body: 3 }));
    assert.match(fake.toasts.at(-1) ?? "", /Couldn't import/);
    assert.deepEqual(fake.storage.log, [good]);
    assert.equal(fake.called_with("storage.set").filter((p) => p.key === "log").length, 0);
  }
});

test("collapsed rows use the latest deletion and forget cleared logs", async () => {
  const log = Array.from({ length: 2000 }, (_, i) => ({
    kind: "deleted",
    message: "d:" + i,
    when: i,
    said: { room: "r", author: "4", name: "Ada", body: "gone", at: 1 },
  }));
  const fake = await new Builder("message-logger").stored("config", { collapse: true }).stored("log", log).start();
  fake.clear();
  for (const id of ["d:0", "d:999", "d:1999"]) {
    const result = await fake.decorate("discord:1:2", id, "4", "", false);
    assert.equal(result?.hide, true);
    assert(stringify(result).includes("Ada"));
  }
  assert(!fake.called_with("storage.get").some((p) => p.key === "log"));
  await fake.command("logger-clear", {});
  assert.deepEqual(await fake.decorate("discord:1:2", "d:0", "4", "", false), { hide: true });
});

test("exporting a previously stored log removes temporary fields", async () => {
  const saved = { room: "r", author: "4", name: "Ada", body: "hi", at: 1, files: ["cat.png"], bot: false };
  const said = { ...saved, media: ["signed URL"], avatar: "avatar URL", own: true, mentions_me: true };
  const fake = await new Builder("message-logger")
    .stored("config", { export: "json" })
    .stored("log", [{ kind: "deleted", message: "d:1", when: 5, said }])
    .start();
  await fake.click("settings.page", "export", "");
  const exported = JSON.parse(fake.last("files.save").text);
  assert.deepEqual(exported[0].said, saved);
});

// A row has 16 ms, and three misses in a minute turn the plugin off. The
// saved edits and deletions are read as the plugin starts, not on a row.
test("rows_draw_in_time_with_a_full_log", async () => {
  const id = (at: number) => String(1000000000000000000n + BigInt(at));
  const edits = Object.fromEntries(range(0, 1000).map((at) => [id(at), ["a", "b", "c", "x".repeat(400)]]));
  const gone = range(0, 2000).map((at) => ({ id: id(5000 + at), room: "discord:1:2", cleared: at === 0 }));
  const fake = await new Builder("message-logger").stored("edits", edits).stored("gone", gone).start();
  assert.deepEqual((await fake.decorate("discord:1:2", id(5000), "ada", "x", false)).hide, true);
  for (const at of range(0, 30)) {
    const row = await fake.decorate("discord:1:2", id(at), "ada", "x", false);
    assert(includes(stringify(row), "xxx"), stringify(row));
  }
  fake.assert_clean();
});
