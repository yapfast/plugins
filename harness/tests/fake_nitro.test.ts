import { Builder, base64, denied, ok, pending, range, test, unbase64, words, type Fake } from "../src/helpers";
import { encode } from "fast-png";
import { GifReader } from "omggif";
import assert from "node:assert/strict";

const ROOM = "discord:1:2";
const WAVE = { id: "5", name: "wave", animated: false, server: "3" };
const DANCE = { id: "7", name: "dance", animated: true, server: "3" };
const WAVE_LINK = "https://cdn.discordapp.com/emojis/5.webp?size=48&name=wave&lossless=true";
const DANCE_LINK = "https://cdn.discordapp.com/emojis/7.gif?size=48&name=dance&lossless=true";
const HI_LINK = "https://media.discordapp.net/stickers/8.png?size=160&name=Hi&lossless=true";

type Facts = Record<string, unknown>;
function draft(body: string, facts: Facts = {}) {
  return { room: ROOM, body, attachments: [], embed_links: true, attach_files: true, ...facts };
}
const send = (fake: Fake, body: string, facts?: Facts) => fake.hook("message_pre_send", { draft: draft(body, facts) });
const edit = (fake: Fake, body: string, facts?: Facts) => fake.hook("message_pre_edit", { draft: draft(body, facts) });
const locked = (format: number, facts: Facts = {}) => ({
  stickers: ["8"],
  locked_stickers: [{ id: "8", name: "Hi", format, server: "3" }],
  ...facts,
});
const press = (fake: Fake, id: string) => fake.click("dialog", id, "");

type Part = {
  data: number[];
  width: number;
  height: number;
  x?: number;
  y?: number;
  delay: [number, number];
  dispose?: number;
  blend?: number;
};
const fill = (count: number, ...rgba: number[]) => range(0, count).flatMap(() => rgba);
function chunk(type: string, data: Uint8Array) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length);
  head.write(type, 4, "latin1");
  return Buffer.concat([head, data, Buffer.alloc(4)]);
}
// An APNG put together from still PNGs, as an animated sticker's file is.
function apng(width: number, height: number, parts: Part[], channels: 3 | 4 = 4) {
  const chunks = [Buffer.from("\x89PNG\r\n\x1a\n", "latin1")];
  let sequence = 0;
  parts.forEach((part, index) => {
    const still = Buffer.from(
      encode({ width: part.width, height: part.height, channels, data: Uint8Array.from(part.data) }),
    );
    if (!index) {
      const header = Buffer.from(still.subarray(16, 29));
      header.writeUInt32BE(width, 0);
      header.writeUInt32BE(height, 4);
      const count = Buffer.alloc(8);
      count.writeUInt32BE(parts.length);
      chunks.push(chunk("IHDR", header), chunk("acTL", count));
    }
    const control = Buffer.alloc(26);
    [sequence++, part.width, part.height, part.x ?? 0, part.y ?? 0].forEach((n, i) => control.writeUInt32BE(n, i * 4));
    control.writeUInt16BE(part.delay[0], 20);
    control.writeUInt16BE(part.delay[1], 22);
    control[24] = part.dispose ?? 0;
    control[25] = part.blend ?? 0;
    chunks.push(chunk("fcTL", control));
    for (let at = 8; at < still.length; ) {
      const length = still.readUInt32BE(at);
      const data = still.subarray(at + 8, at + 8 + length);
      if (still.toString("latin1", at + 4, at + 8) === "IDAT") {
        const order = Buffer.alloc(4);
        order.writeUInt32BE(sequence);
        if (index) sequence++;
        chunks.push(index ? chunk("fdAT", Buffer.concat([order, data])) : chunk("IDAT", data));
      }
      at += length + 12;
    }
  });
  return Buffer.concat([...chunks, chunk("IEND", Buffer.alloc(0))]);
}

