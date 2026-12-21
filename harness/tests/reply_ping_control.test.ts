import {
  Builder,
  asBool,
  asString,
  includes,
  isEmpty,
  ok,
  pending,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
// Reply Ping Control in the helper: a reply's `reply_ping` is set from the
// lists (people, roles), the bot and everyone-else choices, and where it
// works; the settings page draws the lists; nothing happens unasked.
const ROOM = "discord:10:11";
const OTHER = "discord:20:21";
const ANN = "1400000000000000021";
const BOT = "1400000000000000022";
const ME = "1400000000000000001";
function author(id) {
  return (() => {
    const matchValue = id;
    if (matchValue === ANN) {
      return { id: ANN, name: "ann", display_name: "Ann" };
    } else if (matchValue === BOT) {
      return { id: BOT, name: "robo", bot: true };
    } else {
      return { id: ME, name: "me", own: true };
    }
  })();
}

function builder() {
  // Message d:5 is Ann's, d:6 the bot's, d:7 the account's own, d:8 one Yapfast must fetch.
  return new Builder("reply-ping-control")
    .answer("messages.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.message);
        if (matchValue === "d:5") {
          return ok({ id: "d:5", room: payload?.room, body: "hi", at: 1, author: author(ANN) });
        } else if (matchValue === "d:6") {
          return ok({ id: "d:6", room: payload?.room, body: "beep", at: 1, author: author(BOT) });
        } else if (matchValue === "d:7") {
          return ok({ id: "d:7", room: payload?.room, body: "me", at: 1, author: author(ME) });
        } else {
          return pending("later");
        }
      })(),
    )
    .answer("account.me", () => ok({ id: ME, name: "me" }))
    .answer("composer.reply_ping", () => ok(true))
    .answer("people.member", () => ok({ roles: ["900"] }))
    .answer("rooms.list", () =>
      ok([
        { id: ROOM, name: "general", network: "discord", server: "10" },
        { id: OTHER, name: "memes", network: "discord", server: "20" },
      ]),
    )
    .answer("servers.list", () => pending("later"));
}

function ping(outcome) {
  return asBool(outcome?.changed?.draft?.reply_ping);
}

async function reply(fake: Fake, to, ping_on) {
  return await fake.send_reply(ROOM, "ok", to, ping_on);
}

function person_list(id) {
  return { allow: true, people: [{ id: id, name: "Ann" }] };
}

test("starts_with_no_settings_and_changes_nothing", async () => {
  const fake = await builder().start();
  assert.deepEqual(await reply(fake, "d:5", true), "unchanged");
  assert.deepEqual(await reply(fake, "d:5", false), "unchanged");
  assert.deepEqual(await fake.send(ROOM, "not a reply"), "unchanged");
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices), `nothing said unasked`);
  assert(isEmpty(fake.called_with("messages.send")));
  fake.assert_clean();
});

test("the_page_draws_the_lists", async () => {
  const fake = await builder().start();
  const page = words(fake.slots["settings.page"]);
  for (const wanted of [
    "Never ping these people",
    "Always ping these people",
    "Never ping people with these roles",
    "Always ping people with these roles",
    "Where it works",
  ]) {
    assert(includes(page, wanted), `${wanted} missing: ${page}`);
  }
  fake.keep_drawings("reply-ping-control");
  const tree = stringify(fake.slots["settings.page"]);
  for (const key of ["others", "bots", "skip_own", "notify"]) {
    assert(includes(tree, key), `setting ${key} is not in the form: ${tree}`);
  }
  fake.assert_clean();
});

