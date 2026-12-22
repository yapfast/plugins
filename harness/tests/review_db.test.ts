import {
  Builder,
  asString,
  http_text,
  includes,
  indexOf,
  must,
  ok,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// ReviewDB in the helper: a profile's User Reviews card and the menu's View
// Reviews fetch a person's reviews and show them, with paging.
test("reviews_are_fetched_and_shown", async () => {
  const fake = await new Builder("review-db")
    .answer("people.get", () => ok({ id: "343383572805058560", name: "Marcus", username: "marcus" }))
    .start();
  assert(fake.slots["profile.section"] == null, `nothing for everyone`);
  const body = stringify({
    success: true,
    hasNextPage: true,
    reviewCount: 141,
    reviews: [
      {
        id: 0,
        type: 3,
        sender: { discordID: "1", username: "Warning", badges: [] },
        comment: "Be nice",
        timestamp: 1795016792,
      },
      {
        id: 9,
        type: 0,
        sender: {
          discordID: "2",
          username: "ada",
          badges: [{ name: "Donor" }],
          profilePhoto: "https://cdn.discordapp.com/avatars/2/abc.png?size=128",
        },
        comment: "great person",
        timestamp: 1795016792,
      },
      {
        id: 10,
        type: 0,
        sender: { discordID: "3", username: "bo", profilePhoto: "https://elsewhere.test/a.png" },
        comment: "kind",
        timestamp: 1795016792,
      },
    ],
  });
  // A profile that opens asks ReviewDB and gets its User Reviews card, for it alone.
  await fake.profile_open("343383572805058560", "1");
  let asked = await fake.finish("http.fetch", http_text(200, body));
  assert.deepEqual(asked.url, "https://manti.vendicated.dev/api/reviewdb/users/343383572805058560/reviews?limit=4");
  const tree = structuredClone(must(fake.person_slot("profile.section", "343383572805058560"), "a section"));
  const section = words(tree);
  assert(
    includes(section, "User Reviews") &&
      includes(section, "ada") &&
      includes(section, "bo") &&
      !includes(section, "Warning"),
    `${section}`,
  );
  assert(
    includes(stringify(tree), "https://cdn.discordapp.com/avatars/2/abc.png?size=32") &&
      !includes(stringify(tree), "elsewhere.test"),
    `${tree}`,
  );
  // Opened again soon after: kept, not asked again.
  await fake.profile_open("343383572805058560", "1");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  await fake.click("profile.section", "open", "343383572805058560");
  asked = await fake.finish("http.fetch", http_text(200, body));
  assert.deepEqual(asked.url, "https://manti.vendicated.dev/api/reviewdb/users/343383572805058560/reviews?limit=50");
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "great person") && includes(shown, "marcus's Reviews (141 Reviews)") && includes(shown, "Be nice"),
    `${shown}`,
  );
  assert(must(indexOf(shown, "Be nice")) < must(indexOf(shown, "great person")), `the warning first`);
  fake.keep_drawings("review-db");
  await fake.click("dialog", "older", "discord:1:2");
  assert(must(asString(fake.waiting("http.fetch")[0]?.url)).endsWith("offset=50&limit=50"));
  await fake.finish("http.fetch", http_text(200, body));
  // A profile with no reviews says so.
  await fake.profile_open("999999999999999999", null);
  await fake.finish("http.fetch", http_text(200, '{"success":true,"hasNextPage":false,"reviewCount":0,"reviews":[]}'));
  assert(includes(stringify(must(fake.person_slot("profile.section", "999999999999999999"))), "No reviews yet"));
  await fake.menu("reviews", "123456789012345678");
  assert.deepEqual(size(fake.waiting("http.fetch")), 1);
  fake.assert_clean();
});

test("reviewers_to_hide_are_picked_by_name_and_old_ids_move_over", async () => {
  const fake = await new Builder("review-db").setting("blocked", "2, 77").start();
  assert.deepEqual(fake.storage.hidden?.people?.[0]?.id, "2", `${inspect(fake.storage)}`);
  assert.deepEqual(fake.storage.hidden?.people?.[1]?.id, "77");
  const body = stringify({
    success: true,
    hasNextPage: false,
    reviewCount: 2,
    reviews: [
      {
        id: 9,
        type: 0,
        sender: { discordID: "2", username: "ada", badges: [] },
        comment: "great person",
        timestamp: 1795016792,
      },
      {
        id: 10,
        type: 0,
        sender: { discordID: "3", username: "bo", badges: [] },
        comment: "kind",
        timestamp: 1795016792,
      },
    ],
  });
  await fake.menu("reviews", "343383572805058560");
  await fake.finish("http.fetch", http_text(200, body));
  const shown = words(fake.slots.dialog);
  assert(!includes(shown, "great person") && includes(shown, "kind"), `${shown}`);
  // The page: the original's settings and buttons, then the list; bo, a
  // reviewer just seen, is offered by name.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  const text = words(fake.slots["settings.page"]);
  assert(
    includes(text, "Reviewers to hide \u{b7} 2") &&
      includes(text, "Support ReviewDB development") &&
      includes(text, "Hide a reviewer"),
    `${text}`,
  );
  assert(
    includes(page, '"options":["notices","hide_timestamps","hide_blocked","section"]') && !includes(page, '"blocked"'),
    `${page}`,
  );
  await fake.set_widget("settings.page", "hidden.pick", "bo", "");
  await fake.click("settings.page", "hidden.add", "");
  assert.deepEqual(fake.storage.hidden?.people?.[2]?.name, "bo");
  assert(!includes(words(fake.slots.dialog), "kind"), `the open dialog leaves bo out at once`);
  await fake.click("settings.page", "website", "");
  assert.deepEqual(fake.last("open.url"), { url: "https://reviewdb.mantikafasi.dev" });
  fake.keep_drawings("review-db-page");
  fake.assert_clean();
});

test("a successful response without reviews shows a service error", async () => {
  const fake = await new Builder("review-db")
    .answer("people.get", () => ok({ id: "343383572805058560", name: "Ada" }))
    .start();
  await fake.menu("reviews", "343383572805058560");
  await fake.finish("http.fetch", http_text(200, "{}"));
  assert.match(fake.toasts.at(-1) ?? "", /fetching reviews/);
});
