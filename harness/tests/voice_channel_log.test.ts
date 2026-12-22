import {
  Builder,
  append,
  asArray,
  asObject,
  asString,
  includes,
  must,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Voice Channel Log in the helper: calls are logged and shown with /vclog.
function state(people) {
  return { room: "discord:1:9", name: "Lounge", phase: "connected", people: people };
}

async function emit(fake: Fake, people) {
  await fake.event("voice_state", "discord:1:9", null, false, state(people));
}

test("joins_mutes_and_leaves_are_logged_and_shown", async () => {
  const fake = await new Builder("voice-channel-log").running_clock().start();
  await emit(fake, [{ id: "1", name: "Ada", own: true }]);
  await emit(fake, [
    { id: "1", name: "Ada", own: true },
    { id: "2", name: "Bob" },
  ]);
  await emit(fake, [
    { id: "1", name: "Ada", own: true },
    { id: "2", name: "Bob", muted: true, video: true },
  ]);
  await emit(fake, [{ id: "1", name: "Ada", own: true }]);
  const lines = must(asArray(fake.storage.logs?.["discord:1:9"]?.[1])).map(
    (e) => `${must(asString(e[1]))} ${must(asString(e[2]))}`,
  );
  assert.deepEqual(lines, [
    "You Joined the channel",
    "Bob Joined the channel",
    "Bob Muted",
    "Bob Turned on camera",
    "Bob Left the channel",
  ]);
  await fake.command("vclog", {});
  let shown = stringify(fake.slots.dialog);
  assert(
    includes(shown, "Lounge logs") && includes(shown, "Turned on camera") && includes(shown, "Clear logs"),
    `${shown}`,
  );
  shown = words(fake.slots.dialog);
  // Discord's compact times ("3:56 AM") with how far into the call each is.
  const times = shown.split(/\r?\n/).filter((l) => (l.endsWith(" AM") || l.endsWith(" PM")) && includes(l, ":"));
  assert(size(times) >= 5, `${inspect(times)}\n${shown}`);
  assert(includes(shown, "start of call"), `${shown}`);
  fake.assert_clean();
});

test("settings_filter_and_clear_forgets", async () => {
  const fake = await new Builder("voice-channel-log").setting("mutes", false).setting("self", false).start();
  await emit(fake, [
    { id: "1", name: "Ada", own: true },
    { id: "2", name: "Bob" },
  ]);
  await emit(fake, [
    { id: "1", name: "Ada", own: true, muted: true },
    { id: "2", name: "Bob", muted: true },
  ]);
  const entries = structuredClone(must(asArray(fake.storage.logs?.["discord:1:9"]?.[1])));
  assert.deepEqual(size(entries), 1, `${inspect(entries)}`);
  assert.deepEqual([asString(entries[0]?.[1]), asString(entries[0]?.[2])], ["Bob", "Was already in the channel"]);
  assert.deepEqual((await fake.command("vclog-clear", {}))?.notice?.text, "Voice logs cleared");
  assert.deepEqual(fake.storage.logs, {});
});

test("drawn_for_the_screenshots", async () => {
  const fake = await new Builder("voice-channel-log").running_clock().start();
  const me = { id: "1", name: "Ada", own: true };
  const bob = (extra) => {
    let p = { id: "2", name: "Bob" };
    append(must(asObject(p)), structuredClone(must(asObject(extra))));
    return p;
  };
  const clara = (extra) => {
    const p = { id: "3", name: "Clara" };
    append(must(asObject(p)), structuredClone(must(asObject(extra))));
    return p;
  };
  const none = {};
  // Minutes apart, so each entry has its own time and its own distance into the call.
  await emit(fake, [me]);
  fake.clock_ms += 60_000;
  await emit(fake, [me, bob(structuredClone(none))]);
  fake.clock_ms += 3 * 60_000;
  await emit(fake, [me, bob(structuredClone(none)), clara(structuredClone(none))]);
  fake.clock_ms += 60_000;
  await emit(fake, [me, bob({ muted: true }), clara(structuredClone(none))]);
  fake.clock_ms += 4 * 60_000;
  await emit(fake, [me, bob({ muted: true }), clara({ streaming: true })]);
  fake.clock_ms += 53 * 60_000;
  await emit(fake, [me, clara({ streaming: true })]);
  assert(includes(stringify(fake.slots["call.actions"]), '"file"'), `the button over the call`);
  await fake.click("call.actions", "logs", "discord:1:9");
  assert(Object.hasOwn(fake.slots, "dialog"));
  const shown = words(fake.slots.dialog);
  for (const want of [
    "start of call",
    "1m into the call",
    "4m into the call",
    "9m into the call",
    "1h 2m into the call",
  ]) {
    assert(includes(shown, want), `${want}: ${shown}`);
  }
  const tree = stringify(fake.slots.dialog);
  for (const icon of ["chevron-right", "mic-off", "eye", "chevron-left"]) {
    assert(includes(tree, icon), `${icon}: ${tree}`);
  }
  fake.keep_drawings("voice-channel-log");
  await fake.click("dialog", "clear", "");
  assert.deepEqual(fake.storage.logs?.["discord:1:9"]?.[1], [], `Clear logs forgets this channel's log`);
  assert(includes(stringify(fake.slots.dialog), "No logs to display."));
  fake.assert_clean();
});

test("blocked_people_can_be_left_out_and_the_page_is_grouped", async () => {
  const fake = await new Builder("voice-channel-log")
    .setting("ignore_blocked", true)
    .answer("people.blocked", () => ok([{ id: "3", name: "Troll" }]))
    .start();
  await emit(fake, [{ id: "1", name: "Ada", own: true }]);
  await emit(fake, [
    { id: "1", name: "Ada", own: true },
    { id: "2", name: "Bob" },
    { id: "3", name: "Troll" },
  ]);
  await emit(fake, [
    { id: "1", name: "Ada", own: true },
    { id: "2", name: "Bob" },
    { id: "3", name: "Troll", muted: true },
  ]);
  const who = must(asArray(fake.storage.logs?.["discord:1:9"]?.[1])).map((e) => must(asString(e[1])));
  assert.deepEqual(who, ["You", "Bob"], `the blocked person isn't logged`);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "Logging") &&
      includes(page, "ignore_blocked") &&
      includes(page, "Added in this port") &&
      includes(page, "system_time"),
    `${page}`,
  );
  fake.keep_drawings("voice-channel-log-page");
  fake.assert_clean();
});
