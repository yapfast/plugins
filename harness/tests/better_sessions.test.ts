import {
  Builder,
  asArray,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  occurrences,
  ok,
  range,
  size,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Better Sessions in the helper: the device list with exact times and own
// names, a notification for a new device, gentle looking.
function two() {
  return [
    {
      id_hash: "aaa",
      last_used: "2026-01-01T00:00:00.000000+00:00",
      os: "Linux",
      platform: "Firefox",
      location: "Berlin, Germany",
    },
    {
      id_hash: "bbb",
      last_used: "2025-12-30T00:00:00+00:00",
      os: "Android",
      platform: "Discord Android",
      location: "Paris, France",
    },
  ];
}

function three() {
  const list = two();
  must(asArray(list)).push({
    id_hash: "ccc",
    last_used: "2026-01-01T00:00:00Z",
    os: "Windows",
    platform: "Chrome",
    location: "Oslo, Norway",
  });
  return list;
}

function start(list) {
  return new Builder("better-sessions")
    .answer("account.sessions", () => ok(structuredClone(list)))
    .answer("app.locale", () => ok({ utc_offset_minutes: 0 }));
}

test("first_look_learns_and_a_later_new_device_notifies", async () => {
  const fake = await start(two()).setting("tell_existing", false).start();
  assert.deepEqual(size(fake.called_with("account.sessions")), 1, `one look at start`);
  assert(isEmpty(fake.called_with("notify.send")), `the first look only learns the devices when that is asked`);
  assert.deepEqual(fake.storage.sessions?.aaa?.new, true);
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "Linux") && includes(page, "Firefox") && includes(page, "Berlin") && includes(page, "Android"),
    `${page}`,
  );
  assert.deepEqual(
    occurrences(page, "Linux \u{b7} Firefox").length,
    1,
    `an unnamed device names its os and browser once: ${page}`,
  );
  assert(includes(page, "NEW"), `${page}`);
  assert((includes(page, "Rename") && includes(page, "ago")) || includes(page, "Active"), `${page}`);
  fake.assert_clean();
});

test("a_new_device_is_told_with_the_words", async () => {
  const fake = await start(three())
    .stored("sessions", { aaa: { name: "", new: false }, bbb: { name: "", new: false } })
    .start();
  assert.deepEqual(size(fake.called_with("notify.send")), 1);
  assert.deepEqual(fake.last("notify.send").text, "New session: Windows \u{b7} Chrome \u{b7} Oslo, Norway");
  assert(isEmpty(fake.toasts), `desktop notification only by default`);
  await fake.change({ how: "both", new_text: "$name signed in", notify_new: true });
  fake.assert_clean();
});

test("toast_and_off_and_first_time_all", async () => {
  let fake = await start(three())
    .setting("how", "toast")
    .stored("sessions", { aaa: { name: "", new: false }, bbb: { name: "", new: false } })
    .start();
  assert(isEmpty(fake.called_with("notify.send")));
  assert(
    fake.toasts.some((t) => includes(t, "Windows")),
    `${inspect(fake.toasts)}`,
  );
  fake = await start(three())
    .setting("notify_new", false)
    .stored("sessions", { aaa: { name: "", new: false } })
    .start();
  assert(isEmpty(fake.called_with("notify.send")) && isEmpty(fake.toasts));
  fake = await start(three()).setting("tell_existing", true).start();
  assert.deepEqual(size(fake.called_with("notify.send")), 3, `all three told on the first run when asked`);
  fake = await start(three()).setting("check_on_start", false).start();
  assert(isEmpty(fake.called_with("account.sessions")), `no look at start when off`);
});

test("many_new_at_once_are_one_summary", async () => {
  const list = three();
  for (const n of range(0, 4)) {
    must(asArray(list)).push({ id_hash: `x${n}`, os: "Linux", platform: "Firefox" });
  }
  const fake = await start(list).setting("tell_existing", true).start();
  assert.deepEqual(size(fake.called_with("notify.send")), 1);
  assert(includes(must(asString(fake.last("notify.send").text)), "7 new sessions"));
});

