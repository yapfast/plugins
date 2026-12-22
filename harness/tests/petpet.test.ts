import {
  Builder,
  asArray,
  asNumber,
  asString,
  base64,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  range,
  size as sizeOf,
  test,
  type Fake,
} from "../src/helpers";
import { encode } from "fast-png";
import { GifReader } from "omggif";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// PetPet in the helper: /petpet and the menu rows find a picture (an avatar,
// a link, a message's file, the last picture), make the GIF a step at a
// time in the module, and send or save it; every setting changes the GIF.
const ROOM = "discord:1:2";
const AVATAR = "https://cdn.discordapp.com/avatars/42/abc.png?size=128";
// A PNG of a round, shaded face on a dark ground: something to pet.
function face(side: number, alpha_corners: boolean, level: 0 | 3 = 3) {
  const data = Buffer.alloc(side * side * 4);
  const c = side / 2;
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const dx = x - c,
        dy = y - c,
        d = Math.hypot(dx, dy) / c;
      if (alpha_corners && d > 1) continue;
      data.set(
        d < 0.18 && Math.abs(Math.abs(dx) - c * 0.35) < c * 0.1 && dy < 0
          ? [20, 20, 30, 255]
          : [240 - d * 90, 190 - d * 60, 70 + d * 120, 255],
        (y * side + x) * 4,
      );
    }
  return encode({ width: side, height: side, data }, { zlib: { level } });
}
// Noise a GIF can't squeeze: a big picture that makes a big GIF.
function noise(side: number) {
  const data = Buffer.alloc(side * side * 4);
  let seed = 0x12345678;
  for (let i = 0; i < data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data.set([seed >>> 8, seed >>> 16, seed >>> 24, 255], i);
  }
  return encode({ width: side, height: side, data });
}

async function fake_with(png) {
  const encoded = base64(png);
  return await new Builder("petpet")
    .answer("people.get", (p) => ok({ id: p.person, name: "Ada", avatar: AVATAR }))
    .answer("account.me", () => ok({ id: "7", name: "me", avatar: "https://cdn.discordapp.com/avatars/7/me.png" }))
    .answer("rooms.selected", () => ok({ id: ROOM }))
    .answer("media.get", () => ok({ bytes: 1, bytes_base64: encoded }))
    .start();
}

// Ticks the plugin's step timer until it asks to send (or save), and says how long the
// slowest step took.
async function work(fake: Fake, wanted) {
  let slowest = 0;
  for (const _ of range(0, 150)) {
    if (!isEmpty(fake.waiting(wanted))) {
      return slowest;
    }
    const at = performance.now();
    await fake.tick("step");
    const took = performance.now() - at;
    if (process.env.PETPET_TIMES != null) {
      console.log(`step took ${took} ms`);
    }
    slowest = Math.max(slowest, took);
  }
  assert.fail(
    `never reached ${wanted}; the calls were ${inspect(fake.methods())}, toasts ${inspect(fake.toasts)}, faults ${inspect(fake.faults)}, logs ${inspect(fake.logs)}`,
  );
}

function bytes_of(attach) {
  const text = must(asString(attach.attachments?.[0]?.bytes_base64), "a file");
  return decode64(text);
}

function decode64(text) {
  return Buffer.from(text, "base64");
}

function look(gif: Buffer) {
  const reader = new GifReader(gif);
  const { width: side, height } = reader;
  const frames = reader.numFrames();
  const pixels = Buffer.alloc(side * height * 4);
  const delays: number[] = [];
  for (let i = 0; i < frames; i++) {
    reader.decodeAndBlitFrameRGBA(i, i === 0 ? pixels : Buffer.alloc(pixels.length));
    delays.push(reader.frameInfo(i).delay * 10);
  }
  const at = (Math.floor((height * 2) / 3) * side + Math.floor(side / 2)) * 4;
  return {
    side,
    frames,
    delays,
    corner_clear: pixels[3] === 0,
    corner: pixels.subarray(0, 4),
    middle: pixels.subarray(at, at + 4),
    loops: reader.loopCount(),
  };
}

