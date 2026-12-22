import {
  Builder,
  append,
  asNumber,
  asString,
  completeChunks,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  range,
  root,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import { crc32 } from "node:zlib";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// Strip Image Metadata in the helper: each picture the upload hook holds is read through the host's `uploads`
// calls and a copy without its hidden data is written and sent; the picture's own bytes are never changed.
const ROOM = "discord:10:11";
const OTHER = "discord:20:21";
const JPEG = fs.readFileSync(path.resolve(import.meta.dir, "fixtures/strip-image-metadata/photo.jpg"));
const PNG = fs.readFileSync(path.resolve(import.meta.dir, "fixtures/strip-image-metadata/shot.png"));
const WEBP = fs.readFileSync(path.resolve(import.meta.dir, "fixtures/strip-image-metadata/pic.webp"));
const GIF = fs.readFileSync(path.resolve(import.meta.dir, "fixtures/strip-image-metadata/anim.gif"));
function builder() {
  return new Builder("strip-image-metadata")
    .answer("rooms.list", () => {
      return ok([
        { id: ROOM, name: "general", network: "discord", server: "10" },
        { id: OTHER, name: "memes", network: "discord", server: "20" },
      ]);
    })
    .answer("servers.list", () => pending("later"));
}

function waiting_on_person(fake: Fake) {
  return fake.slots.dialog != null && includes(stringify(fake.slots.dialog), "ask.all");
}

// Holds the file and works until the plugin has said what goes, or waits for the person.
async function send(fake: Fake, room, name, content_type, bytes, upload) {
  const outcome = await fake.upload_file(room, name, content_type, bytes, upload);
  if (outcome?.changed?.attachment?.hold === true) {
    for (const _ of range(0, 200)) {
      if (fake.uploads[upload].finished != null || waiting_on_person(fake)) {
        break;
      }
      await fake.tick("work");
    }
    await fake.tick("said");
  }
  return outcome;
}

function sent(fake: Fake, upload) {
  return Buffer.from(
    fake.uploads[upload].sent() ?? (() => assert.fail(`nothing was sent: ${inspect(fake.uploads[upload].finished)}`))(),
  );
}

function has(bytes, needle) {
  return Buffer.from(bytes).includes(needle);
}

function keep(name, bytes) {
  const dir = path.join(root(), "harness/out/strip-image-metadata");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), bytes);
}

// A PNG's chunks as (type, whole chunk bytes).
function chunks(png) {
  const out: any[] = [];
  let at = 8;
  while (at + 12 <= size(png)) {
    const len = Buffer.from([png[at], png[at + 1], png[at + 2], png[at + 3]]).readUInt32BE();
    out.push([Buffer.from(png.slice(at + 4, at + 8)).toString(), Buffer.from(png.slice(at, at + 12 + len))]);
    at += 12 + len;
  }
  return out;
}

