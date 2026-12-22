import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  size,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Collapse Embeds in the helper: a message with embeds or files gets a
// button, folding hides them, the state is kept, the settings change it.
const ROOM = "discord:111111111111111111:222222222222222222";
const ID = "d:333333333333333333";
const DIGITS = "333333333333333333";
function message(id, embeds, files, flags) {
  return {
    id: id,
    room: ROOM,
    body: "look",
    at: 1_764_352_920_000,
    author: { id: "5", name: "cy" },
    embeds: embeds,
    attachments: files,
    flags: flags,
  };
}

function embeds() {
  return [{ url: "https://example.com/a", title: "A page", provider: "Example" }];
}

function files() {
  return [
    { id: "1", name: "notes.txt", bytes: 12, media: "discord://1" },
    { id: "2", name: "log.txt", bytes: 3, media: "discord://2" },
  ];
}

async function arrive(fake: Fake, message) {
  await fake.event("message_create", ROOM, "5", false, message);
}

function row(decoration) {
  return words(decoration?.tree);
}

test("an_embed_and_its_files_fold_and_open", async () => {
  const fake = await new Builder("collapse-embeds").start();
  await arrive(fake, message(ID, embeds(), files(), 0));
  let open = await fake.decorate(ROOM, ID, "5", "look", false);
  assert(open.hide_embeds == null && open.hide_media == null, `${open}`);
  const cells = must(asArray(open.tree?.rows?.[0]?.cells), "one row");
  assert.deepEqual(size(cells), 2, `one control per kind, nothing else while open: ${open}`);
  assert.deepEqual([asString(cells[0]?.icon), asString(cells[1]?.icon)], ["eye-off", "eye-off"]);
  await fake.click("message", "embeds", ID);
  const folded = await fake.decorate(ROOM, ID, "5", "look", false);
  assert.deepEqual(folded.hide_embeds, true, `${folded}`);
  assert(folded.hide_media == null);
  assert(includes(row(folded), "Example"), `${row(folded)}`);
  assert.deepEqual(fake.storage.states?.[`e:${DIGITS}`]?.shown, false);
  await fake.click("message", "files", ID);
  const both = await fake.decorate(ROOM, ID, "5", "look", false);
  assert.deepEqual([structuredClone(both.hide_embeds), structuredClone(both.hide_media)], [true, true]);
  assert(includes(row(both), "notes.txt, log.txt"), `${row(both)}`);
  await fake.click("message", "embeds", ID);
  await fake.click("message", "files", ID);
  open = await fake.decorate(ROOM, ID, "5", "look", false);
  assert(open.hide_embeds == null && open.hide_media == null);
  assert(includes(fake.methods(), "ui.redecorate"));
  fake.keep_drawings("collapse-embeds");
  fake.assert_clean();
});

test("a_plain_message_gets_nothing_and_a_suppressed_embed_no_button", async () => {
  const fake = await new Builder("collapse-embeds").start();
  await arrive(fake, message("d:444444444444444444", [], [], 0));
  assert((await fake.decorate(ROOM, "d:444444444444444444", "5", "hi", false))?.tree == null);
  await arrive(fake, message("d:555555555555555555", embeds(), [], 4));
  assert((await fake.decorate(ROOM, "d:555555555555555555", "5", "hi", false))?.tree == null);
  fake.assert_clean();
});

test("collapse_by_default_and_the_kinds_settings", async () => {
  const fake = await new Builder("collapse-embeds")
    .setting("collapse_by_default", true)
    .setting("attachments", false)
    .start();
  await arrive(fake, message(ID, embeds(), files(), 0));
  const folded = await fake.decorate(ROOM, ID, "5", "look", false);
  assert.deepEqual(folded.hide_embeds, true);
  assert(folded.hide_media == null, `attachments are off: ${folded}`);
  await fake.click("message", "embeds", ID);
  assert((await fake.decorate(ROOM, ID, "5", "look", false))?.hide_embeds == null, `opened by hand`);
  fake.assert_clean();
});

test("names_can_be_counts_and_states_can_go_unsaved", async () => {
  const fake = await new Builder("collapse-embeds")
    .setting("collapse_by_default", true)
    .setting("names", false)
    .setting("save_states", false)
    .start();
  await arrive(fake, message(ID, embeds(), files(), 0));
  const folded = await fake.decorate(ROOM, ID, "5", "look", false);
  assert(includes(row(folded), "1 embed") && includes(row(folded), "2 attachments"), `${row(folded)}`);
  await fake.click("message", "embeds", ID);
  assert(fake.storage.states == null, `nothing kept: ${inspect(fake.storage)}`);
  fake.assert_clean();
});

test("states_are_kept_between_runs_and_old_ones_forgotten", async () => {
  const fake = await new Builder("collapse-embeds")
    .stored("states", {
      [`e:${DIGITS}`]: { shown: false, seen: 4_000_000_000_000 },
      "e:111111111111111111": { shown: false, seen: 1 },
    })
    .start();
  assert(
    fake.storage.states?.["e:111111111111111111"] == null,
    `older than the save duration: ${inspect(fake.storage.states)}`,
  );
  await arrive(fake, message(ID, embeds(), [], 0));
  assert.deepEqual((await fake.decorate(ROOM, ID, "5", "look", false))?.hide_embeds, true);
  fake.assert_clean();
});

test("a_message_it_has_not_seen_is_asked_for_once_and_then_drawn", async () => {
  const fake = await new Builder("collapse-embeds").answer("messages.get", () => pending("later")).start();
  assert((await fake.decorate(ROOM, ID, "5", "look", false))?.tree == null);
  assert((await fake.decorate(ROOM, ID, "5", "look", false))?.tree == null);
  assert.deepEqual(size(fake.called_with("messages.get")), 1);
  await fake.finish("messages.get", ok(message(DIGITS, embeds(), [], 0)));
  assert(size(fake.called_with("ui.redecorate")) >= 1);
  assert((await fake.decorate(ROOM, ID, "5", "look", false))?.tree != null);
  fake.assert_clean();
});

test("history_of_an_opened_room_is_read", async () => {
  const fake = await new Builder("collapse-embeds")
    .answer("messages.history", () => ok([message(DIGITS, embeds(), files(), 0)]))
    .start();
  await fake.event("room_selected", ROOM, null, true, {});
  assert.deepEqual(fake.last("messages.history").room, ROOM);
  assert((await fake.decorate(ROOM, ID, "5", "look", false))?.tree != null);
  assert(isEmpty(fake.called_with("messages.get")), `history already told it`);
  fake.assert_clean();
});

test("starts_with_nothing_set", async () => {
  const fake = await new Builder("collapse-embeds").start();
  assert(Object.hasOwn(fake.slots, "settings.page"));
  fake.assert_clean();
});
