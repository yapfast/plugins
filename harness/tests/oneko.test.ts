import {
  Builder,
  asArray,
  asNumber,
  asObject,
  asString,
  base64,
  folder as folderOf,
  includes,
  intBytes,
  isEmpty,
  must,
  occurrences,
  ok,
  range,
  root,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import { decode } from "fast-png";
import { GifReader } from "omggif";
import assert from "node:assert/strict";
import fs from "node:fs";
import paths from "node:path";
import { inspect } from "node:util";
// Oneko in the helper: the original sheet, oneko.js's start, alert, run at
// 10 px a tick and 10 frames a second, and its idle.
async function frame(fake: Fake, at, pointer) {
  await fake.input({ kind: "overlay_frame", at_ms: at, pointer: [pointer[0], pointer[1]], width: 1240, height: 800 });
  return fake.last("overlay.set");
}

test("the_cat_is_oneko_js", async () => {
  const fake = await new Builder("oneko").start();
  const first = fake.last("overlay.set");
  const sprite = first.sprites?.[0];
  assert.deepEqual(sprite.image, "neko");
  assert.deepEqual([asNumber(sprite.x), asNumber(sprite.y)], [16.0, 16.0], `at 32,32 like oneko.js`);
  assert.deepEqual(sprite.crop, [0, 0, 32, 32], `the sheet's first cell until the first tick, as oneko.js`);
  assert.deepEqual(first.fps, 10);
  // Idle long enough to be startled first, then it runs right.
  let at = 0;
  for (const _ of range(0, 4)) {
    await frame(fake, at, [20, 20]);
    at += 100;
  }
  const alert = await frame(fake, at, [600, 32]);
  assert.deepEqual(alert.sprites?.[0]?.crop, [224, 96, 32, 32], `alert`);
  let last = alert;
  for (const _ of range(0, 8)) {
    at += 100;
    last = await frame(fake, at, [600, 32]);
  }
  const x = must(asNumber(last.sprites?.[0]?.x));
  at += 100;
  const next = await frame(fake, at, [600, 32]);
  assert.deepEqual(must(asNumber(next.sprites?.[0]?.x)), x + 10.0, `nekoSpeed a tick`);
  const crop = structuredClone(next.sprites?.[0]?.crop);
  assert(Bun.deepEquals(crop, [96, 0, 32, 32]) || Bun.deepEquals(crop, [96, 32, 32, 32]), `running east: ${crop}`);
  fake.keep_drawings("oneko");
  fake.assert_clean();
});

// The pointer path the recording and the browser comparison share.
function script(tick) {
  return tick < 6 ? [20, 20] : [330, 240];
}

// The real module, frame by frame along the script, written out for the
// recording and for scripts/oneko-compare.mjs, which runs oneko.js on the
// same path and the same random numbers.
test("a_recorded_run_chases_then_sleeps", async () => {
  const fake = await new Builder("oneko").answer("app.now", () => ok(1_767_225_600_056)).start();
  const frames: any[] = [];
  for (const tick of range(0, 100 + 1)) {
    const [x, y] = script(tick);
    const set = await frame(fake, tick * 100, [x, y]);
    const sprite = set.sprites?.[0];
    frames.push({ tick: tick, pointer: [x, y], x: sprite.x, y: sprite.y, crop: sprite.crop, fps: set.fps });
  }
  const sleeping = frames.filter(
    (f) => Bun.deepEquals(f.crop, [64, 0, 32, 32]) || Bun.deepEquals(f.crop, [64, 32, 32, 32]),
  ).length;
  assert(sleeping > 20, `it falls asleep: ${sleeping} sleeping frames`);
  const out = paths.join(root(), "harness/out");
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(
    paths.join(out, "oneko-sequence.json"),
    must(JSON.stringify({ seed: 1_767_225_600_056, frames: frames }, null, 2)),
  );
});

// oneko.js's sprite map: every cell any state reads, as (column, row).
const CELLS = [
  [3, 3],
  [7, 3],
  [5, 0],
  [6, 0],
  [7, 0],
  [0, 0],
  [0, 1],
  [7, 1],
  [6, 2],
  [2, 2],
  [2, 3],
  [4, 0],
  [4, 1],
  [3, 2],
  [2, 0],
  [2, 1],
  [1, 2],
  [1, 3],
  [0, 2],
  [0, 3],
  [3, 0],
  [3, 1],
  [5, 1],
  [5, 2],
  [6, 3],
  [7, 2],
  [5, 3],
  [6, 1],
  [4, 2],
  [4, 3],
  [1, 0],
  [1, 1],
];
// Every sheet the package carries, alone or packed in an atlas, is 256 x
// 128 and has a drawing in every cell the sprite map reads.
test("every_variant_fills_every_frame", async () => {
  const folder = folderOf("oneko");
  const manifest = must(JSON.parse(String(must(fs.readFileSync(paths.join(folder, "yapfast-plugin.json"))))));
  const index = must(JSON.parse(String(must(fs.readFileSync(paths.join(folder, "sheets/variants.json"))))));
  let checked = 0;
  for (const [name, path] of Object.entries<string>(must(asObject(manifest.assets)))) {
    if (name.startsWith("tiles-")) {
      continue;
    }
    const bytes = fs.readFileSync(paths.join(folder, must(asString(path))));
    const image = path.endsWith(".gif") ? new GifReader(bytes) : decode(bytes);
    const { width, height } = image;
    const pixels = Buffer.alloc(width * height * 4);
    if ("data" in image) {
      assert.equal(image.channels, 4);
      pixels.set(image.data);
    } else image.decodeAndBlitFrameRGBA(0, pixels);
    const corners: [string, number, number][] = (() => {
      const matchValue = must(asArray(index.groups)).find((g) => g.asset === asString(name));
      if (matchValue != null) {
        const group = matchValue;
        return must(asArray(group.variants)).map((v) => [
          must(asString(v.key)),
          must(asNumber(v.at?.[0])),
          must(asNumber(v.at?.[1])),
        ]);
      } else {
        {
          assert.deepEqual([width, height], [256, 128], `${name}`);
          return [[structuredClone(name), 0, 0]];
        }
      }
    })();
    for (const [variant, ox, oy] of corners) {
      assert(ox + 256 <= width && oy + 128 <= height, `${variant} is inside its atlas`);
      for (const [column, row] of CELLS) {
        const opaque = range(0, 32)
          .flatMap((y) => range(0, 32).map((x) => [x, y]))
          .filter(([x, y]) => pixels[((oy + row * 32 + y) * width + ox + column * 32 + x) * 4 + 3] > 0).length;
        assert(opaque > 30, `${variant}: cell (${column}, ${row}) is empty (${opaque} pixels)`);
      }
      checked += 1;
    }
  }
  assert.deepEqual(checked, 67, `4 classic, your own, and 62 packed`);
});

test("a_packed_variant_is_drawn_from_its_atlas", async () => {
  const fake = await new Builder("oneko").stored("picked", "nekots.tabby").start();
  const sprite = structuredClone(fake.last("overlay.set").sprites?.[0]);
  assert.deepEqual(sprite.image, "atlas-nekots");
  const index = must(JSON.parse(String(must(fs.readFileSync(paths.join(folderOf("oneko"), "sheets/variants.json"))))));
  const tabby = must(
    must(asArray(index.groups))
      .flatMap((g) => structuredClone(must(asArray(g.variants))))
      .find((v) => v.key === "nekots.tabby"),
  );
  // The first frame shows the sheet's first cell, at the variant's corner.
  assert.deepEqual(sprite.crop, [tabby.at?.[0], tabby.at?.[1], 32, 32]);
});

test("the_variant_setting_picks_the_sheet_and_a_wrong_custom_falls_back", async () => {
  let fake = await new Builder("oneko").stored("picked", "classic.tora").start();
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.image, "tora");
  fake = await new Builder("oneko").stored("picked", "unix.sakura").start();
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.image, "atlas-unix");
  fake = await new Builder("oneko")
    .stored("picked", "custom")
    .answer("assets.get", () =>
      ok({
        name: "custom",
        kind: "png",
        bytes: 24,
        bytes_base64: base64(
          [
            Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
            [0, 0, 0, 13],
            Buffer.from("IHDR", "latin1"),
            intBytes(64, 4, false),
            intBytes(64, 4, false),
          ].flatMap((x) => Array.from(x)),
        ),
      }),
    )
    .start();
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.image, "neko");
  assert(includes(fake.toasts[0], "it is 64 x 64"), `${inspect(fake.toasts)}`);
  fake = await new Builder("oneko")
    .stored("picked", "custom")
    .answer("assets.get", () =>
      ok({
        name: "custom",
        kind: "png",
        bytes: 24,
        bytes_base64: base64(
          [
            Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
            [0, 0, 0, 13],
            Buffer.from("IHDR", "latin1"),
            intBytes(256, 4, false),
            intBytes(128, 4, false),
          ].flatMap((x) => Array.from(x)),
        ),
      }),
    )
    .start();
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.image, "custom");
});

