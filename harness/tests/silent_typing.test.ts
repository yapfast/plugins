import {
  Builder,
  asArray,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Silent Typing in the helper: the typing hook withholds "is typing..." where
// the switch and the list say so, the button, menu rows, commands and keybinds
// change that, and the exceptions (a call, a window after sending) show it.
const ROOM = "discord:10:11";
const OTHER = "discord:20:21";
const DM = "discord:@me:30";
function rooms() {
  return ok([
    { id: ROOM, name: "general", network: "discord", server: "10" },
    { id: OTHER, name: "memes", network: "discord", server: "20" },
    { id: DM, name: "Ann", network: "discord", dm: true },
  ]);
}

async function makeFake() {
  return await new Builder("silent-typing")
    .answer("rooms.list", () => rooms())
    .answer("servers.list", () => pending("later"))
    .start();
}

async function open(fake: Fake, room, name) {
  await fake.event("room_selected", room, null, true, { id: room, name: name });
}

async function typing(fake: Fake, room) {
  return await fake.hook("typing_pre_send", { typing: { room: room } });
}

function withheld(outcome) {
  return includes(stringify(outcome), "block");
}

// The last value the plugin wrote to one of its settings.
function last_set(fake: Fake, key) {
  const matchedCall = fake
    .called_with("settings.set")
    .toReversed()
    .find((call) => call.key === key);
  return structuredClone(matchedCall?.value ?? null);
}

function button(fake: Fake) {
  return (fake.slots.composer == null ? null : stringify(fake.slots.composer)) ?? "";
}

test("it_starts_with_no_settings_and_hides_typing_everywhere", async () => {
  const fake = await makeFake();
  assert(isEmpty(button(fake)) || !includes(button(fake), "pencil"), `no conversation open yet: no button`);
  await open(fake, ROOM, "general");
  assert(withheld(await typing(fake, ROOM)), `hidden by default`);
  assert(withheld(await typing(fake, DM)), `DMs too`);
  const drawn = button(fake);
  assert(
    includes(drawn, '"icon":"pencil-off"') &&
      includes(drawn, '"tone":"danger"') &&
      includes(drawn, '"selected":true') &&
      includes(drawn, "Typing hidden (here)"),
    `${drawn}`,
  );
  // A message going out is left as it was.
  assert.deepEqual(await fake.send(ROOM, "hi"), "unchanged");
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices), `nothing said unasked`);
  fake.keep_drawings("silent-typing");
  fake.assert_clean();
});

test("the_master_switch_shows_typing_everywhere", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  await fake.change({ hide: false });
  assert(!withheld(await typing(fake, ROOM)));
  const drawn = button(fake);
  assert(
    includes(drawn, '"icon":"pencil"') && !includes(drawn, "danger") && includes(drawn, "hiding is off"),
    `${drawn}`,
  );
  await fake.change({ hide: true });
  assert(withheld(await typing(fake, ROOM)));
  fake.assert_clean();
});

test("the_page_picks_servers_and_channels_and_both_modes", async () => {
  const fake = await makeFake();
  await fake.finish(
    "servers.list",
    ok([
      { id: "10", name: "Fox Den", muted: false },
      { id: "20", name: "Memes", muted: false },
    ]),
  );
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "settings_form") && includes(page, '"Hiding my typing"') && includes(page, '"Exceptions"'),
    `${page}`,
  );
  assert(
    includes(page, "None yet, so your typing is hidden everywhere.") &&
      includes(page, "#general · Fox Den") &&
      includes(page, "Ann"),
    `${page}`,
  );
  // Except these: the listed server shows typing.
  await fake.set_widget("settings.page", "scope.pick.servers", "Fox Den", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert.deepEqual(fake.storage.scope?.servers?.[0]?.id, "10");
  assert(!withheld(await typing(fake, ROOM)), `listed: shown`);
  assert(withheld(await typing(fake, OTHER)), `not listed: hidden`);
  // A DM picked by its person's name.
  await fake.set_widget("settings.page", "scope.pick.channels", "Ann", "");
  await fake.click("settings.page", "scope.add.channels", "");
  assert(!withheld(await typing(fake, DM)));
  // Only in these: the opposite.
  await fake.set_widget("settings.page", "scope.mode", "Only in these", "");
  assert(withheld(await typing(fake, ROOM)));
  assert(!withheld(await typing(fake, OTHER)));
  assert(withheld(await typing(fake, DM)));
  // Clear the list: back to hidden everywhere in the first mode.
  await fake.set_widget("settings.page", "scope.mode", "Everywhere except these", "");
  await fake.click("settings.page", "reset", "");
  assert.deepEqual(fake.storage.scope?.servers, []);
  assert.deepEqual(fake.storage.scope?.channels, []);
  assert(withheld(await typing(fake, ROOM)));
  fake.assert_clean();
});

