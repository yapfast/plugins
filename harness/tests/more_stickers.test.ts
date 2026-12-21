import {
  Builder,
  asString,
  base64,
  http_text,
  includes,
  isEmpty,
  must,
  ok,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// More Stickers in the helper: LINE packs added by their link on the
// settings page, shown in the picker's tab, and a pick fetched and sent as a
// picture (or its link).
const ROOM = "discord:1:2";
function sticker_meta() {
  return stringify({
    packageId: 11537,
    title: { en: "Brown & Cony", ja: "ブラウン" },
    author: { en: "LINE" },
    hasAnimation: true,
    stickerResourceType: "ANIMATION",
    stickers: [
      { id: 52002734, width: 185, height: 150 },
      { id: 52002735, width: 185, height: 150 },
    ],
  });
}

test("packs_are_added_shown_and_sent", async () => {
  const fake = await new Builder("more-stickers").start();
  assert(includes(words(fake.slots["picker.tab"]), "No packs yet"));
  // A sticker pack by its store link.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  await fake.set_widget("settings.page", "link", "https://store.line.me/stickershop/product/11537/en", "");
  await fake.click("settings.page", "add", "");
  assert.deepEqual(
    fake.waiting("http.fetch")[0]?.url,
    "https://stickershop.line-scdn.net/stickershop/v1/product/11537/iphone/productInfo.meta",
  );
  await fake.finish("http.fetch", http_text(200, sticker_meta()));
  assert(includes(words(fake.slots["settings.page"]), "Added Brown & Cony, 2 stickers."));
  assert.deepEqual(fake.storage.packs, ["line:11537"]);
  assert.deepEqual(
    fake.storage["pack.line_11537"]?.stickers?.[0]?.anim,
    "https://stickershop.line-scdn.net/stickershop/v1/sticker/52002734/iPhone/sticker_animation@2x.png",
  );
  const tab = stringify(fake.slots["picker.tab"]);
  assert(
    includes(tab, "https://stickershop.line-scdn.net/stickershop/v1/product/11537/LINEStorePC/main.png"),
    `${tab}`,
  );
  assert(
    includes(tab, "https://stickershop.line-scdn.net/stickershop/v1/sticker/52002734/iPhone/sticker.png"),
    `${tab}`,
  );
  // An emoji pack: its list, then its name from the store page.
  await fake.set_widget(
    "settings.page",
    "link",
    "https://store.line.me/emojishop/product/5ac1bfd5040ab15980c9b435/en",
    "",
  );
  await fake.click("settings.page", "add", "");
  await fake.finish(
    "http.fetch",
    http_text(
      200,
      stringify({
        productId: "5ac1bfd5040ab15980c9b435",
        orders: ["001", "002"],
        altTexts: { "001": "moon heart eyes", "002": "moon laugh" },
      }),
    ),
  );
  assert.deepEqual(
    fake.waiting("http.fetch")[0]?.url,
    "https://store.line.me/emojishop/product/5ac1bfd5040ab15980c9b435/en",
  );
  await fake.finish(
    "http.fetch",
    http_text(200, '<head><meta property="og:title" content="Moon &amp; Friends – LINE Emoji | LINE STORE" /></head>'),
  );
  assert(includes(words(fake.slots["settings.page"]), "Added Moon & Friends, 2 stickers."));
  // MoreStickers' Add from HTML: the pasted store page names the pack.
  assert(includes(words(fake.slots["settings.page"]), "Add sticker pack from HTML"));
  await fake.set_widget(
    "settings.page",
    "html",
    '<link rel="canonical" href="https://store.line.me/stickershop/product/11537/en">',
    "",
  );
  await fake.click("settings.page", "add.html", "");
  assert.deepEqual(
    fake.waiting("http.fetch")[0]?.url,
    "https://stickershop.line-scdn.net/stickershop/v1/product/11537/iphone/productInfo.meta",
  );
  await fake.finish("http.fetch", http_text(200, sticker_meta()));
  fake.keep_drawings("more-stickers");
  // Picking a sticker fetches its moving picture and sends it as a file.
  await fake.click("picker.tab", "view.p0", ROOM);
  await fake.click("picker.tab", "s.0", ROOM);
  assert.deepEqual(
    fake.waiting("http.fetch")[0]?.url,
    "https://stickershop.line-scdn.net/stickershop/v1/sticker/52002734/iPhone/sticker_animation@2x.png",
  );
  await fake.finish(
    "http.fetch",
    ok({ status: 200, headers: [], url: "x", bytes: 4, body_base64: base64(Buffer.from("\x89PNG", "latin1")) }),
  );
  const attach = await fake.finish("messages.attach", ok(true));
  assert.deepEqual(attach, {
    room: ROOM,
    body: "",
    attachments: [{ name: "52002734.png", bytes_base64: base64(Buffer.from("\x89PNG", "latin1")) }],
  });
  assert.deepEqual(fake.storage.recent?.[0]?.id, "52002734");
  // A large one goes by its body id, which is let go after.
  await fake.change({ size: "small", animated: false });
  await fake.click("picker.tab", "s.1", ROOM);
  assert.deepEqual(
    fake.waiting("http.fetch")[0]?.url,
    "https://stickershop.line-scdn.net/stickershop/v1/sticker/52002735/iPhone/sticker.png",
  );
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: "x", bytes: 2_000_000, body_id: 77 }));
  assert.deepEqual((await fake.finish("messages.attach", ok(true)))?.attachments?.[0], {
    name: "52002735.png",
    body: 77,
  });
  assert.deepEqual(fake.last("http.release"), { body: 77 });
  // Links, search, favourites.
  await fake.change({ when_picked: "link" });
  await fake.set_widget("picker.tab", "q", "moon", ROOM);
  assert(includes(words(fake.slots["picker.tab"]), "Stickers matching “moon”"));
  await fake.click("picker.tab", "s.1", ROOM);
  assert.deepEqual(fake.last("messages.send"), {
    room: ROOM,
    body: "https://stickershop.line-scdn.net/sticonshop/v1/sticon/5ac1bfd5040ab15980c9b435/iPhone/002.png",
  });
  await fake.click("picker.tab", "star", ROOM);
  await fake.click("picker.tab", "s.0", ROOM);
  assert.deepEqual(fake.storage.favourites?.[0]?.title, "moon heart eyes");
  // Export, and removing a pack.
  await fake.click("settings.page", "export", "");
  const saved = await fake.finish("files.save", ok({ saved: true, name: "MoreStickers.stickerpacks" }));
  assert(includes(must(asString(saved.text)), '"stickerPackId":"line:11537"'));
  await fake.click("settings.page", "remove.0", "");
  assert.deepEqual(fake.storage.packs, ["line-emoji:5ac1bfd5040ab15980c9b435"]);
  fake.assert_clean();
});

