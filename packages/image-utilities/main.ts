import type { Input } from "../../kit/input";
import * as fileBytes from "../../kit/markers";
import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting, numericSetting } from "../../kit/host";
import { DecorateRequest, redecorate } from "../../kit/index";
import { discord_id, is_dm, is_snowflake } from "../../kit/text";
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

/** The address with the size and format Discord's media proxy was asked for taken off (`width`, `height`, `size`, `format`), as the original's Copy link does; any other part, such as a CDN link's signature, stays. */
export function cleanLink(url: string) {
  const result = (() => {
    const splitOnceResult = h.split_once(url, "#");
    if (splitOnceResult != null) {
      const [rest, fragment] = splitOnceResult;
      return [rest, fragment];
    } else return [url, undefined];
  })();
  const [rest, fragment] = result;
  const entry = h.split_once(rest, "?") ?? [rest, ""];
  const [path, query] = entry;
  const kept = h.collect(
    h.filter(
      h.filter(h.split(query, "&"), (part) => !h.is_empty(part)),
      (part) => {
        const key = h.split(part, "=").next() ?? "";
        return !!!(key === "width" || key === "height" || key === "size" || key === "format");
      },
    ),
  );
  let out = path;
  if (kept.length !== 0) {
    out = h.append(out, "?");
    out += kept.join("&");
  }
  if (fragment != null) {
    out = h.append(out, "#");
    out += fragment;
  }
  return out;
}