test("the_button_flips_the_channel_the_server_or_everything", async () => {
  const fake = await makeFake();
  await fake.finish("servers.list", ok([{ id: "10", name: "Fox Den", muted: false }]));
  await open(fake, ROOM, "general");
  // Channel (the default click).
  await fake.click("composer", "toggle", ROOM);
  assert.deepEqual(fake.storage.scope?.channels?.[0]?.id, ROOM);
  assert.deepEqual(fake.storage.scope?.channels?.[0]?.name, "#general · Fox Den", `named as the page names it`);
  assert(!withheld(await typing(fake, ROOM)));
  assert(withheld(await typing(fake, OTHER)));
  assert(
    includes(button(fake), "Typing visible (this channel)") &&
      !includes(button(fake), "danger") &&
      !includes(button(fake), "selected"),
    `${button(fake)}`,
  );
  const matchedValue = fake.toasts.at(-1);
  assert(matchedValue != null && includes(matchedValue, "shown in #general"), `${inspect(fake.toasts)}`);
  await fake.click("composer", "toggle", ROOM);
  assert.deepEqual(fake.storage.scope?.channels, []);
  assert(withheld(await typing(fake, ROOM)));
  // Server.
  await fake.change({ click: "server" });
  await fake.click("composer", "toggle", ROOM);
  assert.deepEqual(fake.storage.scope?.servers?.[0]?.name, "Fox Den");
  assert(!withheld(await typing(fake, ROOM)) && !withheld(await typing(fake, "discord:10:99")));
  const matchedValue2 = fake.toasts.at(-1);
  assert(matchedValue2 != null && includes(matchedValue2, "Fox Den"), `${inspect(fake.toasts)}`);
  // With the server listed a channel click says so and changes nothing.
  await fake.change({ click: "channel" });
  await fake.click("composer", "toggle", ROOM);
  assert.deepEqual(fake.storage.scope?.channels, []);
  const matchedValue3 = fake.toasts.at(-1);
  assert(matchedValue3 != null && includes(matchedValue3, "server"), `${inspect(fake.toasts)}`);
  // Everywhere.
  await fake.change({ click: "global" });
  await fake.click("composer", "toggle", ROOM);
  assert.deepEqual(last_set(fake, "hide"), false);
  assert(!withheld(await typing(fake, OTHER)));
  await fake.click("composer", "toggle", ROOM);
  assert.deepEqual(last_set(fake, "hide"), true);
  // A DM has no server.
  await open(fake, DM, "Ann");
  await fake.change({ click: "server" });
  await fake.click("composer", "toggle", DM);
  const matchedValue4 = fake.toasts.at(-1);
  assert(matchedValue4 != null && includes(matchedValue4, "no server"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("menus_keybinds_and_the_toast_switch", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  await fake.menu("composer_channel", ROOM);
  assert(!withheld(await typing(fake, ROOM)));
  await fake.menu("channel", OTHER);
  assert(!withheld(await typing(fake, OTHER)), `a channel's own menu names its room`);
  await fake.menu("composer_server", ROOM);
  assert.deepEqual(fake.storage.scope?.servers?.[0]?.id, "10");
  await fake.menu("server", "20");
  assert(
    must(asArray(fake.storage.scope?.servers)).some((s) => s.id === "20"),
    `a server's menu names the server`,
  );
  await fake.menu("global", ROOM);
  assert.deepEqual(last_set(fake, "hide"), false);
  await fake.input({ kind: "keybind", action: "toggle" });
  assert.deepEqual(last_set(fake, "hide"), true);
  await fake.input({ kind: "keybind", action: "toggle_channel" });
  assert.deepEqual(
    must(asArray(fake.storage.scope?.channels)).filter((c) => c.id === ROOM).length,
    0,
    `the channel entry went`,
  );
  assert(!withheld(await typing(fake, ROOM)), `its server is still listed`);
  const said = size(fake.toasts);
  await fake.change({ toast: false });
  await fake.input({ kind: "keybind", action: "toggle_server" });
  assert.deepEqual(size(fake.toasts), said, `toast off: silent`);
  // The manifest rows exist, with the setting gating the composer ones.
  const menus = stringify(fake.manifest.menus);
  assert(
    includes(menus, "composer_menu") && includes(menus, '"target":"server"') && includes(menus, '"target":"group_dm"'),
    `${menus}`,
  );
  fake.assert_clean();
});

test("commands", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  const off = await fake.command_in("silenttype", { value: false }, ROOM);
  assert(includes(stringify(off), "Silent typing disabled!"), `${off}`);
  assert(!withheld(await typing(fake, ROOM)));
  const toggled = await fake.command_in("silenttype", {}, ROOM);
  assert(includes(stringify(toggled), "Silent typing enabled!"), `${toggled}`);
  assert(withheld(await typing(fake, ROOM)));
  const on = await fake.command_in("silenttype", { value: true }, ROOM);
  assert(includes(stringify(on), "enabled"));
  const channel = await fake.command_in("silent-typing", { toggle: "channel" }, ROOM);
  assert(includes(stringify(channel), "shown"), `${channel}`);
  assert(!withheld(await typing(fake, ROOM)));
  const status = await fake.command_in("silent-typing", {}, ROOM);
  assert(includes(stringify(status), "Typing visible (this channel)"), `${status}`);
  const only = await fake.command_in("silent-typing", { hidden_by_default: false }, ROOM);
  assert(includes(stringify(only), "only where the list says"), `${only}`);
  assert(withheld(await typing(fake, ROOM)), `only-list: the listed channel hides`);
  assert(!withheld(await typing(fake, OTHER)));
  await fake.command_in("silent-typing", { hidden_by_default: true, button: false, menu: false }, ROOM);
  assert.deepEqual(last_set(fake, "show_button"), false);
  assert.deepEqual(last_set(fake, "composer_menu"), false);
  assert(!includes(button(fake), "pencil"), `button gone: ${button(fake)}`);
  await fake.command_in("silent-typing", { toggle: "global" }, ROOM);
  assert.deepEqual(last_set(fake, "hide"), false);
  fake.assert_clean();
});

test("the_call_you_are_in_shows_typing", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  await fake.event("voice_state", ROOM, null, true, { room: ROOM, name: "Lounge", people: [] });
  assert(withheld(await typing(fake, ROOM)), `off by default`);
  await fake.change({ in_voice: true });
  assert(!withheld(await typing(fake, ROOM)));
  assert(withheld(await typing(fake, OTHER)), `another chat`);
  assert(includes(button(fake), "you are in this call"), `${button(fake)}`);
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  assert(withheld(await typing(fake, ROOM)), `left the call`);
  assert(includes(button(fake), "danger") && includes(button(fake), '"selected":true'));
  fake.assert_clean();
});

test("typing_shows_for_a_while_after_you_send", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  await fake.change({ after_servers: 10, after_dms: 3 });
  assert(withheld(await typing(fake, ROOM)), `nothing sent yet`);
  assert.deepEqual(await fake.send(ROOM, "hi"), "unchanged");
  assert(!withheld(await typing(fake, ROOM)), `just sent`);
  await fake.tick("stamp");
  assert(!withheld(await typing(fake, ROOM)), `still just sent after the time was read`);
  assert.deepEqual(fake.last("timers.after").interval_ms, 10_025, `armed for the window's end once the time is read`);
  assert(includes(button(fake), "just sent a message"), `${button(fake)}`);
  assert(withheld(await typing(fake, OTHER)), `only where you sent`);
  fake.clock_ms += 11_000;
  await fake.tick("window");
  assert(withheld(await typing(fake, ROOM)), `ten seconds are over`);
  assert(
    includes(button(fake), "danger") && includes(button(fake), '"selected":true'),
    `the button follows: ${button(fake)}`,
  );
  // A DM has its own, shorter window.
  assert.deepEqual(await fake.send(DM, "yo"), "unchanged");
  await fake.tick("stamp");
  assert(!withheld(await typing(fake, DM)));
  fake.clock_ms += 4_000;
  await fake.tick("window");
  assert(withheld(await typing(fake, DM)));
  // Off by default: no window.
  await fake.change({ after_servers: 0 });
  await fake.send(ROOM, "again");
  assert(withheld(await typing(fake, ROOM)));
  fake.assert_clean();
});

