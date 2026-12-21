import {
  Builder,
  asString,
  includes,
  isEmpty,
  mapValue,
  must,
  ok,
  pending,
  size,
  someValue,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Anonymise File Names in the helper: the upload hook renames each file as the
// settings say, in the places the list picks, and the button, menu rows,
// commands and keybinds turn it on and off.
const ROOM = "discord:10:11";
const OTHER = "discord:20:21";
const DM = "discord:@me:30";
function rooms() {
  return ok([
    { id: ROOM, name: "general", network: "discord", server: "10" },
    { id: OTHER, name: "memes", network: "discord", server: "20" },
    { id: DM, name: "Ann", network: "discord", dm: true },
  ]);
}

async function makeFake() {
  return await new Builder("anonymise-file-names")
    .answer("rooms.list", () => rooms())
    .answer("servers.list", () => pending("later"))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 120 }))
    .start();
}

async function open(fake: Fake, room, name) {
  await fake.event("room_selected", room, null, true, { id: room, name: name });
}

// The name a file goes up under, or the same name if the plugin left it.
async function sent(fake: Fake, room, name) {
  const outcome = await fake.upload(room, name, 4096, 1);
  return asString(outcome?.changed?.attachment?.name) ?? name;
}

function last_set(fake: Fake, key) {
  return (
    mapValue(
      fake
        .called_with("settings.set")
        .toReversed()
        .find((call) => call.key === key),
      (call) => structuredClone(call.value),
    ) ?? null
  );
}

function button(fake: Fake) {
  return mapValue(fake.slots.composer, (tree) => stringify(tree)) ?? "";
}

const READABLE = "0123456789bdfhjkmnpqrstvwxz";
test("it_starts_with_no_settings_and_renames_with_seven_random_characters", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  const outcome = await fake.upload(ROOM, "me at the beach.JPG", 4096, 1);
  const attachment = outcome?.changed?.attachment;
  const name = must(asString(attachment.name), "renamed");
  assert(
    name.endsWith(".JPG") && size(name) === 11 && Array.from(name.slice(0, 7)).every((c) => includes(READABLE, c)),
    `${name}`,
  );
  assert.deepEqual(attachment.room, ROOM);
  assert.deepEqual(attachment.bytes, 4096, `only the name changes`);
  assert.deepEqual(attachment.upload, 1);
  const again = await sent(fake, ROOM, "me at the beach.JPG");
  assert.notDeepEqual(name, again, `each file its own name`);
  assert.deepEqual((await sent(fake, ROOM, "backup.tar.gz")).slice(7), ".tar.gz");
  assert(size(await sent(fake, ROOM, "README")) === 7, `no extension, none added`);
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices), `nothing said unasked`);
  fake.keep_drawings("anonymise-file-names");
  fake.assert_clean();
});

test("the_master_switch_leaves_files_alone", async () => {
  const fake = await makeFake();
  await fake.change({ anonymise: false });
  assert.deepEqual(await fake.upload(ROOM, "a.png", 1, 1), "unchanged");
  await fake.change({ anonymise: true });
  assert.notDeepEqual(await fake.upload(ROOM, "a.png", 1, 2), "unchanged");
  fake.assert_clean();
});