// Runs the GIF's timer until it asks or gives up. The worker faults if a step passes its deadline.
async function work(fake: Fake) {
  for (let step = 0; !fake.slots.dialog && !fake.toasts.length; step++) {
    assert(step < 3000, "the GIF never finishes");
    await fake.tick("gif");
  }
}
const media = (file: Uint8Array) => () => ok({ bytes: file.length, bytes_base64: base64(file) });
type Gif = GifReader & {
  numFrames(): number;
  loopCount(): number;
  frameInfo(frame: number): { delay: number; disposal: number };
};
function sentGif(fake: Fake) {
  const sent = fake.last("messages.send");
  assert.equal(sent.room, ROOM);
  assert.equal(sent.body, "");
  assert.equal(sent.attachments.length, 1);
  assert.equal(sent.attachments[0].name, "8.gif");
  const gif = new GifReader(unbase64(sent.attachments[0].bytes_base64)) as Gif;
  const frame = (index: number) => {
    const data = new Uint8Array(gif.width * gif.height * 4);
    gif.decodeAndBlitFrameRGBA(index, data);
    return (x: number, y: number) => [...data.subarray((y * gif.width + x) * 4, (y * gif.width + x) * 4 + 4)];
  };
  return { gif, frame };
}

test("an_animated_emoji_replaces_its_link_only_when_enabled", async () => {
  const fake = await new Builder("fake-nitro").start();
  const url = "https://cdn.discordapp.com/emojis/1400000000000000001.gif?name=wave";
  const decorate = () => fake.decorate("discord:1:2", "d:1", "9", url, false);
  const shown = await decorate();
  assert.deepEqual(shown?.replace, [{ from: url, to: "<a:wave:1400000000000000001>" }]);
  assert.deepEqual(shown?.hide_links, [url]);
  await fake.change({ transform_emojis: false });
  assert.equal(await decorate(), null);
  fake.assert_clean();
});

test("locked_items_are_offered_while_their_bypass_is_on", async () => {
  const fake = await new Builder("fake-nitro").start();
  assert.deepEqual(fake.picker_options, { locked_emoji: true, locked_stickers: true });
  await fake.change({ emoji_size: "96" });
  assert.equal(fake.called_with("ui.picker_options").length, 1, "other settings do not ask again");
  await fake.change({ enable_emoji_bypass: false });
  assert.deepEqual(fake.picker_options, { locked_stickers: true });
  await fake.change({ enable_sticker_bypass: false });
  assert.equal(fake.picker_options, null);
  fake.assert_clean();
});

test("locked_emoji_go_as_links_and_usable_ones_stay", async () => {
  const fake = await new Builder("fake-nitro").start();
  const facts = { locked_emoji: [WAVE, DANCE] };
  const body = "hi <:wave:5>and<a:dance:7> <:pog:4> <:wave:5>";
  const linked = `hi [wave](${WAVE_LINK}) and [dance](${DANCE_LINK}) <:pog:4> [wave](${WAVE_LINK})`;
  for (const hook of [send, edit]) {
    assert.deepEqual(await hook(fake, body, facts), { changed: { draft: draft(linked, facts) } });
  }
  assert.equal(await send(fake, "just <:pog:4>"), "unchanged");
  await fake.change({ use_emoji_hyper_links: false, emoji_size: "96" });
  const bare = await send(fake, "<:wave:5>", facts);
  assert.equal(bare.changed.draft.body, WAVE_LINK.replace("size=48", "size=96"));
  await fake.change({ use_emoji_hyper_links: true, hyper_link_text: "{{NAME}}!" });
  assert((await send(fake, "<:wave:5>", facts)).changed.draft.body.startsWith("[wave!]("));
  await fake.change({ enable_emoji_bypass: false });
  assert.equal(await send(fake, "<:wave:5>", facts), "unchanged");
  fake.assert_clean();
});

test("a_sent_link_reads_back_as_the_emoji", async () => {
  const fake = await new Builder("fake-nitro").start();
  const sent = await send(fake, "<a:dance:7>", { locked_emoji: [DANCE] });
  const shown = await fake.decorate(ROOM, "d:1", "9", sent.changed.draft.body, true);
  assert.equal(shown?.replace[0].to, "<a:dance:7>");
  fake.assert_clean();
});

test("a_locked_sticker_goes_as_its_link_in_a_reply_too", async () => {
  const fake = await new Builder("fake-nitro").start();
  const facts = locked(1, { reply_to: "d:4", reply_ping: true });
  assert.deepEqual(await send(fake, "", facts), {
    changed: { draft: { ...draft(`[Hi](${HI_LINK})`, facts), stickers: [] } },
  });
  await fake.change({ use_sticker_hyper_links: false, sticker_size: "512" });
  const gif = await send(fake, "", locked(4));
  assert.equal(gif.changed.draft.body, HI_LINK.replace("8.png?size=160", "8.gif?size=512"));
  assert.equal(await send(fake, "", { stickers: ["9"], locked_stickers: [] }), "unchanged");
  await fake.change({ enable_sticker_bypass: false });
  assert.equal(await send(fake, "", locked(1)), "unchanged");
  assert.deepEqual(fake.called_with("messages.send"), []);
  fake.assert_clean();
});

