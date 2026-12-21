import { Builder, asString, includes, must, noneOr, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Export messages with the real shapes: timeline messages (`discord:<id>` authors, `d:`/`n:`
// row ids, rendered bodies), the room the plugin may never have been told, and the host's
// `files.save` name rule (no `:` in a file name).
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

function open_room() {
  return ok(real.room_view(room(), "general"));
}

function page() {
  const parts = [real.Text("hi "), { kind: "User", id: real.BOB, name: "Bob" }, real.Text(" :wave:")];
  return ok([
    real.timeline_message(room(), real.message_id(real.MESSAGE), real.ALICE, "Alice", parts),
    real.timeline_message(room(), real.sent_row_id("1400000000000000777"), real.ME, "Me", [real.Text("mine")]),
  ]);
}

test("ids_in_the_file_are_discord_snowflakes_never_yapfast_ids", async () => {
  let fake = await new Builder("export-messages")
    .setting("ids", true)
    .setting("format", "json")
    .answer("messages.history", () => page())
    .start();
  await fake.command_in("export-messages", { count: 50 }, room());
  const saved = fake.last("files.save");
  const file = must(asString(saved.text));
  assert(!includes(file, "discord:") && !includes(file, '"d:') && !includes(file, "n:1"), `${file}`);
  const items = must(JSON.parse(file));
  assert.deepEqual(items[0]?.author_id, real.ALICE);
  assert.deepEqual(items[0]?.id, real.MESSAGE);
  // An own row id is a nonce, not a message id: no id is claimed for it.
  assert(
    noneOr(items[1]?.id, (id) => id == null || id === ""),
    `${items[1]}`,
  );
  assert.deepEqual(items[1]?.author_id, real.ME);
  const text = await new Builder("export-messages")
    .setting("ids", true)
    .answer("messages.history", () => page())
    .start();
  await text.close();
  // Text and markdown tags too.
  for (const format of ["text", "markdown"]) {
    const fake = await new Builder("export-messages")
      .setting("ids", true)
      .setting("format", format)
      .answer("messages.history", () => page())
      .start();
    await fake.command_in("export-messages", {}, room());
    const file = must(asString(fake.last("files.save").text));
    assert(
      !includes(file, "discord:") &&
        !includes(file, " d:") &&
        !includes(file, "[d:") &&
        !includes(file, "/ d:") &&
        !includes(file, "n:1"),
      `${file}`,
    );
    assert(includes(file, `[${real.ALICE} / ${real.MESSAGE}]`), `${file}`);
  }
});

test("the_menu_exports_one_message_into_a_name_the_host_accepts", async () => {
  const fake = await new Builder("export-messages")
    .answer("rooms.selected", () => open_room())
    .answer("messages.get", () =>
      ok(
        real.timeline_message(real.room(real.GUILD, real.CHANNEL), "d:1400000000000000001", real.ALICE, "Alice", [
          real.Text("hello"),
        ]),
      ),
    )
    .start();
  // No room_selected was ever seen: the menu must still find the open room.
  await fake.menu("export", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get"), { room: room(), message: "d:1400000000000000001" });
  const saved = fake.last("files.save");
  const name = must(asString(saved.name));
  assert(!includes(name, [":", "/", "\\"]), `${name}`);
  assert(name.startsWith("message-1400000000000000001-") && name.endsWith(".txt"), `${name}`);
});

test("an_own_row_is_named_without_the_nonce_prefix", async () => {
  // `messages.get` of an own message may answer with the row id `n:<nonce>`.
  const fake = await new Builder("export-messages")
    .answer("rooms.selected", () => open_room())
    .answer("messages.get", () =>
      ok(
        real.timeline_message(real.room(real.GUILD, real.CHANNEL), "n:1400000000000000777", real.ME, "Me", [
          real.Text("mine"),
        ]),
      ),
    )
    .start();
  await fake.menu("export", "n:1400000000000000777");
  const name = must(asString(fake.last("files.save").name));
  assert(!includes(name, ":"), `the host refuses a file name with a colon: ${name}`);
});

test("the_format_setting_changes_the_extension", async () => {
  for (const [format, ext] of [
    ["text", "txt"],
    ["markdown", "md"],
    ["json", "json"],
  ] as const) {
    let fake = await new Builder("export-messages")
      .setting("format", format)
      .answer("messages.history", () => page())
      .start();
    await fake.command_in("export-messages", {}, room());
    assert.deepEqual(fake.last("files.save").name, `messages.${ext}`);
  }
  const fake = await new Builder("export-messages")
    .setting("attachments", false)
    .answer("messages.history", () => page())
    .start();
  await fake.command_in("export-messages", { count: 1000 }, room());
  assert.deepEqual(fake.last("messages.history"), { room: room(), limit: 500 });
});
