import { Builder, asString, includes, ok, size, stringify, test, tree_fits, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Character Counter in the helper: the count beside the composer or in a
// banner, its levels, and what each setting changes.
const ROOM = "discord:1:2";
async function typed(fake: Fake, text) {
  await fake.event("composer_change", ROOM, null, true, { room: ROOM, text: text });
}

async function selected(fake: Fake) {
  await fake.event("room_selected", ROOM, null, false, {});
}

function counter(fake: Fake) {
  return words(fake.slots.composer);
}

test("starts_quiet_and_counts_what_is_typed", async () => {
  const fake = await new Builder("character-counter").start();
  assert(!Object.hasOwn(fake.slots, "composer") && !Object.hasOwn(fake.slots, "banner"));
  assert(Object.hasOwn(fake.slots, "settings.page"));
  await selected(fake);
  await typed(fake, "hello");
  assert(includes(counter(fake), "5/2000"), `${counter(fake)}`);
  tree_fits(fake.slots.composer);
  await typed(fake, "");
  assert(!Object.hasOwn(fake.slots, "composer"), `an empty box shows no counter`);
  fake.assert_clean();
});

test("colours_follow_the_levels", async () => {
  const fake = await new Builder("character-counter").start();
  await selected(fake);
  await typed(fake, "a".repeat(100));
  const muted = stringify(fake.slots.composer);
  assert(
    !includes(muted, "text-case") && !includes(muted, '"level"') && !includes(muted, '"tone"'),
    `the count alone at the muted level: ${muted}`,
  );
  assert(includes(muted, "100/2000"), `${muted}`);
  await typed(fake, "a".repeat(1100));
  const warn = stringify(fake.slots.composer);
  assert(
    includes(warn, '"tone":"warning"') && includes(warn, "text-case") && includes(warn, '"selected":true'),
    `${warn}`,
  );
  fake.keep_drawings("character-counter");
  await typed(fake, "a".repeat(1900));
  const danger = stringify(fake.slots.composer);
  assert(includes(danger, '"tone":"danger"') && includes(danger, '"selected":true'), `${danger}`);
  await typed(fake, "a".repeat(2100));
  const over = stringify(fake.slots.composer);
  assert(includes(over, '"tone":"danger"') && includes(over, "2100/2000"), `${over}`);
});

test("colour_settings", async () => {
  const fake = await new Builder("character-counter").setting("warn_at", 10).setting("danger_at", 20).start();
  await selected(fake);
  await typed(fake, "a".repeat(250));
  assert(includes(stringify(fake.slots.composer), '"tone":"warning"'));
  await typed(fake, "a".repeat(500));
  assert(includes(stringify(fake.slots.composer), '"tone":"danger"'));
  const off = await new Builder("character-counter").setting("colour_effects", false).start();
  await selected(off);
  await typed(off, "a".repeat(1990));
  const tree = stringify(off.slots.composer);
  assert(!includes(tree, "danger") && !includes(tree, "warning") && !includes(tree, "text-case"), `${tree}`);
  assert(includes(tree, "1990/2000"));
});

test("limit_format_and_threshold_settings", async () => {
  const nitro = await new Builder("character-counter").setting("plan", "nitro").start();
  await selected(nitro);
  await typed(nitro, "abc");
  assert(includes(counter(nitro), "3/4000"));
  const own = await new Builder("character-counter").setting("plan", "custom").setting("custom_limit", 280).start();
  await selected(own);
  await typed(own, "abc");
  assert(includes(counter(own), "3/280"));
  const left = await new Builder("character-counter").setting("format", "left").start();
  await selected(left);
  await typed(left, "abc");
  assert(includes(counter(left), "1997 left"));
  const after = await new Builder("character-counter").setting("show_after", 50).start();
  await selected(after);
  await typed(after, "abc");
  assert(!Object.hasOwn(after.slots, "composer"), `below the level nothing shows`);
  await typed(after, "a".repeat(1200));
  assert(includes(counter(after), "1200/2000"));
  const spaces = await new Builder("character-counter").setting("count_spaces", false).start();
  await selected(spaces);
  await typed(spaces, "a b c");
  assert(includes(counter(spaces), "3/2000"));
  const empty = await new Builder("character-counter").setting("show_empty", true).start();
  await selected(empty);
  await typed(empty, "");
  assert(includes(counter(empty), "0/2000"));
});

test("a_banner_when_asked_and_a_setting_change_moves_it", async () => {
  // A setting change recounts the draft: the host answers with what is typed.
  const fake = await new Builder("character-counter")
    .setting("where", "banner")
    .answer("composer.get_draft", () => ok({ body: "hello" }))
    .start();
  await selected(fake);
  await typed(fake, "hello");
  assert(!Object.hasOwn(fake.slots, "composer"));
  const banner = words(fake.slots.banner);
  assert(includes(banner, "5/2000") && includes(banner, "1995 left"), `${banner}`);
  tree_fits(fake.slots.banner);
  await fake.change({ where: "composer" });
  assert(!Object.hasOwn(fake.slots, "banner") && Object.hasOwn(fake.slots, "composer"));
});

test("another_room_keeps_its_own_count_and_an_unsent_draft_counts", async () => {
  const fake = await new Builder("character-counter")
    .answer("composer.get_draft", (payload) =>
      (() => {
        const matchValue = asString(payload?.room);
        if (matchValue === "discord:3:4") {
          return ok({ body: "left for later", caret: 3, selection: null });
        } else {
          return ok({ body: "", caret: 0, selection: null });
        }
      })(),
    )
    .start();
  await selected(fake);
  await typed(fake, "hello");
  // Typing in a room that isn't open doesn't draw.
  await fake.event("composer_change", "discord:9:9", null, true, { room: "discord:9:9", text: "zzzzzzzz" });
  assert(includes(counter(fake), "5/2000"));
  await fake.event("room_selected", "discord:3:4", null, false, {});
  assert(includes(counter(fake), "14/2000"), `${counter(fake)}`);
  assert.deepEqual(fake.last("composer.get_draft"), { room: "discord:3:4", detail: true });
});

test("the_selection_counts_when_asked", async () => {
  const fake = await new Builder("character-counter")
    .setting("show_selected", true)
    .answer("composer.get_draft", () => ok({ body: "hello world", caret: 5, selection: [0, 5] }))
    .start();
  await selected(fake);
  await typed(fake, "hello world");
  assert(includes(counter(fake), "5/11/2000"), `${counter(fake)}`);
  const plain = await new Builder("character-counter")
    .answer("composer.get_draft", () => ok({ body: "hello world", caret: 5, selection: [0, 5] }))
    .start();
  await selected(plain);
  await typed(plain, "hello world");
  assert(includes(counter(plain), "11/2000") && !includes(counter(plain), "5/11"));
});

test("clicking_the_count_says_what_it_comes_to_and_a_failed_read_is_quiet", async () => {
  const fake = await new Builder("character-counter")
    .answer("composer.get_draft", () => ({ error: { message: "gone" } }))
    .start();
  await selected(fake);
  await typed(fake, "a".repeat(2500));
  await fake.click("composer", "count", ROOM);
  assert.deepEqual(size(fake.toasts), 1);
  assert(includes(fake.toasts[0], "2500 of 2000") && includes(fake.toasts[0], "2 messages"), `${inspect(fake.toasts)}`);
  assert(includes(counter(fake), "2500/2000"), `a failed read leaves the count`);
  fake.assert_clean();
});

test("selection_offsets_are_bytes", async () => {
  const f = await new Builder("character-counter")
    .setting("show_selected", true)
    .answer("composer.get_draft", () => ok({ body: "héllo wörld", caret: 6, selection: [0, 6] }))
    .start();
  await selected(f);
  await typed(f, "héllo wörld");
  assert(includes(counter(f), "5/11/2000"), `${counter(f)}`);
});
