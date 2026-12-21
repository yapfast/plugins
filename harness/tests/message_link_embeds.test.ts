import {
  Builder,
  asArray,
  asBool,
  asNumber,
  asString,
  includes,
  must,
  ok,
  pending,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Message Link Embeds in the helper: a link to a message it holds is drawn
// as a card with a Jump button; one it doesn't hold is asked for.
const LINKED = "333333333333333333";
test("linked_messages_are_previewed", async () => {
  const fake = await new Builder("message-link-embeds")
    .setting("jump", true)
    .answer("rooms.list", () =>
      ok([
        {
          id: "discord:111111111111111111:222222222222222222",
          name: "plans",
          network: "discord",
          server: "111111111111111111",
        },
      ]),
    )
    .answer("servers.list", () =>
      ok([
        {
          id: "111111111111111111",
          name: "Fox Den",
          icon: "https://cdn.discordapp.com/icons/111111111111111111/a.png",
        },
      ]),
    )
    .answer("messages.history", () =>
      ok([
        {
          id: LINKED,
          room: "discord:111111111111111111:222222222222222222",
          body: "the plan is ready, see you at 5",
          at: 1_764_352_920_000,
          author: { id: "5", name: "cy", display_name: "Cy", avatar: "https://cdn.discordapp.com/avatars/5/a.png" },
        },
      ]),
    )
    .start();
  await fake.event("room_selected", "discord:111111111111111111:222222222222222222", null, true, {});
  const body = `see https://discord.com/channels/111111111111111111/222222222222222222/${LINKED}`;
  const decoration = await fake.decorate("discord:111111111111111111:222222222222222222", "900", "6", body, false);
  const card = words(decoration?.tree);
  assert(
    includes(card, "Cy") &&
      includes(card, "Server - #plans") &&
      includes(card, "the plan is ready") &&
      includes(card, "Jump") &&
      includes(stringify(decoration), "28 Nov 2025, "),
    `${card}`,
  );
  const rows = decoration?.tree?.rows;
  assert.deepEqual(rows[0]?.cells?.[0]?.kind, "image", `the server's icon: ${decoration}`);
  assert.deepEqual(rows[0]?.cells?.[1], { kind: "muted", text: "Server - #plans" });
  const author = rows[1]?.cells?.[0];
  assert.deepEqual(
    [asString(author.kind), asBool(author.small), asNumber(author.width)],
    ["item", true, 24],
    `${author}`,
  );
  assert.deepEqual(author.src, "https://cdn.discordapp.com/avatars/5/a.png");
  fake.keep_drawings("message-link-embeds");
  await fake.click("message", "jump", "900");
  assert.deepEqual(fake.last("messages.jump_to"), {
    room: "discord:111111111111111111:222222222222222222",
    message: LINKED,
  });
  const unknown = await fake.decorate(
    "discord:1:2",
    "901",
    "6",
    "https://discord.com/channels/111111111111111111/222222222222222222/444444444444444444",
    false,
  );
  assert(unknown?.tree == null);
  assert.deepEqual(fake.last("messages.get").message, "444444444444444444");
  fake.assert_clean();
});

test("a_message_from_another_channel_arrives_later_and_redraws", async () => {
  const fake = await new Builder("message-link-embeds").answer("messages.get", () => pending("later")).start();
  const body = "https://discord.com/channels/111111111111111111/999999999999999999/888888888888888888";
  const first = await fake.decorate("discord:1:2", "d:5", "6", body, false);
  assert(first?.tree == null);
  await fake.finish(
    "messages.get",
    ok({
      id: "888888888888888888",
      room: "discord:111111111111111111:999999999999999999",
      body: "from elsewhere",
      at: 0,
      author: { id: "7", name: "dee" },
    }),
  );
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  const again = await fake.decorate("discord:1:2", "d:5", "6", body, false);
  assert(includes(words(again.tree), "from elsewhere"));
});

const ROOM = "discord:111111111111111111:222222222222222222";
async function listing() {
  return await new Builder("message-link-embeds")
    .answer("rooms.list", () => ok([{ id: ROOM, name: "plans", network: "discord", server: "111111111111111111" }]))
    .answer("servers.list", () => ok([{ id: "111111111111111111", name: "Fox Den", muted: false }]))
    .answer("account.me", () => ok({ id: "1", name: "Me", username: "me", trusted: true }))
    .answer("people.friends", () => ok([{ id: "6", name: "Bob", username: "bob" }]))
    .answer("people.members", () => ok([]))
    .answer("messages.history", () =>
      ok([
        {
          id: LINKED,
          room: ROOM,
          body: "the plan is ready",
          at: 0,
          author: { id: "5", name: "cy", display_name: "Cy" },
        },
      ]),
    )
    .start();
}

test("the_lists_are_picked_and_list_mode_decides", async () => {
  const fake = await listing();
  await fake.event("room_selected", ROOM, null, true, {});
  const body = `see https://discord.com/channels/111111111111111111/222222222222222222/${LINKED}`;
  const page = stringify(fake.slots["settings.page"]);
  for (const words of [
    '"Previews"',
    '"Lists"',
    "automod_embeds",
    "list_mode",
    "scope.pick.servers",
    "people.pick",
    '"Clear the linked message cache"',
  ]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  assert(!includes(page, "scope.mode") && !includes(page, "people.mode"), `List mode is the manifest's`);
  assert((await fake.decorate(ROOM, "900", "6", body, false))?.tree != null);
  // Blacklist Bob (who posts the link): his links get no preview.
  await fake.set_widget("settings.page", "people.pick", "Bob", "");
  await fake.click("settings.page", "people.add", "");
  assert.deepEqual(fake.storage.people?.people?.[0]?.id, "6");
  assert((await fake.decorate(ROOM, "901", "6", body, false)) == null, `Bob is blacklisted`);
  assert((await fake.decorate(ROOM, "902", "7", body, false))?.tree != null, `someone else's link`);
  // Whitelist: only what is listed. Bob's links, or links into Fox Den.
  await fake.change({ list_mode: "whitelist" });
  assert((await fake.decorate(ROOM, "903", "6", body, false))?.tree != null);
  assert((await fake.decorate(ROOM, "904", "7", body, false)) == null);
  await fake.set_widget("settings.page", "scope.pick.servers", "Fox Den", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert.deepEqual(fake.storage.scope?.servers?.[0]?.id, "111111111111111111");
  assert((await fake.decorate(ROOM, "905", "7", body, false))?.tree != null, `Fox Den is listed`);
  // Automod embeds: no avatar row, the name before the words.
  await fake.change({ automod_embeds: "always" });
  const card = await fake.decorate(ROOM, "906", "7", body, false);
  const rows = must(asArray(card?.tree?.rows));
  assert.deepEqual(size(rows), 2, `${card}`);
  assert.deepEqual(rows[1]?.cells?.[0]?.text, "**Cy**: the plan is ready");
  fake.keep_drawings("message-link-embeds-lists");
  // The cache clears, and the message is asked for again.
  await fake.click("settings.page", "clear", "");
  assert(
    fake.toasts.some((toast) => includes(toast, "Cleared the linked message cache")),
    `${inspect(fake.toasts)}`,
  );
  await fake.decorate(ROOM, "907", "7", body, false);
  assert.deepEqual(fake.last("messages.get").message, LINKED);
  fake.assert_clean();
});
