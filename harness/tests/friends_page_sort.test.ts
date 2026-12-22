import {
  Builder,
  asArray,
  asNumber,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  size,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// Friends Page Sort in the helper: the order, hidden rows, badges and
// tooltips each friend's row is marked with, the menu rows, the mutual
// servers lookup and the settings page.
const ADA = "175928847299117063";
const BOB = "275928847299117063";
const CY = "375928847299117063";
const EVE = "475928847299117063";
// The harness's clock is 2026-01-01.
const ADA_SINCE = 1_704_067_200_000;
// 1 Jan 2024
const BOB_SINCE = 1_766_188_800_000;
// 20 Dec 2025
async function start(settings, stored) {
  return await start_with(settings, stored, []);
}

async function start_with(settings, stored, members) {
  let builder = new Builder("friends-page-sort")
    .answer("people.friends", () =>
      ok([
        { id: BOB, name: "bob", avatar: "", since: BOB_SINCE },
        { id: ADA, name: "Ada", avatar: "", since: ADA_SINCE },
        { id: CY, name: "cy", avatar: "" },
      ]),
    )
    .answer("people.members", () => ok(structuredClone(members)))
    .answer("servers.list", () =>
      ok([
        { id: "11", name: "the hangout" },
        { id: "12", name: "raid night" },
      ]),
    )
    .answer("people.profile", (payload) => {
      const servers = payload?.person === ADA ? [{ id: "11" }, { id: "12" }] : [{ id: "12" }];
      return ok({ id: "1", name: "x", username: "x", created_ms: 0, mutual_servers: servers, mutual_friends: 3 });
    });
  // The manifest's default is Yapfast's own order; most tests want a sort.
  if (!settings.some(([key]) => key === "sort_by")) {
    builder = builder.setting("sort_by", "name");
  }
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  for (const [key, value] of stored) {
    builder = builder.stored(key, value);
  }
  const fake = await builder.start();
  await fake.settle();
  return fake;
}

function order(fake: Fake, person) {
  const matchedMark = fake.place("friend", person);
  return matchedMark == null ? null : asNumber(matchedMark?.order);
}

function badges(fake: Fake, person) {
  const matchedMark2 = fake.place("friend", person);
  return (
    (matchedMark2 == null
      ? null
      : (asArray(matchedMark2?.badges) ?? []).flat().map((badge) => asString(badge?.text) ?? "")) ?? []
  );
}

test("friends_are_ordered_by_name_and_dated_at_start", async () => {
  const fake = await start([], []);
  assert.deepEqual([order(fake, ADA), order(fake, BOB), order(fake, CY)], [0, 1, 2]);
  assert.deepEqual(badges(fake, ADA), ["1 Jan 2024"]);
  assert.deepEqual(badges(fake, BOB), ["20 Dec 2025"]);
  assert(isEmpty(badges(fake, CY)), `no date, no badge`);
  const tip = must(asString(must(fake.place("friend", ADA)).tooltip));
  assert(includes(tip, "Friends since 1 Jan 2024 (2 years)"), `${tip}`);
  assert(isEmpty(fake.called_with("people.profile")), `mutual servers are off`);
  assert(
    includes(words(fake.slots["settings.page"]), "3 friends") ||
      includes(words(fake.slots["settings.page"]), "around now"),
  );
  fake.assert_clean();
});

test("every_sort_orders_the_rows", async () => {
  const fake = await start([], []);
  await fake.change({ sort_reverse: true });
  assert.deepEqual([order(fake, CY), order(fake, BOB), order(fake, ADA)], [0, 1, 2]);
  await fake.change({ sort_reverse: false, sort_by: "since" });
  assert.deepEqual([order(fake, ADA), order(fake, BOB), order(fake, CY)], [0, 1, 2], `oldest first, no date last`);
  await fake.change({ sort_reverse: true });
  assert.deepEqual(
    [order(fake, BOB), order(fake, ADA), order(fake, CY)],
    [0, 1, 2],
    `newest first, no date still last`,
  );
  await fake.change({ sort_by: "yapfast", sort_reverse: false });
  assert.deepEqual(order(fake, ADA), null, `Yapfast's order: nothing ordered`);
  fake.assert_clean();
});

test("status_sort_follows_presence_after_a_pause", async () => {
  const fake = await start([["sort_by", "status"]], []);
  await fake.event("presence", null, null, false, { person: CY, name: "cy", presence: "online", friend: true });
  await fake.event("presence", null, null, false, { person: BOB, name: "bob", presence: "idle", friend: true });
  // Not at once: one reorder for the burst.
  assert.deepEqual(order(fake, ADA), 0);
  await fake.tick("settle");
  assert.deepEqual([order(fake, CY), order(fake, BOB), order(fake, ADA)], [0, 1, 2]);
  fake.assert_clean();
});

test("favorite_and_hide_from_the_menu_and_back_from_the_page", async () => {
  const fake = await start([], []);
  await fake.menu("favorite", CY);
  assert.deepEqual(order(fake, CY), 0, `favorites first`);
  assert.deepEqual(badges(fake, CY), [""], `a star`);
  assert.deepEqual(must(fake.place("friend", CY)).badges?.[0]?.icon, "star");
  assert(includes(must(fake.toasts.at(-1)), "cy is a favorite now"), `${inspect(fake.toasts)}`);
  assert.deepEqual(fake.storage.favorites, [CY]);
  await fake.menu("hide", BOB);
  assert.deepEqual(must(fake.place("friend", BOB)).hidden, true);
  await fake.settle();
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "1 hidden"), `${page}`);
  fake.keep_drawings("friends-page-sort");
  await fake.click("settings.page", `show:${BOB}`, "");
  const matchedMark3 = fake.place("friend", BOB);
  assert(matchedMark3 == null || matchedMark3?.hidden !== true);
  assert.deepEqual(fake.storage.hidden, []);
  // Hiding a favorite makes them no favorite.
  await fake.menu("hide", CY);
  assert.deepEqual(fake.storage.favorites, []);
  assert.deepEqual(must(fake.place("friend", CY)).hidden, true);
  // Not a friend: only a word.
  await fake.menu("favorite", EVE);
  assert(includes(must(fake.toasts.at(-1)), "aren't on your friends list"));
  // The switches turn the features off.
  await fake.change({ add_hidden_category: false, add_favorized_category: false });
  const matchedMark4 = fake.place("friend", CY);
  assert(matchedMark4 == null || matchedMark4?.hidden !== true);
  assert(isEmpty(badges(fake, CY)));
  const matchedMark5 = fake.place("friend", ADA);
  assert(matchedMark5 == null || matchedMark5?.hidden !== true);
  fake.assert_clean();
});