test("background_check_is_a_timer_and_gentle", async () => {
  const fake = await start(two()).setting("background_check", true).setting("check_interval", 5).start();
  const every = fake.called_with("timers.every");
  assert.deepEqual(size(every), 1);
  assert.deepEqual(every[0]?.interval_ms, 300_000);
  assert.deepEqual(size(fake.called_with("account.sessions")), 1);
  await fake.tick("check");
  assert.deepEqual(size(fake.called_with("account.sessions")), 1, `within the gap a tick asks nothing`);
  await fake.change({ min_gap: 5 });
  fake.assert_clean();
  const off = await start(two()).start();
  assert(isEmpty(off.called_with("timers.every")), `no timer unless asked`);
});

test("naming_a_device", async () => {
  const fake = await start(two()).start();
  const rename = `rename.${Buffer.from("aaa").toString("hex")}`;
  await fake.click("settings.page", rename, "");
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Rename") && includes(dialog, "New device name") && includes(dialog, "Reset name"),
    `${dialog}`,
  );
  await fake.set_widget("dialog", "name", "Work laptop", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.sessions?.aaa?.name, "Work laptop");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Work laptop*"), `${page}`);
  await fake.change({ named_mark: "" });
  await fake.click("settings.page", rename, "");
  await fake.click("dialog", "reset", "");
  assert.deepEqual(fake.storage.sessions?.aaa?.name, "");
  assert(includes(words(fake.slots["settings.page"]), "Linux \u{b7} Firefox"));
  fake.assert_clean();
});

test("times_new_marks_and_dialog", async () => {
  const fake = await start(two()).setting("time_style", "exact").setting("clock", "12h").start();
  await fake.command("sessions", {});
  const list = words(fake.slots.dialog);
  assert(includes(list, "Devices") && includes(list, "Dec 30, 2025, 12:00:00 AM"), `${list}`);
  await fake.change({ time_style: "both", show_location: false });
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(!includes(page, "Berlin") && includes(page, "Request"), `${page}`);
  await fake.click("settings.page", "#opened", "");
  assert(!includes(words(fake.slots["settings.page"]), "NEW"), `seen once`);
  assert.deepEqual(fake.storage.sessions?.aaa?.new, false);
  fake.keep_drawings("better-sessions");
  fake.assert_clean();
});

test("a_failed_look_is_quiet", async () => {
  const fake = await new Builder("better-sessions")
    .answer("account.sessions", () => denied("no"))
    .answer("app.locale", () => ok({ utc_offset_minutes: 0 }))
    .start();
  assert(isEmpty(fake.called_with("notify.send")) && isEmpty(fake.toasts));
  assert(includes(words(fake.slots["settings.page"]), "Couldn't read your devices"));
  fake.assert_clean();
});

test("clicking_the_notice_opens_the_list_and_looks_gently", async () => {
  const fake = await start(three())
    .setting("how", "both")
    .stored("sessions", { aaa: { name: "", new: false }, bbb: { name: "", new: false } })
    .start();
  assert.deepEqual(size(fake.called_with("notify.send")), 1);
  assert(
    fake.toasts.some((t) => includes(t, "Windows")),
    `${inspect(fake.toasts)}`,
  );
  await fake.input({ kind: "clicked", from: "notification", id: "new-session" });
  const list = words(fake.slots.dialog);
  assert(includes(list, "Devices") && includes(list, "Windows") && includes(list, "NEW"), `${list}`);
  assert.deepEqual(size(fake.called_with("account.sessions")), 1, `a look inside the gap is not asked again`);
  await fake.click("settings.page", "refresh", "");
  assert.deepEqual(size(fake.called_with("account.sessions")), 1, `Refresh waits its own gap too`);
  fake.assert_clean();
});