test("without_embed_links_a_message_waits_for_send_anyway", async () => {
  const fake = await new Builder("fake-nitro").start();
  const facts = { locked_emoji: [WAVE], embed_links: false };
  const held = await send(fake, "<:wave:5>", facts);
  assert(held.block?.reason, "the message stops with its text kept");
  assert(words(fake.slots.dialog).includes("Hold on!"));
  await press(fake, "cancel");
  assert.equal(fake.slots.dialog, undefined);
  await press(fake, "send");
  assert.deepEqual(fake.called_with("messages.send"), [], "a cancelled message is gone");
  await send(fake, "<:wave:5>", facts);
  await press(fake, "send");
  assert.deepEqual(fake.last("composer.set_draft"), { room: ROOM, body: "" });
  assert.deepEqual(fake.last("messages.send"), { room: ROOM, body: `[wave](${WAVE_LINK})` });
  fake.assert_clean();
});

test("a_held_sticker_leaves_the_composer_alone", async () => {
  const fake = await new Builder("fake-nitro").start();
  const held = await send(fake, "", locked(1, { embed_links: false }));
  assert.equal(held.changed.draft.body, "");
  assert.deepEqual(held.changed.draft.stickers, []);
  await press(fake, "send");
  assert.deepEqual(fake.last("messages.send"), { room: ROOM, body: `[Hi](${HI_LINK})` });
  assert.deepEqual(fake.called_with("composer.set_draft"), []);
  fake.assert_clean();
});

test("an_edit_is_saved_by_the_next_try_after_send_anyway", async () => {
  const fake = await new Builder("fake-nitro").start();
  const facts = { locked_emoji: [WAVE], embed_links: false };
  assert((await edit(fake, "<:wave:5>", facts)).block);
  await press(fake, "send");
  assert.deepEqual(fake.called_with("messages.send"), []);
  assert.equal((await edit(fake, "<:wave:5>", facts)).changed.draft.body, `[wave](${WAVE_LINK})`);
  assert((await edit(fake, "<:wave:5>", facts)).block, "it asks again the time after");
  fake.assert_clean();
});

test("dont_show_again_turns_the_embed_check_off", async () => {
  const fake = await new Builder("fake-nitro").start();
  const facts = { locked_emoji: [WAVE], embed_links: false };
  await send(fake, "<:wave:5>", facts);
  await press(fake, "dont_show");
  assert.deepEqual(fake.last("settings.set"), { key: "disable_embed_permission_check", value: true });
  await press(fake, "cancel");
  assert((await send(fake, "<:wave:5>", facts)).changed);
  fake.assert_clean();
});

test("an_animated_sticker_waits_for_its_file_and_for_upload", async () => {
  const dot = { data: fill(16, 9, 9, 9, 255), width: 4, height: 4, delay: [1, 10] as [number, number] };
  const file = apng(4, 4, [dot, dot]);
  const fake = await new Builder("fake-nitro")
    .setting("sticker_size", "16")
    .answer("media.get", () => pending("later"))
    .start();
  const held = await send(fake, "", locked(2));
  assert.deepEqual([held.changed.draft.body, held.changed.draft.stickers], ["", []]);
  assert.deepEqual(fake.called_with("media.get"), [], "a large file is not read inside the hook");
  await fake.tick("gif");
  const asked = await fake.finish("media.get", media(file)());
  assert.deepEqual(asked, { url: "https://media.discordapp.net/stickers/8.png?size=16" });
  await work(fake);
  await press(fake, "cancel");
  await press(fake, "upload");
  assert.deepEqual(fake.called_with("messages.send"), []);
  fake.assert_clean();
});

