import {
  Builder,
  asArray,
  asBool,
  asString,
  denied,
  includes,
  isEmpty,
  ok,
  pending,
  range,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Private Notifications in the helper: the notification hook puts other words in each notification as the level
// says, a place's own level and the sharing gate decide, and nothing is asked of the app while the hook runs.
const ROOM = "discord:10:11";
const OTHER = "discord:20:21";
const DM = "discord:@me:30";
const TITLE = "Ann in #general (Fox Den)";
function rooms() {
  return ok([
    { id: ROOM, name: "general", network: "discord", server: "10" },
    { id: OTHER, name: "memes", network: "discord", server: "20" },
    { id: DM, name: "Ann", network: "discord", dm: true },
  ]);
}

function builder() {
  return new Builder("private-notifications")
    .answer("rooms.list", () => rooms())
    .answer("servers.list", () => pending("later"))
    .answer("voice.state", () => denied("this account isn't in a call"));
}

async function note(fake: Fake, room) {
  const direct = room.startsWith("discord:@me");
  const title = direct ? "Ann" : TITLE;
  return await fake.notification({
    room: room,
    title: title,
    body: "my secret plan",
    author_name: "Ann",
    direct: direct,
  });
}

function shown(outcome) {
  const n = outcome?.changed?.notification;
  return [asString(n.title) ?? "", asString(n.body) ?? "", asBool(n.show) ?? false];
}

function button(fake: Fake) {
  return (fake.slots.composer == null ? null : stringify(fake.slots.composer)) ?? "";
}

test("it_starts_hiding_the_text_and_leaves_the_rest", async () => {
  const fake = await builder().start();
  const out = await note(fake, ROOM);
  assert.deepEqual(shown(out), [TITLE, "New message from Ann", true], `${out}`);
  assert(!includes(stringify(out), "secret"), `the message is gone: ${out}`);
  // A DM is the same.
  assert.deepEqual(shown(await note(fake, DM)), ["Ann", "New message from Ann", true]);
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices), `nothing said unasked`);
  assert(
    includes(button(fake), "shield") &&
      includes(button(fake), "hide the message text") &&
      !includes(button(fake), "danger"),
    `${button(fake)}`,
  );
  fake.keep_drawings("private-notifications");
  fake.assert_clean();
});

test("each_level_hides_more", async () => {
  const fake = await builder().start();
  await fake.change({ level: "sender" });
  assert.deepEqual(shown(await note(fake, ROOM)), [
    "New message in #general (Fox Den)",
    "Open Yapfast to read it",
    true,
  ]);
  assert.deepEqual(
    shown(await note(fake, DM)),
    ["New message", "Open Yapfast to read it", true],
    `a DM has no place to name`,
  );
  await fake.change({ level: "place" });
  assert.deepEqual(shown(await note(fake, ROOM)), ["New message", "Open Yapfast to read it", true]);
  await fake.change({ level: "none" });
  const out = await note(fake, ROOM);
  assert.deepEqual(out?.changed?.notification?.show, false, `${out}`);
  await fake.change({ level: "show" });
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  fake.assert_clean();
});

test("the_words_are_the_persons_and_never_empty", async () => {
  const fake = await builder().start();
  await fake.change({ body_text: "Hush, {sender} wrote in {place}", title_text: "A message" });
  assert.deepEqual(shown(await note(fake, ROOM)), ["A message", "Hush, Ann wrote in #general (Fox Den)", true]);
  // An empty line shows blank (host-r20).
  await fake.change({ body_text: "", title_text: "   " });
  let [title, body] = shown(await note(fake, ROOM));
  assert.deepEqual([asString(title), asString(body)], ["", ""]);
  fake.assert_clean();
});

