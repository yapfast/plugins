import { Builder, asString, includes, must, ok, range, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Copier, driven with the shapes the real host hands it: what each row copies
// is what Discord (or the person) can use, never a Yapfast id.
// Presses every row of the open list and returns what each copied.
async function copied(fake: Fake) {
  const out: any[] = [];
  for (const i of range(0, 12)) {
    if (!includes(stringify(fake.slots.dialog), `\"c${i}\"`)) {
      break;
    }
    fake.clear();
    await fake.click("dialog", `c${i}`, "");
    out.push(must(asString(fake.last("clipboard.write").text)));
  }
  return out;
}

function no_internal(texts) {
  for (const text of texts) {
    assert(
      !includes(text, "discord:") && !includes(text, "d:1") && !includes(text, "@me/"),
      `an internal id reached the clipboard: ${text}`,
    );
  }
}

test("a_message_on_screen_copies_the_authors_snowflake", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const parts = [real.Text("hi "), { kind: "User", id: real.BOB, name: "Bob" }];
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", parts);
  const fake = await new Builder("copier").answer("messages.get", () => ok(structuredClone(shown))).start();
  await fake.event("room_selected", room, null, true, {});
  await fake.menu("message", real.menu_message(real.MESSAGE));
  const texts = await copied(fake);
  no_internal(texts);
  assert(includes(texts, real.ALICE), `Author's ID is the bare snowflake: ${inspect(texts)}`);
  assert(includes(texts, `<@${real.ALICE}>`), `Author's mention: ${inspect(texts)}`);
  // The quote is Discord's text (the mention put back), not `@Bob`.
  assert(includes(texts, `> hi <@${real.BOB}>`), `${inspect(texts)}`);
  // The custom format fills $authorId / $authorMention the same way.
  await fake.change({ message_custom: "$authorId $authorMention" });
  await fake.menu("message", real.menu_message(real.MESSAGE));
  await fake.click("dialog", "custom", "");
  assert.deepEqual(fake.last("clipboard.write").text, `${real.ALICE} <@${real.ALICE}>`);
  fake.assert_clean();
});

test("a_live_message_in_another_room_gives_the_same", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const live = real.message(room, real.MESSAGE, real.ALICE, "Alice", [real.Text("yo")]);
  const fake = await new Builder("copier").answer("messages.get", () => ok(structuredClone(live))).start();
  await fake.event("room_selected", room, null, true, {});
  await fake.menu("message", real.menu_message(real.MESSAGE));
  const texts = await copied(fake);
  no_internal(texts);
  assert(includes(texts, `<@${real.ALICE}>`), `${inspect(texts)}`);
});

test("canary_links_use_real_ids", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const dm = real.dm_room(real.DM_CHANNEL);
  const fake = await new Builder("copier").setting("site", "canary.discord.com").start();
  await fake.event("room_selected", room, null, true, {});
  await fake.menu("message", real.menu_message(real.MESSAGE));
  let texts = await copied(fake);
  assert(
    includes(texts, `https://canary.discord.com/channels/${real.GUILD}/${real.CHANNEL}/${real.MESSAGE}`),
    `${inspect(texts)}`,
  );
  await fake.event("room_selected", dm, null, true, {});
  await fake.menu("message", real.menu_message(real.MESSAGE));
  texts = await copied(fake);
  assert(
    includes(texts, `https://canary.discord.com/channels/@me/${real.DM_CHANNEL}/${real.MESSAGE}`),
    `${inspect(texts)}`,
  );
  await fake.menu("channel", room);
  texts = await copied(fake);
  assert(includes(texts, `<#${real.CHANNEL}>`));
  assert(includes(texts, `https://canary.discord.com/channels/${real.GUILD}/${real.CHANNEL}`), `${inspect(texts)}`);
  // The server menu's target is `discord:<guild>`, servers.list ids are bare.
  await fake.menu("server", real.menu_server(real.GUILD));
  texts = await copied(fake);
  assert(includes(texts, `https://canary.discord.com/channels/${real.GUILD}`), `${inspect(texts)}`);
});

test("the_server_menu_target_finds_the_server_in_the_list", async () => {
  const fake = await new Builder("copier").answer("servers.list", () => ok([{ id: real.GUILD, name: "Den" }])).start();
  await fake.menu("server", real.menu_server(real.GUILD));
  const shown = stringify(fake.slots.dialog);
  assert(includes(shown, "Den"), `the server name never arrived (prefixed target vs bare list id): ${shown}`);
});

test("a_person_and_a_role", async () => {
  const seen = { value: [] as any[] };
  const log = seen;
  const fake = await new Builder("copier")
    .answer("people.get", (payload) => {
      log.value.push(structuredClone(payload));
      return payload?.person === real.BOB ? ok({ id: real.BOB, name: "bob", display_name: "Bob" }) : ok(null);
    })
    .answer("servers.details", () => ok({ roles: [{ id: real.ROLE, name: "Mod", colour: "#ff8800", position: 3 }] }))
    .start();
  await fake.menu("user", real.menu_person(real.BOB));
  let texts = await copied(fake);
  no_internal(texts);
  assert(includes(texts, `<@${real.BOB}>`) && includes(texts, "Bob"), `${inspect(texts)}`);
  assert.deepEqual(seen.value[0]?.person, real.BOB, `people.get only finds bare ids`);
  await fake.event("room_selected", real.room(real.GUILD, real.CHANNEL), null, true, {});
  await fake.menu("role", real.menu_role(real.GUILD, real.ROLE));
  assert.deepEqual(fake.last("servers.details").server, real.GUILD);
  texts = await copied(fake);
  assert.deepEqual(texts.slice(0, 2), [real.ROLE, `<@&${real.ROLE}>`]);
  await fake.menu("role", real.ROLE);
  assert.deepEqual((await copied(fake))?.[1], `<@&${real.ROLE}>`);
});

test("the_hover_button_copies_the_raw_text", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const parts = [real.Text("hey "), { kind: "User", id: real.BOB, name: "Bob" }];
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", parts);
  const fake = await new Builder("copier").answer("messages.get", () => ok(structuredClone(shown))).start();
  await fake.event("room_selected", room, null, true, {});
  await fake.click("message.actions", "raw", real.message_id(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get").message, real.message_id(real.MESSAGE));
  assert.deepEqual(fake.last("clipboard.write").text, `hey <@${real.BOB}>`);
});
