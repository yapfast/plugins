import { Builder, asArray, asString, isEmpty, must, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// sidebar-chat in the helper: Open Sidebar Chat from a room's or a person's menu, Open Previous Chat, the kept room on start.
const A = "discord:1:2";
const B = "discord:1:3";
const C = "discord:4:5";
const DM = "discord:@me:77";
function build() {
  return new Builder("sidebar-chat")
    .answer("account.me", () => ok({ id: "1400000000000000001", name: "Me" }))
    .answer("people.get", () => ok({ id: "1400000000000000050", name: "ada", display_name: "Ada" }))
    .answer("rooms.list", () =>
      ok([
        { id: "discord:@me:9", name: "Study group", dm: true, group: true },
        { id: "discord:@me:77", name: "Ada", dm: true },
      ]),
    );
}

async function started() {
  const fake = await build().start();
  await fake.select_room(A);
  return fake;
}

function stored(fake: Fake, key) {
  return fake.storage[key] ?? null;
}

test("the_menus_name_their_rows", async () => {
  const fake = await build().start();
  const menus = must(asArray(fake.manifest.menus));
  const targets = menus.map((m) => must(asString(m.target)));
  assert.deepEqual(targets, ["channel", "thread", "group_dm", "user"]);
  assert(menus.every((m) => m.label === "Open Sidebar Chat"));
  assert(
    fake.calls.every((c) => c.method !== "ui.open_beside"),
    `nothing opens by itself`,
  );
  fake.assert_clean();
});

test("a_rooms_menu_opens_it_beside", async () => {
  const fake = await started();
  await fake.menu("open", B);
  assert.deepEqual(fake.api.beside, B);
  fake.assert_clean();
});

test("a_persons_menu_opens_their_direct_message", async () => {
  const fake = await started();
  await fake.menu("user", "1400000000000000050");
  assert.deepEqual(fake.api.beside, DM);
  assert.deepEqual(fake.last("people.get").person, "1400000000000000050");
  fake.assert_clean();
});

test("the_open_room_cannot_sit_beside_itself_and_says_so", async () => {
  const fake = await started();
  await fake.menu("open", A);
  assert(fake.api.beside == null);
  assert(!isEmpty(fake.called_with("ui.toast")), `${inspect(fake.methods())}`);
  fake.clear();
  await fake.change({ say_refusals: false });
  await fake.menu("open", A);
  assert(isEmpty(fake.called_with("ui.toast")));
  fake.assert_clean();
});

test("open_previous_steps_back_to_the_last_sidebar_chat", async () => {
  const fake = await started();
  for (const room of [B, C]) {
    await fake.menu("open", room);
    await fake.event("beside_change", null, null, false, { room: room, split: true, open: A });
  }
  assert.deepEqual(stored(fake, "history"), [B, C]);
  await fake.input({ kind: "keybind", action: "previous" });
  assert.deepEqual(fake.api.beside, B);
  await fake.input({ kind: "keybind", action: "close" });
  assert(fake.api.beside == null);
  fake.assert_clean();
});

test("the_sidebar_comes_back_on_the_next_start", async () => {
  const fake = await started();
  await fake.event("beside_change", null, null, false, { room: B, split: true, open: A });
  assert.deepEqual(stored(fake, "kept"), B);
  const next = await build().stored("kept", B).start();
  await next.select_room(A);
  assert.deepEqual(next.api.beside, B, `reopened once`);
  const off = await build().stored("kept", B).setting("persist_sidebar", false).start();
  assert(off.api.beside == null);
});