test("every_method_names_as_promised", async () => {
  const fake = await makeFake();
  await fake.change({ method: "consistent", consistent_name: "image" });
  assert.deepEqual(await sent(fake, ROOM, "x.png"), "image.png");
  assert.deepEqual(await sent(fake, ROOM, "y.tar.xz"), "image.tar.xz");
  await fake.change({ method: "timestamp" });
  const stamp = await sent(fake, ROOM, "x.png");
  assert(
    stamp.endsWith(".png") &&
      Array.from(stamp.slice(0, size(stamp) - 4)).every((c) => /^[0-9]$/.test(String(c))) &&
      size(stamp) === 17,
    `${stamp}`,
  );
  const next = await sent(fake, ROOM, "x.png");
  assert(next > stamp, `two in a moment still differ: ${stamp} ${next}`);
  await fake.change({ method: "date", date_format: "YYYY-MM-DD_HH-mm-ss-SSS" });
  const date = await sent(fake, ROOM, "x.png");
  assert(date.startsWith("2026-") && date.endsWith(".png") && size(date) === 27, `${date}`);
  await fake.change({ date_format: "DD.MM.YYYY" });
  assert.deepEqual(size(await sent(fake, ROOM, "x.png")), 14);
  await fake.change({ method: "random", random_length: 20, random_chars: "digits" });
  const digits = await sent(fake, ROOM, "x.png");
  assert(size(digits) === 24 && Array.from(digits.slice(0, 20)).every((c) => /^[0-9]$/.test(String(c))), `${digits}`);
  await fake.change({ random_length: 12, random_chars: "hex", case: "upper" });
  const hex = await sent(fake, ROOM, "x.png");
  assert(
    Array.from(hex.slice(0, 12)).every((c) => includes("0123456789ABCDEF", c)),
    `${hex}`,
  );
  await fake.change({ random_chars: "mixed", case: "keep", random_length: 40 });
  const mixed = await sent(fake, ROOM, "x.png");
  assert(
    Array.from(mixed.slice(0, 40)).every((c) => /^[a-z0-9]$/i.test(String(c))) &&
      Array.from(mixed.slice(0, 40)).some((c) => /^[A-Z]$/.test(String(c))),
    `${mixed}`,
  );
  fake.assert_clean();
});

test("the_date_is_written_in_your_zone", async () => {
  const fake = await makeFake();
  await fake.change({ method: "date", date_format: "YYYY-MM-DD HH:mm" });
  // The harness clock is 2026-01-01 00:00 UTC; the zone answered is UTC+2 (the colon is not allowed in a name).
  assert.deepEqual(await sent(fake, ROOM, "x.png"), "2026-01-01 02_00.png");
  fake.assert_clean();
});

test("the_pattern_prefix_suffix_case_and_original", async () => {
  const fake = await makeFake();
  await fake.change({ method: "pattern", prefix: "pre-", suffix: "-suf", random_length: 4, random_chars: "digits" });
  const name = await sent(fake, ROOM, "Holiday.Final.PNG");
  assert(name.startsWith("pre-") && name.endsWith("-suf.PNG") && size(name) === size("pre-1234-suf.PNG"), `${name}`);
  await fake.change({ pattern: "{original}_{date}_{prefix}{random}", date_format_pattern: "YYYYMMDD", case: "lower" });
  const mixed = await sent(fake, ROOM, "Holiday.Final.PNG");
  assert(mixed.startsWith("holiday.final_20260101_pre-") && mixed.endsWith(".PNG"), `${mixed}`);
  await fake.change({ pattern: "{timestamp}", case: "keep", extension_case: "lower" });
  const stamp = await sent(fake, ROOM, "a.PNG");
  assert(stamp.endsWith(".png") && size(stamp) === 17, `${stamp}`);
  await fake.change({ pattern: "{nothing}/x" });
  assert.deepEqual(await sent(fake, ROOM, "a.png"), "{nothing}_x.png", `unknown placeholders stay, a slash can't`);
  fake.assert_clean();
});

test("prefix_suffix_and_the_original_work_in_the_other_methods_too", async () => {
  const fake = await makeFake();
  await fake.change({ method: "consistent", consistent_name: "img", prefix: "a_", suffix: "_z", keep_original: true });
  assert.deepEqual(await sent(fake, ROOM, "cat.gif"), "a_img_z_cat.gif");
  fake.assert_clean();
});

test("only_or_except_some_extensions", async () => {
  const fake = await makeFake();
  await fake.change({ method: "consistent", extension_mode: "only", extensions: ".PNG, jpg" });
  assert.deepEqual(await sent(fake, ROOM, "a.png"), "image.png");
  assert.deepEqual(await fake.upload(ROOM, "a.mp4", 1, 1), "unchanged");
  assert.deepEqual(await fake.upload(ROOM, "README", 1, 2), "unchanged");
  await fake.change({ extension_mode: "except" });
  assert.deepEqual(await fake.upload(ROOM, "a.jpg", 1, 3), "unchanged");
  assert.deepEqual(await sent(fake, ROOM, "a.mp4"), "image.mp4");
  fake.assert_clean();
});

