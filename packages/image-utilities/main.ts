import type { Input } from "../../kit/input";
import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  checked_add_signed as checkedAddSigned,
  decimal,
  discord_Emoji_parse as parseEmoji,
  discord_emoji_url as discordEmojiUrl,
  emojiMarkup,
  equal,
  filter as filterValue,
  format as formatNumber,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  is_empty as isEmpty,
  is_none_or as missingOrMatches,
  is_some_and as matchesValue,
  map_or as mapOr,
  parse as parseInteger,
  reason as answerReason,
  rsplit_once as rsplitOnce,
  sort_by_key as sortByKey,
  split_once as splitOnce,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting, numericSetting } from "../../kit/host";
import { DecorateRequest, redecorate } from "../../kit/index";
import { discord_id as discordId, is_dm as isDm, is_snowflake as isSnowflake } from "../../kit/text";
import * as ui from "../../kit/ui";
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
  const hash = url.indexOf("#");
  const fragment = hash < 0 ? "" : url.slice(hash);
  const base = hash < 0 ? url : url.slice(0, hash);
  const query = base.indexOf("?");
  if (query < 0) return url;
  const kept = base
    .slice(query + 1)
    .split("&")
    .filter((part) => part && !["width", "height", "size", "format"].includes(part.split("=")[0]));
  return base.slice(0, query) + (kept.length ? "?" + kept.join("&") : "") + fragment;
}

