import { Builder, includes, ok, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { ALICE, CHANNEL, DM_CHANNEL, GUILD } from "../src/real";
// Jump To in the helper: the header button, the channel, DM and message menu rows and the keybinds ask Discord for
// the first (`after: "0"`), last or a person's first and last message and then show it (`messages.jump_to`).
function server() {
  return `discord:${GUILD}:${CHANNEL}`;
}

function dm() {
  return `discord:@me:${DM_CHANNEL}`;
}

function builder() {
  return new Builder("jump-to").answer("messages.history", (payload) => {
    return Bun.deepEquals(payload?.after, "0") ? ok([{ id: "d:100" }]) : ok([{ id: "d:9000" }]);
  });
}

test("the_first_message_is_asked_from_zero_and_shown", async () => {
  const fake = await builder().start();
  await fake.menu_with("first", server(), server(), null);
  const asked = fake.last("messages.history");
  assert.deepEqual(asked.after, "0");
  assert.deepEqual(asked.limit, 1);
  assert.deepEqual(asked.room, server());
  assert.deepEqual(fake.last("messages.jump_to"), { room: server(), message: "d:100" });
  fake.assert_clean();
});

test("the_last_message_is_the_newest_page_end", async () => {
  const fake = await builder().start();
  await fake.menu_with("last", server(), server(), null);
  const matchedAfter = fake.last("messages.history").after;
  assert(matchedAfter == null || matchedAfter == null);
  assert.deepEqual(fake.last("messages.jump_to"), { room: server(), message: "d:9000" });
  fake.assert_clean();
});

test("a_dm_persons_menu_jumps_in_the_open_conversation", async () => {
  const fake = await builder().start();
  await fake.menu_with("first", ALICE, dm(), null);
  assert.deepEqual(fake.last("messages.jump_to"), { room: dm(), message: "d:100" });
  fake.assert_clean();
});

test("the_keybind_and_header_button_jump_in_the_open_room", async () => {
  const fake = await builder().start();
  await fake.menu_with("first", "", server(), null);
  assert.deepEqual(fake.last("messages.jump_to").message, "d:100");
  fake.assert_clean();
});

test("an_empty_conversation_says_so_and_jumps_nowhere", async () => {
  const fake = await new Builder("jump-to").answer("messages.history", () => ok([])).start();
  await fake.menu_with("first", server(), server(), null);
  assert(!includes(fake.methods(), "messages.jump_to"));
  assert(
    fake.called_with("ui.toast").some((toast) => includes(stringify(toast), "no messages")),
    `${inspect(fake.methods())}`,
  );
  fake.keep_drawings("jump-to");
  fake.assert_clean();
});

test("a_persons_last_message_is_the_newest_search_hit", async () => {
  const fake = await new Builder("jump-to")
    .answer("messages.get", () => ok({ id: "d:55", author: { id: `discord:${ALICE}` } }))
    .answer("messages.search", () =>
      ok({ total: 3, hits: [{ message: "d:90" }, { message: "d:50" }, { message: "d:20" }], indexing: false }),
    )
    .start();
  await fake.menu_with("last-user", "d:55", server(), null);
  const asked = fake.last("messages.search");
  assert.deepEqual(asked.query, `from:${ALICE}`);
  assert.deepEqual(asked.place, server());
  assert.deepEqual(fake.last("messages.jump_to"), { room: server(), message: "d:90" });
  fake.assert_clean();
});

test("a_persons_first_message_is_the_oldest_hit_of_all_of_them", async () => {
  const fake = await new Builder("jump-to")
    .answer("messages.get", () => ok({ id: "d:55", author: { id: ALICE } }))
    .answer("messages.search", (payload) => {
      return Bun.deepEquals(payload?.offset, 3)
        ? ok({ total: 4, hits: [{ message: "d:7" }], indexing: false })
        : ok({ total: 4, hits: [{ message: "d:90" }, { message: "d:50" }], indexing: false });
    })
    .start();
  await fake.menu_with("first-user", "d:55", server(), null);
  assert.deepEqual(size(fake.called_with("messages.search")), 2);
  assert.deepEqual(fake.last("messages.jump_to"), { room: server(), message: "d:7" });
  fake.assert_clean();
});

test("nobody_found_says_so", async () => {
  const fake = await new Builder("jump-to")
    .answer("messages.get", () => ok({ id: "d:55", author: { id: ALICE } }))
    .answer("messages.search", () => ok({ total: 0, hits: [], indexing: false }))
    .start();
  await fake.menu_with("last-user", "d:55", server(), null);
  assert(!includes(fake.methods(), "messages.jump_to"));
  assert.deepEqual(fake.toasts, ["No messages found from this person in this conversation"]);
  fake.keep_drawings("jump-to");
  fake.assert_clean();
});