test("spoilers_prefix_the_name_even_when_it_stays", async () => {
  const fake = await makeFake();
  await fake.change({ method: "consistent", spoiler: true });
  assert.deepEqual(await sent(fake, ROOM, "a.png"), "SPOILER_image.png");
  assert.deepEqual(await sent(fake, ROOM, "SPOILER_old.png"), "SPOILER_image.png");
  await fake.change({ anonymise: false });
  assert.deepEqual(await sent(fake, ROOM, "a.png"), "SPOILER_a.png", `as Equicord's, with anonymising off`);
  assert.deepEqual(await fake.upload(ROOM, "SPOILER_a.png", 1, 5), "unchanged", `not twice`);
  await fake.change({ spoiler: false });
  assert.deepEqual(await fake.upload(ROOM, "a.png", 1, 6), "unchanged");
  fake.assert_clean();
});

test("the_page_picks_servers_and_channels_and_both_modes", async () => {
  const fake = await makeFake();
  await fake.change({ method: "consistent" });
  await fake.finish(
    "servers.list",
    ok([
      { id: "10", name: "Fox Den", muted: false },
      { id: "20", name: "Memes", muted: false },
    ]),
  );
  const page = stringify(fake.slots["settings.page"]);
  for (const needle of [
    "settings_form",
    '"Anonymising"',
    '"The new name"',
    '"Which files"',
    '"Spoilers"',
    '"The button and the menu"',
    "Try it",
    "#general · Fox Den",
    "Ann",
    "None yet, so file names are anonymised everywhere.",
  ]) {
    assert(includes(page, needle), `${needle}: ${page}`);
  }
  // Except these: a listed server keeps its names.
  await fake.set_widget("settings.page", "scope.pick.servers", "Fox Den", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert.deepEqual(fake.storage.scope?.servers?.[0]?.id, "10");
  assert.deepEqual(await fake.upload(ROOM, "a.png", 1, 1), "unchanged");
  assert.deepEqual(await sent(fake, OTHER, "a.png"), "image.png");
  assert.deepEqual(await sent(fake, DM, "a.png"), "image.png");
  await fake.set_widget("settings.page", "scope.pick.channels", "Ann", "");
  await fake.click("settings.page", "scope.add.channels", "");
  assert.deepEqual(await fake.upload(DM, "a.png", 1, 2), "unchanged");
  // Only in these: the opposite.
  await fake.set_widget("settings.page", "scope.mode", "Only in these", "");
  assert.deepEqual(await sent(fake, ROOM, "a.png"), "image.png");
  assert.deepEqual(await sent(fake, DM, "a.png"), "image.png");
  assert.deepEqual(await fake.upload(OTHER, "a.png", 1, 3), "unchanged");
  // A channel's own entry, too.
  await fake.set_widget("settings.page", "scope.pick.channels", "#memes · Memes", "");
  await fake.click("settings.page", "scope.add.channels", "");
  assert.deepEqual(await sent(fake, OTHER, "a.png"), "image.png");
  // Clear the list.
  await fake.click("settings.page", "reset", "");
  assert.deepEqual(fake.storage.scope?.servers, []);
  assert.deepEqual(
    await fake.upload(ROOM, "a.png", 1, 4),
    "unchanged",
    `an only-list with nothing on it works nowhere`,
  );
  await fake.set_widget("settings.page", "scope.mode", "Everywhere except these", "");
  assert.deepEqual(await sent(fake, ROOM, "a.png"), "image.png");
  fake.assert_clean();
});

test("the_preview_follows_the_settings_and_rolls_again", async () => {
  const fake = await makeFake();
  await fake.change({ method: "consistent", consistent_name: "same" });
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "holiday photo.JPG becomes same.JPG"), `${page}`);
  await fake.change({ method: "random", random_length: 9 });
  const first = words(fake.slots["settings.page"]);
  await fake.click("settings.page", "roll", "");
  const second = words(fake.slots["settings.page"]);
  assert(includes(first, ".JPG") && includes(second, ".JPG") && first !== second, `${first} / ${second}`);
  fake.assert_clean();
});

