import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  range,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
// Invite Cards in the helper: a link in a message is looked up once, drawn as
// the PR's card (Join / Joined / Copy link / invalid), and pressed buttons
// open the invite or copy its link.
const ROOM = "discord:1:2";
function error(message) {
  return { error: { message: message } };
}

function server(member) {
  return {
    code: "x",
    server: "discord:9",
    name: "Cat Club",
    icon: "https://cdn.discordapp.com/icons/9/a.png",
    room: "discord:9:3",
    channel: "general",
    voice: false,
    members: 12345,
    online: 678,
    member: member,
  };
}

// A row asked twice: the first draws the placeholder while the lookup is out,
// the lookup's answer redraws, the second is the card.
async function card_of(fake: Fake, message, body, own) {
  await fake.decorate(ROOM, message, "5", body, own);
  return await fake.decorate(ROOM, message, "5", body, own);
}

async function started(member) {
  return await new Builder("invite-cards").invite_card(server(member)).start();
}

test("a_link_gets_a_card_with_counts_and_join", async () => {
  const fake = await started(false);
  const out = await card_of(fake, "7", "come https://discord.gg/abc now", false);
  assert.deepEqual(fake.called_with("discord.invite")[0], { code: "abc" });
  const shown = words(out?.tree);
  for (const want of ["You've been invited to join a server", "Cat Club", "Join"]) {
    assert(includes(shown, want), `${want}: ${shown}`);
  }
  assert(includes(stringify(out?.tree), "678 Online \u{b7} 12,345 Members"), `${out}`);
  assert(!includes(shown, "Joined"), `${shown}`);
  assert(includes(stringify(out?.tree), "copy.abc") && includes(stringify(out?.tree), "Copy link"));
  // The card is one framed (embed) row with the server's icon on the item.
  assert(includes(stringify(out?.tree), "cdn.discordapp.com/icons/9/a.png"));
  fake.keep_drawings("invite-cards");
  fake.assert_clean();
});

test("each_invite_is_looked_up_once_and_only_ten_cards", async () => {
  const fake = await started(false);
  await fake.decorate(
    ROOM,
    "7",
    "5",
    "https://discord.gg/abc https://discord.com/invite/abc <https://discord.gg/def>",
    false,
  );
  await fake.decorate(ROOM, "8", "5", "again https://discord.gg/abc", false);
  const asked = fake.called_with("discord.invite").map((p) => must(asString(p.code)));
  assert.deepEqual(asked, ["abc", "def"]);
  const body = range(0, 14)
    .map((n) => `https://discord.gg/code${String(n).padStart(2, "0")} `)
    .join("");
  const out = await card_of(fake, "9", body, false);
  assert.deepEqual(size(must(asArray(out?.tree?.rows))), 10);
  fake.assert_clean();
});

test("member_says_joined_and_opens_the_server", async () => {
  const fake = await started(true);
  const out = await card_of(fake, "7", "https://discord.gg/abc", true);
  const shown = words(out?.tree);
  assert(includes(shown, "You sent an invite to join a server") && includes(shown, "Joined"), `${shown}`);
  await fake.click("message", "join.abc", "7");
  assert.deepEqual(fake.api.opened_invites, ["abc"]);
  fake.assert_clean();
});

test("join_opens_the_invite_and_a_joined_server_flips_the_card", async () => {
  const fake = await started(false);
  await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  await fake.click("message", "join.abc", "7");
  assert.deepEqual(fake.api.opened_invites, ["abc"]);
  fake.clear();
  await fake.event("server_join", null, null, true, { server: "discord:9", name: "Cat Club" });
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  let out = await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  assert(includes(words(out?.tree), "Joined"));
  await fake.event("server_remove", null, null, true, { server: "discord:9", name: "Cat Club" });
  out = await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  assert(!includes(words(out?.tree), "Joined"));
  fake.assert_clean();
});

test("copy_link_copies_and_says_copied", async () => {
  const fake = await started(false);
  await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  await fake.click("message", "copy.abc", "7");
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://discord.gg/abc" });
  let out = await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  assert(includes(stringify(out?.tree), "Copied"));
  await fake.tick("uncopy");
  out = await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  assert(includes(stringify(out?.tree), "Copy link"));
  fake.assert_clean();
});

test("an_unknown_invite_is_discords_invalid_card_and_an_outage_draws_nothing", async () => {
  const fake = await new Builder("invite-cards")
    .answer("discord.invite", (asked) =>
      asked.code === "gone" ? error("This invite is invalid or has expired.") : error("Discord is out of reach"),
    )
    .start();
  const out = await card_of(fake, "7", "https://discord.gg/gone", false);
  const shown = words(out?.tree);
  assert(
    includes(shown, "You received an invite, but") &&
      includes(shown, "Invalid Invite") &&
      includes(shown, "Ask 5 for a new invite"),
    `${shown}`,
  );
  // the harness names an author by its id
  const own = await card_of(fake, "8", "https://discord.gg/gone", true);
  assert(includes(words(own.tree), "Try sending a new invite"));
  // An outage: no card, not kept, and asked again after the retry timer.
  assert.deepEqual(await card_of(fake, "9", "https://discord.gg/down", false), null);
  assert.deepEqual(fake.called_with("discord.invite").filter((p) => p.code === "down").length, 1);
  await fake.tick("retry");
  await card_of(fake, "9", "https://discord.gg/down", false);
  assert.deepEqual(fake.called_with("discord.invite").filter((p) => p.code === "down").length, 2);
  fake.assert_clean();
});

test("a_late_answer_redraws_the_row", async () => {
  const fake = await new Builder("invite-cards").answer("discord.invite", () => pending("late")).start();
  let out = await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  assert(includes(words(out?.tree), "Resolving invite"), `${out}`);
  fake.clear();
  await fake.finish("discord.invite", ok(server(false)));
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  out = await fake.decorate(ROOM, "7", "5", "https://discord.gg/abc", false);
  assert(includes(words(out?.tree), "Cat Club"));
  fake.assert_clean();
});

test("settings_change_what_is_drawn", async () => {
  const fake = await new Builder("invite-cards")
    .invite_card(server(false))
    .setting("show_header", false)
    .setting("show_online", false)
    .setting("copy_button", false)
    .setting("max_cards", 1)
    .start();
  const out = await card_of(fake, "7", "https://discord.gg/abc https://discord.gg/def", false);
  const shown = words(out?.tree);
  const tree = stringify(out?.tree);
  assert(!includes(shown, "invited") && !includes(tree, "Online") && includes(tree, "12,345 Members"), `${shown}`);
  assert(!includes(stringify(out?.tree), "copy.") && size(must(asArray(out?.tree?.rows))) === 1);
  // Your own messages and invalid cards can be left out.
  await fake.change({ own_messages: false });
  assert.deepEqual(await fake.decorate(ROOM, "8", "5", "https://discord.gg/abc", true), null);
  fake.assert_clean();
});

test("no_link_no_card_and_no_unasked_calls", async () => {
  const fake = await started(false);
  for (const body of ["hello", "https://discord.com/channels/1/2", "discord.gg/abc without a scheme", ""]) {
    assert.deepEqual(await fake.decorate(ROOM, "7", "5", body, false), null, `${body}`);
  }
  assert(isEmpty(fake.called_with("discord.invite")));
  assert(isEmpty(fake.called_with("ui.open_invite")) && isEmpty(fake.called_with("clipboard.write")));
  fake.assert_clean();
});