test("the_picture_goes_with_the_sender", async () => {
  const fake = await builder().start();
  assert.deepEqual((await note(fake, ROOM))?.changed?.notification?.avatar, true, `Hide the text keeps who`);
  await fake.change({ level: "sender" });
  assert.deepEqual((await note(fake, ROOM))?.changed?.notification?.avatar, false);
  await fake.change({ hide_avatar: false });
  assert.deepEqual((await note(fake, ROOM))?.changed?.notification?.avatar, true);
  fake.assert_clean();
});

test("other_plugins_toasts_are_hidden_the_same_way", async () => {
  const fake = await builder().start();
  const toast = (room) => {
    return {
      toast: {
        plugin: "io.github.yapfast-ports.toast-notifications",
        kind: "toast",
        title: "Ann",
        text: "my secret plan",
        from: "#general (Fox Den)",
        avatar: "https://cdn.discordapp.com/avatars/1/a.png",
        icon: "",
        room: room,
        message: "",
        sticky: false,
        key: "",
        show: true,
      },
    };
  };
  const hidden = await fake.hook("toast_pre_show", toast(ROOM));
  let t = hidden.changed?.toast;
  assert.deepEqual(
    [asString(t.title), asString(t.text), asString(t.avatar)],
    ["Ann", "New message from Ann", "https://cdn.discordapp.com/avatars/1/a.png"],
  );
  await fake.change({ level: "place" });
  t = structuredClone((await fake.hook("toast_pre_show", toast("")))?.changed?.toast);
  assert.deepEqual(
    [asString(t.title), asString(t.text), asString(t.avatar), asString(t.from)],
    ["New message", "Open Yapfast to read it", "", ""],
  );
  await fake.change({ level: "none" });
  assert.deepEqual((await fake.hook("toast_pre_show", toast(ROOM)))?.changed?.toast?.show, false);
  await fake.change({ other_plugins: false });
  assert(
    (await fake.hook("toast_pre_show", toast(ROOM)))?.unchanged != null ||
      (await fake.hook("toast_pre_show", toast(ROOM)))?.changed == null,
  );
  fake.assert_clean();
});

test("do_not_disturb_and_show_through_stay_as_they_were", async () => {
  const fake = await builder().start();
  const held = await fake.notification({
    room: ROOM,
    title: TITLE,
    body: "x",
    author_name: "Ann",
    dnd: true,
    show: false,
    quiet: true,
  });
  const n = held.changed?.notification;
  assert.deepEqual(
    [structuredClone(n.show), structuredClone(n.quiet)],
    [false, true],
    `this plugin never shows one through`,
  );
  const through = await fake.notification({
    room: ROOM,
    title: TITLE,
    body: "x",
    author_name: "Ann",
    dnd: true,
    show: true,
  });
  assert.deepEqual(through.changed?.notification?.show, true, `another plugin's show-through stays, private`);
  assert.deepEqual(through.changed?.notification?.body, "New message from Ann");
});

test("the_switch_turns_it_off", async () => {
  const fake = await builder().start();
  await fake.change({ enabled: false });
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  assert(
    includes(button(fake), "danger") && includes(button(fake), "private notifications are off"),
    `${button(fake)}`,
  );
  await fake.change({ enabled: true });
  assert.notDeepEqual(await note(fake, ROOM), "unchanged");
});

test("only_while_sharing", async () => {
  const fake = await builder().start();
  await fake.change({ when: "sharing" });
  assert.deepEqual(await note(fake, ROOM), "unchanged", `not sharing: Yapfast's own`);
  assert(includes(button(fake), "until you share your screen") && includes(button(fake), "danger"), `${button(fake)}`);
  await fake.event("voice_state", ROOM, null, true, { phase: "connected", streaming: true, video: false });
  assert.deepEqual(shown(await note(fake, ROOM))[1], "New message from Ann", `sharing: hidden`);
  assert(!includes(button(fake), "danger"), `${button(fake)}`);
  await fake.event("voice_state", ROOM, null, true, { phase: "connected", streaming: false, video: true });
  assert.deepEqual(await note(fake, ROOM), "unchanged", `a camera is not sharing`);
  await fake.change({ also_camera: true });
  assert.deepEqual(shown(await note(fake, ROOM))[1], "New message from Ann", `unless asked`);
  await fake.event("voice_state", ROOM, null, true, { phase: "connected", streaming: false, video: false });
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  fake.assert_clean();
});

