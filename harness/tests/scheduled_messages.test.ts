import {
  Builder,
  asArray,
  asObject,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  range,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Scheduled Messages in the helper: a scheduled message waits for its time,
// is sent by the timer, can be listed and cancelled.
const NOW = 1_767_225_600_000;
test("a_message_waits_and_is_sent", async () => {
  const clock = { value: NOW };
  const seen = clock;
  const fake = await new Builder("scheduled-messages").answer("app.now", () => ok(seen.value)).start();
  const said = await fake.command_in("schedule", { when: "10m", text: "good morning" }, "discord:1:2");
  assert(includes(must(asString(said.notice?.text)), "in 10 min"), `${said}`);
  assert.deepEqual(fake.last("timers.after").tag, "due");
  await fake.tick("due");
  assert(isEmpty(fake.called_with("messages.send")), `not due yet`);
  await fake.command("scheduled", {});
  const list = words(fake.slots.dialog);
  assert(includes(list, "Scheduled Messages") && includes(list, "good morning") && includes(list, "Remove"), `${list}`);
  fake.keep_drawings("scheduled-messages");
  clock.value = NOW + 601_000;
  await fake.tick("due");
  assert.deepEqual(fake.last("messages.send"), { room: "discord:1:2", body: "good morning" });
  assert.deepEqual(fake.storage.queue, []);
  fake.assert_clean();
});

test("a_message_can_be_cancelled_and_bad_times_are_refused", async () => {
  const fake = await new Builder("scheduled-messages").start();
  await fake.command("schedule", { when: "1h", text: "a" });
  await fake.command("schedule", { when: "2h", text: "b" });
  const bad = await fake.command("schedule", { when: "whenever", text: "c" });
  assert(includes(must(asString(bad.failed?.message)), "couldn't read"));
  await fake.command("unschedule", { number: 1 });
  const left = structuredClone(must(asArray(fake.storage.queue)));
  assert.deepEqual(size(left), 1);
  assert.deepEqual(left[0]?.text, "b");
  assert(asObject((await fake.command("unschedule", { number: 9 }))?.failed) != null);
});

test("what_came_due_while_closed_is_dropped_past_the_grace", async () => {
  const clock = { value: NOW + 3_600_000 };
  const seen = clock;
  const queue = [
    { n: 1, room: "discord:1:2", text: "old", at: NOW },
    { n: 2, room: "discord:1:2", text: "recent", at: NOW + 3_600_000 - 60_000 },
  ];
  const fake = await new Builder("scheduled-messages")
    .stored("queue", queue)
    .answer("app.now", () => ok(seen.value))
    .start();
  await fake.tick("due");
  assert.deepEqual(size(fake.called_with("messages.send")), 1);
  assert.deepEqual(fake.last("messages.send").body, "recent");
  assert(fake.toasts.some((t) => includes(t, "dropped")));
});

test("a_refused_message_is_tried_again", async () => {
  const clock = { value: NOW };
  const seen = clock;
  const refusals = { value: 1 };
  const left = refusals;
  const fake = await new Builder("scheduled-messages")
    .answer("app.now", () => ok(seen.value))
    .answer("messages.send", () => {
      return left.value > 0
        ? (() => {
            left.value = left.value - 1;
            return denied("wait 4 s");
          })()
        : ok(true);
    })
    .start();
  await fake.command_in("schedule", { when: "1m", text: "hello later" }, "discord:1:2");
  clock.value = NOW + 61_000;
  await fake.tick("due");
  assert(
    fake.toasts.some((t) => includes(t, "trying again")),
    `${inspect(fake.toasts)}`,
  );
  assert.deepEqual(size(must(asArray(fake.storage.queue))), 1, `kept for another try`);
  clock.value = NOW + 95_000;
  await fake.tick("due");
  assert.deepEqual(size(fake.called_with("messages.send")), 2);
  assert.deepEqual(fake.storage.queue, []);
  assert(fake.toasts.some((t) => includes(t, "Sent a scheduled message")));
  fake.keep_drawings("scheduled-messages");
});

test("a_conversation_sends_at_most_its_share_each_minute", async () => {
  const clock = { value: NOW + 1_000 };
  const seen = clock;
  const item = (n, room) => ({ n: n, room: room, text: `m${n}`, at: NOW });
  const fake = await new Builder("scheduled-messages")
    .stored("queue", [item(1, "discord:1:2"), item(2, "discord:1:2"), item(3, "discord:1:3")])
    .setting("per_minute", 1)
    .answer("app.now", () => ok(seen.value))
    .start();
  for (const _ of range(0, 4)) {
    await fake.tick("due");
  }
  const bodies = fake.called_with("messages.send").map((sent) => structuredClone(sent.body));
  assert.deepEqual(bodies, ["m1", "m3"], `m2 waits for the next minute`);
  clock.value = NOW + 61_000;
  await fake.tick("due");
  assert.deepEqual(fake.last("messages.send").body, "m2");
});

test("the_list_dialog_removes_and_clears_and_says_when_empty", async () => {
  const fake = await new Builder("scheduled-messages").start();
  await fake.command("scheduled", {});
  assert(includes(words(fake.slots.dialog), "No scheduled messages"));
  await fake.command("schedule", { when: "1h", text: "a" });
  await fake.command("schedule", { when: "2h", text: "b" });
  await fake.command("scheduled", {});
  assert(includes(words(fake.slots.dialog), "Clear all"));
  await fake.click("dialog", "cancel.1", "");
  const left = structuredClone(must(asArray(fake.storage.queue)));
  assert.deepEqual([size(left), structuredClone(left[0]?.text)], [1, "b"]);
  assert(!includes(words(fake.slots.dialog), "\u{b7} in 1 hour") && includes(words(fake.slots.dialog), "b"));
  await fake.click("dialog", "clear", "");
  assert.deepEqual(fake.storage.queue, []);
  assert(includes(words(fake.slots.dialog), "No scheduled messages"));
});

test("the_calendar_button_opens_a_form_that_schedules", async () => {
  const clock = { value: NOW };
  const seen = clock;
  const fake = await new Builder("scheduled-messages").answer("app.now", () => ok(seen.value)).start();
  assert(includes(stringify(fake.slots.composer), '"icon":"calendar"'));
  await fake.click("composer", "schedule", "discord:1:2");
  assert(
    isEmpty(fake.refusals) && Object.hasOwn(fake.slots, "dialog"),
    `refused ${inspect(fake.refusals)} logs ${inspect(fake.logs)} faults ${inspect(fake.faults)}`,
  );
  assert(includes(words(fake.slots.dialog), "Schedule Message"));
  // Nothing typed: no message to schedule, said in the form.
  await fake.click("dialog", "schedule", "");
  assert(includes(words(fake.slots.dialog), "Please type the message"), `${words(fake.slots.dialog)}`);
  await fake.set_widget("dialog", "text", "hello later", "");
  await fake.set_widget("dialog", "when", "whenever", "");
  await fake.click("dialog", "schedule", "");
  assert(includes(words(fake.slots.dialog), "valid delay"), `${words(fake.slots.dialog)}`);
  // The delay is minutes, as the original's field.
  await fake.set_widget("dialog", "when", "10", "");
  await fake.click("dialog", "schedule", "");
  const queue = structuredClone(must(asArray(fake.storage.queue)));
  assert.deepEqual(
    [size(queue), structuredClone(queue[0]?.room), structuredClone(queue[0]?.text)],
    [1, "discord:1:2", "hello later"],
  );
  assert.deepEqual(queue[0]?.at, NOW + 600_000);
  // Specific Time takes a clock time or a date.
  await fake.click("composer", "schedule", "discord:1:2");
  await fake.set_widget("dialog", "mode", "Specific Time", "");
  assert(includes(words(fake.slots.dialog), "Time"));
  fake.keep_drawings("scheduled-messages-form");
  fake.assert_clean();
});

test("the tenth message for a time stays behind the second", async () => {
  const room = "discord:1:2";
  const queue = [2, 9].map((n) => ({ n, room, text: String(n), at: NOW + 600_000 }));
  const fake = await new Builder("scheduled-messages")
    .stored("queue", queue)
    .answer("app.now", () => ok(NOW))
    .start();
  await fake.command_in("schedule", { when: "10m", text: "ten" }, room);
  assert.deepEqual(
    fake.storage.queue.map((item) => item.n),
    [2, 9, 10],
  );
});
