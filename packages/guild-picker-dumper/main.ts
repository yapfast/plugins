import type { Input } from "../../kit/input";
import { GIF8, RIFF, WEBP } from "../../kit/markers";
import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  base64_encode as base64Encode,
  discord_emoji_url as discordEmojiUrl,
  equal,
  front,
  get as getField,
  get_mut as getMutableField,
  has as hasField,
  insert,
  into_bytes as intoBytes,
  is_ascii_whitespace as isAsciiWhitespace,
  is_control as isControl,
  is_empty as isEmpty,
  items as entriesOf,
  json_to_string_pretty as jsonToStringPretty,
  len as lengthOf,
  map as mapValue,
  push_back as pushBack,
  range,
  reason as answerReason,
  remove,
  rsplit_once as rsplitOnce,
  starts_with as startsWith,
  timers_after as timersAfter,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";
import { Zip } from "./zip";
export const PER_CALL = 6;
export const AHEAD = 2;

/** Characters a file name can't hold on some system, made `_`. */
export function clean(name: string) {
  const cleaned = Array.from(name)
    .map((c) => {
      if (
        !!(
          c === "<" ||
          c === ">" ||
          c === ":" ||
          c === '"' ||
          c === "/" ||
          c === "\\" ||
          c === "|" ||
          c === "?" ||
          c === "*"
        ) ||
        isControl(c)
      )
        return "_";
      return c;
    })
    .join("");
  const nextCleaned = trimStartMatches(cleaned.trim(), ".");
  if (isEmpty(nextCleaned)) return "unnamed";
  return nextCleaned;
}

/** The items a `servers.details` answer lists, as the settings pick them. */
export function items(
  details: Json,
  emojis: boolean,
  stickers: boolean,
  size: string,
  lottie: boolean,
  unavailable: boolean,
) {
  const out = [];
  if (emojis) {
    for (const emoji of asArray(getField(details, "emojis")) ?? []) {
      const id = asString(emoji?.id);
      if (id == null) continue;
      if (!unavailable && emoji?.available === false) continue;
      const animated = asBoolean(emoji?.animated) ?? false;
      const base = discordEmojiUrl(id, animated);
      const url = size === "original" ? base : `${base}?size=${size}&quality=lossless`;
      out.push({
        kind: "Emoji",
        id,
        name: asString(emoji?.name) ?? "emoji",
        tries: [url],
        animated,
        format: 0,
      });
    }
  }
  if (stickers) {
    for (const sticker of asArray(getField(details, "stickers")) ?? []) {
      const id = asString(sticker?.id);
      if (id == null) continue;
      const format = asUnsigned(sticker?.format) ?? 1;
      const file = (ext: string) => `https://media.discordapp.net/stickers/${id}.${ext}`;
      let tries;
      if (format === 3 && !lottie) continue;
      if (format === 3) {
        tries = [file("json")];
      } else if (format === 4) {
        tries = [file("gif")];
      } else if (format === 2) {
        tries = [file("png"), file("gif")];
      } else {
        tries = [file("png")];
      }
      out.push({
        kind: "Sticker",
        id,
        name: asString(sticker?.name) ?? "sticker",
        tries,
        animated: format === 2 || format === 4,
        format,
      });
    }
  }
  return out;
}

/** What a file is from its first bytes. */
export function sniff(bytes: number[] | Uint8Array) {
  if (startsWith(bytes, [137, 80, 78, 71, 13, 10, 26, 10])) return "png";
  if (startsWith(bytes, GIF8)) return "gif";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (lengthOf(bytes) > 12 && equal(bytes.slice(0, 4), RIFF) && equal(bytes.slice(8, 12), WEBP))
    return "webp";
  if (bytes.find((b) => !isAsciiWhitespace(b)) === "{".charCodeAt(0)) return "json";
}

/** The extension an item's file is saved with. */
export function extension(item: Item, sniffed: string, apng: string) {
  if (item.kind === "Sticker" && item.format === 2 && sniffed === "png") return apng;
  return sniffed;
}