function save_sample(name, gif) {
  {
    const dir = process.env.PETPET_REFS;
    if (dir != null) {
      fs.writeFileSync(path.join(dir, name), gif);
    }
  }
}

test("a_user_is_petted_and_the_gif_is_sent", async () => {
  const fake = await fake_with(face(128, true));
  const started = await fake.command("petpet", { user: "42" });
  assert.deepEqual(started, "none");
  // The avatar was looked up by person, then read from Yapfast's picture store.
  assert.deepEqual(fake.last("people.get"), { person: "42" });
  assert.deepEqual(fake.last("media.get"), { url: AVATAR });
  assert(fake.toasts.some((t) => t === "Making your petpet…"));
  assert(isEmpty(fake.called_with("messages.attach")), `nothing is sent until it is made`);
  const slowest = await work(fake, "messages.attach");
  console.log(`slowest step at 128 px: ${slowest} ms`);
  const sent = await fake.finish("messages.attach", ok(true));
  assert.deepEqual(sent.room, ROOM);
  assert.deepEqual(sent.body, "");
  assert.deepEqual(sent.attachments?.[0]?.name, "petpet.gif");
  assert(sent.attachments?.[0]?.spoiler == null);
  const gif = bytes_of(sent);
  const seen = look(gif);
  assert.deepEqual([seen.side, seen.frames], [128, 10]);
  assert(
    seen.delays.every((d) => d === 20),
    `${inspect(seen.delays)}`,
  );
  assert.deepEqual(seen.loops, 0, `forever`);
  assert(seen.corner_clear, `the corner is clear: Vencord's GIFs are see-through`);
  // The face is under the hand, nowhere near the white of an empty frame.
  assert(seen.middle[3] === 255 && seen.middle[0] > 150, `${inspect(seen.middle)}`);
  assert(sizeOf(gif) < 200_000, `${sizeOf(gif)} bytes`);
  save_sample("petpet-sample.gif", gif);
  // Nothing else was said.
  assert(isEmpty(fake.called_with("messages.send")));
  assert(!fake.toasts.some((t) => includes(t, "Couldn't")), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("the_settings_shape_the_gif", async () => {
  const fake = await fake_with(face(96, false));
  await fake.change({
    resolution: 64,
    delay: 60,
    loops: 3,
    shape: "circle",
    background: "clear",
    message: "pat pat",
    spoiler: true,
    file_name: "head pat",
    progress: false,
    size: 70,
    squish: 150,
    mirror: true,
  });
  await fake.command("petpet", { user: "42" });
  assert(isEmpty(fake.toasts), `progress is off: ${inspect(fake.toasts)}`);
  await work(fake, "messages.attach");
  let sent = await fake.finish("messages.attach", ok(true));
  assert.deepEqual(sent.body, "pat pat");
  assert.deepEqual(sent.attachments?.[0]?.name, "head pat.gif");
  assert.deepEqual(sent.attachments?.[0]?.spoiler, true);
  const gif = bytes_of(sent);
  let seen = look(gif);
  assert.deepEqual([seen.side, seen.frames], [64, 10]);
  assert(
    seen.delays.every((d) => d === 60),
    `${inspect(seen.delays)}`,
  );
  assert.deepEqual(seen.loops, 2, `three plays`);
  assert(seen.corner_clear);
  save_sample("petpet-circle.gif", gif);
  // The command's options beat the settings.
  fake.clear();
  await fake.command("petpet", { user: "42", resolution: 48, delay: 100, shape: "square", squish: 0, size: 100 });
  await work(fake, "messages.attach");
  sent = await fake.finish("messages.attach", ok(true));
  seen = look(bytes_of(sent));
  assert.deepEqual([seen.side, seen.delays[0]], [48, 100]);
  fake.assert_clean();
});

test("a_solid_background_and_a_mirrored_hand_change_the_pixels", async () => {
  const make = async (changes) => {
    const fake = await fake_with(face(64, true));
    await fake.change(changes);
    await fake.command("petpet", { user: "42" });
    await work(fake, "messages.attach");
    const sent = await fake.finish("messages.attach", ok(true));
    fake.assert_clean();
    return bytes_of(sent);
  };
  const plain = await make({ resolution: 64 });
  const solid = await make({ resolution: 64, background: "colour", background_colour: "#336699" });
  const mirrored = await make({ resolution: 64, mirror: true });
  assert(look(plain).corner_clear);
  const seen = look(solid);
  assert(!seen.corner_clear);
  const corner = seen.corner;
  assert(corner[3] === 255 && corner[2] > corner[0] && Math.abs(corner[2] - 0x99) < 24, `${inspect(corner)}`);
  assert.notDeepEqual(plain, mirrored);
  save_sample("petpet-solid.gif", solid);
});

test("links_come_from_discord_by_the_store_and_from_other_sites_by_fetch", async () => {
  const png = face(80, false);
  const encoded = base64(png);
  const fetched = structuredClone(encoded);
  const fake = await new Builder("petpet")
    .answer("rooms.selected", () => ok({ id: ROOM }))
    .answer("media.get", () => ok({ bytes: 1, bytes_base64: encoded }))
    .start();
  await fake.command("petpet", { url: "https://media.discordapp.net/attachments/1/2/cat.png" });
  assert.deepEqual(fake.last("media.get"), { url: "https://media.discordapp.net/attachments/1/2/cat.png" });
  assert(isEmpty(fake.called_with("http.fetch")), `Discord's hosts are never fetched`);
  await work(fake, "messages.attach");
  await fake.finish("messages.attach", ok(true));
  // Another site: fetched, by its address.
  fake.clear();
  await fake.command("petpet", { url: "https://i.imgur.com/cat.png" });
  assert.deepEqual(fake.last("http.fetch").url, "https://i.imgur.com/cat.png");
  assert(isEmpty(fake.called_with("media.get")));
  await fake.finish(
    "http.fetch",
    ok({ status: 200, headers: [], url: "https://i.imgur.com/cat.png", bytes: sizeOf(png), body_base64: fetched }),
  );
  await work(fake, "messages.attach");
  await fake.finish("messages.attach", ok(true));
  // Not https: told so, nothing fetched.
  fake.clear();
  fake.toasts.length = 0;
  await fake.command("petpet", { url: "http://example.com/cat.png" });
  assert(isEmpty(fake.called_with("http.fetch")));
  assert(includes(must(fake.toasts.at(-1)), "only https:// links work"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_big_file_is_read_in_pieces_and_let_go", async () => {
  const png = face(80, false);
  const size = sizeOf(png);
  const half = Math.floor(size / 2);
  const [a, b] = [base64(png.slice(0, half)), base64(png.slice(half))];
  const fake = await new Builder("petpet")
    .answer("rooms.selected", () => ok({ id: ROOM }))
    .answer("http.read", (p) => {
      return asNumber(p.offset) === 0
        ? ok({ data_base64: a, offset: 0, bytes: size, eof: false })
        : ok({ data_base64: b, offset: half, bytes: size, eof: true });
    })
    .start();
  await fake.command("petpet", { url: "https://example.org/big.png" });
  await fake.finish(
    "http.fetch",
    ok({ status: 200, headers: [], url: "https://example.org/big.png", bytes: size, body_id: 9 }),
  );
  // A piece at a time, each on its own wake.
  for (const _ of range(0, 2)) {
    await fake.tick("read");
  }
  assert.deepEqual(sizeOf(fake.called_with("http.read")), 2);
  assert.deepEqual(fake.last("http.release"), { body: 9 });
  await work(fake, "messages.attach");
  const sent = await fake.finish("messages.attach", ok(true));
  assert.deepEqual(look(bytes_of(sent)).frames, 10);
  // Over what is read: refused, and let go.
  fake.clear();
  await fake.command("petpet", { url: "https://example.org/huge.png" });
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: "x", bytes: 20_000_000, body_id: 10 }));
  assert.deepEqual(fake.last("http.release"), { body: 10 });
  assert(includes(must(fake.toasts.at(-1)), "more than the 8 MB"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("with_no_picture_the_setting_decides", async () => {
  const fake = await fake_with(face(64, false));
  const outcome = await fake.command("petpet", {});
  assert.deepEqual(must(asString(outcome?.failed?.message)).split("!")[0], "No Image specified");
  assert(isEmpty(fake.called_with("media.get")));
  await fake.change({ no_picture: "me" });
  await fake.command("petpet", {});
  assert.deepEqual(fake.last("media.get"), { url: "https://cdn.discordapp.com/avatars/7/me.png" });
  await work(fake, "messages.attach");
  await fake.finish("messages.attach", ok(true));
  fake.assert_clean();
});

test("the_last_picture_in_the_chat_is_found_newest_first", async () => {
  const png = face(64, false);
  const encoded = base64(png);
  const fake = await new Builder("petpet")
    .answer("messages.history", (p) => {
      assert.deepEqual(p.room, ROOM);
      return ok([
        { id: "d:1", at: 100, attachments: [{ name: "old.png", type: "image/png", media: "discord://att/old" }] },
        { id: "d:3", at: 300, attachments: [{ name: "notes.txt", type: "text/plain", media: "discord://att/txt" }] },
        { id: "d:2", at: 200, attachments: [{ name: "new.jpg", media: "discord://att/new" }] },
      ]);
    })
    .answer("media.get", () => ok({ bytes: 1, bytes_base64: encoded }))
    .start();
  await fake.command("petpet", { last: true });
  assert.deepEqual(fake.last("media.get"), { url: "discord://att/new" });
  await work(fake, "messages.attach");
  await fake.finish("messages.attach", ok(true));
  // No picture: said so.
  const empty = await new Builder("petpet")
    .answer("messages.history", () => ok([{ id: "d:1", at: 1, attachments: [] }]))
    .start();
  await empty.command("petpet", { last: true });
  assert(includes(must(empty.toasts.at(-1)), "no picture among the last 100"), `${inspect(empty.toasts)}`);
  assert(isEmpty(empty.called_with("messages.attach")));
  fake.assert_clean();
  empty.assert_clean();
});

test("the_menu_rows_pet_a_picture_and_a_person", async () => {
  const fake = await new Builder("petpet")
    .answer("rooms.selected", () => ok({ id: ROOM }))
    .answer("messages.get", (p) => {
      assert.deepEqual(p, { room: ROOM, message: "d:55" });
      return ok({
        id: "d:55",
        attachments: [
          { id: "a0", name: "doc.pdf", type: "application/pdf", media: "discord://att/doc" },
          { id: "a1", name: "cat.png", type: "image/png", media: "discord://att/cat" },
        ],
      });
    })
    .answer("people.get", () => ok({ id: "42", name: "Ada", avatar: AVATAR }))
    .answer(
      "media.get",
      (() => {
        const encoded = base64(face(64, false));
        return () => ok({ bytes: 1, bytes_base64: encoded });
      })(),
    )
    .start();
  await fake.menu_with("image", "d:55:1", ROOM, null);
  assert.deepEqual(fake.last("media.get"), { url: "discord://att/cat" });
  await work(fake, "messages.attach");
  assert.deepEqual((await fake.finish("messages.attach", ok(true)))?.room, ROOM);
  // The first file is a PDF: told so.
  fake.clear();
  await fake.menu_with("image", "d:55:0", ROOM, null);
  assert(includes(must(fake.toasts.at(-1)), "that isn't a picture"), `${inspect(fake.toasts)}`);
  fake.clear();
  await fake.menu_with("user", "42", ROOM, null);
  assert.deepEqual(fake.last("media.get"), { url: AVATAR });
  await work(fake, "messages.attach");
  await fake.finish("messages.attach", ok(true));
  fake.assert_clean();
});

test("what_goes_wrong_is_said_quietly_and_sends_nothing", async () => {
  // Delay and resolution are checked before anything starts.
  const fake = await fake_with(face(64, false));
  const low = await fake.command("petpet", { user: "42", delay: 10 });
  assert.deepEqual(low.failed?.message, "Delay must be at least 20.");
  const tiny = await fake.command("petpet", { user: "42", resolution: 4 });
  assert(includes(must(asString(tiny.failed?.message)), "at least 16"));
  const huge = await fake.command("petpet", { user: "42", resolution: 5000 });
  assert(includes(must(asString(huge.failed?.message)), "at most 1024"));
  assert(isEmpty(fake.called_with("people.get")) && isEmpty(fake.toasts));
  // A person with no avatar picture.
  const none = await new Builder("petpet")
    .answer("rooms.selected", () => ok({ id: ROOM }))
    .answer("people.get", () => ok({ id: "9", name: "Zed" }))
    .start();
  await none.command("petpet", { user: "9" });
  assert(includes(must(none.toasts.at(-1)), "Yapfast has no avatar picture for Zed"), `${inspect(none.toasts)}`);
  // The picture store doesn't hold it.
  const held = await new Builder("petpet")
    .answer("people.get", () => ok({ id: "9", name: "Zed", avatar: AVATAR }))
    .answer("media.get", () => denied("that picture isn't held"))
    .start();
  await held.command("petpet", { user: "9" });
  assert(includes(must(held.toasts.at(-1)), "doesn't hold that picture"), `${inspect(held.toasts)}`);
  held.assert_clean();
  // Not a picture at all, and a link that answers 404.
  const junk = await new Builder("petpet")
    .answer("media.get", () => ok({ bytes: 5, bytes_base64: "bm90IGEgcGljdHVyZQ==" }))
    .start();
  await junk.command("petpet", { url: "https://cdn.discordapp.com/attachments/1/2/x.png" });
  await junk.tick("step");
  assert(includes(must(junk.toasts.at(-1)), "isn't a PNG, JPEG, GIF or WebP"), `${inspect(junk.toasts)}`);
  const gone = await new Builder("petpet").start();
  await gone.command("petpet", { url: "https://example.org/x.png" });
  await gone.finish("http.fetch", ok({ status: 404, headers: [], url: "x", bytes: 0 }));
  assert(includes(must(gone.toasts.at(-1)), "the link answered 404"), `${inspect(gone.toasts)}`);
  for (const f of [fake, none, junk, gone]) {
    assert(isEmpty(f.called_with("messages.attach")) && isEmpty(f.called_with("messages.send")));
  }
  fake.assert_clean();
  none.assert_clean();
  junk.assert_clean();
  gone.assert_clean();
});

test("a_second_pet_waits_for_the_first", async () => {
  const fake = await fake_with(face(64, false));
  await fake.command("petpet", { user: "42" });
  const again = await fake.command("petpet", { user: "42" });
  assert.deepEqual(again.notice?.text, "Still making the last petpet.");
  await work(fake, "messages.attach");
  await fake.finish("messages.attach", ok(true));
  // Free again.
  await fake.command("petpet", { user: "42" });
  assert(!isEmpty(fake.waiting("messages.attach")) || sizeOf(fake.called_with("media.get")) === 2);
  fake.assert_clean();
});

test("saving_asks_for_a_file_and_a_late_click_retries", async () => {
  const fake = await fake_with(face(64, false));
  await fake.change({ deliver: "save", file_name: "mine.gif" });
  await fake.command("petpet", { user: "42" });
  await work(fake, "files.save");
  assert(isEmpty(fake.called_with("messages.attach")));
  const saved = await fake.finish("files.save", ok({ saved: true, name: "mine.gif" }));
  assert.deepEqual(saved.name, "mine.gif");
  assert.deepEqual(look(decode64(must(asString(saved.bytes_base64)))).frames, 10);
  assert.deepEqual(must(fake.toasts.at(-1)), "Saved the petpet");
  // A send that needs a click: the toast asks for one and sends it then.
  const late = await fake_with(face(64, false));
  await late.command("petpet", { user: "42" });
  await work(late, "messages.attach");
  await late.finish(
    "messages.attach",
    denied("`messages.attach` needs a recent gesture or `messages.send.background`"),
  );
  assert(includes(must(late.toasts.at(-1)), "click here to send it"), `${inspect(late.toasts)}`);
  assert.deepEqual(late.last("ui.toast").sticky, true, `the six default seconds would lose the GIF with the toast`);
  late.clear();
  await late.input({ kind: "clicked", from: "toast", id: "send" });
  assert.deepEqual(sizeOf(late.called_with("messages.attach")), 1);
  fake.assert_clean();
  late.assert_clean();
});

test("a_gif_over_one_send_is_made_smaller_and_says_so", async () => {
  const fake = await fake_with(noise(380));
  await fake.change({ resolution: 440, size: 100, squish: 0 });
  await fake.command("petpet", { user: "42" });
  const slowest = await work(fake, "messages.attach");
  console.log(`slowest step, noise at 440 px: ${slowest} ms`);
  const sent = await fake.finish("messages.attach", ok(true));
  const gif = bytes_of(sent);
  console.log(`sent ${sizeOf(gif)} bytes`);
  assert(sizeOf(gif) <= 740 * 1024, `${sizeOf(gif)} bytes`);
  const seen = look(gif);
  assert(seen.side < 440 && seen.side >= 128, `${seen.side}`);
  assert(includes(must(fake.toasts.at(-1)), "instead of 440 × 440"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("the_biggest_gif_steps_fit_a_quarter_of_a_second", async () => {
  // A picture at the edge of what is read, a GIF at the edge of what is made:
  // the helper faults a plugin whose call runs past its quarter of a second,
  // so a run of steps with no fault is the proof. The test samples the first 60 ticks by default.
  const picture = (process.env.PETPET_PICTURE == null ? null : Number(process.env.PETPET_PICTURE)) ?? 1400;
  const ticks = (process.env.PETPET_TICKS == null ? null : Number(process.env.PETPET_TICKS)) ?? 60;
  // Over a frame's 1 MiB, so it comes by a link and is read in pieces.
  const png = face(picture, false, 0);
  if (!process.env.PETPET_PICTURE) assert(png.byteLength > 1 << 20);
  const size = sizeOf(png);
  console.log(`the picture is ${size} bytes`);
  const fake = await new Builder("petpet")
    .answer("rooms.selected", () => ok({ id: ROOM }))
    .answer("http.read", (p) => {
      const at = must(asNumber(p.offset));
      const end = Math.min(at + 256 * 1024, size);
      return ok({ data_base64: base64(png.slice(at, end)), offset: at, bytes: size, eof: end === size });
    })
    .start();
  await fake.change({ resolution: 1024, shape: "circle" });
  await fake.command("petpet", { url: "https://example.org/big.png" });
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: "x", bytes: size, body_id: 3 }));
  for (const _ of range(0, Math.ceil(size / (256 * 1024)))) {
    await fake.tick("read");
  }
  for (const n of range(0, ticks)) {
    if (!isEmpty(fake.waiting("messages.attach")) || !isEmpty(fake.faults)) {
      console.log(`stopped at tick ${n}`);
      break;
    }
    await fake.tick("step");
  }
  assert(isEmpty(fake.faults), `a step ran too long: ${inspect(fake.faults)}`);
  assert(
    fake.toasts.every((t) => !includes(t, "Couldn't")),
    `${inspect(fake.toasts)}`,
  );
  assert(sizeOf(fake.called_with("timers.after")) > 10, `${inspect(fake.methods())}`);
  fake.assert_clean();
});

test("starts_with_no_settings_and_draws_nothing_unasked", async () => {
  const fake = await new Builder("petpet").start();
  assert(isEmpty(fake.slots) && isEmpty(fake.toasts) && isEmpty(fake.notices));
  assert(
    fake.methods().every((m) => !m.startsWith("messages.")),
    `${inspect(fake.methods())}`,
  );
  fake.assert_clean();
});

// Making the GIF takes seconds (about 4 s at the default 128 px on a fast machine) and a send is the
// person's only five seconds after their command: past that it needs `messages.send.background`,
// which the plugin has to declare or a slower machine never sends anything.
test("the_plugin_may_send_when_the_gif_is_made_late", async () => {
  const manifest = must(
    JSON.parse(fs.readFileSync(path.resolve(import.meta.dir, "../../packages/petpet/yapfast-plugin.json"), "utf8")),
  );
  const caps = must(asArray(manifest.permissions?.capabilities));
  for (const needed of ["messages.send", "messages.attach", "messages.send.background"]) {
    assert(
      caps.some((c) => c === needed),
      `${needed}: ${inspect(caps)}`,
    );
  }
});