test("the_button_menu_keybinds_and_commands", async () => {
  const fake = await makeFake();
  await open(fake, ROOM, "general");
  const drawn = button(fake);
  assert(
    includes(drawn, '"icon":"shield"') &&
      !includes(drawn, "danger") &&
      includes(drawn, "anonymised (random characters)"),
    `${drawn}`,
  );
  await fake.click("composer", "toggle", ROOM);
  assert.deepEqual(last_set(fake, "anonymise"), false);
  assert(
    includes(button(fake), "danger") &&
      includes(button(fake), '"selected":true') &&
      includes(button(fake), "anonymising is off"),
    `${button(fake)}`,
  );
  assert(
    someValue(fake.toasts.at(-1), (t) => includes(t, "stay as they are")),
    `${inspect(fake.toasts)}`,
  );
  assert.deepEqual(await fake.upload(ROOM, "a.png", 1, 1), "unchanged");
  await fake.menu("toggle", ROOM);
  assert.deepEqual(last_set(fake, "anonymise"), true);
  await fake.input({ kind: "keybind", action: "toggle" });
  assert.deepEqual(last_set(fake, "anonymise"), false);
  await fake.input({ kind: "keybind", action: "toggle_spoiler" });
  assert.deepEqual(last_set(fake, "spoiler"), true);
  await fake.menu("toggle_spoiler", ROOM);
  assert.deepEqual(last_set(fake, "spoiler"), false);
  const said = size(fake.toasts);
  await fake.change({ toast: false });
  await fake.input({ kind: "keybind", action: "toggle" });
  assert.deepEqual(size(fake.toasts), said, `toast off: silent`);
  const menus = stringify(fake.manifest.menus);
  assert(includes(menus, "composer_menu") && includes(menus, "toggle_spoiler"), `${menus}`);
  const off = await fake.command_in("anonymise-file-names", { value: false }, ROOM);
  assert(includes(stringify(off), "disabled"), `${off}`);
  assert.deepEqual(last_set(fake, "anonymise"), false);
  const toggled = await fake.command_in("anonymise-file-names", {}, ROOM);
  assert(includes(stringify(toggled), "enabled"), `${toggled}`);
  let spoiler = await fake.command_in("spoiler", {}, ROOM);
  assert(includes(stringify(spoiler), "Spoiler enabled!"), `${spoiler}`);
  spoiler = await fake.command_in("spoiler", { value: false }, ROOM);
  assert(includes(stringify(spoiler), "Spoiler disabled!"), `${spoiler}`);
  // The tooltip says a place the list leaves out.
  await fake.change({ anonymise: true });
  await fake.finish("servers.list", ok([{ id: "10", name: "Fox Den", muted: false }]));
  await fake.set_widget("settings.page", "scope.pick.servers", "Fox Den", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert(includes(button(fake), "not in this place"), `${button(fake)}`);
  await fake.change({ show_button: false });
  assert(!includes(button(fake), "shield"), `button gone: ${button(fake)}`);
  fake.assert_clean();
});

test("failed_calls_are_quiet_and_other_hooks_are_left_alone", async () => {
  const fake = await new Builder("anonymise-file-names")
    .answer("rooms.list", () => ({ error: { message: "no" } }))
    .answer("servers.list", () => ({ error: { message: "no" } }))
    .answer("app.locale", () => ({ error: { message: "no" } }))
    .start();
  await open(fake, ROOM, "general");
  await fake.click("settings.page", "scope.add.channels", "");
  assert(!isEmpty(words(fake.slots["settings.page"])));
  assert.notDeepEqual(await fake.upload(ROOM, "a.png", 1, 1), "unchanged", `no zone: still renames`);
  assert.deepEqual(await fake.send(ROOM, "hi"), "unchanged", `a message goes as it was`);
  fake.assert_clean();
});
