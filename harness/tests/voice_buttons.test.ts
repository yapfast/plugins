import { Builder, includes, must, occurrences, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Voice Buttons in the helper: the call's people are listed over the
// account with Message, which opens the DM with that
// person, and the People button opens the whole list.
function call() {
  return {
    room: "discord:1:9",
    name: "Lounge",
    phase: "connected",
    people: [
      {
        id: "10",
        name: "Me",
        own: true,
        muted: false,
        deafened: false,
        speaking: false,
        streaming: false,
        video: false,
      },
      {
        id: "11",
        name: "Ada",
        own: false,
        muted: true,
        deafened: false,
        speaking: false,
        streaming: true,
        video: false,
      },
      {
        id: "12",
        name: "Bo",
        own: false,
        muted: false,
        deafened: false,
        speaking: false,
        streaming: false,
        video: false,
      },
    ],
  };
}

test("message_opens_the_dm_with_that_person", async () => {
  const fake = await new Builder("voice-buttons")
    .setting("list", true)
    .answer("voice.state", () => ok(null))
    .answer("people.friends", () => ok([{ id: "11", name: "Ada", username: "ada_l", avatar: "" }]))
    .answer("rooms.list", () =>
      ok([
        { id: "discord:1:9", name: "Lounge", network: "discord", server: "1", dm: false },
        { id: "discord:@me:50", name: "Ada", network: "discord", dm: true },
        { id: "discord:@me:51", name: "Ada, Bo", network: "discord", dm: true },
      ]),
    )
    .start();
  assert(!Object.hasOwn(fake.slots, "account.panel"), `nothing outside a call`);
  await fake.event("voice_state", "discord:1:9", null, true, call());
  const panel = words(fake.slots["account.panel"]);
  const tree = stringify(fake.slots["account.panel"]);
  assert(includes(panel, "Me") && includes(panel, "Ada") && includes(tree, "Open DMs with Ada / @ada_l"), `${tree}`);
  assert(!includes(panel, "Muted") && !includes(panel, "live"), `Yapfast already marks who is muted or live: ${panel}`);
  assert.deepEqual(occurrences(tree, '"message"').length, 2, `none on your own row`);
  assert(includes(stringify(fake.slots["voice.panel"]), "People"));
  fake.keep_drawings("voice-buttons");
  await fake.click("account.panel", "dm.1", "discord:1:9");
  assert.deepEqual(fake.last("discord.open_room"), { room: "discord:@me:50" });
  await fake.click("account.panel", "dm.2", "discord:1:9");
  assert.deepEqual(size(fake.called_with("discord.open_room")), 1, `Bo has no DM of their own`);
  assert(includes(must(fake.toasts.at(-1)), "DM with Bo"), `${inspect(fake.toasts)}`);
  await fake.click("voice.panel", "people", "discord:1:9");
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "In the call") && includes(dialog, "3 people") && includes(dialog, "Bo"), `${dialog}`);
  await fake.click("dialog", "dm.1", "discord:1:9");
  assert(!Object.hasOwn(fake.slots, "dialog"), `closed once the DM opened`);
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  assert(!Object.hasOwn(fake.slots, "account.panel"));
  fake.assert_clean();
});

test("your_row_can_be_hidden_and_the_list_capped", async () => {
  const fake = await new Builder("voice-buttons")
    .setting("list", true)
    .setting("self", "hide")
    .setting("most", 1)
    .setting("names", "username")
    .answer("voice.state", () => ok(call()))
    .answer("people.friends", () => ok([{ id: "11", name: "Ada", username: "ada_l", avatar: "" }]))
    .start();
  const panel = words(fake.slots["account.panel"]);
  assert(
    !includes(panel, "Me") &&
      includes(stringify(fake.slots["account.panel"]), "Open DMs with @ada_l") &&
      includes(panel, "1 more…"),
    `${panel}`,
  );
  await fake.click("account.panel", "more", "discord:1:9");
  assert(includes(words(fake.slots.dialog), "Bo"));
  fake.assert_clean();
});

test("the_page_groups_the_settings_and_the_chat_button_can_go", async () => {
  const fake = await new Builder("voice-buttons")
    .setting("list", true)
    .setting("show_chat_button", false)
    .answer("voice.state", () => ok(call()))
    .answer("people.friends", () => ok([]))
    .start();
  const tree = stringify(fake.slots["account.panel"]);
  assert(includes(words(fake.slots["account.panel"]), "Ada") && !includes(tree, "Open DMs with"), `${tree}`);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  for (const caption of ["Buttons", "Over your account", "People dialog"]) {
    assert(includes(page, caption), `${page}`);
  }
  assert(includes(page, "show_chat_button") && includes(page, '"close"'), `${page}`);
  fake.keep_drawings("voice-buttons-page");
  await fake.change({ show_chat_button: true });
  assert(includes(stringify(fake.slots["account.panel"]), "Open DMs with"));
  fake.assert_clean();
});

test("the_list_over_your_account_can_be_turned_off", async () => {
  const fake = await new Builder("voice-buttons")
    .setting("list", false)
    .answer("voice.state", () => ok(call()))
    .answer("people.friends", () => ok([]))
    .start();
  assert(!Object.hasOwn(fake.slots, "account.panel"), `Yapfast's sidebar already lists the call`);
  assert(includes(stringify(fake.slots["voice.panel"]), "People"), `the People button stays`);
  fake.assert_clean();
});