/** A file's name as the setting says, without its folder. */
export function fileName(item: Item, ext: string, naming: string) {
  const name = clean(item.name);
  if (naming === "name") return `${name}.${ext}`;
  if (naming === "id") return `${item.id}.${ext}`;
  return `${name}_${item.id}.${ext}`;
}

/** `name` made unique among `used`: `a.png`, then `a_2.png`. */
export function unique(name: string, used: string[]) {
  if (insert(used, name)) return name;
  const [stem, ext] = rsplitOnce(name, ".") ?? [name, ""];
  for (const n of entriesOf(range(2, undefined))) {
    const candidate = isEmpty(ext) ? `${stem}_${n}` : `${stem}_${n}.${ext}`;
    if (insert(used, candidate)) return candidate;
  }
  throw Error("unexpected state");
}
export const SECTIONS = [
  ["Files", ["packing", "naming", "list"]],
  ["Zip files", ["folders", "part_kb"]],
  ["Emoji", ["emoji_size", "unavailable"]],
  ["Stickers", ["apng_ext", "lottie"]],
];

export function drawPage() {
  showForm(undefined, SECTIONS);
}

export type Item = {
  kind: string;
  id: string;
  name: string;
  /** Addresses to read, the first that answers wins. */
  tries: string[];
  animated: boolean;
  /** A sticker's format: 1 PNG, 2 APNG, 3 Lottie, 4 GIF. */
  format: number;
};

export type Out = {
  name: string;
  bytes: number[] | Uint8Array;
};

const host = new Host();
let servers: [string, string][] = [];
let currentServer = "";
let what = "";
let currentItems: Item[] = [];
let currentNext = 0;
/** A read is out, waiting for its answer. */
let reading = false;
let currentUrl = "";
let currentZip: Zip | undefined;
let parts = 0;
const currentUsed: string[] = [];
let ready: Out[] = [];
let saving = false;
let saved = 0;
const failed: string[] = [];
const listed: Json[] = [];
let finished = false;
let running = false;
let currentShown = false;
let status = "";

function ask(method: string, payload: Json, tag: string) {
  return host.ask(method, payload, tag);
}

function serverName() {
  return (
    mapValue(
      servers.find((item) => {
        const id = item[0];
        return id === currentServer;
      }),
      (item) => {
        const name = item[1];
        return name;
      },
    ) ?? `server-${currentServer}`
  );
}

function start(server: string, action: string) {
  if (running && !finished) {
    currentShown = true;
    status = "A download is already under way; finish or cancel it first.";
    draw();
    return;
  }
  currentItems = [];
  currentNext = 0;
  reading = false;
  currentUrl = "";
  currentZip = undefined;
  parts = 0;
  currentUsed.length = 0;
  ready = [];
  saving = false;
  saved = 0;
  failed.length = 0;
  listed.length = 0;
  finished = false;
  currentServer = discordId(server) ?? server;
  what = action;
  running = true;
  currentShown = true;
  status = "Reading the server's emoji and stickers";
  draw();
  {
    if (servers.length === 0) {
      const entry = ask("servers.list", {}, "servers");
      if (entry != null) {
        const answer = entry;
        handleReply("servers", answer);
      }
    }
  }
  {
    const answer = ask(
      "servers.details",
      {
        server: currentServer,
      },
      "details",
    );
    if (answer != null) {
      handleReply("details", answer);
    }
  }
}

function kindsWord() {
  const mode = what;
  if (mode === "emojis") return "emojis";
  if (mode === "stickers") return "stickers";
  return "emojis-and-stickers";
}

function readDetails(value: Json) {
  const emojis = what !== "stickers";
  const stickers = what !== "emojis";
  currentItems = items(
    value,
    emojis,
    stickers,
    host.string("emoji_size"),
    host.boolean("lottie"),
    host.boolean("unavailable"),
  );
  if (currentItems.length === 0) {
    finished = true;
    const missing = emojis && stickers ? "emoji or stickers" : emojis ? "emoji" : "stickers";
    status = `This server has no ${missing} to download.`;
    draw();
    return;
  }
  status = `Reading ${currentItems.length} files`;
  pump();
}
/** Reads files until one is out, the saves waiting are enough, or this call has read its share; a timer carries on. */
function pump() {
  let read = 0;
  while (running && !reading && currentNext < currentItems.length && ready.length < AHEAD) {
    if (read >= PER_CALL) {
      timersAfter(50, "pump");
      break;
    }
    read += 1;
    readCurrent();
  }
  if (running && !reading && currentNext >= currentItems.length && !finished) {
    finish();
  }
  draw();
}

