import type { Input } from "../../kit/input";
import * as fileBytes from "../../kit/markers";
import { readSheet, encode } from "../../kit/image";
import { register, type Answer, type Batch, type OverlaySet, type Row } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, post, putStored, removeStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";
import VARIANTS from "./sheets/variants.json" with { type: "text" };

export { VARIANTS };

/** Every variant, by source, in the page's order. */
export function catalogue() {
  const classic = [
    ["classic.neko", "Neko", "asset:oneko.gif"],
    ["classic.tora", "Tora", "asset:sheets/tora.png"],
    ["classic.dog", "Dog", "asset:sheets/dog.png"],
    ["classic.kuroneko", "Kuroneko", "asset:sheets/kuroneko.png"],
    ["custom", "Your own", "asset:sheets/custom.png"],
  ].map((item) => {
    const key = item[0];
    const name = item[1];
    const src = item[2];
    return Object.assign(new Variant(), {
      key,
      name,
      src,
      origin: [0, 0],
      source: "Classic",
    });
  });
  let out: [string, Variant[]][] = [["Classic", classic]];
  const index = h.json(VARIANTS) ?? undefined;
  for (const group of h.items(h.iter(h.as_array(index?.groups)))) {
    const title = h.as_str(group?.title) ?? "";
    const src = `asset:sheets/${h.as_str(group?.asset) ?? ""}.png`;
    const variants = h.collect(
      h.map(h.iter(h.as_array(group?.variants)), (variant) =>
        Object.assign(new Variant(), {
          key: h.as_str(variant?.key) ?? "",
          name: h.as_str(variant?.name) ?? "",
          src,
          origin: [h.integer(h.as_u64(variant?.at[0]) ?? 0), h.integer(h.as_u64(variant?.at[1]) ?? 0)],
          source: h.clone(title),
        }),
      ),
    );
    out = h.append(out, [title, variants]);
  }
  return out;
}

/** The atlas and the corner of the variant `key` (`group.name`). */
export function packed(key: string) {
  try {
    const index = h.requireValue(h.ok(h.json(VARIANTS)));
    for (const group of h.items(h.requireValue(h.as_array(index?.groups)))) {
      for (const variant of h.items(h.requireValue(h.as_array(group?.variants)))) {
        if (h.equal(variant?.key, key)) {
          const at = variant?.at;
          return [
            h.requireValue(h.as_str(group?.asset)),
            h.integer(h.requireValue(h.as_u64(at[0]))),
            h.integer(h.requireValue(h.as_u64(at[1]))),
          ];
        }
      }
    }
    return;
  } catch (error) {
    return h.propagate(error);
  }
}

/** oneko.js's tick: a frame runs once more than 100 ms passed, ten a second; Fps (CursorBuddy's Framerate) changes how many. */
export function tickMs(fps: number) {
  return 1000 / Math.trunc(h.clamp(fps, 1, 60));
}

/** oneko.js's `spriteSets`, as its `background-position` offsets in cells. */
export function sprites(name: string) {
  if (name === "idle") return [[-3, -3]];
  if (name === "alert") return [[-7, -3]];
  if (name === "scratchSelf")
    return [
      [-5, 0],
      [-6, 0],
      [-7, 0],
    ];
  if (name === "scratchWallN")
    return [
      [0, 0],
      [0, -1],
    ];
  if (name === "scratchWallS")
    return [
      [-7, -1],
      [-6, -2],
    ];
  if (name === "scratchWallE")
    return [
      [-2, -2],
      [-2, -3],
    ];
  if (name === "scratchWallW")
    return [
      [-4, 0],
      [-4, -1],
    ];
  if (name === "tired") return [[-3, -2]];
  if (name === "sleeping")
    return [
      [-2, 0],
      [-2, -1],
    ];
  if (name === "N")
    return [
      [-1, -2],
      [-1, -3],
    ];
  if (name === "NE")
    return [
      [0, -2],
      [0, -3],
    ];
  if (name === "E")
    return [
      [-3, 0],
      [-3, -1],
    ];
  if (name === "SE")
    return [
      [-5, -1],
      [-5, -2],
    ];
  if (name === "S")
    return [
      [-6, -3],
      [-7, -2],
    ];
  if (name === "SW")
    return [
      [-5, -3],
      [-6, -1],
    ];
  if (name === "W")
    return [
      [-4, -2],
      [-4, -3],
    ];
  if (name === "NW")
    return [
      [-1, 0],
      [-1, -1],
    ];
  return [[-3, -3]];
}

