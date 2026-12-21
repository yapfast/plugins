import type { Input } from "../../kit/input";
import { GIF87a, GIF89a } from "../../kit/markers";
import { readSheet, encode } from "../../kit/image";
import { register, post, type Answer, type Batch, type OverlaySet, type Row } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  base64_encode as base64Encode,
  chunks,
  clamp,
  decimal,
  equal as deepEqual,
  filter as filterValue,
  format,
  from_be_bytes as fromBeBytes,
  from_le_bytes as fromLeBytes,
  from_str_radix as fromStrRadix,
  get as getField,
  has as hasField,
  integer,
  json,
  log_warn as logWarn,
  ok as success,
  parse as parseInteger,
  starts_with as startsWith,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import * as ui from "../../kit/ui";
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
  const out: [string, Variant[]][] = [["Classic", classic]];
  const index = json(VARIANTS) ?? undefined;
  for (const group of asArray(index?.groups) ?? []) {
    const title = asString(group?.title) ?? "";
    const src = `asset:sheets/${asString(group?.asset) ?? ""}.png`;
    const variants = (asArray(group?.variants) ?? []).map((variant) =>
      Object.assign(new Variant(), {
        key: asString(variant?.key) ?? "",
        name: asString(variant?.name) ?? "",
        src,
        origin: [integer(asUnsigned(variant?.at[0]) ?? 0), integer(asUnsigned(variant?.at[1]) ?? 0)],
        source: title,
      }),
    );
    out.push([title, variants]);
  }
  return out;
}

/** The atlas and the corner of the variant `key` (`group.name`). */
export function packed(key: string): [string, number, number] | undefined {
  const index = success(json(VARIANTS));
  if (index == null) return;
  const groups = asArray(index?.groups);
  if (groups == null) return;
  for (const group of groups) {
    const variants = asArray(group?.variants);
    if (variants == null) return;
    for (const variant of variants) {
      if (variant?.key === key) {
        const at = variant?.at;
        const asset = asString(group?.asset);
        if (asset == null) return;
        const x = asUnsigned(at[0]);
        if (x == null) return;
        const y = asUnsigned(at[1]);
        if (y == null) return;
        return [asset, integer(x), integer(y)];
      }
    }
  }
  return;
}

/** oneko.js's tick: a frame runs once more than 100 ms passed, ten a second; Fps (CursorBuddy's Framerate) changes how many. */
export function tickMs(fps: number) {
  return 1000 / Math.trunc(clamp(fps, 1, 60));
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
export function sheetSize(bytes: number[] | Uint8Array) {
  if (startsWith(bytes, [137, 80, 78, 71, 13, 10, 26, 10]) && bytes.length >= 24) {
    const width = fromBeBytes(bytes.slice(16, 20));
    const height = fromBeBytes(bytes.slice(20, 24));
    return [width, height];
  }
  if ((startsWith(bytes, GIF87a) || startsWith(bytes, GIF89a)) && bytes.length >= 10) {
    const width = integer(fromLeBytes([bytes[6], bytes[7]]));
    const height = integer(fromLeBytes([bytes[8], bytes[9]]));
    return [width, height];
  }
  return;
}

/** CursorBuddy's colours as `#rrggbb`, its white and black when unset. */
export function rgb(hex: string) {
  const nextHex = ui.hex_colour(hex);
  if (nextHex == null) return;
  const n = fromStrRadix(nextHex.slice(1), 16);
  if (n == null) return;
  return [Math.trunc(n >> 16), (n >> 8) & 255, n & 255];
}

/** The variant's 256 x 128 sheet cut from its picture (PNG or GIF) at `origin`, recoloured as CursorBuddy's oneko.js does: every pure white pixel takes the fur colour, every pure black one the outline's. */
export function recoloured(
  bytes: number[] | Uint8Array,
  [left, top]: number[],
  fur: number[],
  outline: number[],
) {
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
    logWarn("Sheet conversion failed: " + (e instanceof Error ? e.message : String(e)));
    return;
  }
}

export class Variant {
  key = "";
  name = "";

  /** The sheet's picture, as a widget names it: `asset:<path>`. */
  src = "";
  origin: number[] = [];

  /** Where it comes from, shown by the chosen one. */
  source = "";
}

