import {
  Builder,
  asArray,
  asString,
  http_kept,
  http_piece,
  http_text,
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
// Show Badges In Chat in the helper: a person's profile badges (asked of
// Discord with `people.badges`) and the Vencord and Equicord lists become
// pictures on the author line, in the member list and on a DM's row.
const ADA = "100000000000000001";
// Vendicated, in Vencord's own list of contributors.
const VEE = "343383572805058560";
const ICON = "https://cdn.discordapp.com/badge-icons/a.png";
const NITRO = "https://cdn.discordapp.com/badge-icons/n.png";
function badges() {
  return [
    { id: "hypesquad_house_1", description: "HypeSquad Bravery", icon: ICON },
    { id: "premium", description: "Subscriber since Jan 1", icon: NITRO },
  ];
}

function makeFake() {
  return new Builder("show-badges-in-chat")
    .answer("people.badges", () => ok(badges()))
    .answer("http.fetch", () => http_text(404, "{}"));
}

test("profile_badges_beside_the_name", async () => {
  const fake = await makeFake().start();
  // Asked on sight; the answer came at once, so the same row already shows it on the next ask.
  await fake.decorate("discord:1:2", "d:1", ADA, "hi", false);
  assert.deepEqual(fake.called_with("people.badges"), [{ person: ADA }]);
  const row = await fake.decorate("discord:1:2", "d:2", ADA, "again", false);
  const images = row?.author?.[0]?.images;
  assert.deepEqual(images[0], { src: ICON, tooltip: "HypeSquad Bravery" }, `${row}`);
  // Nitro stands after the profile badges (positions 6 and 7).
  assert.deepEqual(images[1]?.tooltip, "Subscriber since Jan 1");
  assert(row?.author?.[0]?.text == null || row?.author?.[0]?.text === "");
  assert.deepEqual(size(fake.called_with("people.badges")), 1, `kept, not asked again`);
  fake.keep_drawings("show-badges-in-chat");
  fake.assert_clean();
});

test("the_member_list_and_the_places", async () => {
  const fake = await makeFake().start();
  await fake.member_with(ADA, "ada", false, [], [], false, "0");
  const badge = await fake.member_with(ADA, "ada", false, [], [], false, "0");
  assert.deepEqual(badge?.images?.[1]?.src, NITRO, `${badge}`);
  // Chat off: nothing under messages, the member list keeps its badges.
  await fake.change({ in_chat: false });
  assert((await fake.decorate("discord:1:2", "d:3", ADA, "x", false))?.author == null);
  await fake.change({ in_chat: true });
  // Nitro moved to the front by its position.
  await fake.change({ pos_discord_nitro: 0 });
  const row = await fake.decorate("discord:1:2", "d:4", ADA, "x", false);
  assert.deepEqual(row?.author?.[0]?.images?.[0]?.tooltip, "Subscriber since Jan 1", `${row}`);
  // A kind hidden, a family kept out of chat.
  await fake.change({ show_discord_nitro: false });
  await fake.change({ where_hypesquad_bravery: "members" });
  assert((await fake.decorate("discord:1:2", "d:5", ADA, "x", false))?.author == null);
  const value = asArray((await fake.member_with(ADA, "ada", false, [], [], false, "0"))?.images);
  assert.deepEqual(value == null ? null : size(value), 1);
  fake.assert_clean();
});

test("contributors_and_donors", async () => {
  const vencord = stringify({
    [ADA]: [{ tooltip: "read if cute", badge: "https://badges.vencord.dev/badges/1/a.gif" }],
  });
  const fake = await new Builder("show-badges-in-chat")
    .answer("people.badges", () => ok([]))
    .answer("http.fetch", (payload) => {
      const matchedUrl = asString(payload?.url);
      return matchedUrl != null && includes(matchedUrl, "vencord")
        ? http_text(200, vencord)
        : http_text(404, "{}");
    })
    .start();
  await fake.decorate("discord:1:2", "d:1", ADA, "hi", false);
  const row = await fake.decorate("discord:1:2", "d:2", ADA, "hi", false);
  assert.deepEqual(
    row?.author?.[0]?.images?.[0],
    { src: "https://badges.vencord.dev/badges/1/a.gif", tooltip: "read if cute" },
    `${row}`,
  );
  // A Vencord contributor gets that badge; someone in neither list gets none.
  await fake.decorate("discord:1:2", "d:3", VEE, "x", false);
  const dev = await fake.decorate("discord:1:2", "d:4", VEE, "x", false);
  assert.deepEqual(
    dev.author?.[0]?.images?.[1]?.tooltip,
    "Vencord Contributor",
    `Equicord's badge first, by position: ${dev}`,
  );
  assert((await fake.decorate("discord:1:2", "d:5", "100000000000000002", "x", false))?.author == null);
  fake.assert_clean();
});

// Vencord's list is over 750 KB, so the app keeps it and the plugin reads it in pieces.
test("a_donor_list_too_large_for_one_answer", async () => {
  const donors: Record<string, any[]> = {};
  for (const at of range(0, 4000)) {
    const badge = `https://badges.vencord.dev/badges/${300000000000000000n + BigInt(at)}/${"a".repeat(64)}.png`;
    donors[String(300000000000000000n + BigInt(at))] = [
      { tooltip: `supporter ${at}`, badge },
      { tooltip: "Vencord Donor", badge },
    ];
  }
  donors[ADA] = [{ tooltip: "read if cute", badge: "https://badges.vencord.dev/badges/1/a.gif" }];
  const list = stringify(donors);
  assert(size(list) > 1_000_000);
  const fake = await new Builder("show-badges-in-chat")
    .answer("people.badges", () => ok([]))
    .answer("http.fetch", (payload) =>
      includes(payload.url, "vencord") ? http_kept(7, list) : http_text(404, "{}"),
    )
    .answer("http.read", (payload) => http_piece(list, payload.offset))
    .start();
  assert.deepEqual(size(fake.called_with("http.read")), Math.ceil(size(list) / 524288));
  assert.deepEqual(fake.last("http.release"), { body: 7 });
  const row = await fake.decorate("discord:1:2", "d:1", ADA, "hi", false);
  assert.deepEqual(row?.author?.[0]?.images?.[0]?.tooltip, "read if cute", stringify(row));
  fake.assert_clean();
});

function asked(fake: Fake) {
  return fake.called_with("people.badges").map((asked) => asString(asked.person) ?? "");
}

// BetterDiscord's queue: one profile at a time, the next a second after the
// answer. Someone on screen in chat goes before the DM list's people, and
// the DM list asks only for its first twenty rows.
test("the_people_on_screen_go_first_and_the_dm_list_asks_for_its_first_rows", async () => {
  const dms = range(0, 30).map((at) => ({
    id: `discord:@me:${900 + at}`,
    dm: true,
    group: false,
    members: [`2000000000000000${String(at).padStart(2, "0")}`],
  }));
  const fake = await new Builder("show-badges-in-chat")
    .answer("rooms.list", () => ok(structuredClone(dms)))
    .answer("people.badges", () => pending("badges"))
    .answer("http.fetch", () => http_text(404, "{}"))
    .start();
  // The first DM's person is asked as the plugin starts; Ada writes in chat meanwhile.
  assert.deepEqual(asked(fake), ["200000000000000000"]);
  assert(
    (await fake.decorate("discord:1:2", "d:1", ADA, "hi", false))?.author == null,
    `nothing, and no room, until it is known`,
  );
  await fake.finish("people.badges", ok([]));
  // Not at once: a second after the answer.
  await fake.tick("pump");
  assert.deepEqual(size(asked(fake)), 1);
  fake.clock_ms += 1_000;
  await fake.tick("pump");
  assert.deepEqual(asked(fake), ["200000000000000000", ADA], `the chat author jumps the DM list`);
  await fake.finish("people.badges", ok(badges()));
  const row = await fake.decorate("discord:1:2", "d:2", ADA, "hi", false);
  assert.deepEqual(row?.author?.[0]?.images?.[0]?.src, ICON, `${row}`);
  for (const _ of range(0, 40)) {
    fake.clock_ms += 1_000;
    await fake.tick("pump");
    if (!isEmpty(fake.waiting("people.badges"))) {
      await fake.finish("people.badges", ok([]));
    }
  }
  const all = asked(fake);
  assert.deepEqual(size(all), 21, `twenty DM rows and Ada: ${inspect(all)}`);
  assert(!all.some((person) => person === "200000000000000020"));
  fake.assert_clean();
});

// A profile that never answers is given up after thirty seconds, as
// BetterDiscord's queue does, and the next person is asked.
test("a_lost_answer_does_not_stop_the_queue", async () => {
  const fake = await new Builder("show-badges-in-chat")
    .answer("people.badges", () => pending("badges"))
    .answer("http.fetch", () => http_text(404, "{}"))
    .start();
  const bob = "100000000000000002";
  await fake.decorate("discord:1:2", "d:1", ADA, "hi", false);
  await fake.decorate("discord:1:2", "d:2", bob, "hi", false);
  assert.deepEqual(asked(fake), [ADA]);
  fake.clock_ms += 10_000;
  await fake.tick("pump");
  assert.deepEqual(asked(fake), [ADA], `still waiting`);
  fake.clock_ms += 20_000;
  await fake.tick("pump");
  assert.deepEqual(asked(fake), [ADA, bob]);
  fake.assert_clean();
});