test("people_lists", async () => {
  let fake = await builder().stored("never", person_list(ANN)).start();
  assert.deepEqual(ping(await reply(fake, "d:5", true)), false);
  assert.deepEqual(await reply(fake, "d:5", false), "unchanged", `already off`);
  assert.deepEqual(await reply(fake, "d:6", true), "unchanged", `someone not listed`);
  fake = await builder().stored("always", person_list(ANN)).start();
  assert.deepEqual(ping(await reply(fake, "d:5", false)), true);
  assert.deepEqual(await reply(fake, "d:5", true), "unchanged");
  fake = await builder().stored("always", person_list(ANN)).stored("never", person_list(ANN)).start();
  assert.deepEqual(ping(await reply(fake, "d:5", true)), false, `never beats always`);
});

test("roles_lists", async () => {
  const role = { allow: true, roles: [{ server: "10", id: "900", name: "Mods" }] };
  let fake = await builder().stored("never_roles", structuredClone(role)).start();
  assert.deepEqual(ping(await reply(fake, "d:5", true)), false);
  assert.deepEqual(fake.last("people.member"), { server: "10", person: ANN });
  assert.deepEqual(
    ping(await fake.send_reply(OTHER, "ok", "d:5", true)),
    null,
    `a role of another server doesn't count`,
  );
  fake = await builder().stored("always_roles", role).start();
  assert.deepEqual(ping(await reply(fake, "d:5", false)), true);
});

test("everyone_else_and_bots", async () => {
  const fake = await builder().setting("others", "never").start();
  assert.deepEqual(ping(await reply(fake, "d:5", true)), false);
  assert.deepEqual(ping(await reply(fake, "d:6", true)), false);
  await fake.change({ others: "always" });
  assert.deepEqual(ping(await reply(fake, "d:5", false)), true);
  await fake.change({ bots: "never" });
  assert.deepEqual(ping(await reply(fake, "d:6", true)), false);
  assert.deepEqual(ping(await reply(fake, "d:5", false)), true, `people still follow the other choice`);
  fake.assert_clean();
});

test("replies_to_yourself", async () => {
  const fake = await builder().setting("others", "never").start();
  assert.deepEqual(await reply(fake, "d:7", true), "unchanged");
  await fake.change({ skip_own: false });
  assert.deepEqual(ping(await reply(fake, "d:7", true)), false);
});

test("where_it_works", async () => {
  const scope = (allow) => ({ allow: allow, servers: [{ id: "10", name: "One" }], channels: [] });
  let fake = await builder().setting("others", "never").stored("scope", scope(false)).start();
  assert.deepEqual(await reply(fake, "d:5", true), "unchanged", `server 10 is listed as an exception`);
  assert.deepEqual(ping(await fake.send_reply(OTHER, "ok", "d:5", true)), false);
  fake = await builder().setting("others", "never").stored("scope", scope(true)).start();
  assert.deepEqual(ping(await reply(fake, "d:5", true)), false);
  assert.deepEqual(await fake.send_reply(OTHER, "ok", "d:5", true), "unchanged");
});

test("a_message_yapfast_must_fetch_is_left_alone", async () => {
  const fake = await builder().setting("others", "never").start();
  assert.deepEqual(await reply(fake, "d:8", true), "unchanged");
  fake.assert_clean();
});

test("it_says_so_unless_turned_off", async () => {
  const fake = await builder().setting("others", "never").start();
  await reply(fake, "d:5", true);
  assert.deepEqual(fake.toasts, ["Not pinging Ann"]);
  await fake.change({ notify: false });
  await reply(fake, "d:5", true);
  assert.deepEqual(size(fake.toasts), 1, `off: nothing more said`);
  fake.assert_clean();
});