export class Random {
  constructor(private seed: bigint = 1n) {}
  static create(seed: number) {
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
  sprite: number[] = [];
  speed = 0;
  random = new Random();
  static create(seed: number, speed: number) {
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
    this.sprite = set[Math.trunc(frame % integer(set.length))];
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
      const available = ["sleeping", "scratchSelf"];
      if (this.x < 32.0) {
        available.push("scratchWallW");
      }
      if (this.y < 32.0) {
        available.push("scratchWallN");
      }
      if (this.x > width - 32.0) {
        available.push("scratchWallE");
      }
      if (this.y > height - 32.0) {
        available.push("scratchWallS");
      }
      const pick = Math.trunc(Math.floor(this.random.next() * available.length));
      this.idle_animation = available[Math.min(pick, available.length - 1)];
    }
    const idleAnimation = this.idle_animation;
    if (idleAnimation != null && idleAnimation === "sleeping") {
      if (this.idle_animation_frame < 8) {
        this.setSprite("tired", 0);
      } else {
        this.setSprite("sleeping", Math.trunc(this.idle_animation_frame / 4));
        if (this.idle_animation_frame > 192) {
          this.resetIdleAnimation();
        }
      }
    } else if (idleAnimation != null) {
      this.setSprite(idleAnimation, this.idle_animation_frame);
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
const host = new Host();

/** The sheet asset drawn, checked, and the sheet's corner in it. */
let currentSheet = "";
let currentOrigin: number[] = [];

/** The source the page shows, once the person picked one. */
let currentGroup: string | undefined = undefined;
let currentSearch = "";
let neko: Neko | undefined = undefined;

/** When the next tick is due; `undefined` before the first frame. */
let dueMs: number | undefined = undefined;

/** The recoloured sheet Yapfast holds: what it was made from (sheet, corner, fur, outline) and its `held:<n>` name. */
let currentHeld: [string, string] | undefined = undefined;

/** The recolouring asked for and not answered yet. */
let wanted: string | undefined = undefined;

function catSize() {
  return clamp(integerSetting(host, "size"), 16, 128);
}

function catSpeed() {
  return clamp(integerSetting(host, "speed"), 1, 100);
}

function frameRate() {
  return clamp(integerSetting(host, "fps"), 1, 60);
}

function pet() {
  return host.boolean("pet");
}

/** The variant chosen on the page, kept in storage. */
function selectedVariant() {
  return getStored(host, "picked") ?? "classic.neko";
}

/** The chosen sheet, recoloured when Fur Color or Outline Color is set. */
function chooseSheet() {
  baseSheet();
  recolour();
}

/** CursorBuddy's Fur Color and Outline Color: the sheet's variant is recoloured in the plugin and handed to Yapfast (`overlay.picture`); the asset itself is drawn when both are the original's white and black. */
function recolour() {
  const fur = rgb(host.string("fur_color")) ?? [255, 255, 255];
  const outline = rgb(host.string("outline_color")) ?? [0, 0, 0];
  if (deepEqual(fur, [255, 255, 255]) && deepEqual(outline, [0, 0, 0])) {
    wanted = undefined;
    return;
  }
  const madeFrom = `${currentSheet}|${currentOrigin[0]}|${currentOrigin[1]}|${format(fur, "?")}|${format(outline, "?")}`;
  const held = currentHeld;
  if (held != null) {
    const [from, image] = held;
    if (from === madeFrom) {
      currentSheet = image;
      currentOrigin = [0, 0];
      return;
    }
  }
  wanted = madeFrom;
  const sheet = currentSheet;
  const answer = host.ask(
    "assets.get",
    {
      name: sheet,
    },
    `sheet:${madeFrom}`,
  );
  if (answer != null) {
    handleReply(`sheet:${madeFrom}`, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (!hasField(answer, "ok")) return;
  const value = answer.ok;
  const madeFrom = stripPrefix(tag, "sheet:");
  if (madeFrom != null) {
    if (!deepEqual(wanted, madeFrom)) return;
    const fur = rgb(host.string("fur_color")) ?? [255, 255, 255];
    const outline = rgb(host.string("outline_color")) ?? [0, 0, 0];
    const match = andThen(asString(getField(value, "bytes_base64")), base64Decode);
    if (match == null) return;
    const bytes = match;
    const parts = String(madeFrom)
      .split("|")
      .slice(1)
      .map((n) => parseInteger(n) ?? 0);
    const origin = [parts[0] ?? 0, parts[1] ?? 0];
    const recolouredValue = recoloured(bytes, origin, fur, outline);
    if (recolouredValue == null) {
      ui.toast("Couldn't recolour this sheet; showing its own colours");
      return;
    }
    const png = recolouredValue;
    const payload = {
      bytes_base64: base64Encode(png),
    };
    const nextTag = `held:${madeFrom}`;
    const nextAnswer = host.ask("overlay.picture", payload, nextTag);
    if (nextAnswer != null) {
      handleReply(nextTag, nextAnswer);
    }
  } else {
    const made_from = stripPrefix(tag, "held:");
    if (made_from != null) {
      const text = asString(getField(value, "image"));
      if (text == null) return;
      const image = text;
      currentHeld = [made_from, image];
      if (deepEqual(wanted, made_from)) {
        wanted = undefined;
        currentSheet = image;
        currentOrigin = [0, 0];
        draw();
      }
    }
  }
}

function baseSheet() {
  currentOrigin = [0, 0];
  const key = selectedVariant();
  const packedValue = packed(key);
  if (packedValue != null) {
    const asset = packedValue[0];
    const x = packedValue[1];
    const y = packedValue[2];
    currentSheet = asset;
    currentOrigin = [x, y];
    return;
  }
  const variant = stripPrefix(key, "classic.") ?? key;
  currentSheet = classicSheet(variant);
}

function classicSheet(variant: string) {
  if (["tora", "dog", "kuroneko"].includes(variant)) return variant;
  if (variant !== "custom") return "neko";
  const reply = host.ask(
    "assets.get",
    {
      name: "custom",
    },
    "custom",
  );
  const data = hasField(reply, "ok") ? asString(getField(reply.ok, "bytes_base64")) : undefined;
  const bytes = data == null ? undefined : base64Decode(data);
  const size = bytes && sheetSize(bytes);
  if (size?.[0] === 256 && size[1] === 128) return "custom";
  const dimensions = size ? `, and it is ${size[0]} x ${size[1]}` : "";
  ui.toast(
    `Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${dimensions}; showing the classic cat`,
  );
  return "neko";
}

function drawPage() {
  const groups = catalogue();
  const chosen = selectedVariant();
  const selected = groups.find(([, variants]) => variants.some((variant) => variant.key === chosen));
  const found = selected?.[1].find((variant) => variant.key === chosen);
  const chosenGroup = selected?.[0] ?? "Classic";
  const shownGroup = currentGroup ?? chosenGroup;
  const cell = (x: number, y: number) => [x * 32, y * 32, 32, 32];
  const crop = (variant: Variant, item: number[]): [number, number, number, number] => {
    const [x, y] = item;
    const cellValue = cell(x, y);
    const cx = cellValue[0];
    const cy = cellValue[1];
    const w = cellValue[2];
    const height = cellValue[3];
    return [variant.origin[0] + cx, variant.origin[1] + cy, w, height];
  };
  const tile = (variant: Variant) => ({
    kind: "tile" as const,
    id: `pick.${variant.key}`,
    src: variant.src,
    text: variant.name,
    crop: crop(variant, [3, 3]),
    hover_crop: crop(variant, [3, 0]),
    pixelated: true,
    width: 80,
    selected: variant.key === chosen,
  });
  const rows: Row[] = [];
  {
    if (found != null) {
      rows.push(
        ui.row([
          {
            kind: "image",
            src: found.src,
            crop: crop(found, [7, 3]),
            pixelated: true,
            width: 96,
            height: 96,
            text: found.name,
          },
          ui.heading(`Chosen: ${found.name}`),
          ui.muted(found.source),
        ]),
      );
    }
  }
  rows.push(
    ui.row([
      ui.setting(
        "Size",
        "Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",
        ui.number("size", "", catSize(), 16.0, 128.0, 8.0),
      ),
    ]),
  );
  rows.push(
    ui.row([
      ui.setting(
        "Speed",
        "Pixels a tick. 10 is the original (nekoSpeed).",
        ui.number("speed", "", catSpeed(), 1.0, 100.0, 1.0),
      ),
    ]),
  );
  rows.push(
    ui.row([
      ui.setting(
        "Fps",
        "Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",
        ui.number("fps", "", frameRate(), 1.0, 60.0, 1.0),
      ),
    ]),
  );
  rows.push(
    ui.row([
      ui.color_setting("Fur Color", "Fur hex color for Oneko", "colour.fur", host.string("fur_color")),
    ]),
  );
  rows.push(
    ui.row([
      ui.color_setting(
        "Outline Color",
        "Outline hex color for Oneko",
        "colour.outline",
        host.string("outline_color"),
      ),
    ]),
  );
  rows.push(ui.row([ui.switch_("pet", "Petting", "It can be petted: it takes clicks on itself.", pet())]));
  const total = groups
    .map((item) => {
      const variants = item[1];
      return variants.length;
    })
    .reduce((sum, n) => sum + n, 0);
  rows.push(ui.row([ui.input("search", `Search ${total} sheets`, currentSearch)]));
  const search = currentSearch.trim().toLowerCase();
  const tiles = (nextRows: Row[], shown: Variant[]) => {
    for (const chunk of chunks(shown, 28)) {
      nextRows.push(
        ui.row([
          ui.grid(
            7,
            chunk.map((variant: Variant) => tile(variant)),
          ),
        ]),
      );
    }
  };
  if (search.length === 0) {
    const titles = groups.map((item) => {
      const title = item[0];
      return asString(title);
    });
    rows.push(
      ui.row([
        {
          kind: "select",
          id: "group",
          options: titles,
          value: shownGroup,
        },
      ]),
    );
    const shown = groups
      .filter((item) => {
        const title = item[0];
        return title === shownGroup;
      })
      .flatMap((item) => {
        const variants = item[1];
        return variants;
      });
    tiles(rows, shown);
  } else {
    let any = false;
    for (const [title, variants] of groups) {
      const shown = variants.filter((variant) => variant.name.toLowerCase().includes(search));
      if (shown.length !== 0) {
        any = true;
        rows.push(ui.row([ui.caption(title)]));
        tiles(rows, shown);
      }
    }
    if (!any) {
      rows.push(ui.row([ui.empty_state("search", "No sheet is called that", "Try another name.")]));
    }
  }
  rows.push(
    ui.row([
      ui.muted(
        "Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.",
      ),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function draw() {
  const nextNeko = neko;
  if (nextNeko == null) return;
  const size = catSize();
  const fps = nextNeko.asleep() ? Math.max(Math.trunc(frameRate() / 2), 1) : frameRate();
  const sprite: NonNullable<OverlaySet["sprites"]>[number] = {
    id: "neko",
    image: currentSheet,
    x: nextNeko.x - size / 2.0,
    y: nextNeko.y - size / 2.0,
    width: size,
    height: size,
    crop: [
      integer(currentOrigin[0]) - nextNeko.sprite[0] * 32,
      integer(currentOrigin[1]) - nextNeko.sprite[1] * 32,
      32,
      32,
    ],
    clickable: pet(),
  };
  post("overlay.set", {
    sprites: [sprite],
    fps,
  });
}

function activate(): undefined {
  host.load(manifest);
  for (const key of ["size", "speed", "pet"]) {
    const kept = filterValue(getStored(host, key), (kept) => kept != null);
    if (kept != null) {
      if (deepEqual(host.setting(key), host.default_of(key))) {
        host.set(key, kept);
      }
      removeStored(host, key);
    }
  }
  chooseSheet();
  drawPage();
  const now = appNowMs();
  neko = Neko.create(now, catSpeed());
  draw();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    chooseSheet();
    drawPage();
    const speed = catSpeed();
    const nextNeko = neko;
    if (nextNeko != null) {
      nextNeko.speed = speed;
    }
    draw();
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "overlay_frame") {
    const atMs = input.at_ms;
    const pointer = input.pointer;
    const width = input.width;
    const height = input.height;
    const tick = tickMs(frameRate());
    const nextNeko = neko;
    if (nextNeko == null) return;
    if (pointer != null) {
      const [x, y] = pointer;
      nextNeko.mouse_x = x;
      nextNeko.mouse_y = y;
    }
    let due = dueMs ?? atMs + tick;
    let ticks = 0;
    while (atMs >= due && ticks < 10) {
      nextNeko.frame(width, height);
      due += tick;
      ticks += 1;
    }
    if (atMs >= due) {
      due = atMs + tick;
    }
    dueMs = due;
    draw();
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    if (id === "group") {
      currentGroup = value;
    } else if (id === "size" || id === "speed" || id === "fps") {
      const number = decimal(value.trim());
      if (number != null) {
        host.set(id, Math.trunc(Math.round(number)));
        const speed = catSpeed();
        const nextNeko = neko;
        if (nextNeko != null) {
          nextNeko.speed = speed;
        }
        draw();
      }
    } else if (id === "pet") {
      host.set("pet", value === "true");
      draw();
    } else if (id === "colour.fur" || id === "colour.outline") {
      const colour = ui.hex_colour(value);
      if (colour != null) {
        const key = id === "colour.fur" ? "fur_color" : "outline_color";
        host.set(key, colour);
        chooseSheet();
        draw();
      }
    } else if (id === "search") {
      currentSearch = value;
    } else {
      const key = stripPrefix(id, "pick.");
      if (key != null) {
        putStored(host, "picked", key);
        chooseSheet();
        draw();
      }
    }
    drawPage();
  } else if (input.kind === "overlay_click") {
    const nextNeko = neko;
    if (nextNeko != null) {
      nextNeko.resetIdleAnimation();
      nextNeko.idle_time = 0;
      nextNeko.setSprite("alert", 0);
    }
    draw();
  }
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
