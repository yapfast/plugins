import { Builder, asString, includes, must, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Friend Notifications in the helper: a listed person's presence becomes a
// notification and a toast; others, and turned-off states, say nothing.
test("listed_people_are_announced", async () => {
  const fake = await new Builder("friend-notifications")
    .setting("people", [{ id: "111111111111111111", name: "Ada", on: true }])
    .answer("people.get", () => ok({ id: "222222222222222222", name: "bo" }))
    .start();
  await fake.event("presence", "discord:1:2", null, false, {
    person: "111111111111111111",
    presence: "online",
  });
  assert.deepEqual(fake.last("notify.send").text, "Ada changed status to online");
  assert(
    fake.toasts.some((toast) => includes(toast, "Ada changed status to online")),
    `${inspect(fake.toasts)}`,
  );
  assert.deepEqual(must(fake.toast_cards.at(-1)).timeout_ms, 5000, `Toast time, 5 seconds as the original`);
  await fake.event("presence", "discord:1:2", null, false, {
    person: "111111111111111111",
    presence: "idle",
  });
  assert.deepEqual(size(fake.called_with("notify.send")), 1, `idle is off by default`);
  await fake.event("presence", "discord:1:2", null, false, {
    person: "222222222222222222",
    presence: "online",
  });
  assert.deepEqual(size(fake.called_with("notify.send")), 1, `not listed`);
  await fake.menu("watch", "222222222222222222");
  await fake.event("presence", "discord:1:2", null, false, {
    person: "222222222222222222",
    presence: "offline",
  });
  assert.deepEqual(fake.last("notify.send").text, "bo changed status to offline");
  // A status's own message wins over Message.
  await fake.change({ words_offline: "$user left", quiet: 0 });
  await fake.event("presence", "discord:1:2", null, false, {
    person: "222222222222222222",
    presence: "online",
  });
  await fake.event("presence", "discord:1:2", null, false, {
    person: "222222222222222222",
    presence: "offline",
  });
  assert.deepEqual(fake.last("notify.send").text, "bo left");
  await fake.change({ words_offline: "" });
  await fake.command("friend-notifications", {});
  const timelog = words(fake.slots.dialog);
  assert(
    !includes(timelog, "111111111111111111") &&
      !includes(timelog, "[0") &&
      !includes(timelog, "[1") &&
      !includes(timelog, "[2"),
    `no ids or bracketed times in the timelog: ${timelog}`,
  );
  assert(
    includes(timelog, "Status timelog") &&
      includes(timelog, "Ada changed status to online") &&
      includes(timelog, "Observed"),
    `${timelog}`,
  );
  assert.deepEqual(
    fake.storage.observed?.people?.[0]?.id,
    "111111111111111111",
    `the old People rows moved into the list`,
  );
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "People") &&
      includes(page, "Statuses") &&
      includes(page, "Notification") &&
      includes(page, "Message per status"),
    `${page}`,
  );
  await fake.change({ show_timestamp: true, quiet: 0 });
  await fake.event("presence", "discord:1:2", null, false, {
    person: "111111111111111111",
    presence: "offline",
  });
  assert(must(asString(fake.last("notify.send").text)).startsWith("["), `${fake.last("notify.send")}`);
  fake.keep_drawings("friend-notifications");
  fake.assert_clean();
});

test("names are inserted literally even if they look like template variables", async () => {
  const name = "Ada $$ $& $status {user}";
  const fake = await new Builder("friend-notifications")
    .setting("people", [{ id: "111111111111111111", name, on: true }])
    .setting("words_online", "$user is {status}")
    .start();
  await fake.event("presence", "discord:1:2", null, false, {
    person: "111111111111111111",
    presence: "online",
  });
  assert.equal(fake.last("notify.send").text, name + " is online");
});