/** A sheet's size from its header: PNG's IHDR or GIF's logical screen. */
export function sheetSize(bytes: number[]) {
  try {
    if (h.starts_with(bytes, [137, 80, 78, 71, 13, 10, 26, 10]) && bytes.length >= 24) {
      const width = h.from_be_bytes(h.requireValue(h.ok(bytes.slice(16, 20))));
      const height = h.from_be_bytes(h.requireValue(h.ok(bytes.slice(20, 24))));
      return [width, height];
    }
    if (
      (h.starts_with(bytes, fileBytes.GIF87a) || h.starts_with(bytes, fileBytes.GIF89a)) &&
      bytes.length >= 10
    ) {
      const width = h.integer(h.from_le_bytes([bytes[6], bytes[7]]));
      const height = h.integer(h.from_le_bytes([bytes[8], bytes[9]]));
      return [width, height];
    }
    return;
  } catch (error) {
    return h.propagate(error);
  }
}

/** CursorBuddy's colours as `#rrggbb`, its white and black when unset. */
export function rgb(hex: string) {
  try {
    const nextHex = h.requireValue(uiLib.hex_colour(hex));
    const n = h.requireValue(h.ok(h.from_str_radix(nextHex.slice(1), 16)));
    return [Math.trunc(n >> 16), (n >> 8) & 255, n & 255];
  } catch (error) {
    return h.propagate(error);
  }
}

/** The variant's 256 x 128 sheet cut from its picture (PNG or GIF) at `origin`, recoloured as CursorBuddy's oneko.js does: every pure white pixel takes the fur colour, every pure black one the outline's. */
export function recoloured(bytes: number[], [left, top]: number[], fur: number[], outline: number[]) {
  try {
    const sheet = readSheet(new Uint8Array(bytes));
    const data = new Uint8Array(256 * 128 * 4);
    for (let y = 0; y < 128 && y + top < sheet.height; y++) {
      for (let x = 0; x < 256 && x + left < sheet.width; x++) {
        const i = 4 * ((y + top) * sheet.width + left + x),
          j = 4 * (y * 256 + x);
        const r = sheet.data[i],
          g = sheet.data[i + 1],
          b = sheet.data[i + 2];
        data.set(r === g && g === b && r === 255 ? fur : r === g && g === b && !r ? outline : [r, g, b], j);
        data[j + 3] = sheet.data[i + 3];
      }
    }
    return encode({
      data,
      width: 256,
      height: 128,
      channels: 4,
    });
  } catch (e) {
    h.log_warn("Sheet conversion failed: " + (e instanceof Error ? e.message : String(e)));
    return;
  }
}

export class Variant {
  key = "";
  name = "";

  /** The sheet's picture, as a widget names it: `asset:<path>`. */
  src = "";
  origin: any[] = [];

  /** Where it comes from, shown by the chosen one. */
  source = "";
}

export class Random {
  constructor(private seed: bigint = 1n) {}
  static create(seed: any) {
    return new Random(BigInt(seed) | 1n);
  }

  next() {
    let x = this.seed;
    x = BigInt.asUintN(64, x ^ (x << 13n));
    x ^= x >> 7n;
    this.seed = BigInt.asUintN(64, x ^ (x << 17n));
    return Number(this.seed >> 11n) / 2 ** 53;
  }
}

export class Neko {
  x = 0;
  y = 0;
  mouse_x = 0;
  mouse_y = 0;
  frame_count = 0;
  idle_time = 0;
  idle_animation: string | undefined = undefined;
  idle_animation_frame = 0;

  /** The sprite shown, as a cell offset. */
  sprite: any[] = [];
  speed = 0;
  random = new Random();

  static create(seed: any, speed: any) {
    return Object.assign(new Neko(), {
      x: 32.0,
      y: 32.0,
      mouse_x: 0.0,
      mouse_y: 0.0,
      frame_count: 0,
      idle_time: 0,
      idle_animation: undefined,
      idle_animation_frame: 0,
      sprite: [0, 0],
      speed,
      random: Random.create(seed),
    });
  }

  setSprite(name: string, frame: number) {
    const set = sprites(name);
    this.sprite = set[Math.trunc(frame % h.integer(set.length))];
  }