function readCurrent() {
  const item = getMutableField(currentItems, currentNext);
  if (item == null) return;
  if (isEmpty(item.tries)) {
    const name = item.name;
    failed.push(name);
    currentNext += 1;
    return;
  }
  const url = remove(item.tries, 0);
  currentUrl = url;
  reading = true;
  const answer = ask(
    "media.get",
    {
      url,
    },
    "media",
  );
  if (answer != null) {
    got(answer);
  }
}

function got(answer: Answer) {
  reading = false;
  let bytes;
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    bytes = andThen(asString(getField(value, "bytes_base64")), base64Decode);
  } else {
    bytes = undefined;
  }
  const snapshot = currentItems[currentNext];
  if (snapshot == null) return;
  const sniffed = andThen(bytes, sniff);
  const entry = [bytes, sniffed] as const;
  if (!(entry[0] != null && entry[1] != null)) {
    if (currentItems[currentNext].tries.length === 0) {
      failed.push(snapshot.name);
      currentNext += 1;
    }
    return;
  }
  const [nextBytes, nextSniffed] = entry;
  currentNext += 1;
  const ext = extension(snapshot, nextSniffed, host.string("apng_ext"));
  const name = fileName(snapshot, ext, host.string("naming"));
  if (host.boolean("list")) {
    listed.push({
      kind: snapshot.kind === "Emoji" ? "emoji" : "sticker",
      id: snapshot.id,
      name: snapshot.name,
      animated: snapshot.animated,
      file: name,
      url: currentUrl.split("?")[0] ?? "",
    });
  }
  put(name, snapshot.kind, nextBytes);
}

function partBytes() {
  return Math.trunc(Math.min(740, Math.max(64, integerSetting(host, "part_kb")))) << 10;
}
/** One file into the current zip, or handed over by itself. */
function put(name: string, kind: string, bytes: number[] | Uint8Array) {
  const zipped = host.string("packing") !== "files";
  if (!zipped) {
    const uniqueName = unique(name, currentUsed);
    pushBack(ready, {
      name: uniqueName,
      bytes,
    });
    return;
  }
  let folder;
  if (!host.boolean("folders") || what !== "both") {
    folder = "";
  } else if (kind === "Emoji") {
    folder = "emojis/";
  } else {
    folder = "stickers/";
  }
  const nextName = unique(`${folder}${name}`, currentUsed);
  const most = partBytes();
  const nextZip = currentZip;
  if (nextZip != null) {
    if (!nextZip.isEmpty() && nextZip.sizeWith(nextName, lengthOf(bytes)) > most) {
      closePart();
    }
  }
  (currentZip ??= new Zip(appNowMs())).add(nextName, bytes);
}

function closePart() {
  const zip = currentZip;
  currentZip = undefined;
  if (zip == null) return;
  if (zip.isEmpty()) return;
  parts += 1;
  const base = `${clean(serverName())}-${kindsWord()}`;
  const name = parts === 1 ? `${base}.zip` : `${base}-${parts}.zip`;
  pushBack(ready, {
    name,
    bytes: zip.finish(),
  });
}

function finish() {
  finished = true;
  if (listed.length !== 0) {
    const list =
      jsonToStringPretty({
        server: currentServer,
        name: serverName(),
        items: listed,
      }) ?? "";
    const name = `${clean(serverName())}-${kindsWord()}-list.json`;
    put(name, "Emoji", intoBytes(list));
  }
  closePart();
  status = "";
}