test("a_stricter_level_while_sharing", async () => {
  const fake = await builder().start();
  await fake.change({ sharing_level: "place" });
  assert.deepEqual(shown(await note(fake, ROOM))[1], "New message from Ann");
  await fake.event("voice_state", ROOM, null, true, { streaming: true });
  assert.deepEqual(shown(await note(fake, ROOM)), ["New message", "Open Yapfast to read it", true]);
  await fake.event("voice_state", ROOM, null, true, {});
  assert.deepEqual(shown(await note(fake, ROOM))[1], "New message from Ann", `the call ended`);
  fake.assert_clean();
});

test("screen sharing cannot relax the usual privacy level", async () => {
  const fake = await builder().start();
  await fake.change({ level: "none", sharing_level: "text" });
  await fake.event("voice_state", ROOM, null, true, { streaming: true });
  assert.equal(shown(await note(fake, ROOM))[2], false);
  fake.assert_clean();
});

test("already_sharing_when_it_starts", async () => {
  const fake = await builder()
    .answer("voice.state", () => ok({ phase: "connected", streaming: true, video: false }))
    .start();
  await fake.change({ when: "sharing" });
  assert.deepEqual(shown(await note(fake, ROOM))[1], "New message from Ann");
});

test("a_place_has_its_own_level", async () => {
  const fake = await builder().start();
  await fake.finish(
    "servers.list",
    ok([
      { id: "10", name: "Fox Den", muted: false },
      { id: "20", name: "Memes", muted: false },
    ]),
  );
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "Places with their own level") && includes(page, "#general · Fox Den") && includes(page, "Preview"),
    `${page}`,
  );
  // The Hide all list: Fox Den.
  await fake.set_widget("settings.page", "ov.view", "Hide all", "");
  await fake.set_widget("settings.page", "ov_place.pick.servers", "Fox Den", "");
  await fake.click("settings.page", "ov_place.add.servers", "");
  assert.deepEqual(fake.storage.ov_place?.servers?.[0]?.id, "10");
  assert.deepEqual(shown(await note(fake, ROOM))[0], "New message");
  assert.deepEqual(shown(await note(fake, OTHER))[0], TITLE, `another server keeps the default`);
  // One channel of it shows everything: the channel beats the server.
  await fake.set_widget("settings.page", "ov.view", "Show all", "");
  await fake.set_widget("settings.page", "ov_show.pick.channels", "#general · Fox Den", "");
  await fake.click("settings.page", "ov_show.add.channels", "");
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  // A DM, picked by the person's name, is never shown.
  await fake.set_widget("settings.page", "ov.view", "Don't show", "");
  await fake.set_widget("settings.page", "ov_none.pick.channels", "Ann", "");
  await fake.click("settings.page", "ov_none.add.channels", "");
  assert.deepEqual((await note(fake, DM))?.changed?.notification?.show, false);
  // A place is on one list: putting #general on Hide text takes it off Show all.
  await fake.set_widget("settings.page", "ov.view", "Hide text", "");
  await fake.set_widget("settings.page", "ov_text.pick.channels", "#general · Fox Den", "");
  await fake.click("settings.page", "ov_text.add.channels", "");
  assert.deepEqual(fake.storage.ov_show?.channels, []);
  assert.deepEqual(shown(await note(fake, ROOM))[1], "New message from Ann");
  // The only-while-sharing gate holds for places too.
  await fake.change({ when: "sharing" });
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  await fake.change({ when: "always" });
  // Start over.
  await fake.click("settings.page", "reset", "");
  for (const key of ["ov_show", "ov_text", "ov_sender", "ov_place", "ov_none"]) {
    assert.deepEqual(fake.storage[key]?.servers, [], `${key}`);
    assert.deepEqual(fake.storage[key]?.channels, [], `${key}`);
  }
  assert.deepEqual(shown(await note(fake, OTHER))[1], "New message from Ann");
  fake.assert_clean();
});