test("a_jpeg_loses_everything_but_the_picture_and_which_way_up_it_is", async () => {
  const fake = await builder().start();
  for (const secret of [
    "Acme Camera Co",
    "Model Nine",
    "shot at my flat",
    "London",
    "Ann Example",
    "GPSLatitude",
    "MOTIONPHOTO",
    "2026:11:30",
  ]) {
    assert(has(JPEG, secret), `the fixture has ${secret}`);
  }
  const outcome = await send(fake, ROOM, "photo.jpg", "image/jpeg", JPEG, 1);
  assert.deepEqual(outcome?.changed?.attachment?.hold, true, `${outcome}`);
  const out = sent(fake, 1);
  keep("photo.jpg", out);
  assert.deepEqual(must(fake.uploads[1].finished).send, "replacement");
  for (const secret of [
    "Acme Camera Co",
    "Model Nine",
    "shot at my flat",
    "London",
    "Ann Example",
    "GPSLatitude",
    "MOTIONPHOTO",
    "2026:11:30",
    "Photoshop",
    "xap",
  ]) {
    assert(!has(out, secret), `${secret} is still in it`);
  }
  // The picture's scan data is the same bytes: everything from the first SOS on, up to the end marker.
  const sos = (bytes: Buffer) => bytes.indexOf(Buffer.from([0xff, 0xda]));
  const eoi = (bytes: Buffer) => bytes.lastIndexOf(Buffer.from([0xff, 0xd9])) + 2;
  let old = JPEG.slice(sos(JPEG));
  old = old.slice(0, eoi(old));
  const create = out.slice(sos(out));
  assert.deepEqual(create, old, `the picture is untouched`);
  assert(has(out, "Exif") && size(out) < size(JPEG));
  const matchedValue = fake.toasts.at(-1);
  assert(
    matchedValue != null &&
      matchedValue.startsWith("Removed location") &&
      matchedValue.endsWith("from photo.jpg"),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("a_png_keeps_every_chunk_of_the_picture_byte_for_byte", async () => {
  const fake = await builder().start();
  const old = chunks(PNG);
  assert(old.some(([k]) => k === "tEXt" || k === "iTXt") && old.some(([k]) => k === "eXIf" || k === "tIME"));
  await send(fake, ROOM, "shot.png", "image/png", PNG, 2);
  const out = sent(fake, 2);
  keep("shot.png", out);
  const create = chunks(out);
  const names = create.map(([k]) => asString(k));
  assert.deepEqual(names[0], "IHDR");
  assert.deepEqual(names.at(-1), "IEND");
  for (const gone of ["tEXt", "iTXt", "zTXt", "tIME", "caBX"]) {
    assert(!includes(names, gone), `${gone} in ${inspect(names)}`);
  }
  // The rotation stays, alone, in a bare eXIf.
  const exif = must(
    create.find(([k]) => k === "eXIf"),
    "the rotation stays",
  );
  assert(size(exif[1]) < 50 && !has(exif[1], "Acme"), `${size(exif[1])} bytes`);
  for (const [kind, bytes] of old) {
    if (["IHDR", "IDAT", "IEND", "PLTE"].includes(kind)) {
      assert(
        create.some(([k, b]) => k === kind && b.equals(bytes)),
        `${kind} changed`,
      );
    }
  }
  assert(!has(out, "masterpiece") && !has(out, "GPSLatitude"));
  const matchedValue2 = fake.toasts.at(-1);
  assert(matchedValue2 != null && includes(matchedValue2, "shot.png"), `${inspect(fake.toasts)}`);
});

test("a_webp_and_a_gif_are_cleaned_too", async () => {
  const fake = await builder().start();
  await send(fake, ROOM, "pic.webp", "image/webp", WEBP, 3);
  let out = sent(fake, 3);
  keep("pic.webp", out);
  assert(has(WEBP, "EXIF") && has(WEBP, "XMP ") && has(WEBP, "Acme") && has(WEBP, "GPSLatitude"));
  assert(
    !has(out, "XMP ") && !has(out, "GPSLatitude") && !has(out, "Acme") && !has(out, "Model Nine"),
    `metadata left`,
  );
  assert.deepEqual(out?.[20], WEBP[20] & ~0x04, `retain the orientation EXIF feature bit`);
  assert(has(out, "EXIF") && size(out) < size(WEBP), `only the rotation stays, bare`);
  assert.deepEqual(
    Buffer.from([out?.[4], out?.[5], out?.[6], out?.[7]]).readUInt32LE(),
    size(out) - 8,
    `the RIFF size follows`,
  );
  await send(fake, ROOM, "anim.gif", "image/gif", GIF, 4);
  out = sent(fake, 4);
  keep("anim.gif", out);
  assert(has(GIF, "drawn on my laptop") && !has(out, "drawn on my laptop"));
  assert(out.subarray(0, 6).toString() === "GIF89a" && out.at(-1) === 0x3b);
});

test("only_the_location_goes_when_that_is_what_was_asked", async () => {
  const fake = await builder().start();
  await fake.change({ mode: "location" });
  await send(fake, ROOM, "photo.jpg", "image/jpeg", JPEG, 5);
  const out = sent(fake, 5);
  keep("photo-location.jpg", out);
  assert.deepEqual(size(out), size(JPEG), `blanked in place`);
  for (const stays of ["Acme Camera Co", "Model Nine", "shot at my flat", "xmp:Rating", "MOTIONPHOTO"]) {
    assert(has(out, stays), `${stays} should stay`);
  }
  for (const gone of ["GPSLatitude", "London", "United Kingdom"]) {
    assert(!has(out, gone), `${gone} should go`);
  }
  const matchedValue3 = fake.toasts.at(-1);
  assert(
    matchedValue3 != null && matchedValue3 === "Removed location from photo.jpg",
    `${inspect(fake.toasts)}`,
  );
  await send(fake, ROOM, "shot.png", "image/png", PNG, 6);
  const png = sent(fake, 6);
  keep("shot-location.png", png);
  assert(has(png, "masterpiece") && !has(png, "GPSLatitude"));
  const ok_crc = chunks(png).every(([, b]) => {
    const len = size(b) - 12;
    const crc = Buffer.from([b[8 + len], b[9 + len], b[10 + len], b[11 + len]]).readUInt32BE();
    return crc === crc32(b.slice(4, 8 + len));
  });
  assert(ok_crc, `every CRC holds`);
});

test("it_asks_about_each_picture_that_has_something", async () => {
  const fake = await builder().start();
  await fake.change({ mode: "ask" });
  await send(fake, ROOM, "photo.jpg", "image/jpeg", JPEG, 7);
  const dialog = stringify(fake.slots.dialog);
  assert(
    includes(dialog, "Remove hidden data from this picture?") &&
      includes(dialog, "photo.jpg") &&
      includes(dialog, "location"),
    `${dialog}`,
  );
  assert(
    includes(dialog, "ask.all") &&
      includes(dialog, "ask.location") &&
      includes(dialog, "ask.keep") &&
      includes(dialog, "ask.skip"),
    `${dialog}`,
  );
  assert(fake.uploads[7].finished == null, `it waits for the person`);
  // A second picture waits behind it.
  await send(fake, ROOM, "shot.png", "image/png", PNG, 8);
  for (const _ of range(0, 8)) {
    await fake.tick("work");
  }
  assert(includes(stringify(fake.slots.dialog), "photo.jpg"), `one question at a time`);
  await fake.click("dialog", "ask.location", "");
  for (const _ of range(0, 12)) {
    await fake.tick("work");
  }
  assert.deepEqual(size(must(fake.uploads[7].sent())), size(JPEG), `only the location went`);
  const next = stringify(fake.slots.dialog);
  assert(includes(next, "shot.png") && includes(next, "ask.all"), `the next question: ${next}`);
  await fake.click("dialog", "ask.keep", "");
  assert.deepEqual(must(fake.uploads[8].sent()), PNG, `sent as it was`);
  assert.deepEqual(must(fake.uploads[8].finished).send, "original");
  // Skip and the close button.
  await send(fake, ROOM, "pic.webp", "image/webp", WEBP, 9);
  await fake.click("dialog", "ask.skip", "");
  assert.deepEqual(must(fake.uploads[9].finished).send, "nothing");
  await send(fake, ROOM, "anim.gif", "image/gif", GIF, 10);
  await fake.input({ kind: "dismissed", slot: "dialog" });
  for (const _ of range(0, 12)) {
    await fake.tick("work");
  }
  assert.deepEqual(must(fake.uploads[10].finished).send, "replacement", `closing it does what the setting says`);
  fake.assert_clean();
});

test("a_picture_with_nothing_in_it_is_not_asked_about", async () => {
  const fake = await builder().start();
  await fake.change({ mode: "ask", toast_clean: true });
  const plain: any[] = [];
  append(plain, [
    0xff,
    0xd8,
    0xff,
    0xe0,
    0,
    16,
    "J".charCodeAt(0),
    "F".charCodeAt(0),
    "I".charCodeAt(0),
    "F".charCodeAt(0),
    0,
    1,
    1,
    0,
    0,
    1,
    0,
    1,
    0,
    0,
  ]);
  append(plain, [0xff, 0xda, 0, 4, 1, 2, 9, 9, 9, 0xff, 0xd9]);
  await send(fake, ROOM, "plain.jpg", "image/jpeg", plain, 11);
  assert(!Object.hasOwn(fake.slots, "dialog"));
  assert.deepEqual(must(fake.uploads[11].sent()), Buffer.from(plain));
  const matchedValue4 = fake.toasts.at(-1);
  assert(
    matchedValue4 != null && matchedValue4 === "plain.jpg had nothing to remove",
    `${inspect(fake.toasts)}`,
  );
});

test("what_is_not_a_clean_picture_goes_as_the_person_chose", async () => {
  const fake = await builder().start();
  // Not a picture at all, or one the plugin has no business with: the hook lets it go.
  assert.deepEqual(
    await fake.upload_file(ROOM, "notes.txt", "text/plain", Array.from(Buffer.from("hello", "latin1")), 20),
    "unchanged",
  );
  assert.deepEqual(await fake.upload_file(ROOM, "clip.mp4", "video/mp4", Array(10).fill(0), 21), "unchanged");
  // HEIC: warn (the default), send, block.
  assert.deepEqual(await fake.upload_file(ROOM, "IMG_1.HEIC", "image/heic", Array(10).fill(0), 22), "unchanged");
  await fake.tick("said");
  const matchedValue5 = fake.toasts.at(-1);
  assert(
    matchedValue5 != null &&
      includes(matchedValue5, "IMG_1.HEIC") &&
      includes(matchedValue5, "still has its hidden data"),
    `${inspect(fake.toasts)}`,
  );
  await fake.change({ unreadable: "block" });
  const blocked = await fake.upload_file(ROOM, "IMG_2.heic", "image/heic", Array(10).fill(0), 23);
  assert(includes(stringify(blocked), "block") && includes(stringify(blocked), "IMG_2.heic"), `${blocked}`);
  // A file that says .jpg and isn't one: blocked too.
  await send(fake, ROOM, "fake.jpg", "image/jpeg", Buffer.from("this is not a jpeg at all", "latin1"), 24);
  assert.deepEqual(must(fake.uploads[24].finished).send, "nothing");
  await fake.change({ unreadable: "warn" });
  await send(fake, ROOM, "fake2.jpg", "image/jpeg", Buffer.from("this is not a jpeg at all", "latin1"), 25);
  assert.deepEqual(must(fake.uploads[25].sent()), Buffer.from("this is not a jpeg at all", "latin1"));
  await fake.tick("said");
  const matchedValue6 = fake.toasts.at(-1);
  assert(
    matchedValue6 != null &&
      includes(matchedValue6, "fake2.jpg") &&
      includes(matchedValue6, "can't be cleaned"),
    `${inspect(fake.toasts)}`,
  );
  // A JPEG cut short is a file it can't read: it goes as it is, with a warning.
  await send(fake, ROOM, "cut.jpg", "image/jpeg", JPEG.slice(0, 60), 26);
  assert.deepEqual(must(fake.uploads[26].finished).send, "original");
  fake.assert_clean();
});

test("it_works_only_where_it_is_asked_and_for_the_kinds_chosen", async () => {
  const fake = await builder().start();
  await fake.finish(
    "servers.list",
    ok([
      { id: "10", name: "Fox Den", muted: false },
      { id: "20", name: "Memes", muted: false },
    ]),
  );
  // Everywhere except Memes.
  await fake.set_widget("settings.page", "scope.pick.servers", "Memes", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert.deepEqual(
    await fake.upload_file(OTHER, "photo.jpg", "image/jpeg", Array.from(JPEG), 30),
    "unchanged",
    `not in Memes`,
  );
  assert.notDeepEqual(await fake.upload_file(ROOM, "photo.jpg", "image/jpeg", Array.from(JPEG), 31), "unchanged");
  // The master switch.
  await fake.change({ enabled: false });
  assert.deepEqual(await fake.upload_file(ROOM, "photo.jpg", "image/jpeg", Array.from(JPEG), 32), "unchanged");
  await fake.change({ enabled: true, do_jpeg: false });
  await send(fake, ROOM, "photo.jpg", "image/jpeg", JPEG, 33);
  assert.deepEqual(must(fake.uploads[33].sent()), JPEG, `JPEG is off: it goes as it is`);
  assert.deepEqual(must(fake.uploads[33].finished).send, "original");
});

test("the_options_keep_what_they_say", async () => {
  const fake = await builder().start();
  await fake.change({ keep_orientation: false, trailing: false });
  await send(fake, ROOM, "photo.jpg", "image/jpeg", JPEG, 40);
  const out = sent(fake, 40);
  assert(!has(out, "Exif"), `no rotation either`);
  assert(has(out, "MOTIONPHOTO"), `what is after the picture stays when asked`);
});

test("a_large_picture_takes_many_steps_and_its_scan_comes_through_whole", async () => {
  const fake = await builder().start();
  const scan = Buffer.alloc(1_500_000);
  for (let i = 0; i < scan.length; i++) scan[i] = i % 1013 === 0 ? 0 : (i % 250) + 1;
  const file = Buffer.concat([
    Buffer.from([255, 216, 255, 254, 0, 10]),
    Buffer.from("secret!!"),
    Buffer.from([255, 218, 0, 4, 1, 2]),
    scan,
    Buffer.from([255, 217]),
  ]);
  const outcome = await fake.upload_file(ROOM, "big.jpg", "image/jpeg", file, 50);
  assert.deepEqual(outcome?.changed?.attachment?.hold, true);
  let ticks = 0;
  while (fake.uploads[50].finished == null) {
    await fake.tick("work");
    ticks += 1;
    assert(
      ticks < 100,
      `logs ${inspect(fake.logs)} faults ${inspect(fake.faults)} calls ${inspect(fake.methods().toReversed().slice(0, 8))}`,
    );
  }
  assert(
    ticks >= 3,
    `${ticks} ticks: it worked in slices: ${inspect(fake.called_with("uploads.read").map((r) => structuredClone(r.offset)))}`,
  );
  const out = sent(fake, 50);
  assert(!has(out, "secret!!"));
  assert.deepEqual(out.slice(size(out) - size(scan) - 2, size(out) - 2), scan);
  // Nothing the plugin asked took more than the host's piece.
  for (const read of fake.called_with("uploads.read")) {
    assert((asNumber(read.length) ?? 0) <= 524_288);
  }
});

test("the_button_the_menu_the_command_and_the_keybinds", async () => {
  const fake = await builder().start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general" });
  const button = (fake) => (fake.slots.composer == null ? null : stringify(fake.slots.composer)) ?? "";
  assert(
    includes(button(fake), "shield") &&
      includes(button(fake), "lose their hidden data") &&
      !includes(button(fake), "danger"),
    `${button(fake)}`,
  );
  await fake.click("composer", "toggle", "");
  assert(includes(button(fake), "danger") && includes(button(fake), "is off"), `${button(fake)}`);
  assert.deepEqual(await fake.upload_file(ROOM, "photo.jpg", "image/jpeg", Array.from(JPEG), 60), "unchanged");
  await fake.menu("toggle", "");
  assert(!includes(button(fake), "danger"));
  await fake.input({ kind: "keybind", action: "next_mode" });
  assert(includes(button(fake), "place they were taken"), `${button(fake)}`);
  await fake.menu("next_mode", "");
  assert(includes(button(fake), "asked about each"), `${button(fake)}`);
  const out = await fake.command("strip-image-metadata", { mode: "all", value: true });
  assert(includes(stringify(out), "All hidden data is removed"), `${out}`);
  await fake.change({ show_button: false });
  assert(isEmpty(button(fake)) || !includes(button(fake), "shield"));
});

test("the_page_counts_what_it_cleaned", async () => {
  const fake = await builder().start();
  await send(fake, ROOM, "photo.jpg", "image/jpeg", JPEG, 70);
  assert.deepEqual(fake.storage.stats?.pictures, 1);
  assert(must(asNumber(fake.storage.stats?.bytes)) > 500, `${fake.storage.stats}`);
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "pictures cleaned"), `${page}`);
  await fake.click("settings.page", "reset_stats", "");
  assert.deepEqual(fake.storage.stats?.pictures, 0);
  fake.keep_drawings("strip-image-metadata");
});

test("location_mode_removes_the_exif_pointer_and_the_coordinates", async () => {
  // Both fixtures have big-endian TIFF, IFD0 at offset 8, GPS IFD at 172.
  for (const [name, media, source] of [
    ["photo.jpg", "image/jpeg", JPEG],
    ["pic.webp", "image/webp", WEBP],
  ] as const) {
    const start = source.indexOf(Buffer.from([77, 77, 0, 42]));
    assert(start >= 0);
    const original = source.slice(start);
    const field = (data, key) => {
      const count = Buffer.from([data?.[8], data?.[9]]).readUInt16BE();
      const matchedValue7 = completeChunks(data.slice(10), 12)
        .slice(0, count)
        .find((e) => e.readUInt16BE() === key);
      return matchedValue7 == null ? null : Buffer.from(must(matchedValue7.slice(8, 12))).readUInt32BE();
    };
    const gps = must(field(original, 0x8825));
    const fake = await builder().setting("mode", "location").start();
    await send(fake, ROOM, name, media, source, 1);
    const cleaned = sent(fake, 1);
    const tiff = cleaned.slice(start);
    assert.deepEqual(field(tiff, 0x8825), null);
    assert.deepEqual(field(tiff, 0x0112), field(original, 0x0112));
    const count = Buffer.from([original[gps], original[gps + 1]]).readUInt16BE();
    assert(tiff.slice(gps, gps + 6 + 12 * count).every((b) => b === 0));
    for (const entry of completeChunks(original.slice(gps + 2), 12).slice(0, count)) {
      if ([2, 4].includes(Buffer.from(entry).readUInt16BE())) {
        const pos = Buffer.from(must(entry.slice(8))).readUInt32BE();
        assert(tiff.slice(pos, pos + 24).every((b) => b === 0));
      }
    }
  }
});

test("a_refused_write_or_finish_is_never_counted_as_a_cleaned_upload", async () => {
  for (const method of ["uploads.write", "uploads.finish"]) {
    const fake = await builder()
      .answer(method, () => denied("failed"))
      .start();
    await fake.upload_file(ROOM, "pic.webp", "image/webp", Array.from(WEBP), 3);
    for (const _ of range(0, 5)) {
      await fake.tick("work");
    }
    await fake.tick("said");
    assert(!isEmpty(fake.called_with(method)));
    assert(!fake.toasts.some((t) => t.startsWith("Removed")));
    assert(!Object.hasOwn(fake.storage, "stats"));
    if (method === "uploads.write") {
      assert(fake.called_with("uploads.finish").every((p) => p.send !== "replacement"));
    }
  }
});