function save() {
  if (saving) return;
  const out = front(ready);
  if (out == null) return;
  if (lengthOf(out.bytes) > 740 << 10) {
    status = `${out.name} is ${Math.ceil(lengthOf(out.bytes) / 1024)} KB, more than one save carries; it is skipped.`;
    ready.shift();
    return pump();
  }
  saving = true;
  const payload = {
    name: out.name,
    bytes_base64: base64Encode(out.bytes),
  };
  const answer = ask("files.save", payload, "saved");
  if (answer != null) {
    handleReply("saved", answer);
  }
  draw();
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "servers") {
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      servers = [];
      for (const server of asArray(value) ?? []) {
        if (typeof server?.id === "string" && typeof server.name === "string")
          servers.push([discordId(server.id) ?? "", server.name]);
      }
    } else if (answer === "unsupported") {
    }
  } else if (tag === "details") {
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      readDetails(value);
    } else if (hasField(answer, "denied") || hasField(answer, "error")) {
      const reason = answerReason(answer);
      finished = true;
      running = false;
      status = `Yapfast couldn't read that server: ${reason}`;
      draw();
    }
  } else if (tag === "media") {
    got(answer);
    pump();
  } else if (tag === "saved") {
    saving = false;
    if (answer !== "unsupported" && "ok" in answer && getField(answer.ok, "saved") === true) {
      const value = answer.ok;
      ready.shift();
      saved += 1;
      ui.toast(`Saved ${asString(getField(value, "name")) ?? "the file"}`);
    } else if (answer !== "unsupported" && "ok" in answer) {
      status = "Not saved; Save tries it again, Skip leaves it out.";
    } else if (hasField(answer, "denied") || hasField(answer, "error")) {
      const reason = answerReason(answer);
      status = `Couldn't save: ${reason}`;
    }
    pump();
  }
}

function draw() {
  if (!currentShown) return;
  const title = `Download ${serverName()}'s ${kindsWord().replaceAll("-", " ")}`;
  const rows = [ui.row([ui.title(title)])];
  const total = Math.max(currentItems.length, 1);
  if (currentItems.length !== 0) {
    const bar = ui.progress(
      `${Math.min(currentNext, currentItems.length)} of ${currentItems.length} read`,
      Math.min(currentNext, total),
      0.0,
      total,
      "accent",
    );
    bar.fill = true;
    rows.push(ui.row([bar]));
  }
  if (status.length !== 0) {
    rows.push(ui.row([ui.muted(status)]));
  }
  const buttons = [];
  if (running && !finished) {
    buttons.push(ui.secondary("cancel", "Cancel"));
  }
  const out = front(ready);
  if (out != null) {
    const size = Math.ceil(lengthOf(out.bytes) / 1024);
    const waiting = ready.length - 1;
    const more = waiting === 0 ? "" : ` · ${waiting} more waiting`;
    rows.push(ui.card([ui.heading(out.name), ui.muted(`${size} KB${more}`)]));
    buttons.push(ui.ghost("skip", "Skip it"));
    buttons.push(ui.enabled(ui.primary("save", `Save ${ui.clip(out.name, 48)}`), !saving));
  } else if (finished && running) {
    rows.push(ui.row([ui.text(`Done: ${saved} file${saved === 1 ? "" : "s"} saved.`)]));
  } else if (running) {
    rows.push(ui.row([ui.spinner("Reading")]));
  }
  if (failed.length !== 0) {
    const shown = failed.slice(0, 12);
    rows.push(ui.row([ui.muted(`Couldn't read: ${shown.join(", ")}${failed.length > 12 ? ", …" : ""}`)]));
  }
  if (ready.length > 1 && saved === 0) {
    rows.push(
      ui.row([
        ui.muted("Yapfast saves 768 KB at most per file, one click each, so a big server comes in parts."),
      ]),
    );
  }
  if (buttons.length !== 0) {
    rows.push(ui.end_buttons(buttons));
  }
  ui.dialog(ui.tree(rows));
}

function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}

function handleTimer(tag: string) {
  if (tag === "pump") {
    pump();
  }
}

register({
  activate() {
    host.load(manifest);
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      start(target, action);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "save") {
        save();
      } else if (id === "skip") {
        ready.shift();
        pump();
      } else if (id === "cancel") {
        running = false;
        finished = true;
        ready = [];
        currentZip = undefined;
        status = "Cancelled.";
        draw();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentShown = false;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
