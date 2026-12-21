import {
  Builder,
  asString,
  denied,
  http_text,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  size,
  stringify,
  test,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// ClearURLs in the real helper: a draft's links are cleaned on the way out and
// on an edit, every setting does what it says, the page tests a link, and a
// scope picks where it works.
const ROOM = "discord:10:11";
const OTHER = "discord:20:21";
async function makeFake() {
  return await new Builder("clear-urls")
    .answer("http.fetch", () => http_text(200, RULES))
    .answer("rooms.list", () =>
      ok([
        { id: ROOM, name: "general", network: "discord", server: "10" },
        { id: OTHER, name: "memes", network: "discord", server: "20" },
      ]),
    )
    .answer("servers.list", () => pending("later"))
    .start();
}

function body(outcome) {
  return asString(outcome?.changed?.draft?.body) ?? "";
}

// A snapshot of ClearURLs' data.min.json, what the plugin fetches at start.
const RULES = fs.readFileSync(path.resolve(import.meta.dir, "../../packages/clear-urls/rules.json"), "utf8");
const DIRTY = "see https://example.com/a?id=7&ga_source=x&srsltid=1 ok";
test("it_starts_with_no_settings_and_cleans_what_goes_out", async () => {
  const fake = await makeFake();
  assert.deepEqual(body(await fake.send(ROOM, DIRTY)), "see https://example.com/a?id=7 ok");
  assert.deepEqual(await fake.send(ROOM, "no links"), "unchanged");
  assert.deepEqual(await fake.send(ROOM, "https://example.com/a?id=7"), "unchanged");
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices), `nothing said unasked`);
  assert(isEmpty(fake.called_with("messages.send")));
  fake.assert_clean();
});

test("the_send_and_edit_switches", async () => {
  const fake = await makeFake();
  const edit = async (fake) =>
    await fake.hook("message_pre_edit", { draft: { room: ROOM, body: DIRTY, attachments: [] } });
  assert.deepEqual(body(await edit(fake)), "see https://example.com/a?id=7 ok");
  await fake.change({ edits: false });
  assert.deepEqual(await edit(fake), "unchanged");
  assert(includes(body(await fake.send(ROOM, DIRTY)), "id=7 ok"), `sends still clean`);
});

test("what_yapfast_already_removes_is_left_to_it", async () => {
  const fake = await makeFake();
  // Settings > Messages "Remove tracking from links you send" takes these out itself.
  for (const built_in of [
    "https://example.com/a?utm_source=x&fbclid=1&gclid=2&msclkid=3&mkt_tok=4",
    "https://www.youtube.com/watch?v=1&_hsenc=2&yclid=3",
  ]) {
    assert.deepEqual(await fake.send(ROOM, built_in), "unchanged", `${built_in}`);
  }
  // Matching anywhere in a name (Vencord's), ClearURLs' own igsh rule also takes igshid out.
  assert.deepEqual(body(await fake.send(ROOM, "https://instagram.com/p/1?igshid=2")), "https://instagram.com/p/1");
  // The rest of ClearURLs' generic list is this plugin's.
  assert.deepEqual(
    body(await fake.send(ROOM, "https://example.com/a?mc_tc=1&utm_source=x&_gl=2&id=7")),
    "https://example.com/a?utm_source=x&id=7",
  );
  const out = await fake.command("clean-url", { url: "https://example.com/a?fbclid=1" });
  assert.deepEqual(out?.notice?.text, "Nothing to remove: https://example.com/a?fbclid=1");
  const manifest = fs.readFileSync(
    path.resolve(import.meta.dir, "../../packages/clear-urls/yapfast-plugin.json"),
    "utf8",
  );
  assert(!includes(manifest, '"key": "send"'), `no second 'clean links I send' switch`);
});

test("code_is_left_alone_unless_asked", async () => {
  const fake = await makeFake();
  const text = "`https://example.com/?ga_source=x` https://example.com/?ga_source=x";
  assert.deepEqual(body(await fake.send(ROOM, text)), "`https://example.com/?ga_source=x` https://example.com/");
  await fake.change({ skip_code: false });
  assert.deepEqual(body(await fake.send(ROOM, text)), "`https://example.com/` https://example.com/");
});

test("referral_redirect_and_repair_switches", async () => {
  const fake = await makeFake();
  const amazon = "https://www.amazon.com/dp/B000?tag=friend-20&qid=1";
  assert.deepEqual(body(await fake.send(ROOM, amazon)), "https://www.amazon.com/dp/B000?tag=friend-20");
  await fake.change({ referral: true });
  assert.deepEqual(body(await fake.send(ROOM, amazon)), "https://www.amazon.com/dp/B000");
  const bounce = "https://www.google.com/url?q=https%3A%2F%2Fexample.org%2Fa&sa=D";
  assert.deepEqual(
    body(await fake.send(ROOM, bounce)),
    "https://www.google.com/url?q=https%3A%2F%2Fexample.org%2Fa",
    `off by default: still the redirect (its own sa= goes)`,
  );
  await fake.change({ redirects: true });
  assert.deepEqual(body(await fake.send(ROOM, bounce)), "https://example.org/a");
  assert.deepEqual(body(await fake.send(ROOM, "https://youtu.be/abc&t=5&si=zz")), "https://youtu.be/abc?t=5");
  await fake.change({ repair: false });
  assert.deepEqual(
    await fake.send(ROOM, "https://example.com/a?x=1?ga_source=2"),
    "unchanged",
    `no repair: the stray ? stays in the parameter's value`,
  );
});