  resetIdleAnimation() {
    this.idle_animation = undefined;
    this.idle_animation_frame = 0;
  }

  idle(width: number, height: number) {
    this.idle_time += 1;
    if (
      this.idle_time > 10 &&
      Math.floor(this.random.next() * 200.0) === 0.0 &&
      this.idle_animation == null
    ) {
      let available = ["sleeping", "scratchSelf"];
      if (this.x < 32.0) {
        available = h.append(available, "scratchWallW");
      }
      if (this.y < 32.0) {
        available = h.append(available, "scratchWallN");
      }
      if (this.x > width - 32.0) {
        available = h.append(available, "scratchWallE");
      }
      if (this.y > height - 32.0) {
        available = h.append(available, "scratchWallS");
      }
      const pick = Math.trunc(Math.floor(this.random.next() * available.length));
      this.idle_animation = available[Math.min(pick, available.length - 1)];
    }
    const idle_animation = this.idle_animation;
    if (idle_animation != null && idle_animation === "sleeping") {
      if (this.idle_animation_frame < 8) {
        this.setSprite("tired", 0);
      } else {
        this.setSprite("sleeping", Math.trunc(this.idle_animation_frame / 4));
        if (this.idle_animation_frame > 192) {
          this.resetIdleAnimation();
        }
      }
    } else if (idle_animation != null) {
      this.setSprite(idle_animation, this.idle_animation_frame);
      if (this.idle_animation_frame > 9) {
        this.resetIdleAnimation();
      }
    } else {
      this.setSprite("idle", 0);
      return;
    }
    this.idle_animation_frame += 1;
  }

  /** oneko.js's `frame()`. */
  frame(width: number, height: number) {
    this.frame_count += 1;
    const diffX = this.x - this.mouse_x;
    const diffY = this.y - this.mouse_y;
    const distance = Math.sqrt(diffX * diffX + diffY * diffY);
    if (distance < this.speed || distance < 48.0) {
      this.idle(width, height);
      return;
    }
    this.idle_animation = undefined;
    this.idle_animation_frame = 0;
    if (this.idle_time > 1) {
      this.setSprite("alert", 0);
      this.idle_time = Math.min(this.idle_time, 7);
      this.idle_time -= 1;
      return;
    }
    let direction = "";
    if (diffY / distance > 0.5) {
      direction += "N";
    }
    if (diffY / distance < -0.5) {
      direction += "S";
    }
    if (diffX / distance > 0.5) {
      direction += "W";
    }
    if (diffX / distance < -0.5) {
      direction += "E";
    }
    const frame = this.frame_count;
    this.setSprite(direction, frame);
    this.x -= (diffX / distance) * this.speed;
    this.y -= (diffY / distance) * this.speed;
    this.x = Math.min(Math.max(this.x, 16.0), width - 16.0);
    this.y = Math.min(Math.max(this.y, 16.0), height - 16.0);
  }

  /** Asleep and nothing to wake it: the one state where nothing changes but the sleeping sprite every 400 ms. */
  asleep() {
    return this.idle_animation === "sleeping" && this.idle_animation_frame >= 8;
  }
}

export class Oneko {
  host = new Host();

  /** The sheet asset drawn, checked, and the sheet's corner in it. */
  sheet = "";
  origin: any[] = [];

  /** The source the page shows, once the person picked one. */
  group: string | undefined = undefined;
  search = "";
  neko: Neko | undefined = undefined;

  /** When the next tick is due; `undefined` before the first frame. */
  due_ms: number | undefined = undefined;

  /** The recoloured sheet Yapfast holds: what it was made from (sheet, corner, fur, outline) and its `held:<n>` name. */
  held: [string, string] | undefined = undefined;

  /** The recolouring asked for and not answered yet. */
  wanted: string | undefined = undefined;

  size() {
    return h.clamp(integerSetting(this.host, "size"), 16, 128);
  }

  speed() {
    return h.clamp(integerSetting(this.host, "speed"), 1, 100);
  }

  fps() {
    return h.clamp(integerSetting(this.host, "fps"), 1, 60);
  }

  pet() {
    return this.host.boolean("pet");
  }

  /** The variant chosen on the page, kept in storage. */
  chosen() {
    return h.otherwise(getStored(this.host, "picked"), () => "classic.neko");
  }

