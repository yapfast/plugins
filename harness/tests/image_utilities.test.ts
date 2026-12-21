import {
  Builder,
  append,
  asArray,
  asNumber,
  asObject,
  asString,
  base64,
  denied,
  includes,
  intBytes,
  isEmpty,
  mapValue,
  must,
  ok,
  pending,
  range,
  size,
  someValue,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Image Utilities in the helper: each row reads its picture, the window
// shows it with its details, gallery and zoom, saving names the file by its
// bytes, and every setting changes what it does.
const ROOM = "discord:111111111111111111:222222222222222222";
function png(w, h) {
  const out = [
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
    0,
    0,
    0,
    13,
    "I".charCodeAt(0),
    "H".charCodeAt(0),
    "D".charCodeAt(0),
    "R".charCodeAt(0),
  ];
  append(out, intBytes(w, 4, false));
  append(out, intBytes(h, 4, false));
  append(out, [8, 6, 0, 0, 0]);
  return out;
}

function file(message, index, name) {
  return {
    id: `${message}:${index}`,
    name: name,
    bytes: 2048,
    media: `https://cdn.discordapp.com/attachments/2/${message}/${name}?ex=aa&is=bb&hm=cc&width=400&height=300&format=webp`,
  };
}

function message(id, at, files) {
  return { id: id, room: ROOM, body: "", at: at, author: { id: "5", name: "bo" }, attachments: files };
}

function builder() {
  return new Builder("image-utilities")
    .answer("messages.get", () => ok(message("d:9", 90, [file("d:9", 0, "cat.webp"), file("d:9", 1, "dog.png")])))
    .answer("media.get", () => ok({ bytes: 30, bytes_base64: base64(png(1000, 500)) }));
}

async function start() {
  const fake = await builder().start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  return fake;
}

function toasts(fake: Fake) {
  return fake
    .called_with("ui.toast")
    .map((c) => stringify(c))
    .join(" ");
}

// Opens a picture of a message in the window and presses one of its buttons:
// Copy link, Open link and Save as are the window's, not the picture menu's
// (Yapfast's own menu has them).
async function from_window(fake: Fake, subject, button) {
  await fake.menu("image.view", subject);
  await fake.click("dialog", button, "");
}

function dialog(fake: Fake) {
  return structuredClone(fake.slots.dialog);
}

function image_cell(tree) {
  function find(value) {
    return (() => {
      const matchValue = value;
      if (asObject(matchValue) != null) {
        const map = matchValue;
        {
          if (mapValue(map.kind, asString) === "image") {
            return value;
          }
          return Object.values(map)
            .map(find)
            .find((x) => x != null);
        }
      } else if (Array.isArray(matchValue)) {
        const items = matchValue;
        return items.map(find).find((x) => x != null);
      } else {
        return null;
      }
    })();
  }
  return must(find(tree), "an image cell");
}

test("the_rows_are_the_manifests_and_every_one_has_a_switch", async () => {
  const fake = await builder().start();
  const menus = must(asArray(fake.manifest.menus));
  assert.deepEqual(size(menus), 6);
  const image = menus
    .filter((row) => row?.target === "image")
    .map((row) => asString(row?.label))
    .filter((x) => x != null);
  assert.deepEqual(
    image,
    ["Image details and gallery"],
    `Yapfast's own picture menu has Copy link, Open link and Save Image`,
  );
  const settings = must(asArray(fake.manifest.settings))
    .map((s) => asString(s.key))
    .filter((x) => x != null);
  for (const row of menus) {
    const key = must(asString(row?.when?.setting?.setting), "each row has a switch");
    assert(includes(settings, key), `${key}`);
    assert(someValue(asString(row?.icon), (icon) => !isEmpty(icon)));
  }
  const labels = menus.map((row) => asString(row?.label)).filter((x) => x != null);
  for (const key of ["show_copy_link", "show_open_link", "show_save"]) {
    assert(!includes(settings, key), `${key} belonged to the picture rows Yapfast has itself`);
  }
  for (const gone of ["Copy Sticker Link", "Open Sticker Link", "Save Sticker As"]) {
    assert(!includes(labels, gone), `${gone}: Yapfast's own sticker menu has it`);
  }
  for (const label of [
    "Image details and gallery",
    "View sticker",
    "Copy emoji link",
    "Open emoji link",
    "View emoji",
    "Save emoji as",
  ]) {
    assert(includes(labels, label), `${label}: ${inspect(labels)}`);
  }
});

test("the_windows_copy_link_and_open_link_give_the_clean_address", async () => {
  const fake = await start();
  await from_window(fake, "d:9:0", "copy");
  assert.deepEqual(fake.last("messages.get"), { room: ROOM, message: "d:9" });
  assert.deepEqual(
    fake.last("clipboard.write"),
    { text: "https://cdn.discordapp.com/attachments/2/d:9/cat.webp?ex=aa&is=bb&hm=cc" },
    `the size and format the proxy was asked for are taken off, the signature stays`,
  );
  assert(includes(toasts(fake), "Link copied"));
  await from_window(fake, "d:9:1", "open");
  assert.deepEqual(fake.last("open.url").url, "https://cdn.discordapp.com/attachments/2/d:9/dog.png?ex=aa&is=bb&hm=cc");
  fake.assert_clean();
});

test("the_open_room_is_asked_for_when_the_menu_woke_the_plugin", async () => {
  const fake = await builder()
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord" }))
    .start();
  await fake.menu("image.view", "d:9:0");
  assert.deepEqual(fake.last("messages.get").room, ROOM);
  fake.assert_clean();
});

test("the_window_shows_the_picture_and_its_details", async () => {
  const fake = await start();
  await fake.menu("image.view", "d:9:0");
  const window = dialog(fake);
  const text = words(window);
  assert(includes(text, "cat.webp") && includes(text, "Source:") && includes(text, "1000 \u{d7} 500 px"), `${text}`);
  assert(includes(text, "Copy link") && includes(text, "Open link") && includes(text, "Save as"), `${text}`);
  assert.deepEqual(
    must(must(asString(fake.last("media.get").url)).split("?")[0]),
    "https://cdn.discordapp.com/attachments/2/d:9/cat.webp",
  );
  const cell = image_cell(window);
  assert(must(asString(cell.src)).startsWith("https://cdn.discordapp.com/"));
  assert.deepEqual(
    [asNumber(cell.width), asNumber(cell.height)],
    [240, 120],
    `Yapfast's usual size, the picture's shape`,
  );
  assert(includes(stringify(window), '"zoom"'), `a zoom slider`);
  fake.keep_drawings("image-utilities-window");
  await fake.click("dialog", "copy", "");
  assert(must(asString(fake.last("clipboard.write").text)).endsWith("hm=cc"));
  await fake.click("dialog", "open", "");
  assert(must(asString(fake.last("open.url").url)).endsWith("hm=cc"));
  fake.assert_clean();
});

test("resize_zoom_pixels_and_details_each_change_the_window", async () => {
  const fake = await start();
  await fake.change({ viewer_resize: "original" });
  await fake.menu("image.view", "d:9:0");
  let cell = image_cell(dialog(fake));
  assert.deepEqual([asNumber(cell.width), asNumber(cell.height)], [512, 256], `its own size, kept inside 512 px`);
  await fake.change({ viewer_resize: "window" });
  await fake.menu("image.view", "d:9:0");
  assert.deepEqual(image_cell(dialog(fake)).width, 512);
  await fake.change({ viewer_resize: "none", pixel_mode: true });
  await fake.menu("image.view", "d:9:0");
  assert.deepEqual(image_cell(dialog(fake)).pixelated, true);
  await fake.set_widget("dialog", "zoom", "1.5", "");
  cell = image_cell(dialog(fake));
  assert.deepEqual([asNumber(cell.width), asNumber(cell.height)], [360, 180]);
  assert(includes(words(dialog(fake)), "Zoom"));
  await fake.set_widget("dialog", "zoom", "20", "");
  assert.deepEqual(image_cell(dialog(fake)).width, 512, `never past what Yapfast draws`);
  await fake.change({ zoom_mode: false, details: false });
  await fake.menu("image.view", "d:9:0");
  const text = words(dialog(fake));
  assert(
    !includes(stringify(dialog(fake)), '"zoom"') && !includes(text, "Source:") && !includes(text, "Size:"),
    `${text}`,
  );
  fake.assert_clean();
});

function history() {
  return ok([
    message("d:12", 120, [file("d:12", 0, "new.png")]),
    message("d:9", 90, [file("d:9", 0, "cat.webp"), file("d:9", 1, "dog.png")]),
    message("d:7", 70, [file("d:7", 0, "mid.gif"), file("d:7", 1, "notes.txt")]),
    message("d:3", 30, [file("d:3", 0, "old.jpg")]),
  ]);
}

test("the_gallery_goes_through_the_conversations_pictures", async () => {
  const fake = await builder()
    .answer("messages.history", () => history())
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("image.view", "d:9:1");
  assert.deepEqual(fake.last("messages.history"), { room: ROOM, limit: 100 });
  const text = words(dialog(fake));
  assert(includes(text, "Image 4 of 5") && includes(text, "dog.png"), `oldest first, notes.txt left out: ${text}`);
  await fake.click("dialog", "next", "");
  assert(includes(words(dialog(fake)), "new.png") && includes(words(dialog(fake)), "Image 5 of 5"));
  assert(includes(must(asString(fake.last("media.get").url)), "d:12/new.png"), `its size is read for the new one`);
  const before = size(fake.called_with("ui.open_dialog"));
  await fake.click("dialog", "next", "");
  assert.deepEqual(size(fake.called_with("ui.open_dialog")), before, `nothing after the last one`);
  for (const _ of range(0, 4)) {
    await fake.click("dialog", "prev", "");
  }
  assert(includes(words(dialog(fake)), "old.jpg") && includes(words(dialog(fake)), "Image 1 of 5"));
  fake.keep_drawings("image-utilities-gallery");
  fake.assert_clean();
});

test("gallery_settings_filter_and_limit_it", async () => {
  const fake = await builder()
    .answer("messages.history", () => history())
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.change({ filter_gif: false, filter_jpg: false, gallery_range: "500" });
  await fake.menu("image.view", "d:9:1");
  assert.deepEqual(fake.last("messages.history").limit, 500);
  assert(includes(words(dialog(fake)), "Image 2 of 3"), `${words(dialog(fake))}`);
  await fake.change({ gallery_mode: false });
  fake.clear();
  await fake.menu("image.view", "d:9:1");
  assert(isEmpty(fake.called_with("messages.history")));
  assert(!includes(stringify(dialog(fake)), '"next"'), `no buttons without the gallery`);
  fake.assert_clean();
});

test("a_picture_outside_the_range_is_shown_alone", async () => {
  const fake = await builder()
    .answer("messages.history", () => ok([message("d:1", 10, [file("d:1", 0, "x.png")])]))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("image.view", "d:9:0");
  assert(includes(words(dialog(fake)), "cat.webp") && !includes(words(dialog(fake)), "Image 1 of"));
  fake.assert_clean();
});

test("saving_names_the_file_by_its_bytes_and_says_so", async () => {
  const fake = await builder()
    .answer("files.save", () => pending("save"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await from_window(fake, "d:9:0", "save");
  const sent = fake.last("files.save");
  assert.deepEqual(sent.name, "cat.png", `a .webp that is a PNG is saved as .png`);
  assert.deepEqual(sent.bytes_base64, base64(png(1000, 500)));

  await fake.finish("files.save", ok({ saved: true, name: "cat.png" }));
  assert(includes(toasts(fake), "Image saved as cat.png"), `${toasts(fake)}`);
  // Cancelled: nothing said.
  fake.clear();
  await from_window(fake, "d:9:1", "save");
  await fake.finish("files.save", ok({ saved: false }));
  assert(!includes(toasts(fake), "saved"));
  fake.assert_clean();
});

test("naming_settings_change_the_saved_file", async () => {
  const fake = await new Builder("image-utilities")
    .setting("fix_extension", false)
    .setting("save_name_length", 2)
    .answer("messages.get", () => ok(message("d:9", 90, [file("d:9", 0, "cat.webp")])))
    .answer("media.get", () => ok({ bytes: 30, bytes_base64: base64(png(4, 4)) }))
    .answer("files.save", () => pending("save"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await from_window(fake, "d:9:0", "save");
  assert.deepEqual(fake.last("files.save").name, "ca.webp");
  fake.assert_clean();
});

test("the_window_saves_what_it_shows", async () => {
  const fake = await builder()
    .answer("files.save", () => pending("save"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("image.view", "d:9:1");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.last("files.save").name, "dog.png");
  fake.assert_clean();
});

test("a_click_gone_stale_keeps_the_file_for_a_fresh_one", async () => {
  const fake = await builder()
    .answer("files.save", () => denied("`files.save` needs a recent click"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await from_window(fake, "d:9:0", "save");
  const text = words(dialog(fake));
  assert(includes(text, "cat.png is ready") && includes(stringify(dialog(fake)), "save_held"), `${text}`);
  const calls = size(fake.called_with("files.save"));
  await fake.click("dialog", "save_held", "");
  assert.deepEqual(size(fake.called_with("files.save")), calls + 1);
  assert.deepEqual(fake.last("files.save").name, "cat.png");
  fake.assert_clean();
});

test("a_picture_too_big_to_read_is_said_not_saved", async () => {
  const fake = await builder()
    .answer("media.get", () => denied("that picture is 4.2 MB; a call carries 768 KiB"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await from_window(fake, "d:9:0", "save");
  assert(isEmpty(fake.called_with("files.save")));
  assert(includes(toasts(fake), "Couldn't save the image"), `${toasts(fake)}`);
  // The window still shows it, with the bytes it was told of.
  const text = words(dialog(fake));
  assert(includes(text, "2.0 KB") && !includes(text, "\u{d7}"), `${text}`);
  fake.assert_clean();
});

test("stickers_get_a_view_row_and_emojis_the_four", async () => {
  const fake = await start();
  await fake.menu("sticker.view", "749054660769218631");
  assert(includes(must(asString(image_cell(dialog(fake)).src)), "749054660769218631"));
  await fake.menu("emoji.copy_link", "kekw:123456789012345678");
  assert.deepEqual(fake.last("clipboard.write").text, "https://cdn.discordapp.com/emojis/123456789012345678.png");
  await fake.menu("emoji.view", "a:dance:123456789012345678");
  const window = dialog(fake);
  assert(includes(words(window), "dance.gif"), `${words(window)}`);
  assert(must(asString(image_cell(window).src)).endsWith("123456789012345678.gif"));
  assert(isEmpty(fake.called_with("messages.get")), `they aren't in a message`);
  const before = toasts(fake);
  await fake.menu("emoji.open_link", "\u{2764}");
  assert(size(toasts(fake)) > size(before) && includes(toasts(fake), "no picture"), `a standard emoji has none`);
  fake.assert_clean();
});

test("errors_are_quiet_and_the_toast_switch_silences_them", async () => {
  let fake = await builder()
    .answer("messages.get", () => denied("not here"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("image.view", "d:9:0");
  assert(includes(toasts(fake), "Couldn't read the picture"));
  assert(fake.slots.dialog == null, `no window for nothing`);
  fake = await new Builder("image-utilities")
    .setting("toast", false)
    .answer("messages.get", () =>
      ok(message("d:9", 1, [{ id: "d:9:0", name: "a.png", bytes: 1, media: "discord://nothing" }])),
    )
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("image.view", "d:9:0");
  await fake.menu("image.view", "not a subject");
  assert(isEmpty(fake.called_with("ui.toast")), `nothing said`);
  assert(isEmpty(fake.called_with("clipboard.write")));
  fake.assert_clean();
});

test("a_late_answer_does_not_bring_back_a_closed_window", async () => {
  const fake = await builder()
    .answer("media.get", () => pending("bytes"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("image.view", "d:9:0");
  const drawn = size(fake.called_with("ui.open_dialog"));
  await fake.input({ kind: "dismissed", slot: "dialog" });
  await fake.finish("media.get", ok({ bytes: 30, bytes_base64: base64(png(8, 8)) }));
  assert.deepEqual(size(fake.called_with("ui.open_dialog")), drawn, `the window stays closed`);
  fake.assert_clean();
});

test("nsfw_media_is_covered_while_the_switch_is_on", async () => {
  const fake = await new Builder("image-utilities")
    .answer("rooms.get", (payload) =>
      ok({ id: payload?.room, name: "x", network: "discord", nsfw: payload?.room === "discord:1:66" }),
    )
    .start();
  assert((await fake.decorate("discord:1:66", "d:1", "5", "", false))?.blur_media == null, `off by default`);
  await fake.change({ nsfw_mode: true });
  assert.deepEqual(await fake.decorate("discord:1:66", "d:2", "5", "", false), { blur_media: true });
  assert((await fake.decorate("discord:1:2", "d:3", "5", "", false))?.blur_media == null);
  assert(
    (await fake.decorate("discord:@me:9", "d:4", "5", "", false))?.blur_media == null,
    `a DM isn't age-restricted`,
  );
  fake.assert_clean();
});

test("the_page_has_its_sections_at_start_up", async () => {
  const fake = await new Builder("image-utilities").start();
  const page = stringify(fake.slots["settings.page"]);
  for (const words of [
    "Context Menu Settings",
    "Image Viewer Settings",
    "Gallery Filter Settings",
    "Saving",
    "settings_form",
    "Reverse Image Search",
  ]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("image-utilities-page");
  fake.assert_clean();
});

test("an_animated_emoji_from_the_real_menu_input_is_a_gif", async () => {
  // The host's emoji menu hands the target as `name:id` and the emoji beside it
  // with `animated`: the link, the open and the saved name follow it.
  const fake = await start();
  const emoji = real.menu_emoji_input("dance", "123456789012345678", true);
  await fake.menu_with("emoji.copy_link", "dance:123456789012345678", ROOM, structuredClone(emoji));
  assert.deepEqual(fake.last("clipboard.write").text, "https://cdn.discordapp.com/emojis/123456789012345678.gif");
  await fake.menu_with("emoji.view", "dance:123456789012345678", ROOM, emoji);
  const window = dialog(fake);
  assert(includes(words(window), "dance.gif"), `${words(window)}`);
  const still = real.menu_emoji_input("kekw", "123456789012345679", false);
  await fake.menu_with("emoji.copy_link", "kekw:123456789012345679", ROOM, still);
  assert.deepEqual(fake.last("clipboard.write").text, "https://cdn.discordapp.com/emojis/123456789012345679.png");
  fake.assert_clean();
});
