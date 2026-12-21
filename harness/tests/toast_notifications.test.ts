import {
  Builder,
  asArray,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  size,
  someValue,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Toast Notifications in the helper: DMs, mentions and listed channels toast,
// the rest and the open conversation don't, and Open jumps to the message.
function message(id, room, author, mention) {
  return {
    id: id,
    room: room,
    body: "hello there",
    at: 1,
    mentions_me: mention,
    author: { id: author, name: "ada", display_name: "Ada" },
  };
}

test("the_right_messages_toast", async () => {
  const fake = await new Builder("toast-notifications")
    .setting("channels", "77")
    .setting("ignored", "666")
    .answer("servers.list", () => ok([{ id: "5", name: "Lantern", muted: false }]))
    .answer("rooms.get", () => ok({ id: "discord:5:77", name: "general", network: "discord" }))
    .start();
  await fake.event("room_selected", "discord:@me:9", null, true, {});
  await fake.event("message_create", "discord:@me:3", "1", false, message("m1", "discord:@me:3", "1", false));
  assert(includes(words(fake.slots.toast), "Ada"), `a DM toasts`);
  await fake.event("message_create", "discord:5:6", "1", false, message("m2", "discord:5:6", "1", false));
  assert(!includes(stringify(fake.slots.toast), "general"), `a plain channel doesn't`);
  await fake.event("message_create", "discord:5:77", "1", false, message("m3", "discord:5:77", "1", false));
  assert(
    includes(stringify(fake.slots.toast), "Lantern \u{203a} #general"),
    `a listed channel does, under its server and channel: ${fake.slots.toast}`,
  );
  await fake.event("message_create", "discord:5:6", "1", false, message("m4", "discord:5:6", "1", true));
  await fake.event("message_create", "discord:@me:3", "666", false, message("m5", "discord:@me:3", "666", false));
  await fake.event("message_create", "discord:@me:9", "1", false, message("m6", "discord:@me:9", "1", false));
  const drawn = stringify(fake.slots.toast);
  assert(
    includes(drawn, "open.3"),
    `the mention toasted, and the ignored user, the open DM and own messages did not: ${drawn}`,
  );
  assert(!includes(drawn, "open.4"), `${drawn}`);
  await fake.click("toast", "open.3", "");
  assert.deepEqual(fake.last("messages.jump_to"), { room: "discord:5:6", message: "m4" });
  fake.assert_clean();
});

function rich(id, room, author, name, body) {
  return {
    id: id,
    room: room,
    body: body,
    at: 1,
    mentions_me: true,
    author: {
      id: author,
      name: name.toLowerCase(),
      display_name: name,
      avatar: `https://cdn.discordapp.com/avatars/${author}/a.png`,
    },
  };
}

test("three_toasts_for_the_screenshot", async () => {
  const fake = await new Builder("toast-notifications")
    .answer("servers.list", () => ok([{ id: "5", name: "Design Club", muted: false }]))
    .answer("rooms.get", () => ok({ id: "discord:5:77", name: "design-feedback-and-critique", network: "discord" }))
    .start();
  await fake.event("room_selected", "discord:@me:9", null, true, {});
  await fake.event(
    "message_create",
    "discord:@me:3",
    "1",
    false,
    rich("m1", "discord:@me:3", "1", "Marcus", "are you coming tonight?"),
  );
  await fake.event(
    "message_create",
    "discord:5:77",
    "2",
    false,
    rich(
      "m2",
      "discord:5:77",
      "2",
      "Priya",
      "@you the new mockups look great, but the spacing on the settings page feels a bit tight on small screens, can you have a look before Friday?",
    ),
  );
  await fake.event(
    "message_create",
    "discord:@me:4",
    "3",
    false,
    rich("m3", "discord:@me:4", "3", "Bartholomew Featherstonehaugh-Wright", "sent you the files"),
  );
  assert.deepEqual(size(must(asArray(fake.slots.toast?.rows))), 5, `three rows, a divider between each`);
  const drawn = stringify(fake.slots.toast);
  assert(
    includes(drawn, "cdn.discordapp.com/avatars/2/a.png") &&
      includes(drawn, '"width":40') &&
      !includes(drawn, '"width":24'),
    `every row keeps its picture's box, the server and channel a muted first line: ${drawn}`,
  );
  fake.keep_drawings("toast-notifications");
  fake.assert_clean();
});

test("the_settings_page_shows_an_example", async () => {
  const fake = await new Builder("toast-notifications")
    .answer("account.me", () => ok({ id: "9", name: "wren" }))
    .start();
  assert(includes(words(fake.slots["settings.page"]), "Show example"));
  await fake.click("settings.page", "example", "");
  assert(includes(words(fake.slots.toast), "Example Notification"));
  await fake.click("toast", "open.1", "");
  assert(isEmpty(fake.called_with("messages.jump_to")), `the example opens nothing`);
  fake.assert_clean();
});

test("notify_for_is_picked_by_name_and_friends_in_servers_toast", async () => {
  const fake = await new Builder("toast-notifications")
    .setting("channels", "55")
    .answer("rooms.list", () => ok([{ id: "discord:1:66", name: "art", network: "discord", server: "1" }]))
    .answer("servers.list", () => ok([{ id: "1", name: "Cool", muted: false }]))
    .answer("rooms.get", (payload) => ok({ id: payload?.room, name: "art", network: "discord", server: "1" }))
    .setting("friends", true)
    .answer("people.friends", () => ok([{ id: "777", name: "pal" }]))
    .start();
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "Notify For") && includes(page, "#art \u{b7} Cool") && includes(page, "Show example"),
    `${page}`,
  );
  await fake.click("settings.page", "channels.add", "");
  assert.deepEqual(fake.last("settings.set"), { key: "channels", value: "55, 66" });
  await fake.event("message_create", "discord:1:2", "777", false, {
    id: "d:1",
    room: "discord:1:2",
    body: "hi from a friend",
    at: 1,
    author: { id: "777", name: "pal" },
  });
  assert(
    someValue(fake.slots.toast, (toast) => includes(stringify(toast), "hi from a friend")),
    `Friend Server Notifications is on`,
  );
  fake.keep_drawings("toast-notifications-page");
  fake.assert_clean();
});