// The settings page's picker: tiles by source, a pick changes the cat at
// once and is kept, a search lists matches across sources.
test("the_picker_picks", async () => {
  const fake = await new Builder("oneko").start();
  const page = structuredClone(fake.slots["settings.page"]);
  const text = words(page);
  assert(includes(text, "Chosen: Neko") && includes(text, "Your own"), `${text}`);
  // Every tile is a pixel-sharp crop of its sheet's sitting frame, with the
  // run frame on hover; the chosen one is ringed.
  const tiles = occurrences(stringify(page), '"kind":"tile"').map(() => null);
  assert.deepEqual(size(tiles), 5, `Classic's five`);
  const page_text = stringify(page);
  assert(
    includes(page_text, '"crop":[96,96,32,32]') &&
      includes(page_text, '"hover_crop":[96,0,32,32]') &&
      includes(page_text, '"pixelated":true'),
  );
  assert(includes(page_text, '"selected":true'));
  fake.keep_drawings("oneko-picker-classic");
  await fake.set_widget("settings.page", "group", "neko-ts", "");
  assert(includes(words(fake.slots["settings.page"]), "Tabby"));
  assert.deepEqual(occurrences(stringify(fake.slots["settings.page"]), '"kind":"tile"').length, 35);
  await fake.click("settings.page", "pick.nekots.tabby", "");
  assert.deepEqual(fake.storage.picked, "nekots.tabby");
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.image, "atlas-nekots");
  assert(includes(words(fake.slots["settings.page"]), "Chosen: Tabby"));
  fake.keep_drawings("oneko-picker-nekots");
  await fake.set_widget("settings.page", "group", "oneko_db", "");
  await fake.click("settings.page", "pick.onekodb.ghost", "");
  assert(includes(words(fake.slots["settings.page"]), "Chosen: Ghost"));
  fake.keep_drawings("oneko-picker-onekodb");
  await fake.set_widget("settings.page", "search", "lucy", "");
  const found = stringify(fake.slots["settings.page"]);
  assert.deepEqual(occurrences(found, '"kind":"tile"').length, 2, `neko-ts's and oneko_db's Lucy`);
  fake.assert_clean();
});

