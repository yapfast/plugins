import * as fileBytes from "../../kit/markers";
import { readSheet, encode } from "../../kit/image";
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
import VARIANTS from "./sheets/variants.json" with { type: "text" };
export { VARIANTS };
export function catalogue() {
  let classic = h.collect(
    h.map(
      h.iter([
        ["classic.neko", "Neko", "asset:oneko.gif"],
        ["classic.tora", "Tora", "asset:sheets/tora.png"],
        ["classic.dog", "Dog", "asset:sheets/dog.png"],
        ["classic.kuroneko", "Kuroneko", "asset:sheets/kuroneko.png"],
        ["custom", "Your own", "asset:sheets/custom.png"],
      ]),
      (arg1) => {
        let key = arg1[0];
        let name = arg1[1];
        let src = arg1[2];
        return Object.assign(new Variant(), {
          key: key,
          name: name,
          src: src,
          origin: [0, 0],
          source: "Classic",
        });
      },
    ),
  );
  let out = [["Classic", classic]];
  let index = h.json(VARIANTS) ?? undefined;
  for (const item2 of h.items(h.iter(h.as_array(index?.["groups"])))) {
    let group = item2;
    let title = h.as_str(group?.["title"]) ?? "";
    let src = `asset:sheets/${h.as_str(group?.["asset"]) ?? ""}.png`;
    let variants = h.collect(
      h.map(h.iter(h.as_array(group?.["variants"])), (variant) =>
        Object.assign(new Variant(), {
          key: h.as_str(variant?.["key"]) ?? "",
          name: h.as_str(variant?.["name"]) ?? "",
          src: h.clone(src),
          origin: [
            h.integer(h.as_u64(variant?.["at"][0]) ?? 0),
            h.integer(h.as_u64(variant?.["at"][1]) ?? 0),
          ],
          source: h.clone(title),
        }),
      ),
    );
    out = h.append(out, [title, variants]);
  }
  return out;
}
export function packed(key) {
  try {
    let index = h.requireValue(h.ok(h.json(VARIANTS)));
    for (const item3 of h.items(h.requireValue(h.as_array(index?.["groups"])))) {
      let group = item3;
      for (const item4 of h.items(h.requireValue(h.as_array(group?.["variants"])))) {
        let variant = item4;
        if (h.equal(variant?.["key"], key)) {
          let at = variant?.["at"];
          return [
            h.requireValue(h.as_str(group?.["asset"])),
            h.integer(h.requireValue(h.as_u64(at[0]))),
            h.integer(h.requireValue(h.as_u64(at[1]))),
          ];
        }
      }
    }
    return undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function tick_ms(fps) {
  return 1000 / h.integer(h.clamp(fps, 1, 60));
}
export function sprites(name) {
  const value5 = name;
  if (value5 === "idle") {
    return [[-3, -3]];
  } else if (value5 === "alert") {
    return [[-7, -3]];
  } else if (value5 === "scratchSelf") {
    return [
      [-5, 0],
      [-6, 0],
      [-7, 0],
    ];
  } else if (value5 === "scratchWallN") {
    return [
      [0, 0],
      [0, -1],
    ];
  } else if (value5 === "scratchWallS") {
    return [
      [-7, -1],
      [-6, -2],
    ];
  } else if (value5 === "scratchWallE") {
    return [
      [-2, -2],
      [-2, -3],
    ];
  } else if (value5 === "scratchWallW") {
    return [
      [-4, 0],
      [-4, -1],
    ];
  } else if (value5 === "tired") {
    return [[-3, -2]];
  } else if (value5 === "sleeping") {
    return [
      [-2, 0],
      [-2, -1],
    ];
  } else if (value5 === "N") {
    return [
      [-1, -2],
      [-1, -3],
    ];
  } else if (value5 === "NE") {
    return [
      [0, -2],
      [0, -3],
    ];
  } else if (value5 === "E") {
    return [
      [-3, 0],
      [-3, -1],
    ];
  } else if (value5 === "SE") {
    return [
      [-5, -1],
      [-5, -2],
    ];
  } else if (value5 === "S") {
    return [
      [-6, -3],
      [-7, -2],
    ];
  } else if (value5 === "SW") {
    return [
      [-5, -3],
      [-6, -1],
    ];
  } else if (value5 === "W") {
    return [
      [-4, -2],
      [-4, -3],
    ];
  } else if (value5 === "NW") {
    return [
      [-1, 0],
      [-1, -1],
    ];
  } else {
    return [[-3, -3]];
  }
}
export function sheet_size(bytes) {
  try {
    if (h.starts_with(bytes, [137, 80, 78, 71, 13, 10, 26, 10]) && h.len(bytes) >= 24) {
      let width = h.from_be_bytes(h.requireValue(h.ok(bytes.slice(16, 20))));
      let height = h.from_be_bytes(h.requireValue(h.ok(bytes.slice(20, 24))));
      return [width, height];
    }

    if (
      (h.starts_with(bytes, fileBytes.GIF87a) || h.starts_with(bytes, fileBytes.GIF89a)) &&
      h.len(bytes) >= 10
    ) {
      let width = h.integer(h.from_le_bytes([bytes[6], bytes[7]]));
      let height = h.integer(h.from_le_bytes([bytes[8], bytes[9]]));
      return [width, height];
    }

    return undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function rgb(hex) {
  try {
    let hex6 = h.requireValue(uiLib.hex_colour(hex));
    let n = h.requireValue(h.ok(h.from_str_radix(hex6.slice(1, undefined), 16)));
    return [h.integer(n >> 16), (n >> 8) & 255, n & 255];
  } catch (error) {
    return h.propagate(error);
  }
}

export function recoloured(bytes, [left, top], fur, outline) {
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
    return encode({ data, width: 256, height: 128, channels: 4 });
  } catch (e) {
    h.log_warn("Sheet conversion failed: " + e.message);
    return undefined;
  }
}
export class Variant {
  key = "";
  name = "";
  src = "";
  origin = [];
  source = "";
}
export class Random {
  constructor(value) {
    this[0] = value;
  }
  static new_(seed) {
    return new Random(BigInt(seed) | 1n);
  }
  $next() {
    let x = this[0];
    x = BigInt.asUintN(64, x ^ (x << 13n));
    x ^= x >> 7n;
    this[0] = BigInt.asUintN(64, x ^ (x << 17n));
    return Number(this[0] >> 11n) / 2 ** 53;
  }
}
export class Neko {
  x = 0;
  y = 0;
  mouse_x = 0;
  mouse_y = 0;
  frame_count = 0;
  idle_time = 0;
  idle_animation = undefined;
  idle_animation_frame = 0;
  sprite = [];
  speed = 0;
  random = new Random();
  static new_(seed, speed) {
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
      speed: speed,
      random: Random.new_(seed),
    });
  }
  $set_sprite(name, frame) {
    let set = sprites(name);
    this.sprite = set[h.integer(frame % h.integer(h.len(set)))];
  }
  $reset_idle_animation() {
    this.idle_animation = undefined;
    this.idle_animation_frame = 0;
  }
  $idle(width, height) {
    this.idle_time += 1;
    if (
      this.idle_time > 10 &&
      h.equal(Math.floor(this.random.$next() * 200.0), 0.0) &&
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

      let pick = h.integer(Math.floor(this.random.$next() * h.len(available)));
      this.idle_animation = available[Math.min(pick, h.len(available) - 1)];
    }

    {
      const value25 = this.idle_animation;
      if (value25 != null && value25 === "sleeping") {
        if (this.idle_animation_frame < 8) {
          this.$set_sprite("tired", 0);
        } else {
          this.$set_sprite("sleeping", Math.trunc(this.idle_animation_frame / 4));
          if (this.idle_animation_frame > 192) {
            this.$reset_idle_animation();
          }
        }
      } else if (value25 != null) {
        let animation = value25;

        this.$set_sprite(animation, this.idle_animation_frame);
        if (this.idle_animation_frame > 9) {
          this.$reset_idle_animation();
        }
      } else if (value25 == null) {
        this.$set_sprite("idle", 0);
        return;
      }
    }
    this.idle_animation_frame += 1;
  }
  $frame(width, height) {
    this.frame_count += 1;
    let diff_x = this.x - this.mouse_x;
    let diff_y = this.y - this.mouse_y;
    let distance = Math.sqrt(diff_x * diff_x + diff_y * diff_y);
    if (distance < this.speed || distance < 48.0) {
      this.$idle(width, height);
      return;
    }

    this.idle_animation = undefined;
    this.idle_animation_frame = 0;
    if (this.idle_time > 1) {
      this.$set_sprite("alert", 0);
      this.idle_time = Math.min(this.idle_time, 7);
      this.idle_time -= 1;
      return;
    }

    let direction = "";
    if (diff_y / distance > 0.5) {
      direction = h.append(direction, "N");
    }

    if (diff_y / distance < -0.5) {
      direction = h.append(direction, "S");
    }

    if (diff_x / distance > 0.5) {
      direction = h.append(direction, "W");
    }

    if (diff_x / distance < -0.5) {
      direction = h.append(direction, "E");
    }

    let frame = this.frame_count;
    this.$set_sprite(direction, frame);
    this.x -= (diff_x / distance) * this.speed;
    this.y -= (diff_y / distance) * this.speed;
    this.x = Math.min(Math.max(this.x, 16.0), width - 16.0);
    this.y = Math.min(Math.max(this.y, 16.0), height - 16.0);
  }
  $asleep() {
    return h.equal(this.idle_animation, "sleeping") && this.idle_animation_frame >= 8;
  }
}
export class Oneko {
  host = new hostLib.Host();
  sheet = "";
  origin = [];
  group = undefined;
  search = "";
  neko = undefined;
  due_ms = undefined;
  held = undefined;
  wanted = undefined;
  $size() {
    return h.clamp(hostLib.integer(this.host, "size"), 16, 128);
  }
  $speed() {
    return h.clamp(hostLib.integer(this.host, "speed"), 1, 100);
  }
  $fps() {
    return h.clamp(hostLib.integer(this.host, "fps"), 1, 60);
  }
  $pet() {
    return this.host.boolean("pet");
  }
  $chosen() {
    return h.otherwise(hostLib.get(this.host, "picked"), () => "classic.neko");
  }
  $choose_sheet() {
    this.$base_sheet();
    this.$recolour();
  }
  $recolour() {
    let fur = rgb(this.host.string("fur_color")) ?? [255, 255, 255];
    let outline = rgb(this.host.string("outline_color")) ?? [0, 0, 0];
    if (h.equal(fur, [255, 255, 255]) && h.equal(outline, [0, 0, 0])) {
      this.wanted = undefined;
      return;
    }

    let made_from = `${this.sheet}|${this.origin[0]}|${this.origin[1]}|${h.format(fur, "?")}|${h.format(outline, "?")}`;
    {
      let value26;
      let from;
      let image;
      if (
        ((value26 = this.held), value26 != null) &&
        ((from = value26[0]), true) &&
        ((image = value26[1]), true) &&
        h.equal(from, made_from)
      ) {
        this.sheet = h.clone(image);
        this.origin = [0, 0];
        return;
      }
    }
    this.wanted = h.clone(made_from);
    let sheet = h.clone(this.sheet);
    {
      let answer = this.host.ask("assets.get", { name: sheet }, `sheet:${made_from}`);
      if (answer != null) {
        this.$reply(`sheet:${made_from}`, answer);
      }
    }
  }
  $reply(tag, answer) {
    let value28 = answer;
    if (!h.has(value28, "ok")) {
      return;
    }
    let value = value28.ok;
    {
      let made_from = h.strip_prefix(tag, "sheet:");
      if (made_from != null) {
        if (!h.equal(this.wanted, made_from)) {
          return;
        }

        let fur = rgb(this.host.string("fur_color")) ?? [255, 255, 255];
        let outline = rgb(this.host.string("outline_color")) ?? [0, 0, 0];
        let value30 = h.and_then(h.as_str(value?.["bytes_base64"]), h.base64_decode);
        if (!(value30 != null)) {
          return;
        }
        let bytes = value30;
        let parts = h.map(h.skip(h.split(made_from, "|"), 1), (n) => h.parse(n) ?? 0);
        let origin = [parts.next() ?? 0, parts.next() ?? 0];
        let value31 = recoloured(bytes, origin, fur, outline);
        if (!(value31 != null)) {
          uiLib.toast("Couldn't recolour this sheet; showing its own colours");
          return;
        }
        let png = value31;
        let payload = { bytes_base64: h.base64_encode(png) };
        let tag32 = `held:${made_from}`;
        {
          let answer34 = this.host.ask("overlay.picture", payload, tag32);
          if (answer34 != null) {
            this.$reply(tag32, answer34);
          }
        }
      } else {
        let made_from = h.strip_prefix(tag, "held:");
        if (made_from != null) {
          let value36 = h.as_str(value?.["image"]);
          if (!(value36 != null)) {
            return;
          }
          let image = value36;
          this.held = [made_from, image];
          if (h.equal(this.wanted, made_from)) {
            this.wanted = undefined;
            this.sheet = image;
            this.origin = [0, 0];
            this.$draw();
          }
        }
      }
    }
  }
  $base_sheet() {
    this.origin = [0, 0];
    let key = this.$chosen();
    {
      let value37;
      let asset;
      let x;
      let y;
      if (
        ((value37 = packed(key)), value37 != null) &&
        ((asset = value37[0]), true) &&
        ((x = value37[1]), true) &&
        ((y = value37[2]), true)
      ) {
        this.sheet = asset;
        this.origin = [x, y];
        return;
      }
    }
    let variant = h.strip_prefix(key, "classic.") ?? key;
    this.sheet = (() => {
      const value38 = h.as_str(variant);
      if (value38 === "tora" || value38 === "dog" || value38 === "kuroneko") {
        return variant;
      } else if (value38 === "custom") {
        let size39;
        {
          const value40 = this.host.ask("assets.get", { name: "custom" }, "custom");
          if (value40 != null && h.has(value40, "ok")) {
            let asset = value40.ok;
            size39 = h.and_then(h.and_then(h.as_str(asset?.["bytes_base64"]), h.base64_decode), (bytes) =>
              sheet_size(bytes),
            );
          } else {
            size39 = undefined;
          }
        }
        if (h.equal(size39, [256, 128])) {
          return "custom";
        } else {
          uiLib.toast(
            `Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${
              h.map(size39, (arg41) => {
                let w = arg41[0];
                let h42 = arg41[1];
                return `, and it is ${w} x ${h42}`;
              }) ?? ""
            }; showing the classic cat`,
          );
          return "neko";
        }
      } else {
        return "neko";
      }
    })();
  }
  $draw_page() {
    let groups = catalogue();
    let chosen = this.$chosen();
    let found = h.find(
      h.flat_map(h.iter(groups), (arg43) => {
        let variants = arg43[1];
        return h.iter(variants);
      }),
      (variant) => h.equal(variant.key, chosen),
    );
    let chosen_group = h.otherwise(
      h.map(
        h.find(h.iter(groups), (arg45) => {
          let variants = arg45[1];
          return h.any(h.iter(variants), (variant) => h.equal(variant.key, chosen));
        }),
        (arg44) => {
          let title = arg44[0];
          return h.clone(title);
        },
      ),
      () => "Classic",
    );
    let shown_group = h.clone(this.group) ?? chosen_group;
    let cell = (x, y) => [x * 32, y * 32, 32, 32];
    let crop = (variant, arg46) => {
      let x = arg46[0];
      let y = arg46[1];
      let value47 = cell(x, y);
      let cx = value47[0];
      let cy = value47[1];
      let w = value47[2];
      let h48 = value47[3];
      return [variant.origin[0] + cx, variant.origin[1] + cy, w, h48];
    };
    let tile = (variant) => ({
      kind: "tile",
      id: `pick.${variant.key}`,
      src: variant.src,
      text: variant.name,
      crop: crop(variant, [3, 3]),
      hover_crop: crop(variant, [3, 0]),
      pixelated: true,
      width: 80,
      selected: h.equal(variant.key, chosen),
    });
    let rows = [];
    {
      let variant = found;
      if (variant != null) {
        rows = h.append(
          rows,
          uiLib.row([
            {
              kind: "image",
              src: variant.src,
              crop: crop(variant, [7, 3]),
              pixelated: true,
              width: 96,
              height: 96,
              text: variant.name,
            },
            uiLib.heading(`Chosen: ${variant.name}`),
            uiLib.muted(variant.source),
          ]),
        );
      }
    }
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Size",
          "Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",
          uiLib.number("size", "", this.$size(), 16.0, 128.0, 8.0),
        ),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Speed",
          "Pixels a tick. 10 is the original (nekoSpeed).",
          uiLib.number("speed", "", this.$speed(), 1.0, 100.0, 1.0),
        ),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Fps",
          "Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",
          uiLib.number("fps", "", this.$fps(), 1.0, 60.0, 1.0),
        ),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.color_setting(
          "Fur Color",
          "Fur hex color for Oneko",
          "colour.fur",
          this.host.string("fur_color"),
        ),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.color_setting(
          "Outline Color",
          "Outline hex color for Oneko",
          "colour.outline",
          this.host.string("outline_color"),
        ),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.switch_("pet", "Petting", "It can be petted: it takes clicks on itself.", this.$pet()),
      ]),
    );
    let total = h.sum(
      h.map(h.iter(groups), (arg50) => {
        let variants = arg50[1];
        return h.len(variants);
      }),
    );
    rows = h.append(rows, uiLib.row([uiLib.input("search", `Search ${total} sheets`, this.search)]));
    let search = this.search.trim().toLowerCase();
    let tiles = (rows51, shown) => {
      for (const item52 of h.items(h.chunks(shown, 28))) {
        let chunk = item52;
        rows51 = h.append(
          rows51,
          uiLib.row([
            uiLib.grid(
              7,
              h.map(h.iter(chunk), (variant) => tile(variant)),
            ),
          ]),
        );
      }
    };
    if (h.is_empty(search)) {
      let titles = h.collect(
        h.map(h.iter(groups), (arg53) => {
          let title = arg53[0];
          return h.as_str(title);
        }),
      );
      rows = h.append(
        rows,
        uiLib.row([{ kind: "select", id: "group", options: titles, value: shown_group }]),
      );
      let shown = h.collect(
        h.flat_map(
          h.filter(h.iter(groups), (arg55) => {
            let title = arg55[0];
            return h.equal(title, shown_group);
          }),
          (arg54) => {
            let variants = arg54[1];
            return h.iter(variants);
          },
        ),
      );
      tiles(rows, shown);
    } else {
      let any = false;
      for (const item56 of h.items(groups)) {
        let title = item56[0];
        let variants = item56[1];
        let shown = h.collect(
          h.filter(h.iter(variants), (variant) => h.contains(variant.name.toLowerCase(), search)),
        );
        if (!h.is_empty(shown)) {
          any = true;
          rows = h.append(rows, uiLib.row([uiLib.caption(title)]));
          tiles(rows, shown);
        }
      }
      if (!any) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.empty_state("search", "No sheet is called that", "Try another name.")]),
        );
      }
    }

    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.",
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $draw() {
    let value57 = this.neko;
    if (!(value57 != null)) {
      return;
    }
    let neko = value57;
    let size = this.$size();
    let fps58;
    if (neko.$asleep()) {
      fps58 = Math.max(Math.trunc(this.$fps() / 2), 1);
    } else {
      fps58 = this.$fps();
    }

    let sprite = {
      id: "neko",
      image: this.sheet,
      x: neko.x - size / 2.0,
      y: neko.y - size / 2.0,
      width: size,
      height: size,
      crop: [
        h.integer(this.origin[0]) - neko.sprite[0] * 32,
        h.integer(this.origin[1]) - neko.sprite[1] * 32,
        32,
        32,
      ],
      clickable: this.$pet(),
    };
    hostLib.post("overlay.set", { sprites: [sprite], fps: fps58 });
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    for (const item59 of h.items(["size", "speed", "pet"])) {
      let key = item59;
      {
        let value60;
        let kept;
        if (
          ((value60 = h.filter(hostLib.get(this.host, key), (kept) => !(kept == null))), value60 != null) &&
          ((kept = value60), true)
        ) {
          if (h.equal(this.host.setting(key), this.host.default_of(key))) {
            this.host.set(key, kept);
          }

          hostLib.remove(this.host, key);
        }
      }
    }
    this.$choose_sheet();
    this.$draw_page();
    let now = hostLib.now_ms();
    this.neko = Neko.new_(now, this.$speed());
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item61 of h.items(answers.replies)) {
      let tag = item61[0];
      let answer = item61[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$choose_sheet();
      this.$draw_page();
      let speed = this.$speed();
      {
        let value62;
        let neko;
        if (((value62 = this.neko), value62 != null) && ((neko = value62), true)) {
          neko.speed = speed;
        }
      }
      this.$draw();
    }
  }
  $input(_ctx, input) {
    const value63 = input;
    if (value63?.kind === "overlay_frame") {
      let at_ms = value63.at_ms;
      let pointer = value63.pointer;
      let width = value63.width;
      let height = value63.height;
      {
        let tick = tick_ms(this.$fps());
        let value64 = this.neko;
        if (!(value64 != null)) {
          return;
        }
        let neko = value64;
        {
          let value65;
          let x;
          let y;
          if (
            ((value65 = pointer), value65 != null) &&
            ((x = value65[0]), true) &&
            ((y = value65[1]), true)
          ) {
            neko.mouse_x = x;
            neko.mouse_y = y;
          }
        }
        let due = this.due_ms ?? at_ms + tick;
        let ticks = 0;
        while (at_ms >= due && ticks < 10) {
          neko.$frame(width, height);
          due += tick;
          ticks += 1;
        }

        if (at_ms >= due) {
          due = at_ms + tick;
        }

        this.due_ms = due;
        this.$draw();
      }
    } else if (
      value63?.kind === "widget" &&
      (() => {
        let slot = value63.slot;
        let id = value63.id;
        let value = value63.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value63.slot;
      let id = value63.id;
      let value = value63.value;

      {
        const value66 = h.as_str(id);
        if (value66 === "group") {
          this.group = value;
        } else if (value66 === "size" || value66 === "speed" || value66 === "fps") {
          let value67;
          let number;
          if (((value67 = h.decimal(value.trim())), !h.failed(value67)) && ((number = value67), true)) {
            this.host.set(id, h.integer(Math.round(number)));
            let speed = this.$speed();
            {
              let value68;
              let neko;
              if (((value68 = this.neko), value68 != null) && ((neko = value68), true)) {
                neko.speed = speed;
              }
            }
            this.$draw();
          }
        } else if (value66 === "pet") {
          this.host.set("pet", h.equal(value, "true"));
          this.$draw();
        } else if (value66 === "colour.fur" || value66 === "colour.outline") {
          let colour = uiLib.hex_colour(value);
          if (colour != null) {
            let key70;
            if (h.equal(id, "colour.fur")) {
              key70 = "fur_color";
            } else {
              key70 = "outline_color";
            }

            this.host.set(key70, colour);
            this.$choose_sheet();
            this.$draw();
          }
        } else if (value66 === "search") {
          this.search = value;
        } else {
          let key = h.strip_prefix(id, "pick.");
          if (key != null) {
            hostLib.put(this.host, "picked", key);
            this.$choose_sheet();
            this.$draw();
          }
        }
      }
      this.$draw_page();
    } else if (value63?.kind === "overlay_click") {
      {
        let value72;
        let neko;
        if (((value72 = this.neko), value72 != null) && ((neko = value72), true)) {
          neko.$reset_idle_animation();
          neko.idle_time = 0;
          neko.$set_sprite("alert", 0);
        }
      }
      this.$draw();
    } else {
    }
  }
}
const plugin = new Oneko();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