test("away_is_yapfasts_own_notification_and_there_is_no_system_one", async () => {
  const fake = await new Builder("toast-notifications").answer("servers.list", () => ok([])).start();
  await fake.event("room_selected", "discord:@me:9", null, true, {});
  await fake.event("app_focus", null, null, false, { focused: false });
  await fake.event("message_create", "discord:@me:3", "1", false, message("m1", "discord:@me:3", "1", false));
  assert(!Object.hasOwn(fake.slots, "toast"), `away: Yapfast's own desktop notification tells the person`);
  await fake.change({ when_away: true });
  await fake.event("message_create", "discord:@me:3", "1", false, message("m2", "discord:@me:3", "1", false));
  assert(includes(words(fake.slots.toast), "Ada"), `asked for, the toast shows away too`);
  assert(isEmpty(fake.called_with("notify.send")), `no system notification from the port`);
  fake.assert_clean();
});

test("a_mention_and_a_date_read_as_the_real_name_and_day", async () => {
  const fake = await new Builder("toast-notifications")
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === "42") {
          return ok({ id: "42", name: "juno", display_name: "Juno" });
        } else {
          return denied("no such person");
        }
      })(),
    )
    .start();
  await fake.event("room_selected", "discord:@me:9", null, true, {});
  // 12:00 UTC on 1 Jan 2026 is that day in every time zone.
  const body = "hi <@42> and <@99> on <t:1767268800:D>";
  await fake.event(
    "message_create",
    "discord:@me:3",
    "77",
    false,
    message_with("m1", "discord:@me:3", "77", "Zed", body),
  );
  let drawn = stringify(fake.slots.toast);
  assert(includes(drawn, "hi @Juno and @user on 1 Jan 2026"), `${drawn}`);
  // Zed has spoken, so a later mention of Zed has the name.
  await fake.event(
    "message_create",
    "discord:@me:4",
    "78",
    false,
    message_with("m2", "discord:@me:4", "78", "Kim", "ping <@77>"),
  );
  drawn = stringify(fake.slots.toast);
  assert(includes(drawn, "ping @Zed"), `${drawn}`);
  assert(!includes(drawn, "someone") && !includes(drawn, "a date"), `${drawn}`);
  fake.assert_clean();
});

function message_with(id, room, author, name, body) {
  return {
    id: id,
    room: room,
    body: body,
    at: 1,
    mentions_me: false,
    author: { id: author, name: name.toLowerCase(), display_name: name },
  };
}