export function extensionOf(name: string) {
  const file = name.split(/[?#]/, 1)[0].split("/").at(-1) ?? "";
  const dot = file.lastIndexOf(".");
  const ext = file.slice(dot + 1);
  if (dot > 0 && /^[a-z0-9]{1,8}$/i.test(ext)) return ext.toLowerCase();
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
  return SIGNS.find(([, patterns]) =>
    patterns.some(
      (pattern) =>
        pattern.length <= bytes.length &&
        pattern.every((byte, index) => byte == null || byte === bytes[index]),
    ),
  )?.[0];
}

function read(bytes: number[] | Uint8Array, at: number, count: number, little = false) {
  if (at < 0 || at + count > bytes.length) return;
  let result = 0;
  for (let i = 0; i < count; i++) result = result * 256 + bytes[at + (little ? count - 1 - i : i)];
  return result;
}

function jpegSize(bytes: number[] | Uint8Array) {
  let at = 2;
  while (at < bytes.length) {
    while (at < bytes.length && bytes[at] !== 255) at++;
    while (bytes[at] === 255) at++;
    const marker = bytes[at++];
    if (marker >= 192 && marker <= 207 && ![196, 200, 204].includes(marker))
      return [read(bytes, at + 5, 2), read(bytes, at + 3, 2)];
    if (marker === 216 || marker === 1 || (marker >= 208 && marker <= 215)) continue;
    const length = read(bytes, at, 2);
    if (!length || length < 2) return;
    at += length;
  }
}

function imageSize(bytes: number[] | Uint8Array) {
  switch (sniff(bytes)) {
    case "gif":
      return [read(bytes, 6, 2, true), read(bytes, 8, 2, true)];
    case "png":
      return [read(bytes, 16, 4), read(bytes, 20, 4)];
    case "jpeg":
    case "jpg":
      return jpegSize(bytes);
    case "webp": {
      const format = String.fromCharCode(...bytes.slice(12, 16));
      if (format === "VP8 " && bytes.length >= 30)
        return [read(bytes, 26, 2, true)! & 0x3fff, read(bytes, 28, 2, true)! & 0x3fff];
      if (format === "VP8L") {
        const bits = read(bytes, 21, 4, true);
        if (bits != null) return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
      }
      if (format === "VP8X" && bytes.length >= 30)
        return [read(bytes, 24, 3, true)! + 1, read(bytes, 27, 3, true)! + 1];
    }
  }
}

export function dimensions(bytes: number[] | Uint8Array): [number, number] | undefined {
  const [width, height] = imageSize(bytes) ?? [];
  if (width && height) return [width, height];
}
export const LARGEST = 512;
export const SMALL = [240, 135];

export function boxSize(dims: [number, number] | undefined, resize: string, zoom: number) {
  const [width, height] = dims ?? [16, 9];
  const [maxWidth, maxHeight] = resize === "window" ? [LARGEST, LARGEST] : SMALL;
  const scale = resize === "original" && dims ? 1 : Math.min(maxWidth / width, maxHeight / height);
  const magnification = Number.isFinite(zoom) ? Math.max(1, zoom) : 1;
  const factor = Math.min(scale * magnification, LARGEST / Math.max(width, height));
  return [width, height].map((size) => Math.max(8, Math.min(LARGEST, Math.round(size * factor))));
}
/** 1.4 MB style sizes. */
export function sized(bytes: number) {
  if (bytes >= 0 && bytes <= 1023) return `${bytes} B`;
  if (bytes >= 1024 && bytes <= 1_048_575) return `${formatNumber(bytes / 1024.0, ".1")} KB`;
  return `${formatNumber(bytes / 1_048_576.0, ".1")} MB`;
}

/** The name a file is saved under: the original's name cut to `most` characters before its extension, with the extension `ext` gives (the file's own when `ext` is empty), and nothing a save dialog's name refuses. */
export function savedName(name: string, most: number, ext: string) {
  const dot = name.lastIndexOf(".");
  const hasExtension = dot > 0 && name.length - dot <= 9;
  const stem = hasExtension ? name.slice(0, dot) : name;
  const extension = ext || (hasExtension ? name.slice(dot + 1) : "");
  const clean = Array.from(stem.replace(/[\p{Cc}/\\:]/gu, "_").replace(/^\.+/, ""))
    .slice(0, Math.min(100, Math.max(1, most)))
    .join("");
  const base = clean.trim() ? clean : "unknown";
  return extension ? base + "." + extension : base;
}

/** A custom emoji's picture from its reaction key (`name:id`, `a:name:id`), its name for a saved file, and none for a standard emoji. */
export function emojiPic(key: string) {
  const emoji = parseEmoji(key);
  if (!emoji || !("id" in emoji)) return;
  const id = emoji.id;
  if (id == null) return;
  const ext = emoji.animated ? "gif" : "png";
  const name = filterValue(asString(emoji.name), (n) => !isEmpty(n) && n !== id) ?? "emoji";
  return {
    id: `emoji:${id}`,
    name: `${name}.${ext}`,
    bytes: 0,
    url: discordEmojiUrl(id, emoji.animated),
  };
}

/** A sticker's picture, as Discord's media proxy serves it. */
export function stickerPic(id: string) {
  const nextId = discordId(id) ?? id;
  return isSnowflake(nextId)
    ? {
        id: `sticker:${nextId}`,
        name: `sticker-${nextId}.png`,
        bytes: 0,
        url: `https://media.discordapp.net/stickers/${nextId}.png?size=320`,
      }
    : undefined;
}

/** An attachment's subject, `d:<id>:<index>`, as the message and the index. */
export function attachmentSubject(subject: string): [string, number] | undefined {
  const details = rsplitOnce(subject, ":");
  if (details == null) return;
  const [message, index] = details;
  const nextIndex = parseInteger(index);
  if (nextIndex == null) return;
  return !isEmpty(message) ? [message, nextIndex] : undefined;
}

/** The picture one attachment of a message answer is, when it has an address. */
export function picOf(file: Json) {
  const url = filterValue(asString(getField(file, "media")), (url) => url.startsWith("https://"));
  if (url == null) return;
  return {
    id: asString(getField(file, "id")) ?? url,
    name: (asString(getField(file, "name")) || undefined) ?? "image",
    bytes: asUnsigned(getField(file, "bytes")) ?? 0,
    url,
  };
}

/** The gallery of a conversation's messages: every picture of a type the filter keeps, oldest first. */
export function galleryOf(messages: Json, keeps: (value: string) => boolean) {
  const rows = (asArray(messages) ?? []).map((message) => {
    const pics = (asArray(message?.attachments) ?? [])
      .map(picOf)
      .filter((value) => value != null)
      .filter((pic) => matchesValue(extensionOf(pic.name), (ext) => keeps(ext)));
    return [asUnsigned(message?.at) ?? 0, pics] as const;
  });
  sortByKey(rows, (item) => item[0]);
  return rows.flatMap((item) => item[1]);
}

export type Pic = {
  id: string;
  name: string;
  bytes: number;
  url: string;
};

export type Viewer = {
  gallery: Pic[];
  index: number;
  dims: [number, number] | undefined;
  zoom: number;
};

const host = new Host();
let currentRoom = "";
const currentNsfw: Record<string, boolean> = Object.create(null);
let currentViewer: Viewer | undefined;
/** The picture a save is reading the bytes of. */
let saving: Pic | undefined;
/** A file ready to be handed over, for when the click that asked for it is too old by the time its bytes are here. */
let currentHeld: [string, string] | undefined;

function say(text: string) {
  if (host.boolean("toast")) {
    ui.toast(text);
  }
}

function sayDone(text: string) {
  if (host.boolean("toast")) {
    ui.toast_icon(text, "check");
  }
}

function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function openRoom() {
  return currentRoom;
}

function isNsfw(room: string) {
  if (isDm(room)) return false;
  const known = getField(currentNsfw, room);
  if (known != null) return known;
  let answer;
  const reply = host.ask(
    "rooms.get",
    {
      room,
    },
    "room",
  );
  if (reply != null && hasField(reply, "ok")) {
    const nextRoom = reply.ok;
    answer = asBoolean(getField(nextRoom, "nsfw"));
  } else {
    answer = undefined;
  }
  {
    const nsfw = answer;
    if (nsfw != null) {
      insert(currentNsfw, room, nsfw);
    }
  }
  return answer ?? false;
}

function start(action: string, target: string) {
  const parts = splitOnce(action, ".");
  if (parts == null) return;
  const [kind, verb] = parts;
  let pic;
  if (kind === "sticker") {
    pic = stickerPic(target);
  } else if (kind === "emoji") {
    pic = emojiPic(target);
  } else if (kind === "image") {
    const attachmentSubjectResult = attachmentSubject(target);
    if (attachmentSubjectResult == null) return say("That isn't a picture this plugin can read");
    const message = attachmentSubjectResult[0];
    const room = openRoom();
    return ask(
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
    run(verb, nextPic, false);
  } else {
    say("That one has no picture");
  }
}

function run(verb: string, pic: Pic, gallery: boolean) {
  if (verb === "copy_link") {
    const link = cleanLink(pic.url);
    copy(link);
  } else if (verb === "open_link") {
    open(cleanLink(pic.url));
  } else if (verb === "view") {
    view(pic, gallery);
  } else if (verb === "save") {
    save(pic);
  }
}

function copy(text: string) {
  const reply = host.ask(
    "clipboard.write",
    {
      text,
    },
    "copy",
  );
  if (reply != null && (hasField(reply, "denied") || hasField(reply, "error"))) {
    say("Yapfast couldn't copy the link");
  } else {
    sayDone("Link copied");
  }
}

function open(url: string) {
  const reply = host.ask(
    "open.url",
    {
      url,
    },
    "opened",
  );
  if (reply != null && (hasField(reply, "denied") || hasField(reply, "error"))) {
    say("Yapfast couldn't open the link; use Copy link");
  }
}

function view(pic: Pic, gallery: boolean) {
  currentViewer = {
    gallery: [pic],
    index: 0,
    dims: undefined,
    zoom: 1.0,
  };
  draw();
  readDims(pic);
  if (gallery && host.boolean("gallery_mode")) {
    const room = openRoom();
    const range = parseInteger(host.string("gallery_range")) ?? 100;
    ask(
      "messages.history",
      {
        room,
        limit: Math.min(500, Math.max(1, range)),
      },
      `history|${pic.id}`,
    );
  }
}
/** The picture's size in pixels, from its first bytes, when Yapfast holds it. */
function readDims(pic: Pic) {
  ask(
    "media.get",
    {
      url: pic.url,
    },
    `dims|${pic.id}`,
  );
}

function onCurrent() {
  const viewer = currentViewer;
  if (viewer == null) return;
  return getField(viewer.gallery, viewer.index);
}

function draw() {
  const entry = [currentViewer, onCurrent()] as const;
  if (!(entry[0] != null && entry[1] != null)) return;
  const [viewer, pic] = entry;
  const rows = [ui.row([ui.title(pic.name)])];
  const [width, height] = boxSize(viewer.dims, host.string("viewer_resize"), viewer.zoom);
  const picture = ui.image(pic.url, pic.name);
  picture.width = width;
  picture.height = height;
  if (host.boolean("pixel_mode")) {
    picture.pixelated = true;
  }
  rows.push(ui.row([picture]));
  const many = viewer.gallery.length > 1;
  if (many && host.boolean("gallery_mode")) {
    const cells = [
      ui.enabled(ui.icon_button("prev", "chevron-left", "Previous image"), viewer.index > 0),
      ui.enabled(
        ui.icon_button("next", "chevron-right", "Next image"),
        viewer.index + 1 < viewer.gallery.length,
      ),
    ];
    if (host.boolean("details")) {
      cells.push(ui.muted(`Image ${viewer.index + 1} of ${viewer.gallery.length}`));
    }
    rows.push(ui.row(cells));
  }
  const most = numericSetting(host, "zoom_level");
  if (host.boolean("zoom_mode") && most > 1.0) {
    rows.push(ui.row([ui.fill(ui.slider("zoom", "Zoom", viewer.zoom, 1.0, most))]));
  }
  if (host.boolean("details")) {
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
    rows.push(ui.row([ui.muted(`**Source:** ${ui.clip(cleanLink(pic.url), 110)}`)]));
    rows.push(ui.row([ui.muted(`**Size:** ${size}`)]));
  }
  rows.push(
    ui.end_buttons([
      ui.with_icon(ui.secondary("copy", "Copy link"), "chain"),
      ui.with_icon(ui.secondary("open", "Open link"), "external"),
      ui.with_icon(ui.primary("save", "Save as"), "download"),
    ]),
  );
  ui.dialog(ui.tree(rows));
}

function step(offset: number) {
  const nextViewer = currentViewer;
  if (nextViewer == null) return;
  const next = filterValue(
    checkedAddSigned(nextViewer.index, offset),
    (next) => next < nextViewer.gallery.length,
  );
  if (next == null) return;
  nextViewer.index = next;
  nextViewer.dims = undefined;
  const pic = nextViewer.gallery[next];
  draw();
  readDims(pic);
}

function save(pic: Pic) {
  saving = pic;
  ask(
    "media.get",
    {
      url: pic.url,
    },
    "bytes",
  );
}
/** Hands the file to Yapfast's save dialog. A click that is too old by now (the bytes came late) keeps the file and asks for a new one. */
function handOver(name: string, encoded: string) {
  const payload = {
    name,
    bytes_base64: encoded,
  };
  const reply = host.ask("files.save", payload, `saved|${name}`);
  if (reply != null && hasField(reply, "denied")) {
    offerHeld();
  } else if (reply != null && hasField(reply, "error")) {
    const message = answerReason(reply);
    currentHeld = undefined;
    say(`Couldn't save the image: ${message}`);
  }
}

function handleReply(tag: string, answer: Answer) {
  const [kind, rest] = splitOnce(tag, "|") ?? [tag, ""];
  let nextEntry;
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    nextEntry = value;
  } else if (hasField(answer, "denied") && kind === "saved" && currentHeld != null) {
    return offerHeld();
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    if (kind === "bytes") {
      saving = undefined;
      say(`Couldn't save the image: ${reason}`);
    } else if (kind === "saved") {
      currentHeld = undefined;
      say(`Couldn't save the image: ${reason}`);
    } else if (kind === "get" || kind === "history") {
      say(`Couldn't read the picture: ${reason}`);
    }
    return;
  } else {
    return;
  }
  if (kind === "get") {
    const parts = splitOnce(rest, "|") ?? [rest, ""];
    const [verb, target] = parts;
    const files: Json[] = asArray(getField(nextEntry, "attachments")) ?? [];
    const index = mapOr(attachmentSubject(target), MAX, (item) => item[1]);
    const file = files.find((file) => equal(asString(getField(file, "id")), target)) ?? files[index];
    const match = andThen(file, picOf);
    if (match != null) {
      const pic = match;
      run(verb, pic, true);
    } else {
      say("That picture has no address to work with");
    }
  } else if (kind === "dims") {
    if (missingOrMatches(onCurrent(), (pic) => pic.id !== rest)) return;
    const bytes = andThen(asString(getField(nextEntry, "bytes_base64")), base64Decode);
    const nextViewer = currentViewer;
    if (nextViewer != null) {
      nextViewer.dims = bytes && dimensions(bytes);
    }
    draw();
  } else if (kind === "history") {
    const current = filterValue(onCurrent(), (pic) => pic.id === rest);
    if (current == null) return;
    const keeps = (ext: string) => {
      const key = `filter_${ext}`;
      return IMAGE_TYPES.includes(ext) && host.boolean(key);
    };
    const gallery = galleryOf(nextEntry, keeps);
    const nextViewer = currentViewer;
    if (nextViewer != null) {
      const index = gallery.findIndex((pic) => pic.id === current.id);
      if (index >= 0) {
        nextViewer.gallery = gallery;
        nextViewer.index = index;
      }
    }
    draw();
  } else if (kind === "bytes") {
    const pic = saving;
    saving = undefined;
    if (pic == null) return;
    const encoded = asString(getField(nextEntry, "bytes_base64")) ?? "";
    const bytes = base64Decode(encoded) ?? new Uint8Array();
    const ext = host.boolean("fix_extension") ? (sniff(bytes) ?? "") : "";
    const name = savedName(pic.name, Math.trunc(Math.max(integerSetting(host, "save_name_length"), 1)), ext);
    currentHeld = [name, encoded];
    handOver(name, encoded);
  } else if (kind === "saved") {
    currentHeld = undefined;
    if (asBoolean(getField(nextEntry, "saved")) === true) {
      const name = asString(getField(nextEntry, "name")) ?? rest;
      sayDone(`Image saved as ${name}`);
    }
  }
}

function offerHeld() {
  const held = currentHeld;
  if (held != null) {
    const name = held[0];
    ui.dialog(
      ui.tree([
        ui.row([ui.title("Save Image As")]),
        ui.row([ui.muted(`${name} is ready: Yapfast wants a fresh click before it asks where to put it.`)]),
        ui.end_buttons([ui.with_icon(ui.primary("save_held", "Save as"), "download")]),
      ]),
    );
  }
}

function decorate(request: DecorateRequest) {
  return host.boolean("nsfw_mode") && isNsfw(request.room)
    ? {
        blur_media: true,
      }
    : undefined;
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (answers.settings.some((key) => key === "nsfw_mode")) {
    redecorate();
  }
  if (answers.touched() && currentViewer != null) {
    draw();
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    const room = event.room ?? "";
    const asBool = asBoolean(getField(event.payload, "nsfw"));
    if (asBool != null) {
      const nsfw = asBool;
      insert(currentNsfw, room, nsfw);
    }
    currentRoom = room;
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    showForm(
      "Details and a gallery for a picture, View sticker for a sticker, and Copy link, Open link, View and Save as for a custom emoji. Yapfast's own picture menu already copies, opens and saves a picture. Reverse image search is the Reverse Image Search plugin's Search row, and an avatar or a server icon is View Icons'.",
      SECTIONS,
    );
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      let nextTarget;
      const nextEmoji = input.emoji;
      if (nextEmoji != null && action.startsWith("emoji.")) {
        nextTarget = emojiMarkup(nextEmoji);
      } else {
        nextTarget = target;
      }
      start(action, nextTarget);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentViewer = undefined;
      currentHeld = undefined;
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "prev") {
        step(-1);
      } else if (id === "next") {
        step(1);
      } else if (id === "zoom") {
        const nextViewer = currentViewer;
        if (nextViewer != null) {
          nextViewer.zoom = decimal(value) ?? 1.0;
        }
        draw();
      } else if (id === "copy") {
        const pic = onCurrent();
        if (pic != null) {
          copy(cleanLink(pic.url));
        }
      } else if (id === "open") {
        const pic = onCurrent();
        if (pic != null) {
          open(cleanLink(pic.url));
        }
      } else if (id === "save") {
        const pic = onCurrent();
        if (pic != null) {
          save(pic);
        }
      } else if (id === "save_held") {
        const snapshot = currentHeld;
        if (snapshot != null) {
          const [name, encoded] = snapshot;
          handOver(name, encoded);
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