test("a_bad_link_says_so", async () => {
  const fake = await new Builder("more-stickers").start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  await fake.set_widget("settings.page", "link", "https://example.com/stickershop/product/1/en", "");
  await fake.click("settings.page", "add", "");
  assert(includes(words(fake.slots["settings.page"]), "That isn't a LINE store link"));
  await fake.set_widget("settings.page", "link", "1", "");
  await fake.click("settings.page", "add", "");
  await fake.finish("http.fetch", http_text(404, "nope"));
  assert(includes(words(fake.slots["settings.page"]), "LINE has no pack at that link"));
  fake.assert_clean();
});

test("a_sticker_fetched_past_the_click_waits_for_a_click_on_its_toast", async () => {
  const fake = await new Builder("more-stickers").start();
  await fake.set_widget("settings.page", "link", "https://store.line.me/stickershop/product/11537/en", "");
  await fake.click("settings.page", "add", "");
  await fake.finish("http.fetch", http_text(200, sticker_meta()));
  await fake.click("picker.tab", "view.p0", ROOM);
  await fake.click("picker.tab", "s.0", ROOM);
  // LINE answers after Yapfast's five seconds for a click are over.
  fake.clock_ms += 10_000;
  await fake.finish(
    "http.fetch",
    ok({ status: 200, headers: [], url: "x", bytes: 4, body_base64: base64(Buffer.from("\x89PNG", "latin1")) }),
  );
  assert(isEmpty(fake.called_with("messages.attach")), `nothing sent without a click`);
  const toast = fake.last("ui.toast");
  assert.deepEqual(toast.id, "send");
  assert(includes(words(fake.slots["picker.tab"]), "click the toast to send it"));
  await fake.input({ kind: "clicked", from: "toast", id: "send" });
  assert.deepEqual((await fake.finish("messages.attach", ok(true)))?.room, ROOM);
  fake.assert_clean();
});