test("the_gif_keeps_blend_dispose_delay_and_transparency", async () => {
  const file = apng(8, 4, [
    { data: fill(32, 255, 0, 0, 255), width: 8, height: 4, delay: [1, 5] },
    { data: fill(4, 0, 0, 255, 128), width: 2, height: 2, delay: [25, 100], dispose: 2, blend: 1 },
    { data: fill(4, 0, 255, 0, 255), width: 2, height: 2, x: 6, delay: [0, 0], dispose: 1 },
    { data: fill(4, 0, 0, 0, 0), width: 2, height: 2, x: 2, delay: [30, 1000] },
  ]);
  const fake = await new Builder("fake-nitro").setting("sticker_size", "16").answer("media.get", media(file)).start();
  await send(fake, "", locked(2));
  await work(fake);
  assert(words(fake.slots.dialog).includes("8.gif"), JSON.stringify(fake.toasts));
  assert.deepEqual(fake.called_with("messages.send"), [], "nothing goes before Upload");
  await press(fake, "upload");
  const { gif, frame } = sentGif(fake);
  assert.deepEqual([gif.width, gif.height, gif.numFrames(), gif.loopCount()], [16, 16, 4, 0]);
  assert.deepEqual(
    range(0, 4).map((i) => gif.frameInfo(i).delay),
    [20, 25, 10, 3],
    "10 ms or less is 100 ms, as in the original",
  );
  const red = [255, 0, 0, 255];
  const clear = [0, 0, 0, 0];
  assert.deepEqual(frame(0)(15, 7), red);
  assert.deepEqual(frame(0)(0, 8), clear, "a wide sticker sits at the top");
  assert.deepEqual(frame(1)(0, 0), [127, 0, 128, 255]);
  assert.deepEqual(frame(1)(4, 0), red);
  assert.deepEqual(frame(2)(0, 0), red, "the blue is taken back");
  assert.deepEqual(frame(2)(12, 0), [0, 255, 0, 255]);
  assert.deepEqual(frame(3)(12, 0), clear, "the green is cleared");
  assert.deepEqual(frame(3)(4, 0), clear, "a source frame replaces what was there");
  fake.assert_clean();
});

test("a_large_animated_sticker_stays_inside_its_callbacks", async () => {
  const side = 320;
  const parts = range(0, 3).map((n) => ({
    data: range(0, side * side).flatMap((i) => {
      const [x, y] = [i % side, Math.floor(i / side)];
      const near = Math.hypot(x - 160 - n * 6, y - 160) < 120;
      return near ? [(x * 5) & 240, (y * 3) & 240, ((x + y) >> 1) & 240, 255] : [0, 0, 0, 0];
    }),
    width: side,
    height: side,
    delay: [1, 20] as [number, number],
  }));
  for (const size of ["160", "320", "1024"]) {
    const file = apng(side, side, size === "1024" ? parts.slice(0, 1) : parts);
    const fake = await new Builder("fake-nitro").setting("sticker_size", size).answer("media.get", media(file)).start();
    await send(fake, "", locked(2));
    await work(fake);
    assert(words(fake.slots.dialog).includes("8.gif"), JSON.stringify(fake.toasts));
    fake.assert_clean();
  }
});

test("a_gif_too_large_for_one_call_says_so", async () => {
  let seed = 1;
  const noise = range(0, 160 * 160 * 3).map(() => ((seed = (seed * 48271) % 2147483647) >>> 8) & 255);
  const part = { data: noise, width: 160, height: 160, delay: [1, 10] as [number, number] };
  const file = apng(
    160,
    160,
    range(0, 5).map(() => part),
    3,
  );
  const fake = await new Builder("fake-nitro").setting("sticker_size", "1024").answer("media.get", media(file)).start();
  await send(fake, "", locked(2));
  await work(fake);
  assert(fake.toasts[0].includes("756 KB"), fake.toasts[0]);
  assert.equal(fake.slots.dialog, undefined);
  assert.deepEqual(fake.called_with("messages.send"), []);
  fake.assert_clean();
});

test("an_animated_sticker_says_why_it_cannot_go", async () => {
  const fake = await new Builder("fake-nitro").answer("media.get", () => denied("offline")).start();
  const held = await send(fake, "", locked(2, { attach_files: false }));
  assert.deepEqual([held.changed.draft.body, held.changed.draft.stickers], ["", []]);
  assert(words(fake.slots.dialog).includes("permissions to attach files"));
  assert.deepEqual(fake.called_with("media.get"), []);
  await press(fake, "ok");
  assert.equal(fake.slots.dialog, undefined);
  await send(fake, "", locked(2));
  await work(fake);
  assert(fake.toasts[0].includes("couldn't get the animated sticker"));
  fake.assert_clean();
  const broken = await new Builder("fake-nitro").answer("media.get", media(Buffer.from("not a picture"))).start();
  await send(broken, "", locked(2));
  await work(broken);
  assert(broken.toasts[0].includes("that isn't a PNG"), broken.toasts[0]);
  broken.assert_clean();
});