test("sites_keeps_and_custom_rules", async () => {
  const fake = await makeFake();
  await fake.change({
    skip_sites: [
      { site: "example.com", on: true },
      { site: "shop.test", on: false },
    ],
    keep: [{ site: "", param: "srsltid", regex: false, on: true }],
    custom: [
      { site: "shop.test", param: "sess.*", regex: true, on: true },
      { site: "", param: "off", regex: false, on: false },
    ],
  });
  assert.deepEqual(await fake.send(ROOM, DIRTY), "unchanged", `a skipped site`);
  assert.deepEqual(
    body(await fake.send(ROOM, "https://other.org/a?ga_source=x&srsltid=1")),
    "https://other.org/a?srsltid=1",
    `kept`,
  );
  assert.deepEqual(
    body(await fake.send(ROOM, "https://shop.test/a?session=1&off=2&q=3")),
    "https://shop.test/a?off=2&q=3",
    `own rule on; the off row and the off site are ignored`,
  );
  fake.assert_clean();
});

test("notify_says_so_when_asked", async () => {
  const fake = await makeFake();
  await fake.send(ROOM, DIRTY);
  assert(isEmpty(fake.toasts));
  await fake.change({ notify: true });
  await fake.send(ROOM, DIRTY);
  assert.deepEqual(must(fake.toasts.at(-1)), "Cleaned a link");
  await fake.send(ROOM, `${DIRTY} ${DIRTY}`);
  assert.deepEqual(must(fake.toasts.at(-1)), "Cleaned 2 links");
});

test("the_page_tests_a_link_and_picks_where_it_works", async () => {
  const fake = await makeFake();
  await fake.finish(
    "servers.list",
    ok([
      { id: "10", name: "Fox Den", muted: false },
      { id: "20", name: "Memes", muted: false },
    ]),
  );
  let page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "settings_form") &&
      includes(page, "Cleaning") &&
      includes(page, "Try a link") &&
      includes(page, "None yet, so links are cleaned everywhere."),
    `${page}`,
  );
  assert(!includes(page, "Result"), `no result before a test`);
  await fake.set_widget("settings.page", "test", "https://example.com/a?ga_source=x&b=1", "");
  page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "https://example.com/a?b=1") && includes(page, "Removed: ga_source"), `${page}`);
  await fake.set_widget("settings.page", "test", "https://example.com/a", "");
  assert(includes(stringify(fake.slots["settings.page"]), "Nothing to remove."));
  // Everywhere except Fox Den.
  await fake.set_widget("settings.page", "scope.pick.servers", "Fox Den", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert.deepEqual(await fake.send(ROOM, DIRTY), "unchanged");
  assert(includes(body(await fake.send(OTHER, DIRTY)), "id=7 ok"));
  // Only in Fox Den.
  await fake.set_widget("settings.page", "scope.mode", "Only in these", "");
  assert(includes(body(await fake.send(ROOM, DIRTY)), "id=7 ok"));
  assert.deepEqual(await fake.send(OTHER, DIRTY), "unchanged");
  fake.keep_drawings("clear-urls");
  fake.assert_clean();
});

test("the_command_is_a_dry_run", async () => {
  const fake = await makeFake();
  let out = await fake.command("clean-url", { url: "https://example.com/a?ga_source=x" });
  assert.deepEqual(out?.notice?.text, "Would send: https://example.com/a");
  out = await fake.command("clean-url", { url: "https://example.com/a" });
  assert.deepEqual(out?.notice?.text, "Nothing to remove: https://example.com/a");
  assert(isEmpty(fake.called_with("messages.send")));
});

test("the_rules_are_fetched_at_start_from_the_originals_address_and_nothing_is_cleaned_without_them", async () => {
  const fake = await makeFake();
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  assert.deepEqual(
    fake.last("http.fetch").url,
    "https://raw.githubusercontent.com/ClearURLs/Rules/master/data.min.json",
  );
  const offline = await new Builder("clear-urls").answer("http.fetch", () => denied("offline")).start();
  assert.deepEqual(await offline.send(ROOM, DIRTY), "unchanged");
  assert(includes(stringify(offline.slots["settings.page"]), "could not be fetched"));
});

test("a_rule_matches_anywhere_in_a_name_unless_whole_names_are_asked_for", async () => {
  const fake = await makeFake();
  const link = "https://www.google.com/search?q=cats&height=3&ei=XYZ";
  assert.deepEqual(
    body(await fake.send(ROOM, link)),
    "https://www.google.com/search?q=cats",
    `as Vencord's: ei is found inside height`,
  );
  await fake.change({ whole_name: true });
  assert.deepEqual(body(await fake.send(ROOM, link)), "https://www.google.com/search?q=cats&height=3");
});

test("invalid_rule_documents_do_not_fault_the_plugin", async () => {
  for (const text of ["{}", "not JSON", '{"providers":{"bad":{"urlPattern":"test","rules":1}}}']) {
    const f = await new Builder("clear-urls").answer("http.fetch", () => http_text(200, text)).start();
    await f.settle();
    assert(isEmpty(f.faults));
    assert(
      f.logs.some((s) => includes(s, "invalid rule list")),
      `${inspect(f.logs)}`,
    );
  }
});