// The picker walked through by the real module, step by step, for the
// picker video: each step's page and where the cat's sheet is.
test("a_recorded_walk_through_the_picker", async () => {
  const fake = await new Builder("oneko").start();
  const steps = [
    ["", ""],
    ["pick", "classic.tora"],
    ["group", "Unix oneko"],
    ["pick", "unix.sakura"],
    ["group", "spicetify-oneko"],
    ["pick", "spicetify.vaporwave"],
    ["group", "neko-ts"],
    ["pick", "nekots.rainbow"],
    ["group", "oneko_db"],
    ["pick", "onekodb.eevee"],
    ["search", "lucy"],
    ["pick", "nekots.lucy"],
  ];
  const out: any[] = [];
  for (const [what, value] of steps) {
    {
      const matchValue = what;
      if (matchValue === "pick") {
        await fake.click("settings.page", `pick.${value}`, "");
        assert.equal(fake.storage.picked, value);
      } else if (matchValue === "group") {
        await fake.set_widget("settings.page", "group", value, "");
      } else if (matchValue === "search") {
        await fake.set_widget("settings.page", "search", value, "");
      } else {
        {
        }
      }
    }
    const cat = structuredClone(fake.last("overlay.set").sprites?.[0]);
    out.push({ step: what, value: value, page: fake.slots["settings.page"], image: cat.image, crop: cat.crop });
  }
  const folder = paths.join(root(), "harness/out");
  fs.mkdirSync(folder, { recursive: true });
  const path = paths.join(folder, "oneko-picker-walk.json");
  fs.writeFileSync(path, must(JSON.stringify(out, null, 2)));
});

