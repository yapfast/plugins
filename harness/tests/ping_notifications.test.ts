import {
  Builder,
  asArray,
  includes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
// Ping Notifications in the helper: mentions and DMs draw a readable card
// while Yapfast is in front, and never a system notification (Yapfast's own
// does that).
function message(room, body, mentions_me) {
  return {
    id: "d:1",
    room: room,
    body: body,
    at: 1,
    mentions_me: mentions_me,
    author: { id: "123456789012345678", name: "ada", display_name: "Ada" },
  };
}

async function makeFake() {
  return await new Builder("ping-notifications")
    .answer("rooms.get", (payload) => ok({ id: payload?.room, name: "general", network: "discord" }))
    .start();
}

// The cards on screen: a row each with a divider between.
function cards(fake: Fake) {
  const toast = fake.slots.toast;
  return toast == null ? 0 : ((asArray(toast.rows)?.length ?? 0) + 1) / 2;
}

function shown(fake: Fake) {
  return (fake.slots.toast == null ? null : stringify(fake.slots.toast)) ?? "";
}

test("a_mention_is_one_readable_card", async () => {
  const fake = await makeFake();
  await fake.event(
    "message_create",
    "discord:1:2",
    "123456789012345678",
    false,
    message("discord:1:2", "hey <@123456789012345678> look <:cat:623456789012345678>", true),
  );
  const card = shown(fake);
  assert(includes(card, "Ada in general") && includes(card, "hey @ada look :cat:"), `${card}`);
  assert(isEmpty(fake.called_with("notify.send")), `Yapfast's own notification does the system one`);
  await fake.click("toast", "open.1", "");
  assert.deepEqual(fake.last("messages.jump_to"), { room: "discord:1:2", message: "d:1" });
  fake.keep_drawings("ping-notifications");
  fake.assert_clean();
});

test("dms_show_and_plain_server_messages_do_not", async () => {
  const fake = await makeFake();
  await fake.event("message_create", "discord:1:2", null, false, message("discord:1:2", "just talking", false));
  assert.deepEqual(cards(fake), 0);
  await fake.event("message_create", "discord:@me:3", null, false, message("discord:@me:3", "hello", false));
  assert.deepEqual(cards(fake), 1);
  assert(includes(shown(fake), "Ada in general"), `${shown(fake)}`);
  assert(isEmpty(fake.called_with("notify.send")));
});

test("the_open_conversation_and_own_messages_are_left_unless_asked", async () => {
  const fake = await makeFake();
  await fake.event("room_selected", "discord:@me:3", null, true, { id: "discord:@me:3", name: "Ada" });
  await fake.event("message_create", "discord:@me:3", null, false, message("discord:@me:3", "hello", false));
  assert.deepEqual(cards(fake), 0);
  const loud = await new Builder("ping-notifications").setting("show_in_active", true).setting("length", 40).start();
  await loud.event("room_selected", "discord:@me:3", null, true, { id: "discord:@me:3", name: "Ada" });
  await loud.event("message_create", "discord:@me:3", null, false, message("discord:@me:3", "long ".repeat(30), false));
  assert.deepEqual(cards(loud), 1);
  assert(includes(shown(loud), "…"), `${shown(loud)}`);
  await loud.event("message_create", "discord:@me:3", null, true, message("discord:@me:3", "mine", false));
  assert.deepEqual(cards(loud), 1);
});

test("away_is_yapfasts_own_notification_unless_asked", async () => {
  const fake = await makeFake();
  await fake.event("app_focus", null, null, false, { focused: false });
  await fake.event("message_create", "discord:1:2", null, false, message("discord:1:2", "ping", true));
  assert.deepEqual(cards(fake), 0, `away: Yapfast's own desktop notification tells the person`);
  await fake.change({ when_away: true });
  await fake.event("message_create", "discord:1:2", null, false, message("discord:1:2", "ping", true));
  assert.deepEqual(cards(fake), 1);
  assert(isEmpty(fake.called_with("notify.send")));
});

test("friends_in_servers_and_muted_places", async () => {
  const fake = await new Builder("ping-notifications")
    .setting("friends", true)
    .answer("rooms.get", (payload) => ok({ id: payload?.room, name: "general", network: "discord" }))
    .answer("people.friends", () => ok([{ id: "123456789012345678", name: "ada" }]))
    .answer("servers.list", () =>
      ok([
        { id: "9", name: "Loud", muted: true },
        { id: "1", name: "Calm", muted: false, muted_channels: ["5"] },
      ]),
    )
    .start();
  await fake.event("message_create", "discord:1:2", null, false, message("discord:1:2", "just talking", false));
  assert(includes(shown(fake), "just talking"), `a friend in a server: ${shown(fake)}`);
  const before = cards(fake);
  await fake.event("message_create", "discord:9:2", null, false, message("discord:9:2", "in a muted server", true));
  await fake.event("message_create", "discord:1:5", null, false, message("discord:1:5", "in a muted channel", true));
  assert.deepEqual(cards(fake), before, `Ignore Muted is on by default`);
  await fake.change({ ignore_muted: false });
  await fake.event("message_create", "discord:9:2", null, false, message("discord:9:2", "in a muted server", true));
  assert.deepEqual(cards(fake), before + 1);
  fake.assert_clean();
});

test("the_card_has_the_avatar_and_a_click_opens_the_message", async () => {
  const fake = await new Builder("ping-notifications")
    .answer("rooms.get", (payload) => {
      const name = payload?.room === "discord:@me:3" ? "Bo" : "general";
      return ok({ id: payload?.room, name: name, network: "discord" });
    })
    .start();
  const first: Record<string, any> = message(
    "discord:1:2",
    "<@123456789012345678> the new mockups look great, can you check before Friday?",
    true,
  );
  first.author.avatar = "https://cdn.discordapp.com/avatars/123456789012345678/a.png";
  await fake.event("message_create", "discord:1:2", null, false, first);
  assert(isEmpty(fake.called_with("notify.send")), `no system notification`);
  const toast = stringify(fake.slots.toast);
  assert(includes(toast, "Ada in general") && includes(toast, "@ada the new mockups"), `${toast}`);
  assert(
    includes(toast, "cdn.discordapp.com/avatars/123456789012345678/a.png") && includes(toast, '"width":40'),
    `${toast}`,
  );
  const second = message("discord:@me:3", "hey are you around?", false);
  second.id = "d:2";
  second.author = { id: "223456789012345678", name: "bo", display_name: "Bo" };
  await fake.event("message_create", "discord:@me:3", null, false, second);
  assert.deepEqual(size(must(asArray(fake.slots.toast?.rows))), 3, `a row each with a divider between`);
  assert(
    includes(stringify(fake.slots.toast), "Bo in DM"),
    `a DM named after them is DM, as the original's: ${fake.slots.toast}`,
  );
  await fake.click("toast", "open.1", "");
  assert.deepEqual(fake.last("messages.jump_to"), { room: "discord:1:2", message: "d:1" });
  fake.assert_clean();
});
