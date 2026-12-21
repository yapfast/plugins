import { Builder, includes, isEmpty, ok, person, range, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// who-reacted in the helper: a message with reactions is looked up once (reactions, then who, a quarter second apart),
// then drawn as a card of emoji, avatars and "+N"; a reaction change looks it up again; the settings change the card.
const ROOM = "discord:1400000000000000001:1400000000000000002";
const MSG = "d:1400000000000000050";
function people() {
  return range(1, 7 + 1).map((n) =>
    person(
      `14000000000000001${String(n).padStart(2, "0")}`,
      `Person${n}`,
      `https://cdn.discordapp.com/avatars/${n}/a.png`,
    ),
  );
}

async function start(settings) {
  let builder = new Builder("who-reacted")
    .answer("discord.reactors", () => ok([{ emoji: "🔥", key: "🔥", count: 9, me: false }]))
    .answer("people.blocked", () => ok([{ id: "1400000000000000102", name: "Person2" }]))
    .reactors(people());
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

async function look(fake: Fake) {
  return await fake.decorate(ROOM, MSG, "1400000000000000009", "hi", false);
}

// First sight asks; the two jobs run on the pump's ticks.
async function fill(fake: Fake) {
  assert((await look(fake)) == null, `nothing is drawn before the answers`);
  await fake.tick("pump");
  await fake.tick("pump");
  return await look(fake);
}

test("starts_quiet", async () => {
  const fake = await start([]);
  fake.assert_clean();
});

test("a_reaction_is_drawn_with_avatars_and_the_rest", async () => {
  const fake = await start([]);
  const card = stringify(await fill(fake));
  assert(
    includes(card, "🔥") && includes(card, "Person1") && includes(card, "https://cdn.discordapp.com/avatars/1/a.png"),
    `${card}`,
  );
  assert(!includes(card, "Person2"), `a blocked person is left out: ${card}`);
  assert(includes(card, "+4"), `9 reacted, 5 drawn: ${card}`);
  fake.assert_clean();
});

test("settings_change_the_card", async () => {
  const fake = await start([
    ["avatars", 2],
    ["hide_blocked", false],
    ["show_count", false],
  ]);
  const card = stringify(await fill(fake));
  assert(includes(card, "Person2") && !includes(card, "Person3") && !includes(card, "+"), `${card}`);
});

test("a_message_with_too_many_reactions_gets_nothing", async () => {
  const fake = await new Builder("who-reacted")
    .setting("most_reactions", 1)
    .answer("discord.reactors", () =>
      ok([
        { emoji: "🔥", key: "🔥", count: 2 },
        { emoji: "👍", key: "👍", count: 1 },
      ]),
    )
    .reactors(people())
    .start();
  assert((await fill(fake)) == null);
});

test("a_reaction_change_asks_again", async () => {
  const fake = await start([]);
  await fill(fake);
  fake.clear();
  await fake.event("reaction_add", ROOM, null, false, {
    message: MSG,
    key: "🔥",
    emoji: "🔥",
    person: "1400000000000000111",
  });
  assert((await look(fake)) == null, `forgotten until looked up again`);
  await fake.tick("pump");
  assert(!isEmpty(fake.called_with("discord.reactors")));
});