test("the_page_has_size_speed_and_petting", async () => {
  const fake = await new Builder("oneko").start();
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Size") && includes(page, "Speed") && includes(page, "Petting"), `${page}`);
  await fake.set_widget("settings.page", "size", "64", "");
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.width, 64.0);
  await fake.set_widget("settings.page", "pet", "true", "");
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.clickable, true);
});

test("fps_sets_the_ticks_a_second", async () => {
  const fake = await new Builder("oneko").setting("fps", 20).start();
  assert.deepEqual(fake.last("overlay.set").fps, 20);
  // Startled, then running: 20 ticks a second move it twice as far in a second.
  let at = 0;
  for (const _ of range(0, 8)) {
    await frame(fake, at, [20, 20]);
    at += 50;
  }
  await frame(fake, at, [900, 32]);
  for (const _ of range(0, 12)) {
    at += 50;
    await frame(fake, at, [900, 32]);
  }
  const x = must(asNumber(fake.last("overlay.set").sprites?.[0]?.x));
  for (const _ of range(0, 20)) {
    at += 50;
    await frame(fake, at, [900, 32]);
  }
  assert.deepEqual(
    must(asNumber(fake.last("overlay.set").sprites?.[0]?.x)),
    x + 200.0,
    `20 ticks of 10 px in a second`,
  );
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"id":"fps"') && includes(page, "Framerate of your buddy"), `${page}`);
  fake.assert_clean();
});

test("fur_and_outline_recolour_the_sheet", async () => {
  const folder = folderOf("oneko");
  const fake = await new Builder("oneko")
    .answer("assets.get", (payload) => {
      const name = must(asString(payload?.name));
      const path = name === "neko" ? "oneko.gif" : `sheets/${name}.png`;
      const bytes = must(fs.readFileSync(paths.join(folder, path)));
      return ok({ name: name, bytes_base64: base64(bytes) });
    })
    .answer("overlay.picture", () => ok({ image: "held:1" }))
    .start();
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.image, "neko", `white and black: the asset itself`);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"color"') && includes(page, "Fur Color") && includes(page, "Outline Color"), `${page}`);
  await fake.set_widget("settings.page", "colour.fur", "#ff8800", "");
  await fake.wait_for("the recoloured sprite", (f) => {
    return f.calls.some((c) => c.method === "overlay.set" && c.payload.sprites?.[0]?.image === "held:1");
  });
  assert.deepEqual(fake.last("settings.set"), { key: "fur_color", value: "#ff8800" });
  assert(!isEmpty(fake.called_with("overlay.picture")), `the recoloured sheet is handed over`);
  const sprite = fake.last("overlay.set").sprites?.[0];
  assert.deepEqual(sprite.image, "held:1");
  await fake.set_widget("settings.page", "colour.outline", "#12", "");
  assert.deepEqual(size(fake.called_with("settings.set")), 1, `a half-typed colour isn't saved`);
  fake.keep_drawings("oneko-colours");
  fake.assert_clean();
});

test("an_old_stored_size_moves_into_the_setting", async () => {
  const fake = await new Builder("oneko").stored("size", 64).start();
  assert.deepEqual(fake.last("settings.set"), { key: "size", value: 64 });
  assert(fake.storage.size == null, `the stored copy is dropped`);
  assert.deepEqual(fake.last("overlay.set").sprites?.[0]?.width, 64.0);
  fake.assert_clean();
});