test("a_failed_call_is_quiet_and_a_button_can_be_left_out", async () => {
  const fake = await new Builder("silent-typing")
    .answer("rooms.list", () => ({ error: { message: "no" } }))
    .answer("servers.list", () => ({ error: { message: "no" } }))
    .setting("show_button", false)
    .start();
  await open(fake, ROOM, "general");
  assert(!includes(button(fake), "pencil"), `no button: ${button(fake)}`);
  assert(withheld(await typing(fake, ROOM)));
  await fake.click("settings.page", "scope.add.channels", "");
  assert(!isEmpty(words(fake.slots["settings.page"])));
  // A flip with no names loaded still lists the room.
  await fake.menu("channel", ROOM);
  assert.deepEqual(fake.storage.scope?.channels?.[0]?.id, ROOM);
  fake.assert_clean();
});

// How many times the plugin asked the app for the time.
function asked_the_time(fake: Fake) {
  return size(fake.called_with("app.now"));
}

test("the_hooks_ask_the_app_nothing_so_they_answer_in_time", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  await fake.change({ after_servers: 10, after_dms: 3 });
  const calls = size(fake.calls);
  const time = asked_the_time(fake);
  // Typing hook, no message sent yet: no call of any kind.
  assert(withheld(await typing(fake, ROOM)));
  assert(withheld(await typing(fake, DM)));
  assert.deepEqual(size(fake.calls), calls, `the typing hook made a call: ${inspect(fake.calls.slice(calls))}`);
  // The send hook and the typing hook after it (a window is open) make none either.
  assert.deepEqual(await fake.send(ROOM, "hi"), "unchanged");
  assert(!withheld(await typing(fake, ROOM)), `just sent`);
  assert.deepEqual(asked_the_time(fake), time, `no app.now in a hook`);
  const hook_calls = fake.calls.slice(calls).map((call) => structuredClone(call.method));
  assert(
    hook_calls.every((method) => method === "timers.after"),
    `a send hook only sets timers: ${inspect(hook_calls)}`,
  );
  // The time is read after the hook, and the window still ends on time.
  fake.clock_ms += 40;
  await fake.tick("stamp");
  assert(asked_the_time(fake) > time, `the stamp timer reads the time`);
  fake.clock_ms += 10_100;
  await fake.tick("window");
  assert(withheld(await typing(fake, ROOM)), `window over`);
  fake.assert_clean();
});

test("the_window_timer_follows_the_earliest_end", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  await fake.change({ after_servers: 10 });
  await fake.send(ROOM, "one");
  await fake.tick("stamp");
  // Five seconds later a second room: its own timer must not replace the first room's end.
  fake.clock_ms += 5_000;
  await fake.send(OTHER, "two");
  await fake.tick("stamp");
  assert.deepEqual(fake.last("timers.after").interval_ms, 5_025, `armed for the first room's end`);
  fake.clock_ms += 5_100;
  await fake.tick("window");
  assert(withheld(await typing(fake, ROOM)), `the first window is over, the clock was read then`);
  assert(!withheld(await typing(fake, OTHER)), `the second is still open`);
  assert.deepEqual(fake.last("timers.after").interval_ms, 4_925, `then the second's end`);
  fake.clock_ms += 5_000;
  await fake.tick("window");
  assert(withheld(await typing(fake, OTHER)));
  fake.assert_clean();
});