  /** The chosen sheet, recoloured when Fur Color or Outline Color is set. */
  chooseSheet() {
    this.baseSheet();
    this.recolour();
  }

  /** CursorBuddy's Fur Color and Outline Color: the sheet's variant is recoloured in the plugin and handed to Yapfast (`overlay.picture`); the asset itself is drawn when both are the original's white and black. */
  recolour() {
    const fur = rgb(this.host.string("fur_color")) ?? [255, 255, 255];
    const outline = rgb(this.host.string("outline_color")) ?? [0, 0, 0];
    if (h.equal(fur, [255, 255, 255]) && h.equal(outline, [0, 0, 0])) {
      this.wanted = undefined;
      return;
    }
    const madeFrom = `${this.sheet}|${this.origin[0]}|${this.origin[1]}|${h.format(fur, "?")}|${h.format(outline, "?")}`;
    const held = this.held;
    if (held != null) {
      const [from, image] = held;
      if (from === madeFrom) {
        this.sheet = image;
        this.origin = [0, 0];
        return;
      }
    }
    this.wanted = madeFrom;
    const sheet = this.sheet;
    const answer = this.host.ask(
      "assets.get",
      {
        name: sheet,
      },
      `sheet:${madeFrom}`,
    );
    if (answer != null) {
      this.handleReply(`sheet:${madeFrom}`, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const value = answer.ok;
    const madeFrom = h.strip_prefix(tag, "sheet:");
    if (madeFrom != null) {
      if (!h.equal(this.wanted, madeFrom)) return;
      const fur = rgb(this.host.string("fur_color")) ?? [255, 255, 255];
      const outline = rgb(this.host.string("outline_color")) ?? [0, 0, 0];
      const andThenResult = h.and_then(h.as_str(h.get(value, "bytes_base64")), h.base64_decode);
      if (andThenResult == null) return;
      const bytes = andThenResult;
      const parts = h.map(h.skip(h.split(madeFrom, "|"), 1), (n) => h.parse(n) ?? 0);
      const origin = [parts.next() ?? 0, parts.next() ?? 0];
      const recolouredResult = recoloured(bytes, origin, fur, outline);
      if (recolouredResult == null) {
        uiLib.toast("Couldn't recolour this sheet; showing its own colours");
        return;
      }
      const png = recolouredResult;
      const payload = {
        bytes_base64: h.base64_encode(png),
      };
      const nextTag = `held:${madeFrom}`;
      const nextAnswer = this.host.ask("overlay.picture", payload, nextTag);
      if (nextAnswer != null) {
        this.handleReply(nextTag, nextAnswer);
      }
    } else {
      const made_from = h.strip_prefix(tag, "held:");
      if (made_from != null) {
        const asStrResult = h.as_str(h.get(value, "image"));
        if (asStrResult == null) return;
        const image = asStrResult;
        this.held = [made_from, image];
        if (h.equal(this.wanted, made_from)) {
          this.wanted = undefined;
          this.sheet = image;
          this.origin = [0, 0];
          this.draw();
        }
      }
    }
  }

  baseSheet() {
    this.origin = [0, 0];
    const key = this.chosen();
    const packedResult = packed(key);
    if (packedResult != null) {
      const asset = packedResult[0];
      const x = packedResult[1];
      const y = packedResult[2];
      this.sheet = asset;
      this.origin = [x, y];
      return;
    }
    const variant = h.strip_prefix(key, "classic.") ?? key;
    this.sheet = (() => {
      const asStrResult = h.as_str(variant);
      if (asStrResult === "tora" || asStrResult === "dog" || asStrResult === "kuroneko") return variant;
      if (asStrResult === "custom") {
        let size;
        const askResult = this.host.ask(
          "assets.get",
          {
            name: "custom",
          },
          "custom",
        );
        if (askResult != null && h.has(askResult, "ok")) {
          const asset = askResult.ok;
          size = h.and_then(h.and_then(h.as_str(h.get(asset, "bytes_base64")), h.base64_decode), (bytes) =>
            sheetSize(bytes),
          );
        } else {
          size = undefined;
        }
        if (h.equal(size, [256, 128])) return "custom";
        uiLib.toast(
          `Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${
            h.map(size, (item) => {
              const [w, h42] = item;
              return `, and it is ${w} x ${h42}`;
            }) ?? ""
          }; showing the classic cat`,
        );
        return "neko";
      } else {
        return "neko";
      }
    })();
  }

  drawPage() {
    const groups = catalogue();
    const chosen = this.chosen();
    const found = h.find(
      h.flat_map(h.iter(groups), (item) => {
        const variants = item[1];
        return h.iter(variants);
      }),
      (variant) => h.equal(variant.key, chosen),
    );
    const chosenGroup = h.otherwise(
      h.map(
        groups.find((item) => {
          const variants = item[1];
          return h.any(h.iter(variants), (variant) => h.equal(variant.key, chosen));
        }),
        (item) => {
          const title = item[0];
          return h.clone(title);
        },
      ),
      () => "Classic",
    );
    const shownGroup = h.clone(this.group) ?? chosenGroup;
    const cell = (x: number, y: number) => [x * 32, y * 32, 32, 32];
    const crop = (variant: Variant, item: number[]) => {
      const [x, y] = item;
      const cellResult = cell(x, y);
      const cx = cellResult[0];
      const cy = cellResult[1];
      const w = cellResult[2];
      const h48 = cellResult[3];
      return [variant.origin[0] + cx, variant.origin[1] + cy, w, h48];
    };
    const tile = (variant: Variant) => ({
      kind: "tile",
      id: `pick.${variant.key}`,
      src: variant.src,
      text: variant.name,
      crop: crop(variant, [3, 3]),
      hover_crop: crop(variant, [3, 0]),
      pixelated: true,
      width: 80,
      selected: variant.key === chosen,
    });
    let rows: Row[] = [];
    {
      if (found != null) {
        rows = h.append(
          rows,
          uiLib.row([
            {
              kind: "image",
              src: found.src,
              crop: crop(found, [7, 3]),
              pixelated: true,
              width: 96,
              height: 96,
              text: found.name,
            },
            uiLib.heading(`Chosen: ${found.name}`),
            uiLib.muted(found.source),
          ]),
        );
      }
    }
    rows.push(
      uiLib.row([
        uiLib.setting(
          "Size",
          "Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",
          uiLib.number("size", "", this.size(), 16.0, 128.0, 8.0),
        ),
      ]),
    );
    rows.push(
      uiLib.row([
        uiLib.setting(
          "Speed",
          "Pixels a tick. 10 is the original (nekoSpeed).",
          uiLib.number("speed", "", this.speed(), 1.0, 100.0, 1.0),
        ),
      ]),
    );
    rows.push(
      uiLib.row([
        uiLib.setting(
          "Fps",
          "Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",
          uiLib.number("fps", "", this.fps(), 1.0, 60.0, 1.0),
        ),
      ]),
    );
    rows.push(
      uiLib.row([
        uiLib.color_setting(
          "Fur Color",
          "Fur hex color for Oneko",
          "colour.fur",
          this.host.string("fur_color"),
        ),
      ]),
    );
    rows.push(
      uiLib.row([
        uiLib.color_setting(
          "Outline Color",
          "Outline hex color for Oneko",
          "colour.outline",
          this.host.string("outline_color"),
        ),
      ]),
    );
    rows.push(
      uiLib.row([
        uiLib.switch_("pet", "Petting", "It can be petted: it takes clicks on itself.", this.pet()),
      ]),
    );
    const total = h.sum(
      h.map(h.iter(groups), (item) => {
        const variants = item[1];
        return h.len(variants);
      }),
    );
    rows.push(uiLib.row([uiLib.input("search", `Search ${total} sheets`, this.search)]));
    const search = this.search.trim().toLowerCase();
    const tiles = (nextRows: Row[], shown: Variant[]) => {
      for (const chunk of h.items(h.chunks(shown, 28))) {
        nextRows = h.append(
          nextRows,
          uiLib.row([
            uiLib.grid(
              7,
              h.map(h.iter(chunk), (variant) => tile(variant)),
            ),
          ]),
        );
      }
    };
    if (search.length === 0) {
      const titles = groups.map((item) => {
        const title = item[0];
        return h.as_str(title);
      });
      rows = h.append(
        rows,
        uiLib.row([
          {
            kind: "select",
            id: "group",
            options: titles,
            value: shownGroup,
          },
        ]),
      );
      const shown = h.collect(
        h.flat_map(
          h.filter(h.iter(groups), (item) => {
            const title = item[0];
            return h.equal(title, shownGroup);
          }),
          (item) => {
            const variants = item[1];
            return h.iter(variants);
          },
        ),
      );
      tiles(rows, shown);
    } else {
      let any = false;
      for (const item of h.items(groups)) {
        const [title, variants] = item;
        const shown = h.collect(
          h.filter(h.iter(variants), (variant) => h.contains(variant.name.toLowerCase(), search)),
        );
        if (shown.length !== 0) {
          any = true;
          rows.push(uiLib.row([uiLib.caption(title)]));
          tiles(rows, shown);
        }
      }
      if (!any) {
        rows.push(uiLib.row([uiLib.empty_state("search", "No sheet is called that", "Try another name.")]));
      }
    }
    rows.push(
      uiLib.row([
        uiLib.muted(
          "Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.",
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  draw() {
    const nextNeko = this.neko;
    if (nextNeko == null) return;
    const size = this.size();
    const fps = nextNeko.asleep() ? Math.max(Math.trunc(this.fps() / 2), 1) : this.fps();
    const sprite: NonNullable<OverlaySet["sprites"]>[number] = {
      id: "neko",
      image: this.sheet,
      x: nextNeko.x - size / 2.0,
      y: nextNeko.y - size / 2.0,
      width: size,
      height: size,
      crop: [
        h.integer(this.origin[0]) - nextNeko.sprite[0] * 32,
        h.integer(this.origin[1]) - nextNeko.sprite[1] * 32,
        32,
        32,
      ],
      clickable: this.pet(),
    };
    post("overlay.set", {
      sprites: [sprite],
      fps,
    });
  }

  activate() {
    this.host.load(manifest);
    for (const key of h.items(["size", "speed", "pet"])) {
      const filterResult = h.filter(getStored(this.host, key), (kept) => kept != null);
      if (filterResult != null) {
        const kept = filterResult;
        if (h.equal(this.host.setting(key), this.host.default_of(key))) {
          this.host.set(key, kept);
        }
        removeStored(this.host, key);
      }
    }
    this.chooseSheet();
    this.drawPage();
    const now = appNowMs();
    this.neko = Neko.create(now, this.speed());
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.chooseSheet();
      this.drawPage();
      const speed = this.speed();
      const nextNeko = this.neko;
      if (nextNeko != null) {
        nextNeko.speed = speed;
      }
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "overlay_frame") {
      const atMs = input.at_ms;
      const pointer = input.pointer;
      const width = input.width;
      const height = input.height;
      const tick = tickMs(this.fps());
      const nextNeko = this.neko;
      if (nextNeko == null) return;
      if (pointer != null) {
        const [x, y] = pointer;
        nextNeko.mouse_x = x;
        nextNeko.mouse_y = y;
      }
      let due = this.due_ms ?? atMs + tick;
      let ticks = 0;
      while (atMs >= due && ticks < 10) {
        nextNeko.frame(width, height);
        due += tick;
        ticks += 1;
      }
      if (atMs >= due) {
        due = atMs + tick;
      }
      this.due_ms = due;
      this.draw();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "group") {
        this.group = value;
      } else if (id === "size" || id === "speed" || id === "fps") {
        const number = h.decimal(value.trim());
        if (number != null) {
          this.host.set(id, Math.trunc(Math.round(number)));
          const speed = this.speed();
          const nextNeko = this.neko;
          if (nextNeko != null) {
            nextNeko.speed = speed;
          }
          this.draw();
        }
      } else if (id === "pet") {
        this.host.set("pet", value === "true");
        this.draw();
      } else if (id === "colour.fur" || id === "colour.outline") {
        const colour = uiLib.hex_colour(value);
        if (colour != null) {
          const key = id === "colour.fur" ? "fur_color" : "outline_color";
          this.host.set(key, colour);
          this.chooseSheet();
          this.draw();
        }
      } else if (id === "search") {
        this.search = value;
      } else {
        const key = h.strip_prefix(id, "pick.");
        if (key != null) {
          putStored(this.host, "picked", key);
          this.chooseSheet();
          this.draw();
        }
      }
      this.drawPage();
    } else if (input.kind === "overlay_click") {
      const nextNeko = this.neko;
      if (nextNeko != null) {
        nextNeko.resetIdleAnimation();
        nextNeko.idle_time = 0;
        nextNeko.setSprite("alert", 0);
      }
      this.draw();
    }
  }
}

const plugin = new Oneko();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