function quiet_builder() {
  // d:30 is Ann's reply to my d:7, d:31 her reply to the bot's d:6, d:32 her plain message, d:33 a reply to a message Yapfast must fetch.
  return builder()
    .stored("quiet_from", person_list(ANN))
    .answer("messages.get", (payload) => {
      const msg = (id, author, reply_to) => {
        const m: Record<string, any> = { id: id, room: payload?.room, body: "x", at: 1, author: author };
        {
          const r = reply_to;
          if (r != null) {
            m.reply_to = r;
          }
        }
        return ok(m);
      };
      return (() => {
        const matchValue = asString(payload?.message);
        if (matchValue === "d:30") {
          return msg("d:30", author(ANN), "d:7");
        } else if (matchValue === "d:31") {
          return msg("d:31", author(ANN), "d:6");
        } else if (matchValue === "d:32") {
          return msg("d:32", author(ANN), null);
        } else if (matchValue === "d:33") {
          return msg("d:33", author(ANN), "d:99");
        } else if (matchValue === "d:7") {
          return msg("d:7", author(ME), null);
        } else if (matchValue === "d:6") {
          return msg("d:6", author(BOT), null);
        } else if (matchValue === "d:5") {
          return msg("d:5", author(ANN), null);
        } else {
          return pending("later");
        }
      })();
    });
}

async function note(fake: Fake, message, author) {
  // d:30 replies to me, d:31 to the bot, the rest to nobody (or to a message Discord didn't send).
  const reply_author = (() => {
    const matchValue = message;
    if (matchValue === "d:30") {
      return ME;
    } else if (matchValue === "d:31") {
      return BOT;
    } else {
      return "";
    }
  })();
  return await fake.notification({
    room: ROOM,
    message: message,
    author: author,
    author_name: "Ann",
    title: "Ann",
    mention: true,
    reply_author: reply_author,
    reply_author_name: "x",
  });
}

function kept_back(outcome) {
  return Bun.deepEquals(outcome?.changed?.notification?.show, false);
}

test("a_listed_persons_reply_to_you_is_kept_back", async () => {
  const fake = await quiet_builder().start();
  assert(kept_back(await note(fake, "d:30", ANN)), `Ann replied to me`);
  assert.deepEqual(await note(fake, "d:31", ANN), "unchanged", `a reply to somebody else`);
  assert.deepEqual(await note(fake, "d:32", ANN), "unchanged", `not a reply`);
  assert.deepEqual(await note(fake, "d:33", ANN), "unchanged", `the original is not held`);
  assert.deepEqual(await note(fake, "d:30", BOT), "unchanged", `somebody not listed`);
  assert.deepEqual(await note(fake, "d:99", ANN), "unchanged", `the message is not held`);
  fake.assert_clean();
});

test("incoming_replies_follow_where_it_works", async () => {
  const scope = (allow) => ({ allow: allow, servers: [{ id: "10", name: "One" }], channels: [] });
  let fake = await quiet_builder().stored("scope", scope(false)).start();
  assert.deepEqual(await note(fake, "d:30", ANN), "unchanged", `server 10 is an exception`);
  fake = await quiet_builder().stored("scope", scope(true)).start();
  assert(kept_back(await note(fake, "d:30", ANN)));
});

test("the_page_has_the_incoming_replies_section", async () => {
  const fake = await builder().start();
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Incoming replies") && includes(page, "Don't notify me of their replies"), `${page}`);
});

async function started(fake: Fake, message, author, ping) {
  await fake.event("reply_start", ROOM, author, author === ME, {
    room: ROOM,
    message: message,
    author: author,
    author_name: "Ann",
    own: author === ME,
    ping: ping,
  });
}

test("a_reply_starting_sets_the_reply_bars_at", async () => {
  const fake = await builder().stored("never", person_list(ANN)).start();
  await started(fake, "d:5", ANN, true);
  assert.deepEqual(fake.called_with("composer.reply_ping"), [{ room: ROOM, ping: false }]);
  await started(fake, "d:5", ANN, false);
  await started(fake, "d:6", BOT, true);
  assert.deepEqual(size(fake.called_with("composer.reply_ping")), 1, `already so, or nobody listed`);
  const always = await builder().stored("always", person_list(ANN)).start();
  await started(always, "d:5", ANN, false);
  assert.deepEqual(always.called_with("composer.reply_ping"), [{ room: ROOM, ping: true }]);
  always.assert_clean();
});
