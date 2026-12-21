import {
  Builder,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  noneOr,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Show Hidden Things in the helper: a timed-out member of the open member list gets a clock on their
// messages (Yapfast's member list already draws its own for everyone; not where the account may time them out, unless asked), and a server
// with paused or switched-off invites says so on its tile.
// 2026-01-01 00:00 UTC, the harness's clock.
const NOW = 1_767_225_600_000;
const HOUR = 3_600_000;
const ADA = "500000000000000005";
const BOB = "600000000000000006";
const A = "1500000000000000100";
const B = "1500000000000000200";
const MODERATE_MEMBERS = 2 ** 40;
function details(server) {
  return (() => {
    const matchValue = server;
    if (matchValue === A) {
      return { invites_paused_until: NOW + 2 * HOUR + 13 * 60_000, age_restricted: true, mfa: true, permissions: "0" };
    } else if (matchValue === B) {
      return { invites_disabled: true, permissions: stringify(MODERATE_MEMBERS) };
    } else {
      return { permissions: "0" };
    }
  })();
}

function makeFake() {
  return new Builder("show-hidden-things")
    .answer("servers.list", () =>
      ok([
        { id: A, name: "Rustaceans", muted: false, permissions: "0" },
        { id: B, name: "Lovelace", muted: false, permissions: stringify(MODERATE_MEMBERS) },
      ]),
    )
    .answer("servers.details", (p) => {
      const answer: Record<string, any> = details(asString(p.server) ?? "");
      answer.roles = [];
      answer.emojis = [];
      answer.stickers = [];
      return ok(answer);
    })
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("people.members", () => {
      return ok([
        { id: ADA, name: "ada", roles: [], timed_out_until: NOW + 2 * HOUR },
        { id: BOB, name: "bob", roles: [] },
      ]);
    });
}

async function open(fake: Fake, server) {
  await fake.event("room_selected", `discord:${server}:2`, null, false, {
    server: server,
    name: "general",
    network: "discord",
  });
}

test("a_timeout_shows_a_clock_to_everyone", async () => {
  const fake = await makeFake().start();
  let badge = await fake.decorate("discord:1:2", "d:1", ADA, "hi", false);
  assert.deepEqual(badge?.author?.[0]?.icon, "clock");
  assert.deepEqual(badge?.author?.[0]?.tone, "warning");
  assert.deepEqual(badge?.author?.[0]?.tooltip, "Timed out until 02:00");
  assert(
    noneOr(badge?.author?.[0]?.text, (t) => noneOr(asString(t), isEmpty)),
    `the clock alone`,
  );
  assert((await fake.decorate("discord:1:2", "d:2", BOB, "hi", false)) == null, `not timed out`);
  await fake.change({ timeout_words: "words" });
  badge = await fake.decorate("discord:1:2", "d:3", ADA, "hi", false);
  assert.deepEqual([asString(badge?.author?.[0]?.text), asString(badge?.author?.[0]?.icon)], ["Timed out", "clock"]);
  await fake.change({ show_timeouts: false });
  assert((await fake.decorate("discord:1:2", "d:4", ADA, "hi", false)) == null, `messages off`);
  // The page: two sections over the manifest's forms, then the server picker.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Timeouts") && includes(page, "Server tiles") && includes(page, "Servers"), `${page}`);
  fake.keep_drawings("show-hidden-things");
  fake.assert_clean();
});

test("a_ticking_minute_reads_the_list_again_and_an_end_takes_the_clock_away", async () => {
  const fake = await makeFake().start();
  fake.clear();
  await fake.tick("tick");
  assert.deepEqual(size(fake.called_with("people.members")), 1);
  assert(isEmpty(fake.called_with("ui.redecorate")), `nothing changed: the rows are not drawn again`);
  fake.assert_clean();
});

test("where_the_account_may_time_out_yapfast_draws_its_own_clock", async () => {
  const fake = await makeFake().start();
  // Known from the server list alone, before any details are read.
  assert((await fake.decorate(`discord:${B}:2`, "d:0", ADA, "hi", false)) == null);
  await open(fake, B);
  // Server B gave this account Moderate Members.
  assert((await fake.decorate(`discord:${B}:2`, "d:1", ADA, "hi", false)) == null);
  assert(!((await fake.decorate("discord:1:2", "d:2", ADA, "hi", false)) == null), `another server shows it`);
  await fake.change({ timeouts_for_moderators: true });
  assert(!((await fake.decorate(`discord:${B}:2`, "d:3", ADA, "hi", false)) == null));
  fake.assert_clean();
});

test("a_tile_says_the_invites_are_paused_or_off", async () => {
  const fake = await makeFake().start();
  await fake.tick("pump");
  assert.deepEqual(size(fake.called_with("servers.details")), 2);
  let tip = structuredClone(must(fake.place("server", A), "a tile mark"));
  assert.deepEqual(tip.tooltip, "Invites paused until 02:13");
  assert(tip.badges == null, `no pill unless asked`);
  assert.deepEqual(must(fake.place("server", B)).tooltip, "Invites are off");
  await fake.change({ rail_badge: true, show_age_restricted: true, show_mfa: true, paused_format: "left" });
  await fake.tick("pump");
  tip = must(fake.place("server", A));
  assert.deepEqual(
    tip.tooltip,
    "Invites paused, 2h 13m left\nAge-restricted\nTwo-factor authentication needed for moderators",
  );
  assert.deepEqual(tip.badges?.[0], { text: "Paused", tone: "warning" });
  assert.deepEqual(must(fake.place("server", B)).badges?.[0], { text: "Off", tone: "danger" });
  await fake.change({ show_invites_paused: false });
  assert.deepEqual(
    must(fake.place("server", A)).tooltip,
    "Age-restricted\nTwo-factor authentication needed for moderators",
  );
  assert(fake.place("server", B) == null, `nothing to say about B any more`);
  await fake.change({ show_age_restricted: false, show_mfa: false });
  assert(isEmpty(fake.places), `${inspect(fake.places)}`);
  fake.assert_clean();
});

test("a_pause_that_ended_comes_off_its_tile_and_the_open_server_is_read_again", async () => {
  const until = { value: NOW + 3 * 60_000 };
  const seen = until;
  const fake = await new Builder("show-hidden-things")
    .answer("servers.list", () => ok([{ id: A, name: "Rustaceans", muted: false }]))
    .answer("servers.details", () =>
      ok({ invites_paused_until: seen.value, permissions: "0", roles: [], emojis: [], stickers: [] }),
    )
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("people.members", () => ok([]))
    .start();
  assert(fake.place("server", A) != null);
  // Opening the server reads it again (once, even when the room is announced twice).
  fake.clock_ms = NOW + 60_000;
  fake.clear();
  await open(fake, A);
  await open(fake, A);
  assert.deepEqual(size(fake.called_with("servers.details")), 1);
  assert.deepEqual(must(fake.place("server", A)).tooltip, "Invites paused until 00:03");
  fake.clock_ms = NOW + 4 * 60_000;
  await fake.tick("tiles");
  assert(fake.place("server", A) == null, `the pause is over: the tile is quiet`);
  until.value = NOW + 2 * HOUR;
  fake.clock_ms = NOW + 5 * 60_000;
  await open(fake, A);
  assert.deepEqual(must(fake.place("server", A)).tooltip, "Invites paused until 02:00", `read again on open`);
  fake.assert_clean();
});

test("a_server_it_cannot_read_has_no_tile_and_starts_quietly", async () => {
  const fake = await new Builder("show-hidden-things")
    .answer("servers.list", () => ok([{ id: A, name: "Rustaceans", muted: false }]))
    .answer("servers.details", () => denied("not in that server"))
    .start();
  assert(isEmpty(fake.places));
  fake.assert_clean();
});

test("only_a_tile_setting_reads_the_servers_again", async () => {
  const fake = await makeFake().start();
  await fake.tick("pump");
  fake.clear();
  await fake.change({ timeout_words: "words" });
  await fake.tick("pump");
  assert(isEmpty(fake.called_with("servers.details")), `a clock setting needs no server read`);
  await fake.change({ show_mfa: true });
  await fake.tick("pump");
  assert.deepEqual(size(fake.called_with("servers.details")), 2, `a tile setting reads each server once`);
  fake.assert_clean();
});