test("date_badge_style_and_switch", async () => {
  const fake = await start([], []);
  await fake.change({ date_style: "length" });
  assert.deepEqual(badges(fake, ADA), ["2 years"]);
  assert.deepEqual(badges(fake, BOB), ["12 days"]);
  await fake.change({ add_relationship_date: false });
  assert(isEmpty(badges(fake, ADA)));
  assert(must(fake.place("friend", ADA)).tooltip == null);
  fake.assert_clean();
});

test("mutual_servers_are_asked_one_at_a_time_and_kept", async () => {
  const fake = await start([["sort_by", "mutual_servers"]], []);
  await fake.change({ add_mutual_guild: true });
  await fake.settle();
  assert.deepEqual(size(fake.called_with("people.profile")), 1, `one at a time`);
  await fake.tick("next");
  await fake.tick("next");
  assert.deepEqual(size(fake.called_with("people.profile")), 3);
  assert.deepEqual(badges(fake, ADA), ["1 Jan 2024", "2 servers"]);
  assert.deepEqual(badges(fake, BOB), ["20 Dec 2025", "1 server"]);
  const tip = must(asString(must(fake.place("friend", ADA)).tooltip));
  assert(includes(tip, "Mutual servers: the hangout, raid night") && includes(tip, "3 mutual friends"), `${tip}`);
  // Fewest first: Bob and Cy (one each, by name), then Ada.
  assert.deepEqual([order(fake, BOB), order(fake, CY), order(fake, ADA)], [0, 1, 2]);
  assert(size(must(asArray(fake.storage.mutual?.[ADA]?.servers))) === 2);
  fake.clear();
  await fake.click("settings.page", "relookup", "");
  await fake.settle();
  assert.deepEqual(size(fake.called_with("people.profile")), 1, `asked anew after Look up again`);
  fake.assert_clean();
});

test("a_failed_lookup_is_quiet_and_a_new_friend_is_marked", async () => {
  const fake = await new Builder("friends-page-sort")
    .setting("sort_by", "name")
    .setting("add_mutual_guild", true)
    .answer("people.friends", () => ok([{ id: ADA, name: "Ada", avatar: "" }]))
    .answer("people.profile", () => ({ error: { message: "no" } }))
    .start();
  await fake.settle();
  assert.deepEqual(order(fake, ADA), 0);
  assert(isEmpty(fake.toasts));
  await fake.event("relationship_add", null, null, false, { person: BOB, name: "bob" });
  await fake.settle();
  assert(size(fake.called_with("people.friends")) >= 2);
});

test("the_menu_rows_hide_themselves_when_their_switch_is_off", async () => {
  const manifest = must(
    JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dir, "../../packages/friends-page-sort/yapfast-plugin.json"), "utf8"),
    ),
  );
  const menus = must(asArray(manifest.menus));
  for (const [menu, setting] of menus.map((menu, i) => [menu, ["add_favorized_category", "add_hidden_category"][i]])) {
    assert.deepEqual(menu.when?.own, false);
    assert.deepEqual(menu.when?.is_bot, false);
    assert.deepEqual(menu.when?.setting?.setting, setting);
  }
  assert.deepEqual(must(must(asArray(manifest.settings)).find((s) => s.key === "sort_by")).default, "yapfast");
});

test("the_open_conversations_members_seed_the_status_sort", async () => {
  const fake = await start_with([["sort_by", "status"]], [], [{ person: CY, roles: [], presence: "online" }]);
  // Cy is online in the open room: first, without any presence event.
  assert.deepEqual(
    [order(fake, CY), order(fake, ADA), order(fake, BOB)],
    [0, 1, 2],
    `${inspect(fake.called_with("people.members"))}`,
  );
  fake.assert_clean();
});
