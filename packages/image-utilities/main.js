import * as fileBytes from "../../kit/markers";
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const IMAGE_TYPES = ["jpeg", "jpg", "png", "gif", "webp", "svg"];
export const SECTIONS = [
  ["General", ["nsfw_mode", "toast"]],
  ["Context Menu Settings", ["show_view", "places_stickers", "places_emojis"]],
  [
    "Image Viewer Settings",
    ["details", "gallery_mode", "gallery_range", "zoom_mode", "zoom_level", "pixel_mode", "viewer_resize"],
  ],
  [
    "Gallery Filter Settings",
    ["filter_jpeg", "filter_jpg", "filter_png", "filter_gif", "filter_webp", "filter_svg"],
  ],
  ["Saving", ["save_name_length", "fix_extension"]],
];
export function clean_link(url) {
  let value2 = (() => {
    const value1 = h.split_once(url, "#");
    if (value1 != null) {
      let rest = value1[0];
      let fragment = value1[1];
      return [rest, fragment];
    } else if (value1 == null) {
      return [url, undefined];
    }
  })();
  let rest = value2[0];
  let fragment = value2[1];
  let value3 = h.split_once(rest, "?") ?? [rest, ""];
  let path = value3[0];
  let query = value3[1];
  let kept = h.collect(
    h.filter(
      h.filter(h.split(query, "&"), (part) => !h.is_empty(part)),
      (part) => {
        let key = h.split(part, "=").next() ?? "";
        return !(() => {
          const value4 = key;
          if (value4 === "width" || value4 === "height" || value4 === "size" || value4 === "format") {
            return true;
          } else {
            return false;
          }
        })();
      },
    ),
  );
  let out = path;
  if (!h.is_empty(kept)) {
    out = h.append(out, "?");
    out += kept.join("&");
  }

  {
    let fragment6 = fragment;
    if (fragment6 != null) {
      out = h.append(out, "#");
      out += fragment6;
    }
  }
  return out;
}
export function extension_of(name) {
  try {
    let bare = h.split(name, ["?", "#"]).next() ?? name;
    let last = h.rsplit(bare, "/").next() ?? bare;
    let value7 = h.requireValue(h.rsplit_once(last, "."));
    let stem = value7[0];
    let ext = value7[1];
    return !h.is_empty(stem) &&
      !h.is_empty(ext) &&
      h.len(ext) <= 8 &&
      h.all(h.bytes(ext), (b) => h.is_ascii_alphanumeric(b))
      ? (() => ext.toLowerCase())()
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export const SIGNS = [
  ["3gp", [[undefined, undefined, undefined, undefined, 0x66, 0x74, 0x79, 0x70, 0x33, 0x67]]],
  ["avi", [[0x41, 0x56, 0x49, 0x20]]],
  ["flv", [[0x46, 0x4c, 0x56]]],
  ["jpeg", [[0xff, 0xd8, 0xff, 0xee]]],
  [
    "jpg",
    [
      [0xff, 0xd8, 0xff, 0xdb],
      [0xff, 0xd8, 0xff, 0xe0],
      [0xff, 0xd8, 0xff, 0xe1],
      [0xff, 0xd8, 0xff, 0xfe],
    ],
  ],
  [
    "gif",
    [
      [0x47, 0x49, 0x46, 0x38, 0x37, 0x61],
      [0x47, 0x49, 0x46, 0x38, 0x39, 0x61],
    ],
  ],
  [
    "mov",
    [
      [undefined, undefined, undefined, undefined, 0x6d, 0x6f, 0x6f, 0x76],
      [undefined, undefined, undefined, undefined, 0x66, 0x74, 0x79, 0x70, 0x71, 0x74, 0x20, 0x20],
    ],
  ],
  ["mp4", [[undefined, undefined, undefined, undefined, 0x66, 0x74, 0x79, 0x70]]],
  ["mpeg-1", [[0x00, 0x00, 0x01, 0xba]]],
  ["mpeg-2", [[0x00, 0x00, 0x01, 0xb3]]],
  ["ogg", [[0x4f, 0x67, 0x67, 0x53]]],
  ["png", [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]]],
  ["svg", [[0x3c]]],
  ["webm", [[0x1a, 0x45, 0xdf, 0xa3]]],
  ["webp", [[0x52, 0x49, 0x46, 0x46, undefined, undefined, undefined, undefined, 0x57, 0x45, 0x42, 0x50]]],
  [
    "wmv",
    [
      [0x30, 0x26, 0xb2, 0x75, 0x8e, 0x66, 0xcf, 0x11],
      [0xa6, 0xd9, 0x00, 0xaa, 0x00, 0x62, 0xce, 0x6c],
    ],
  ],
];
export function sniff(bytes) {
  return h.find_map(h.iter(SIGNS), (arg8) => {
    let name = arg8[0];
    let signs = arg8[1];
    return h.any(
      h.iter(signs),
      (sign) =>
        h.len(sign) <= h.len(bytes) &&
        h.all(h.zip(h.iter(sign), bytes), (arg9) => {
          let want = arg9[0];
          let got = arg9[1];
          return h.is_none_or(want, (want10) => h.equal(want10, got));
        }),
    )
      ? name
      : undefined;
  });
}
export function be16(bytes, at) {
  try {
    return Number(h.from_be_bytes([h.requireValue(h.get(bytes, at)), h.requireValue(h.get(bytes, at + 1))]));
  } catch (error) {
    return h.propagate(error);
  }
}
export function le16(bytes, at) {
  try {
    return Number(h.from_le_bytes([h.requireValue(h.get(bytes, at)), h.requireValue(h.get(bytes, at + 1))]));
  } catch (error) {
    return h.propagate(error);
  }
}
export function dimensions(bytes) {
  try {
    let found11;
    {
      const value12 = h.requireValue(sniff(bytes));
      if (value12 === "png") {
        let word = (at) => {
          try {
            return h.from_be_bytes([
              h.requireValue(h.get(bytes, at)),
              h.requireValue(h.get(bytes, at + 1)),
              h.requireValue(h.get(bytes, at + 2)),
              h.requireValue(h.get(bytes, at + 3)),
            ]);
          } catch (error) {
            return h.propagate(error);
          }
        };
        found11 = [h.requireValue(word(16)), h.requireValue(word(20))];
      } else if (value12 === "gif") {
        found11 = [h.requireValue(le16(bytes, 6)), h.requireValue(le16(bytes, 8))];
      } else if (value12 === "jpg" || value12 === "jpeg") {
        let at = 2;
        while (true) {
          while (!h.equal(h.requireValue(h.get(bytes, at)), 0xff)) {
            at += 1;
          }

          while (h.equal(h.requireValue(h.get(bytes, at)), 0xff)) {
            at += 1;
          }

          let marker = h.requireValue(h.get(bytes, at));
          at += 1;
          if (
            (() => {
              const value13 = marker;
              if (value13 >= 0xc0 && value13 <= 0xcf) {
                return true;
              } else {
                return false;
              }
            })() &&
            !(() => {
              const value14 = marker;
              if (value14 === 0xc4 || value14 === 0xc8 || value14 === 0xcc) {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            found11 = [h.requireValue(be16(bytes, at + 5)), h.requireValue(be16(bytes, at + 3))];
            break;
          }

          if (
            h.equal(marker, 0xd8) ||
            h.equal(marker, 0x01) ||
            (() => {
              const value15 = marker;
              if (value15 >= 0xd0 && value15 <= 0xd7) {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            continue;
          }

          const length = h.requireValue(be16(bytes, at));
          if (length < 2) return;
          at += length;
        }
      } else if (value12 === "webp") {
        const value16 = h.requireValue(h.get(bytes, h.range(12, 16)));
        if (h.equal(value16, fileBytes.VP8)) {
          found11 = [h.requireValue(le16(bytes, 26)) & 0x3fff, h.requireValue(le16(bytes, 28)) & 0x3fff];
        } else if (h.equal(value16, fileBytes.VP8L)) {
          let bits = h.from_le_bytes([
            h.requireValue(h.get(bytes, 21)),
            h.requireValue(h.get(bytes, 22)),
            h.requireValue(h.get(bytes, 23)),
            h.requireValue(h.get(bytes, 24)),
          ]);
          found11 = [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
        } else if (h.equal(value16, fileBytes.VP8X)) {
          let three = (at) => {
            try {
              return h.from_le_bytes([
                h.requireValue(h.get(bytes, at)),
                h.requireValue(h.get(bytes, at + 1)),
                h.requireValue(h.get(bytes, at + 2)),
                0,
              ]);
            } catch (error) {
              return h.propagate(error);
            }
          };
          found11 = [h.requireValue(three(24)) + 1, h.requireValue(three(27)) + 1];
        } else {
          return undefined;
        }
      } else {
        return undefined;
      }
    }
    return found11[0] > 0 && found11[1] > 0 ? found11 : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export const LARGEST = 512.0;
export const SMALL = [240.0, 135.0];
export function box_size(dims, resize, zoom) {
  let value19 = h.map_or(dims, [16.0, 9.0], (arg17) => {
    let w = arg17[0];
    let h18 = arg17[1];
    return [Number(w), Number(h18)];
  });
  let w = value19[0];
  let h20 = value19[1];
  let contain = (limit) => [
    w * Math.min(limit[0] / w, limit[1] / h20),
    h20 * Math.min(limit[0] / w, limit[1] / h20),
  ];
  let base21;
  {
    const value22 = [resize, dims];
    if (value22[0] === "original" && value22[1] != null) {
      base21 = [w, h20];
    } else if (value22[0] === "window") {
      base21 = contain([LARGEST, LARGEST]);
    } else {
      base21 = contain(SMALL);
    }
  }
  let zoom23;
  if (h.is_finite(zoom)) {
    zoom23 = Math.max(zoom, 1.0);
  } else {
    zoom23 = 1.0;
  }

  let value24 = [base21[0] * zoom23, base21[1] * zoom23];
  let width = value24[0];
  let height = value24[1];
  let over = Math.max(width / LARGEST, height / LARGEST);
  if (over > 1.0) {
    width /= over;
    height /= over;
  }

  return [
    h.integer(h.clamp(Math.round(width), 8.0, LARGEST)),
    h.integer(h.clamp(Math.round(height), 8.0, LARGEST)),
  ];
}
export function sized(bytes) {
  const value25 = bytes;
  if (value25 >= 0 && value25 <= 1023) {
    return `${bytes} B`;
  } else if (value25 >= 1024 && value25 <= 1_048_575) {
    return `${h.format(bytes / 1024.0, ".1")} KB`;
  } else {
    return `${h.format(bytes / 1_048_576.0, ".1")} MB`;
  }
}
export function saved_name(name, most, ext) {
  let value27 = (() => {
    const value26 = h.rsplit_once(name, ".");
    if (
      value26 != null &&
      (() => {
        let stem = value26[0];
        let own = value26[1];
        return !h.is_empty(stem) && h.len(own) <= 8;
      })()
    ) {
      let stem = value26[0];
      let own = value26[1];
      return [stem, own];
    } else {
      return [name, ""];
    }
  })();
  let stem = value27[0];
  let own = value27[1];
  let ext28;
  if (h.is_empty(ext)) {
    ext28 = own;
  } else {
    ext28 = ext;
  }

  let clean = h.joinText(
    h
      .skip_while(
        h.map(h.chars(stem), (c) => {
          if (
            h.is_control(c) ||
            (() => {
              const value29 = c;
              if (value29 === "/" || value29 === "\\" || value29 === ":") {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            return "_";
          } else {
            return c;
          }
        }),
        (c) => h.equal(c, "."),
      )
      .take(h.clamp(most, 1, 100)),
  );
  let clean30;
  if (h.is_empty(clean.trim())) {
    clean30 = "unknown";
  } else {
    clean30 = clean;
  }

  if (h.is_empty(ext28)) {
    return clean30;
  } else {
    return `${clean30}.${ext28}`;
  }
}
export function emoji_pic(key) {
  try {
    let emoji = h.requireValue(h.discord_Emoji_parse(key));
    let id = h.requireValue(emoji.id);
    let ext31;
    if (emoji.animated) {
      ext31 = "gif";
    } else {
      ext31 = "png";
    }

    let name = h.filter(h.as_str(emoji.name), (n) => !h.is_empty(n) && !h.equal(n, id)) ?? "emoji";
    return Object.assign(new Pic(), {
      id: `emoji:${id}`,
      name: `${name}.${ext31}`,
      bytes: 0,
      url: h.discord_emoji_url(id, emoji.animated),
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function sticker_pic(id) {
  let id32 = textLib.discord_id(id) ?? id;
  return textLib.is_snowflake(id32)
    ? (() =>
        Object.assign(new Pic(), {
          id: `sticker:${id32}`,
          name: `sticker-${id32}.png`,
          bytes: 0,
          url: `https://media.discordapp.net/stickers/${id32}.png?size=320`,
        }))()
    : undefined;
}
export function attachment_subject(subject) {
  try {
    let value33 = h.requireValue(h.rsplit_once(subject, ":"));
    let message = value33[0];
    let index = value33[1];
    let index34 = h.requireValue(h.ok(h.parse(index)));
    return !h.is_empty(message) ? (() => [message, index34])() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function pic_of(file) {
  try {
    let url = h.requireValue(h.filter(h.as_str(file?.["media"]), (url) => h.starts_with(url, "https://")));
    return Object.assign(new Pic(), {
      id: h.as_str(file?.["id"]) ?? url,
      name: h.filter(h.as_str(file?.["name"]), (name) => !h.is_empty(name)) ?? "image",
      bytes: h.as_u64(file?.["bytes"]) ?? 0,
      url: url,
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function gallery_of(messages, keeps) {
  let rows = h.collect(
    h.map(h.iter(h.as_array(messages)), (message) => {
      let pics = h.collect(
        h.filter(h.filter_map(h.iter(h.as_array(message?.["attachments"])), pic_of), (pic) =>
          h.is_some_and(extension_of(pic.name), (ext) => keeps(ext)),
        ),
      );
      return [h.as_u64(message?.["at"]) ?? 0, pics];
    }),
  );
  h.sort_by_key(rows, (arg35) => {
    let at = arg35[0];
    return at;
  });
  return h.collect(
    h.flat_map(h.iter(rows), (arg36) => {
      let pics = arg36[1];
      return pics;
    }),
  );
}
export class Pic {
  id = "";
  name = "";
  bytes = 0;
  url = "";
}
export class Viewer {
  gallery = [];
  index = 0;
  dims = undefined;
  zoom = 0;
}
export class ImageUtilities {
  host = new hostLib.Host();
  room = "";
  nsfw = Object.create(null);
  viewer = undefined;
  saving = undefined;
  held = undefined;
  $say(text) {
    if (this.host.boolean("toast")) {
      uiLib.toast(text);
    }
  }
  $say_done(text) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(text, "check");
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $open_room() {
    return h.clone(this.room);
  }
  $is_nsfw(room) {
    if (textLib.is_dm(room)) {
      return false;
    }

    {
      let known = h.get(this.nsfw, room);
      if (known != null) {
        return known;
      }
    }
    let answer39;
    {
      const value40 = this.host.ask("rooms.get", { room: room }, "room");
      if (value40 != null && h.has(value40, "ok")) {
        let room41 = value40.ok;
        answer39 = h.as_bool(room41?.["nsfw"]);
      } else {
        answer39 = undefined;
      }
    }
    {
      let nsfw = answer39;
      if (nsfw != null) {
        h.insert(this.nsfw, room, nsfw);
      }
    }
    return answer39 ?? false;
  }
  $start(action, target) {
    let value43 = h.split_once(action, ".");
    if (!(value43 != null)) {
      return;
    }
    let kind = value43[0];
    let verb = value43[1];
    let pic44;
    {
      const value45 = kind;
      if (value45 === "sticker") {
        pic44 = sticker_pic(target);
      } else if (value45 === "emoji") {
        pic44 = emoji_pic(target);
      } else if (value45 === "image") {
        let value46 = attachment_subject(target);
        if (!(value46 != null)) {
          return this.$say("That isn't a picture this plugin can read");
        }
        let message = value46[0];
        let room = this.$open_room();
        return this.$ask("messages.get", { room: room, message: message }, `get|${verb}|${target}`);
      } else {
        return;
      }
    }
    {
      const value47 = pic44;
      if (value47 != null) {
        let pic48 = value47;
        this.$run(verb, pic48, false);
      } else if (value47 == null) {
        this.$say("That one has no picture");
      }
    }
  }
  $run(verb, pic, gallery) {
    const value49 = verb;
    if (value49 === "copy_link") {
      let link = clean_link(pic.url);
      this.$copy(link);
    } else if (value49 === "open_link") {
      this.$open(clean_link(pic.url));
    } else if (value49 === "view") {
      this.$view(pic, gallery);
    } else if (value49 === "save") {
      this.$save(pic);
    } else {
    }
  }
  $copy(text) {
    const value50 = this.host.ask("clipboard.write", { text: text }, "copy");
    if (value50 != null && (h.has(value50, "denied") || h.has(value50, "error"))) {
      this.$say("Yapfast couldn't copy the link");
    } else {
      this.$say_done("Link copied");
    }
  }
  $open(url) {
    let value51;
    if (
      ((value51 = this.host.ask("open.url", { url: url }, "opened")),
      value51 != null && (h.has(value51, "denied") || h.has(value51, "error")))
    ) {
      this.$say("Yapfast couldn't open the link; use Copy link");
    }
  }
  $view(pic, gallery) {
    this.viewer = Object.assign(new Viewer(), {
      gallery: [h.clone(pic)],
      index: 0,
      dims: undefined,
      zoom: 1.0,
    });
    this.$draw();
    this.$read_dims(pic);
    if (gallery && this.host.boolean("gallery_mode")) {
      let room = this.$open_room();
      let range = h.parse(this.host.string("gallery_range")) ?? 100;
      this.$ask("messages.history", { room: room, limit: h.clamp(range, 1, 500) }, `history|${pic.id}`);
    }
  }
  $read_dims(pic) {
    this.$ask("media.get", { url: pic.url }, `dims|${pic.id}`);
  }
  $current() {
    try {
      let viewer = h.requireValue(this.viewer);
      return h.clone(h.get(viewer.gallery, viewer.index));
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw() {
    let value52 = [this.viewer, this.$current()];
    if (!(value52[0] != null && value52[1] != null)) {
      return;
    }
    let viewer = value52[0];
    let pic = value52[1];
    let rows = [uiLib.row([uiLib.title(pic.name)])];
    let value53 = box_size(viewer.dims, this.host.string("viewer_resize"), viewer.zoom);
    let width = value53[0];
    let height = value53[1];
    let picture = uiLib.image(pic.url, pic.name);
    picture["width"] = width;
    picture["height"] = height;
    if (this.host.boolean("pixel_mode")) {
      picture["pixelated"] = true;
    }

    rows = h.append(rows, uiLib.row([picture]));
    let many = h.len(viewer.gallery) > 1;
    if (many && this.host.boolean("gallery_mode")) {
      let cells = [
        uiLib.enabled(uiLib.icon_button("prev", "chevron-left", "Previous image"), viewer.index > 0),
        uiLib.enabled(
          uiLib.icon_button("next", "chevron-right", "Next image"),
          viewer.index + 1 < h.len(viewer.gallery),
        ),
      ];
      if (this.host.boolean("details")) {
        cells = h.append(cells, uiLib.muted(`Image ${viewer.index + 1} of ${h.len(viewer.gallery)}`));
      }

      rows = h.append(rows, uiLib.row(cells));
    }

    let most = hostLib.number(this.host, "zoom_level");
    if (this.host.boolean("zoom_mode") && most > 1.0) {
      rows = h.append(rows, uiLib.row([uiLib.fill(uiLib.slider("zoom", "Zoom", viewer.zoom, 1.0, most))]));
    }

    if (this.host.boolean("details")) {
      let size54;
      {
        const value55 = [viewer.dims, pic.bytes];
        if (value55[0] != null && value55[1] === 0) {
          let w = value55[0][0];
          let h56 = value55[0][1];
          size54 = `${w} × ${h56} px`;
        } else if (value55[0] != null) {
          let w = value55[0][0];
          let h57 = value55[0][1];
          let bytes = value55[1];
          size54 = `${w} × ${h57} px · ${sized(bytes)}`;
        } else if (value55[0] == null && value55[1] === 0) {
          size54 = "not known";
        } else if (value55[0] == null) {
          let bytes = value55[1];
          size54 = sized(bytes);
        }
      }
      rows = h.append(rows, uiLib.row([uiLib.muted(`**Source:** ${uiLib.clip(clean_link(pic.url), 110)}`)]));
      rows = h.append(rows, uiLib.row([uiLib.muted(`**Size:** ${size54}`)]));
    }

    rows = h.append(
      rows,
      uiLib.end_buttons([
        uiLib.with_icon(uiLib.secondary("copy", "Copy link"), "chain"),
        uiLib.with_icon(uiLib.secondary("open", "Open link"), "external"),
        uiLib.with_icon(uiLib.primary("save", "Save as"), "download"),
      ]),
    );
    uiLib.dialog(uiLib.tree(rows));
  }
  $step(offset) {
    let value58 = this.viewer;
    if (!(value58 != null)) {
      return;
    }
    let viewer = value58;
    let next = h.filter(h.checked_add_signed(viewer.index, offset), (next) => next < h.len(viewer.gallery));
    let value59 = next;
    if (!(value59 != null)) {
      return;
    }
    let next60 = value59;
    viewer.index = next60;
    viewer.dims = undefined;
    let pic = h.clone(viewer.gallery[next60]);
    this.$draw();
    this.$read_dims(pic);
  }
  $save(pic) {
    this.saving = h.clone(pic);
    this.$ask("media.get", { url: pic.url }, "bytes");
  }
  $hand_over(name, encoded) {
    let payload = { name: name, bytes_base64: encoded };
    {
      const value61 = this.host.ask("files.save", payload, `saved|${name}`);
      if (value61 != null && h.has(value61, "denied")) {
        this.$offer_held();
      } else if (value61 != null && h.has(value61, "error")) {
        let message = value61.error?.message ?? value61.denied?.reason;

        this.held = undefined;
        this.$say(`Couldn't save the image: ${message}`);
      } else {
      }
    }
  }
  $reply(tag, answer) {
    let value62 = h.split_once(tag, "|") ?? [tag, ""];
    let kind = value62[0];
    let rest = value62[1];
    let value63;
    {
      const value64 = answer;
      if (h.has(value64, "ok")) {
        let value = value64.ok;
        value63 = value;
      } else if (h.has(value64, "denied") && (() => h.equal(kind, "saved") && this.held != null)()) {
        return this.$offer_held();
      } else if (h.has(value64, "denied") || h.has(value64, "error")) {
        let reason = value64.error?.message ?? value64.denied?.reason;

        {
          const value65 = kind;
          if (value65 === "bytes") {
            this.saving = undefined;
            this.$say(`Couldn't save the image: ${reason}`);
          } else if (value65 === "saved") {
            this.held = undefined;
            this.$say(`Couldn't save the image: ${reason}`);
          } else if (value65 === "get" || value65 === "history") {
            this.$say(`Couldn't read the picture: ${reason}`);
          } else {
          }
        }
        return;
      } else {
        return;
      }
    }
    {
      const value66 = kind;
      if (value66 === "get") {
        let value67 = h.split_once(rest, "|") ?? [rest, ""];
        let verb = value67[0];
        let target = value67[1];
        let files = h.clone(h.as_array(value63?.["attachments"])) ?? [];
        let index = h.map_or(attachment_subject(target), h.MAX, (arg68) => {
          let index = arg68[1];
          return index;
        });
        let file = h.otherwise(
          h.find(h.iter(files), (file) => h.equal(h.as_str(file?.["id"]), target)),
          () => h.get(files, index),
        );
        {
          const value69 = h.and_then(file, pic_of);
          if (value69 != null) {
            let pic = value69;
            this.$run(verb, pic, true);
          } else if (value69 == null) {
            this.$say("That picture has no address to work with");
          }
        }
      } else if (value66 === "dims") {
        if (h.is_none_or(this.$current(), (pic) => !h.equal(pic.id, rest))) {
          return;
        }

        let bytes = h.and_then(h.as_str(value63?.["bytes_base64"]), h.base64_decode) ?? "";
        {
          let value70;
          let viewer;
          if (((value70 = this.viewer), value70 != null) && ((viewer = value70), true)) {
            viewer.dims = dimensions(bytes);
          }
        }
        this.$draw();
      } else if (value66 === "history") {
        let value71 = h.filter(this.$current(), (pic) => h.equal(pic.id, rest));
        if (!(value71 != null)) {
          return;
        }
        let current = value71;
        let keeps = (ext) => {
          let key = `filter_${ext}`;
          return h.contains(IMAGE_TYPES, ext) && this.host.boolean(key);
        };
        let gallery = gallery_of(value63, keeps);
        {
          let value72;
          let viewer;
          let value73;
          let index;
          if (
            ((value72 = this.viewer), value72 != null) &&
            ((viewer = value72), true) &&
            ((value73 = h.position(h.iter(gallery), (pic) => h.equal(pic.id, current.id))),
            value73 != null) &&
            ((index = value73), true)
          ) {
            viewer.gallery = gallery;
            viewer.index = index;
          }
        }
        this.$draw();
      } else if (value66 === "bytes") {
        let value74 = h.take(this.saving, (v) => (this.saving = undefined));
        if (!(value74 != null)) {
          return;
        }
        let pic = value74;
        let encoded = h.as_str(value63?.["bytes_base64"]) ?? "";
        let bytes = h.base64_decode(encoded) ?? "";
        let ext75;
        if (this.host.boolean("fix_extension")) {
          ext75 = sniff(bytes) ?? "";
        } else {
          ext75 = "";
        }

        let name = saved_name(
          pic.name,
          h.integer(Math.max(hostLib.integer(this.host, "save_name_length"), 1)),
          ext75,
        );
        this.held = [h.clone(name), h.clone(encoded)];
        this.$hand_over(name, encoded);
      } else if (value66 === "saved") {
        this.held = undefined;
        if (h.equal(h.as_bool(value63?.["saved"]), true)) {
          let name = h.as_str(value63?.["name"]) ?? rest;
          this.$say_done(`Image saved as ${name}`);
        }
      } else {
      }
    }
  }
  $offer_held() {
    let value76;
    let name;
    if (((value76 = this.held), value76 != null) && ((name = value76[0]), true)) {
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Save Image As")]),
          uiLib.row([
            uiLib.muted(`${name} is ready: Yapfast wants a fresh click before it asks where to put it.`),
          ]),
          uiLib.end_buttons([uiLib.with_icon(uiLib.primary("save_held", "Save as"), "download")]),
        ]),
      );
    }
  }
  $decorate(request) {
    return this.host.boolean("nsfw_mode") && this.$is_nsfw(request.room)
      ? (() => ({ blur_media: true }))()
      : undefined;
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    formLib.show(
      "Details and a gallery for a picture, View sticker for a sticker, and Copy link, Open link, View and Save as for a custom emoji. Yapfast's own picture menu already copies, opens and saves a picture. Reverse image search is the Reverse Image Search plugin's Search row, and an avatar or a server icon is View Icons'.",
      SECTIONS,
    );
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item77 of h.items(answers.replies)) {
      let tag = item77[0];
      let answer = item77[1];
      this.$reply(tag, h.clone(answer));
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "nsfw_mode"))) {
      indexLib.redecorate();
    }

    if (answers.touched() && this.viewer != null) {
      this.$draw();
    }
  }
  $event(_ctx, event) {
    {
      let value78;
      let envelope;
      if (((value78 = event), value78?.kind === "room_selected") && ((envelope = value78), true)) {
        let room = event.room ?? "";
        {
          let value79;
          let nsfw;
          if (
            ((value79 = h.as_bool(envelope.payload?.["nsfw"])), value79 != null) &&
            ((nsfw = value79), true)
          ) {
            h.insert(this.nsfw, h.clone(room), nsfw);
          }
        }
        this.room = room;
      }
    }
    return undefined;
  }
  $input(ctx, input) {
    const value80 = input;
    if (value80?.kind === "menu") {
      let action = value80.action;
      let target = value80.target;
      {
        let target81;
        {
          const value82 = ctx.emoji;
          if (
            value82 != null &&
            (() => {
              let emoji = value82;
              return h.starts_with(action, "emoji.");
            })()
          ) {
            let emoji = value82;
            target81 = h.emojiMarkup(emoji);
          } else {
            target81 = target;
          }
        }
        this.$start(action, target81);
      }
    } else if (
      value80?.kind === "dismissed" &&
      (() => {
        let slot = value80.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value80.slot;

      this.viewer = undefined;
      this.held = undefined;
    } else if (
      value80?.kind === "widget" &&
      (() => {
        let slot = value80.slot;
        let id = value80.id;
        let value = value80.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value80.slot;
      let id = value80.id;
      let value = value80.value;
      {
        const value83 = h.as_str(id);
        if (value83 === "prev") {
          this.$step(-1);
        } else if (value83 === "next") {
          this.$step(1);
        } else if (value83 === "zoom") {
          {
            let value84;
            let viewer;
            if (((value84 = this.viewer), value84 != null) && ((viewer = value84), true)) {
              viewer.zoom = h.decimal(value) ?? 1.0;
            }
          }
          this.$draw();
        } else if (value83 === "copy") {
          let pic = this.$current();
          if (pic != null) {
            this.$copy(clean_link(pic.url));
          }
        } else if (value83 === "open") {
          let pic = this.$current();
          if (pic != null) {
            this.$open(clean_link(pic.url));
          }
        } else if (value83 === "save") {
          let pic = this.$current();
          if (pic != null) {
            this.$save(pic);
          }
        } else if (value83 === "save_held") {
          let value88;
          let name;
          let encoded;
          if (
            ((value88 = h.clone(this.held)), value88 != null) &&
            ((name = value88[0]), true) &&
            ((encoded = value88[1]), true)
          ) {
            this.$hand_over(name, encoded);
          }
        } else {
        }
      }
    } else {
    }
  }
}
const plugin = new ImageUtilities();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