test("the_menus_give_a_place_its_next_level", async () => {
  const fake = await builder().start();
  await fake.finish("servers.list", ok([{ id: "10", name: "Fox Den", muted: false }]));
  await fake.menu("server", "10");
  assert.deepEqual(fake.storage.ov_show?.servers?.[0]?.id, "10");
  assert.deepEqual(fake.storage.ov_show?.servers?.[0]?.name, "Fox Den");
  const matchedValue = fake.toasts.at(-1);
  assert(
    matchedValue != null && includes(matchedValue, "Fox Den") && includes(matchedValue, "show everything"),
    `${inspect(fake.toasts)}`,
  );
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  await fake.menu("server", "10");
  assert.deepEqual(fake.storage.ov_show?.servers, []);
  assert.deepEqual(fake.storage.ov_text?.servers?.[0]?.id, "10");
  for (const _ of range(0, 3)) {
    await fake.menu("server", "10");
  }
  assert.deepEqual(fake.storage.ov_none?.servers?.[0]?.id, "10");
  assert.deepEqual((await note(fake, ROOM))?.changed?.notification?.show, false);
  await fake.menu("server", "10");
  assert.deepEqual(fake.storage.ov_none?.servers, []);
  const matchedValue2 = fake.toasts.at(-1);
  assert(
    matchedValue2 != null && includes(matchedValue2, "level in settings again"),
    `${inspect(fake.toasts)}`,
  );
  // A channel and a DM.
  await fake.menu("room", ROOM);
  await fake.menu("room", DM);
  const matchedValue3 = asArray(fake.storage.ov_show?.channels);
  assert.deepEqual(matchedValue3 == null ? null : size(matchedValue3), 2);
  fake.assert_clean();
});

test("the_button_the_keybind_and_the_command_flip_the_switch", async () => {
  const fake = await builder().start();
  await fake.click("composer", "toggle", "");
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  const matchedValue4 = fake.toasts.at(-1);
  assert(matchedValue4 != null && includes(matchedValue4, "off"), `${inspect(fake.toasts)}`);
  await fake.input({ kind: "keybind", action: "toggle" });
  assert.notDeepEqual(await note(fake, ROOM), "unchanged");
  let out = await fake.command("private-notifications", { value: false });
  assert(includes(stringify(out), "off"), `${out}`);
  assert.deepEqual(await note(fake, ROOM), "unchanged");
  out = await fake.command("private-notifications", { value: true, level: "place" });
  assert(includes(stringify(out), "on") && includes(stringify(out), "everything"), `${out}`);
  assert.deepEqual(shown(await note(fake, ROOM))[0], "New message");
  await fake.change({ show_button: false });
  assert(isEmpty(button(fake)) || !includes(button(fake), "shield"));
  fake.assert_clean();
});

test("it_says_what_it_hid_when_asked", async () => {
  const fake = await builder().start();
  await note(fake, ROOM);
  await fake.tick("said");
  assert(isEmpty(fake.toasts), `off by default`);
  await fake.change({ toast: true });
  await note(fake, ROOM);
  await fake.tick("said");
  const matchedValue5 = fake.toasts.at(-1);
  assert(
    matchedValue5 != null && includes(matchedValue5, "Ann") && includes(matchedValue5, "message"),
    `${inspect(fake.toasts)}`,
  );
  assert(!fake.toasts.some((t) => includes(t, "secret")), `the words are never repeated: ${inspect(fake.toasts)}`);
});

test("the_hook_asks_the_app_nothing", async () => {
  const fake = await builder().start();
  fake.clear();
  await note(fake, ROOM);
  await note(fake, DM);
  const asked = fake.methods().filter((m) => m !== "timers.after");
  assert(isEmpty(asked), `the hook asked: ${inspect(asked)}`);
});
