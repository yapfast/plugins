import { Builder, asString, includes, must, ok, pending, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Copy Status URLs with the real shapes: bare person from the menu, MemberView
// (flattened person, `activity` = custom status), ProfileView activities/connections.
function members() {
  return ok([
    {
      id: real.BOB,
      name: "bob",
      display_name: "Bob",
      own: false,
      bot: false,
      server: real.GUILD,
      roles: [],
      activity: "https://not-bob.example/x",
    },
    {
      id: real.ALICE,
      name: "alice",
      display_name: "Alice",
      own: false,
      bot: false,
      server: real.GUILD,
      roles: [],
      presence: "online",
      activity: "live on https://twitch.tv/alice!",
    },
  ]);
}

function profile() {
  return ok({
    id: real.ALICE,
    name: "Alice",
    username: "alice",
    created_ms: 1,
    bio: "site https://alice.dev",
    connections: [{ kind: "github", name: "alice", verified: true, url: "https://github.com/alice" }],
    activities: [{ kind: "streaming", name: "Twitch", url: "https://www.twitch.tv/alice", details: "gaming" }],
  });
}

test("the_right_persons_status_and_links_reach_the_clipboard", async () => {
  const fake = await new Builder("copy-status-urls")
    .answer("people.members", () => members())
    .answer("people.profile", () => pending("p"))
    .start();
  // The menu's target is the BARE snowflake; the member list names people bare too.
  await fake.menu("copy", real.menu_person(real.ALICE));
  assert.deepEqual(fake.waiting("people.profile"), [{ person: real.ALICE }]);
  await fake.change({ streams: true, status_text: true, connections: true, bio: true, one_copy: false });
  await fake.finish("people.profile", profile());
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "https://twitch.tv/alice") &&
      includes(dialog, "https://www.twitch.tv/alice") &&
      includes(dialog, "https://github.com/alice") &&
      includes(dialog, "https://alice.dev"),
    `${dialog}`,
  );
  assert(!includes(dialog, "not-bob"), `another member's status never mixes in: ${dialog}`);
  await fake.click("dialog", "copy.all", "");
  const text = must(asString(fake.last("clipboard.write").text));
  assert.deepEqual(text.split(/\r?\n/).length, 4, `${text}`);
  assert(
    text.split(/\r?\n/).every((l) => l.startsWith("https://")),
    `${text}`,
  );
  assert(!includes(text, "discord:") && !includes(text, "d:"), `${text}`);
  fake.assert_clean();
});

// A prefixed id (a timeline author) still finds the person in the bare member list.
test("a_prefixed_target_still_finds_the_member", async () => {
  const fake = await new Builder("copy-status-urls")
    .answer("people.members", () => members())
    .answer("people.profile", () => pending("p"))
    .start();
  await fake.menu("copy", real.person_id(real.ALICE));
  await fake.finish("people.profile", ok({ id: real.ALICE, name: "Alice", username: "alice", created_ms: 1 }));
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://twitch.tv/alice" });
});

test("the_source_settings_switch_what_is_copied", async () => {
  const fake = await new Builder("copy-status-urls")
    .answer("people.members", () => members())
    .answer("people.profile", () => pending("p"))
    .start();
  // Defaults: streams + status text only.
  await fake.menu("copy", real.ALICE);
  await fake.finish("people.profile", profile());
  assert(includes(words(fake.slots.dialog), "twitch"), `two links, listed`);
  await fake.change({ streams: false, status_text: false, connections: false, bio: false });
  fake.toasts.length = 0;
  await fake.menu("copy", real.ALICE);
  await fake.finish("people.profile", profile());
  assert(
    fake.toasts.some((t) => includes(t, "has no links")),
    `${inspect(fake.toasts)}`,
  );
});