/** The extension an address or a file name ends in, lowercase. */
export function extensionOf(name: string) {
  try {
    const bare = h.split(name, ["?", "#"]).next() ?? name;
    const last = h.rsplit(bare, "/").next() ?? bare;
    const requireValueResult = h.requireValue(h.rsplit_once(last, "."));
    const [stem, ext] = requireValueResult;
    return !h.is_empty(stem) &&
      !h.is_empty(ext) &&
      h.len(ext) <= 8 &&
      h.all(h.bytes(ext), (b) => h.is_ascii_alphanumeric(b))
      ? ext.toLowerCase()
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export const SIGNS: [string, (number | undefined)[][]][] = [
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

/** What a file is by its first bytes, as the original names a saved file. */
export function sniff(bytes: Uint8Array | number[]) {
  return h.find_map(h.iter(SIGNS), (item) => {
    const [name, signs] = item;
    return signs.some(
      (sign) =>
        sign.length <= h.len(bytes) &&
        h.all(h.zip(h.iter(sign), bytes), (nextItem) => {
          const [want, got] = nextItem;
          return h.is_none_or(want, (nextWant) => nextWant === got);
        }),
    )
      ? name
      : undefined;
  });
}

export function be16(bytes: number[], at: number) {
  try {
    return Number(h.from_be_bytes([h.requireValue(h.get(bytes, at)), h.requireValue(h.get(bytes, at + 1))]));
  } catch (error) {
    return h.propagate(error);
  }
}

export function le16(bytes: number[], at: number) {
  try {
    return Number(h.from_le_bytes([h.requireValue(h.get(bytes, at)), h.requireValue(h.get(bytes, at + 1))]));
  } catch (error) {
    return h.propagate(error);
  }
}

/** A picture's width and height in pixels from its header: PNG, GIF, JPEG and WebP. SVG and anything else has none. */
export function dimensions(bytes: number[]) {
  try {
    let found;
    const requireValueResult = h.requireValue(sniff(bytes));
    if (requireValueResult === "png") {
      const word = (at: number) => {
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
      found = [h.requireValue(word(16)), h.requireValue(word(20))];
    } else if (requireValueResult === "gif") {
      found = [h.requireValue(le16(bytes, 6)), h.requireValue(le16(bytes, 8))];
    } else if (requireValueResult === "jpg" || requireValueResult === "jpeg") {
      let at = 2;
      while (true) {
        while (h.requireValue(h.get(bytes, at)) !== 0xff) {
          at += 1;
        }
        while (h.requireValue(h.get(bytes, at)) === 0xff) {
          at += 1;
        }
        const marker = h.requireValue(h.get(bytes, at));
        at += 1;
        if (
          !!(marker >= 0xc0 && marker <= 0xcf) &&
          !!!(marker === 0xc4 || marker === 0xc8 || marker === 0xcc)
        ) {
          found = [h.requireValue(be16(bytes, at + 5)), h.requireValue(be16(bytes, at + 3))];
          break;
        }
        if (marker === 0xd8 || marker === 0x01 || !!(marker >= 0xd0 && marker <= 0xd7)) continue;
        const length = h.requireValue(be16(bytes, at));
        if (length < 2) return;
        at += length;
      }
    } else if (requireValueResult === "webp") {
      const nextRequireValueResult = h.requireValue(h.get(bytes, h.range(12, 16)));
      if (h.equal(nextRequireValueResult, fileBytes.VP8)) {
        found = [h.requireValue(le16(bytes, 26)) & 0x3fff, h.requireValue(le16(bytes, 28)) & 0x3fff];
      } else if (h.equal(nextRequireValueResult, fileBytes.VP8L)) {
        const bits = h.from_le_bytes([
          h.requireValue(h.get(bytes, 21)),
          h.requireValue(h.get(bytes, 22)),
          h.requireValue(h.get(bytes, 23)),
          h.requireValue(h.get(bytes, 24)),
        ]);
        found = [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
      } else if (h.equal(nextRequireValueResult, fileBytes.VP8X)) {
        const three = (at: number) => {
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
        found = [h.requireValue(three(24)) + 1, h.requireValue(three(27)) + 1];
      } else {
        return;
      }
    } else {
      return;
    }
    return found[0] > 0 && found[1] > 0 ? found : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export const LARGEST = 512.0;
export const SMALL = [240.0, 135.0];

export function boxSize(dims: [number, number] | undefined, resize: string, zoom: number) {
  const mapOrResult = h.map_or(dims, [16.0, 9.0], (item) => {
    const [w, h18] = item;
    return [Number(w), Number(h18)];
  });
  const [w, h20] = mapOrResult;
  const contain = (limit: number[]) => [
    w * Math.min(limit[0] / w, limit[1] / h20),
    h20 * Math.min(limit[0] / w, limit[1] / h20),
  ];
  let base;
  const entry = [resize, dims] as const;
  if (entry[0] === "original" && entry[1] != null) {
    base = [w, h20];
  } else if (entry[0] === "window") {
    base = contain([LARGEST, LARGEST]);
  } else {
    base = contain(SMALL);
  }
  const nextZoom = h.is_finite(zoom) ? Math.max(zoom, 1.0) : 1.0;
  const nextEntry = [base[0] * nextZoom, base[1] * nextZoom] as const;
  let [width, height] = nextEntry;
  const over = Math.max(width / LARGEST, height / LARGEST);
  if (over > 1.0) {
    width /= over;
    height /= over;
  }
  return [
    Math.trunc(h.clamp(Math.round(width), 8.0, LARGEST)),
    Math.trunc(h.clamp(Math.round(height), 8.0, LARGEST)),
  ];
}

/** 1.4 MB style sizes. */
export function sized(bytes: number) {
  if (bytes >= 0 && bytes <= 1023) return `${bytes} B`;
  if (bytes >= 1024 && bytes <= 1_048_575) return `${h.format(bytes / 1024.0, ".1")} KB`;
  return `${h.format(bytes / 1_048_576.0, ".1")} MB`;
}

/** The name a file is saved under: the original's name cut to `most` characters before its extension, with the extension `ext` gives (the file's own when `ext` is empty), and nothing a save dialog's name refuses. */
export function savedName(name: string, most: number, ext: string) {
  const result = (() => {
    const rsplitOnceResult = h.rsplit_once(name, ".");
    if (
      rsplitOnceResult != null &&
      (() => {
        const [stem, own] = rsplitOnceResult;
        return !h.is_empty(stem) && h.len(own) <= 8;
      })()
    ) {
      const [stem, own] = rsplitOnceResult;
      return [stem, own];
    } else {
      return [name, ""];
    }
  })();
  const [stem, own] = result;
  const nextExt = ext.length === 0 ? own : ext;
  const clean = h.joinText(
    h
      .skip_while(
        h.map(h.chars(stem), (c) => {
          if (h.is_control(c) || !!(c === "/" || c === "\\" || c === ":")) return "_";
          return c;
        }),
        (c) => c === ".",
      )
      .take(h.clamp(most, 1, 100)),
  );
  const nextClean = clean.trim().length === 0 ? "unknown" : clean;
  if (h.is_empty(nextExt)) return nextClean;
  return `${nextClean}.${nextExt}`;
}

/** A custom emoji's picture from its reaction key (`name:id`, `a:name:id`), its name for a saved file, and none for a standard emoji. */
export function emojiPic(key: string) {
  try {
    const emoji = h.requireValue(h.discord_Emoji_parse(key));
    const id = h.requireValue(emoji.id);
    const ext = emoji.animated ? "gif" : "png";
    const name = h.filter(h.as_str(emoji.name), (n) => !h.is_empty(n) && !h.equal(n, id)) ?? "emoji";
    return Object.assign(new Pic(), {
      id: `emoji:${id}`,
      name: `${name}.${ext}`,
      bytes: 0,
      url: h.discord_emoji_url(id, emoji.animated),
    });
  } catch (error) {
    return h.propagate(error);
  }
}

/** A sticker's picture, as Discord's media proxy serves it. */
export function stickerPic(id: string) {
  const nextId = discord_id(id) ?? id;
  return is_snowflake(nextId)
    ? Object.assign(new Pic(), {
        id: `sticker:${nextId}`,
        name: `sticker-${nextId}.png`,
        bytes: 0,
        url: `https://media.discordapp.net/stickers/${nextId}.png?size=320`,
      })
    : undefined;
}

/** An attachment's subject, `d:<id>:<index>`, as the message and the index. */
export function attachmentSubject(subject: string) {
  try {
    const requireValueResult = h.requireValue(h.rsplit_once(subject, ":"));
    const [message, index] = requireValueResult;
    const nextIndex = h.requireValue(h.ok(h.parse(index)));
    return !h.is_empty(message) ? [message, nextIndex] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** The picture one attachment of a message answer is, when it has an address. */
export function picOf(file: Json) {
  try {
    const url = h.requireValue(
      h.filter(h.as_str(h.get(file, "media")), (url) => h.starts_with(url, "https://")),
    );
    return Object.assign(new Pic(), {
      id: h.as_str(h.get(file, "id")) ?? url,
      name: h.filter(h.as_str(h.get(file, "name")), (name) => !h.is_empty(name)) ?? "image",
      bytes: h.as_u64(h.get(file, "bytes")) ?? 0,
      url,
    });
  } catch (error) {
    return h.propagate(error);
  }
}

/** The gallery of a conversation's messages: every picture of a type the filter keeps, oldest first. */
export function galleryOf(messages: Json, keeps: (value: string) => boolean) {
  const rows = h.collect(
    h.map(h.iter(h.as_array(messages)), (message) => {
      const pics = h.collect(
        h.filter(h.filter_map(h.iter(h.as_array(message?.attachments)), picOf), (pic) =>
          h.is_some_and(extensionOf(pic.name), (ext) => keeps(ext)),
        ),
      );
      return [h.as_u64(message?.at) ?? 0, pics];
    }),
  );
  h.sort_by_key(rows, (item) => item[0]);
  return h.collect(h.flat_map(h.iter(rows), (item) => item[1]));
}

export class Pic {
  id = "";
  name = "";
  bytes = 0;
  url = "";
}

export class Viewer {
  gallery: Pic[] = [];
  index = 0;
  dims: [number, number] | undefined = undefined;
  zoom = 0;
}

export class ImageUtilities {
  host = new Host();
  room = "";
  nsfw: Record<string, boolean> = Object.create(null);
  viewer: Viewer | undefined = undefined;

  /** The picture a save is reading the bytes of. */
  saving: Pic | undefined = undefined;

  /** A file ready to be handed over, for when the click that asked for it is too old by the time its bytes are here. */
  held: [string, string] | undefined = undefined;

  say(text: string) {
    if (this.host.boolean("toast")) {
      uiLib.toast(text);
    }
  }

  sayDone(text: string) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(text, "check");
    }
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  openRoom() {
    return this.room;
  }

  isNsfw(room: string) {
    if (is_dm(room)) return false;
    const known = h.get(this.nsfw, room);
    if (known != null) return known;
    let answer;
    const askResult = this.host.ask(
      "rooms.get",
      {
        room,
      },
      "room",
    );
    if (askResult != null && h.has(askResult, "ok")) {
      const nextRoom = askResult.ok;
      answer = h.as_bool(h.get(nextRoom, "nsfw"));
    } else {
      answer = undefined;
    }
    {
      const nsfw = answer;
      if (nsfw != null) {
        h.insert(this.nsfw, room, nsfw);
      }
    }
    return answer ?? false;
  }

  start(action: string, target: string) {
    const splitOnceResult = h.split_once(action, ".");
    if (splitOnceResult == null) return;
    const [kind, verb] = splitOnceResult;
    let pic;
    if (kind === "sticker") {
      pic = stickerPic(target);
    } else if (kind === "emoji") {
      pic = emojiPic(target);
    } else if (kind === "image") {
      const attachmentSubjectResult = attachmentSubject(target);
      if (attachmentSubjectResult == null) return this.say("That isn't a picture this plugin can read");
      const message = attachmentSubjectResult[0];
      const room = this.openRoom();
      return this.ask(
        "messages.get",
        {
          room,
          message,
        },
        `get|${verb}|${target}`,
      );
    } else {
      return;
    }
    const nextPic = pic;
    if (nextPic != null) {
      this.run(verb, nextPic, false);
    } else {
      this.say("That one has no picture");
    }
  }

  run(verb: string, pic: Pic, gallery: boolean) {
    if (verb === "copy_link") {
      const link = cleanLink(pic.url);
      this.copy(link);
    } else if (verb === "open_link") {
      this.open(cleanLink(pic.url));
    } else if (verb === "view") {
      this.view(pic, gallery);
    } else if (verb === "save") {
      this.save(pic);
    }
  }

  copy(text: string) {
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    if (askResult != null && (h.has(askResult, "denied") || h.has(askResult, "error"))) {
      this.say("Yapfast couldn't copy the link");
    } else {
      this.sayDone("Link copied");
    }
  }

  open(url: string) {
    const askResult = this.host.ask(
      "open.url",
      {
        url,
      },
      "opened",
    );
    if (askResult != null && (h.has(askResult, "denied") || h.has(askResult, "error"))) {
      this.say("Yapfast couldn't open the link; use Copy link");
    }
  }

  view(pic: Pic, gallery: boolean) {
    this.viewer = Object.assign(new Viewer(), {
      gallery: [h.clone(pic)],
      index: 0,
      dims: undefined,
      zoom: 1.0,
    });
    this.draw();
    this.readDims(pic);
    if (gallery && this.host.boolean("gallery_mode")) {
      const room = this.openRoom();
      const range = h.parse(this.host.string("gallery_range")) ?? 100;
      this.ask(
        "messages.history",
        {
          room,
          limit: h.clamp(range, 1, 500),
        },
        `history|${pic.id}`,
      );
    }
  }

  /** The picture's size in pixels, from its first bytes, when Yapfast holds it. */
  readDims(pic: Pic) {
    this.ask(
      "media.get",
      {
        url: pic.url,
      },
      `dims|${pic.id}`,
    );
  }

  current() {
    try {
      const viewer = h.requireValue(this.viewer);
      return h.clone(h.get(viewer.gallery, viewer.index));
    } catch (error) {
      return h.propagate(error);
    }
  }

  draw() {
    const entry = [this.viewer, this.current()] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const [viewer, pic] = entry;
    let rows = [uiLib.row([uiLib.title(pic.name)])];
    const boxSizeResult = boxSize(viewer.dims, this.host.string("viewer_resize"), viewer.zoom);
    const [width, height] = boxSizeResult;
    const picture = uiLib.image(pic.url, pic.name);
    picture.width = width;
    picture.height = height;
    if (this.host.boolean("pixel_mode")) {
      picture.pixelated = true;
    }
    rows.push(uiLib.row([picture]));
    const many = viewer.gallery.length > 1;
    if (many && this.host.boolean("gallery_mode")) {
      let cells = [
        uiLib.enabled(uiLib.icon_button("prev", "chevron-left", "Previous image"), viewer.index > 0),
        uiLib.enabled(
          uiLib.icon_button("next", "chevron-right", "Next image"),
          viewer.index + 1 < viewer.gallery.length,
        ),
      ];
      if (this.host.boolean("details")) {
        cells.push(uiLib.muted(`Image ${viewer.index + 1} of ${viewer.gallery.length}`));
      }
      rows.push(uiLib.row(cells));
    }
    const most = numericSetting(this.host, "zoom_level");
    if (this.host.boolean("zoom_mode") && most > 1.0) {
      rows.push(uiLib.row([uiLib.fill(uiLib.slider("zoom", "Zoom", viewer.zoom, 1.0, most))]));
    }
    if (this.host.boolean("details")) {
      let size;
      const nextEntry = [viewer.dims, pic.bytes] as const;
      if (nextEntry[0] != null && nextEntry[1] === 0) {
        const w = nextEntry[0][0];
        const h56 = nextEntry[0][1];
        size = `${w} × ${h56} px`;
      } else if (nextEntry[0] != null) {
        const w = nextEntry[0][0];
        const h57 = nextEntry[0][1];
        const bytes = nextEntry[1];
        size = `${w} × ${h57} px · ${sized(bytes)}`;
      } else if (nextEntry[0] == null && nextEntry[1] === 0) {
        size = "not known";
      } else if (nextEntry[0] == null) {
        const bytes = nextEntry[1];
        size = sized(bytes);
      }
      rows.push(uiLib.row([uiLib.muted(`**Source:** ${uiLib.clip(cleanLink(pic.url), 110)}`)]));
      rows.push(uiLib.row([uiLib.muted(`**Size:** ${size}`)]));
    }
    rows.push(
      uiLib.end_buttons([
        uiLib.with_icon(uiLib.secondary("copy", "Copy link"), "chain"),
        uiLib.with_icon(uiLib.secondary("open", "Open link"), "external"),
        uiLib.with_icon(uiLib.primary("save", "Save as"), "download"),
      ]),
    );
    uiLib.dialog(uiLib.tree(rows));
  }

  step(offset: number) {
    const nextViewer = this.viewer;
    if (nextViewer == null) return;
    const next = h.filter(
      h.checked_add_signed(nextViewer.index, offset),
      (next) => next < nextViewer.gallery.length,
    );
    if (next == null) return;
    nextViewer.index = next;
    nextViewer.dims = undefined;
    const pic = h.clone(nextViewer.gallery[next]);
    this.draw();
    this.readDims(pic);
  }

  save(pic: Pic) {
    this.saving = h.clone(pic);
    this.ask(
      "media.get",
      {
        url: pic.url,
      },
      "bytes",
    );
  }

  /** Hands the file to Yapfast's save dialog. A click that is too old by now (the bytes came late) keeps the file and asks for a new one. */
  handOver(name: string, encoded: string) {
    const payload = {
      name,
      bytes_base64: encoded,
    };
    const askResult = this.host.ask("files.save", payload, `saved|${name}`);
    if (askResult != null && h.has(askResult, "denied")) {
      this.offerHeld();
    } else if (askResult != null && h.has(askResult, "error")) {
      const message = h.reason(askResult);
      this.held = undefined;
      this.say(`Couldn't save the image: ${message}`);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = h.split_once(tag, "|") ?? [tag, ""];
    const [kind, rest] = entry;
    let nextEntry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      nextEntry = value;
    } else if (h.has(answer, "denied") && kind === "saved" && this.held != null) {
      return this.offerHeld();
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      if (kind === "bytes") {
        this.saving = undefined;
        this.say(`Couldn't save the image: ${reason}`);
      } else if (kind === "saved") {
        this.held = undefined;
        this.say(`Couldn't save the image: ${reason}`);
      } else if (kind === "get" || kind === "history") {
        this.say(`Couldn't read the picture: ${reason}`);
      }
      return;
    } else {
      return;
    }
    if (kind === "get") {
      const value67 = h.split_once(rest, "|") ?? [rest, ""];
      const [verb, target] = value67;
      const files = h.clone(h.as_array(h.get(nextEntry, "attachments"))) ?? [];
      const index = h.map_or(attachmentSubject(target), h.MAX, (item) => item[1]);
      const file = h.otherwise(
        h.find(h.iter(files), (file) => h.equal(h.as_str(file?.id), target)),
        () => h.get(files, index),
      );
      const andThenResult = h.and_then(file, picOf);
      if (andThenResult != null) {
        const pic = andThenResult;
        this.run(verb, pic, true);
      } else {
        this.say("That picture has no address to work with");
      }
    } else if (kind === "dims") {
      if (h.is_none_or(this.current(), (pic) => !h.equal(pic.id, rest))) return;
      const bytes = h.and_then(h.as_str(h.get(nextEntry, "bytes_base64")), h.base64_decode) ?? "";
      const nextViewer = this.viewer;
      if (nextViewer != null) {
        nextViewer.dims = dimensions(bytes);
      }
      this.draw();
    } else if (kind === "history") {
      const filterResult = h.filter(this.current(), (pic) => h.equal(pic.id, rest));
      if (filterResult == null) return;
      const current = filterResult;
      const keeps = (ext: string) => {
        const key = `filter_${ext}`;
        return h.contains(IMAGE_TYPES, ext) && this.host.boolean(key);
      };
      const gallery = galleryOf(nextEntry, keeps);
      const nextViewer = this.viewer;
      let value73;
      let index;
      if (nextViewer != null) {
        if (
          ((value73 = h.position(h.iter(gallery), (pic) => h.equal(pic.id, current.id))), value73 != null) &&
          ((index = value73), true)
        ) {
          nextViewer.gallery = gallery;
          nextViewer.index = index;
        }
      }
      this.draw();
    } else if (kind === "bytes") {
      const takeResult = h.take(this.saving, (v) => (this.saving = undefined));
      if (takeResult == null) return;
      const pic = takeResult;
      const encoded = h.as_str(h.get(nextEntry, "bytes_base64")) ?? "";
      const bytes = h.base64_decode(encoded) ?? new Uint8Array();
      const ext = this.host.boolean("fix_extension") ? (sniff(bytes) ?? "") : "";
      const name = savedName(
        pic.name,
        Math.trunc(Math.max(integerSetting(this.host, "save_name_length"), 1)),
        ext,
      );
      this.held = [name, h.clone(encoded)];
      this.handOver(name, encoded);
    } else if (kind === "saved") {
      this.held = undefined;
      if (h.as_bool(h.get(nextEntry, "saved")) === true) {
        const name = h.as_str(h.get(nextEntry, "name")) ?? rest;
        this.sayDone(`Image saved as ${name}`);
      }
    }
  }

  offerHeld() {
    const held = this.held;
    if (held != null) {
      const name = held[0];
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

  decorate(request: DecorateRequest) {
    return this.host.boolean("nsfw_mode") && this.isNsfw(request.room)
      ? {
          blur_media: true,
        }
      : undefined;
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    showForm(
      "Details and a gallery for a picture, View sticker for a sticker, and Copy link, Open link, View and Save as for a custom emoji. Yapfast's own picture menu already copies, opens and saves a picture. Reverse image search is the Reverse Image Search plugin's Search row, and an avatar or a server icon is View Icons'.",
      SECTIONS,
    );
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, h.clone(answer));
    }
    if (answers.settings.some((key) => key === "nsfw_mode")) {
      redecorate();
    }
    if (answers.touched() && this.viewer != null) {
      this.draw();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      const asBoolResult = h.as_bool(h.get(event.payload, "nsfw"));
      if (asBoolResult != null) {
        const nsfw = asBoolResult;
        h.insert(this.nsfw, room, nsfw);
      }
      this.room = room;
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      let nextTarget;
      const nextEmoji = ctx.emoji;
      if (nextEmoji != null && action.startsWith("emoji.")) {
        nextTarget = h.emojiMarkup(nextEmoji);
      } else {
        nextTarget = target;
      }
      this.start(action, nextTarget);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.viewer = undefined;
      this.held = undefined;
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "prev") {
        this.step(-1);
      } else if (id === "next") {
        this.step(1);
      } else if (id === "zoom") {
        const nextViewer = this.viewer;
        if (nextViewer != null) {
          nextViewer.zoom = h.decimal(value) ?? 1.0;
        }
        this.draw();
      } else if (id === "copy") {
        const pic = this.current();
        if (pic != null) {
          this.copy(cleanLink(pic.url));
        }
      } else if (id === "open") {
        const pic = this.current();
        if (pic != null) {
          this.open(cleanLink(pic.url));
        }
      } else if (id === "save") {
        const pic = this.current();
        if (pic != null) {
          this.save(pic);
        }
      } else if (id === "save_held") {
        const cloneResult = h.clone(this.held);
        if (cloneResult != null) {
          const [name, encoded] = cloneResult;
          this.handOver(name, encoded);
        }
      }
    }
  }
}

const plugin = new ImageUtilities();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
