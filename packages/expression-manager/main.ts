import type { Input } from "../../kit/input";
import { GIF8, RIFF, WEBP } from "../../kit/markers";
import { post, register, type Answer, type Batch, type Cell, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_slice as asSlice,
  as_str as asString,
  base64_decode as base64Decode,
  base64_encode as base64Encode,
  bitAnd,
  chars,
  discord_Emoji_parse as parseEmoji,
  discord_emoji_url as discordEmojiUrl,
  emojiMarkup,
  equal,
  filter as filterValue,
  filter_map as filterMap,
  get as getField,
  has as hasField,
  insert,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_ascii_whitespace as isAsciiWhitespace,
  is_empty as isEmpty,
  items,
  joinText,
  len as lengthOf,
  map as mapValue,
  map_or as mapOr,
  map_or_else as mapOrElse,
  parse as parseInteger,
  reason as answerReason,
  remove,
  rsplit,
  rsplit_once as getRsplitOnce,
  sort_by_key as sortByKey,
  split as splitText,
  split_whitespace as splitWhitespace,
  starts_with as startsWith,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, putStored } from "../../kit/host";
import { discord_id as discordId, room_parts as roomParts, server_id as serverId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const EMOJI_BYTES = 256 << 10;
export const STICKER_BYTES = 512 << 10;
export const GESTURE_MS = 4_500;
export const MOST_SERVERS = 120;

/** A custom emoji from its key: `name:id` (how the host names one, with whether it moves in the menu input), `<:name:id>` or `<a:name:id>`; `undefined` for a Unicode one. */
export function customEmoji(key: string): [string, string, boolean] | undefined {
  const emoji = parseEmoji(key);
  if (!emoji || !("id" in emoji)) return;
  const id = emoji.id;
  if (id == null) return;
  return [id, emoji.name.split("~")[0] ?? emoji.name, emoji.animated];
}

export function emojiFile(id: string, animated: boolean) {
  return discordEmojiUrl(id, animated);
}

export function emojiLink(id: string, animated: boolean) {
  return `${emojiFile(id, animated)}?size=128&quality=lossless`;
}

export function stickerFile(id: string, ext: string) {
  return `https://media.discordapp.net/stickers/${id}.${ext}`;
}

export function stickerLink(id: string) {
  return `${stickerFile(id, "png")}?size=512&lossless=true`;
}

/** What a file is, from its first bytes: `png`, `gif`, `jpg`, `webp`, or `json` for a Lottie sticker, which Discord's upload doesn't take. */
export function sniff(bytes: number[] | Uint8Array) {
  if (startsWith(bytes, [137, 80, 78, 71, 13, 10, 26, 10])) return "png";
  if (startsWith(bytes, GIF8)) return "gif";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (bytes.length > 12 && equal(bytes.slice(0, 4), RIFF) && equal(bytes.slice(8, 12), WEBP)) return "webp";
  if (bytes.find((b) => !isAsciiWhitespace(b)) === "{".charCodeAt(0)) return "json";
}

/** A name Discord takes for an emoji: letters, digits and `_`, 2 to 32 of them. */
export function emojiName(name: string) {
  let out = Array.from(name)
    .map((c) => {
      if (isAsciiAlphanumeric(c) || c === "_") return c;
      return "_";
    })
    .slice(0, 32)
    .join("");
  while (chars(out).count() < 2) {
    out += "_";
  }
  return out;
}

/** A sticker's name: 2 to 30 characters. */
export function stickerName(name: string) {
  let out = Array.from(name.trim()).slice(0, 30).join("");
  while (chars(out).count() < 2) {
    out += "_";
  }
  return out;
}

/** A file's name without its extension, as a name to start from. */
export function stem(file: string) {
  const nextFile = splitText(file, ["?", "#"]).next() ?? file;
  const filename = rsplit(nextFile, "/").next() ?? nextFile;
  return getRsplitOnce(filename, ".")?.[0] ?? filename;
}

/** A server's initials, as Discord draws a server with no icon. */
export function acronym(name: string) {
  return joinText(filterMap(splitWhitespace(name), (word) => chars(word).next()).take(6));
}
export const ADMINISTRATOR = 1 << 3;
export const MANAGE_EXPRESSIONS = 1 << 30;
export const CREATE_EXPRESSIONS = 2 ** 43;

/** Whether a server's permission bits (a decimal string) let the account add emoji and stickers there; none when they're missing or aren't a number. */
export function mayAddExpressions(permissions: string) {
  const bits = parseInteger(permissions.trim());
  if (bits == null) return;
  return bitAnd(bits, ADMINISTRATOR + MANAGE_EXPRESSIONS + CREATE_EXPRESSIONS) !== 0;
}

/** A server's icon at a size for a tile, when it is a picture on Discord's CDN. */
export function iconAddress(icon: string) {
  const lower = icon.toLowerCase();
  if (
    !(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")) ||
    icon.length > 2000
  )
    return;
  return `${splitText(icon, ["?", "#"]).next() ?? icon}?size=64`;
}

export class Job {
  kind: string | undefined = undefined;
  title = "";

  /** Addresses to read, the first that answers with a picture wins. */
  tries: string[] = [];
  link = "";
  name = "";
  tags = "";
  description = "";
  bytes: number[] | Uint8Array | undefined = undefined;
  ext = "";
  status = "";
  busy = false;
  save_wanted = false;

  /** The server a clone went to, for the answer's words. */
  target = "";
}

const host = new Host();
let currentJob = new Job();
let currentRoom = "";
let currentServers: [string, string][] = [];
/** Each server's icon (a picture on Discord's CDN), and whether the account's permissions there let it add expressions, as `servers.list` says. */
const icons: Record<string, string> = Object.create(null);
const mayAdd: Record<string, boolean> = Object.create(null);
let names: Record<string, string> = Object.create(null);
let askedAt = 0;
/** A dialog of `files.save` is open. */
let saving = false;
/** The clone dialog is on screen; once closed, late answers don't reopen it. */
let shown = false;

function toast(text: string) {
  if (host.boolean("toasts")) {
    ui.toast(text);
  }
}

function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
/** The servers of a `servers.list` answer, by name; their icons and whether the account may add expressions there are kept beside. */
function learnServers(list: Json[]) {
  const servers: [string, string][] = [];
  for (const server of items(list)) {
    const id = asString(server?.id);
    if (id == null) continue;
    const match = andThen(asString(server?.icon), iconAddress);
    if (match != null) {
      const icon = match;
      insert(icons, id, icon);
    }
    const may = andThen(asString(server?.permissions), mayAddExpressions);
    if (may != null) {
      insert(mayAdd, id, may);
    }
    servers.push([id, asString(server?.name) ?? "Server"]);
  }
  sortByKey(servers, (item) => {
    const name = item[1];
    return name.toLowerCase();
  });
  return servers;
}
/** Servers in the order the dialog shows them. */
function orderedServers() {
  if (!host.boolean("last_first")) return currentServers;
  const last = getStored(host, "last");
  const index = currentServers.findIndex(([id]) => id === last);
  if (index <= 0) return currentServers;
  return [currentServers[index], ...currentServers.slice(0, index), ...currentServers.slice(index + 1)];
}

function start(job: Job) {
  askedAt = appNowMs();
  currentJob = job;
  shown = true;
  currentJob.busy = true;
  currentJob.status = "Reading the picture…";
  if (currentServers.length === 0) {
    ask("servers.list", {}, "servers");
  }
  draw();
  fetchNext();
}

function fetchNext() {
  if (currentJob.tries.length === 0) {
    currentJob.busy = false;
    if (
      currentJob.bytes == null &&
      !currentJob.status.startsWith("Couldn't") &&
      !currentJob.status.includes("Lottie")
    ) {
      currentJob.status = "Couldn't read the picture.";
    }
    draw();
    return;
  }
  const url = remove(currentJob.tries, 0);
  ask(
    "media.get",
    {
      url,
    },
    "media",
  );
}

function gotMedia(answer: Answer) {
  let bytes;
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    bytes = andThen(asString(getField(value, "bytes_base64")), base64Decode);
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    currentJob.status = `Couldn't read the picture: ${reason}`;
    bytes = undefined;
  } else {
    bytes = undefined;
  }
  const entry = bytes;
  if (entry == null) return fetchNext();
  const cap = currentJob.kind === "Sticker" ? STICKER_BYTES : EMOJI_BYTES;
  const detected = sniff(entry);
  if (detected != null && detected === "json") {
    currentJob.tries = [];
    currentJob.status =
      "This is a Lottie sticker (an animation Discord draws itself); Discord's upload takes PNG, APNG and GIF only.";
    return fetchNext();
  } else if ((detected != null && detected === "webp") || detected == null) {
    currentJob.status = "That file isn't a PNG, JPEG or GIF, which is what Discord takes.";
    return fetchNext();
  } else if (detected != null && lengthOf(entry) > cap) {
    const ext = detected;
    currentJob.status = `The ${ext.toUpperCase()} is ${Math.ceil(lengthOf(entry) / 1024)} KB; Discord takes ${cap === EMOJI_BYTES ? "emoji" : "stickers"} up to ${Math.trunc(cap / 1024)} KB.`;
    return fetchNext();
  } else if (detected != null) {
    const ext = detected;
    currentJob.ext = ext;
    currentJob.status = `${ext.toUpperCase()}, ${Math.ceil(lengthOf(entry) / 1024)} KB. Pick a server to add it to.`;
    currentJob.bytes = entry;
    currentJob.tries = [];
    currentJob.busy = false;
  }
  if (currentJob.save_wanted) {
    currentJob.save_wanted = false;
    if (Math.max(0, appNowMs() - askedAt) <= GESTURE_MS) {
      save();
    } else {
      currentJob.status += " Press Save file again.";
    }
  }
  draw();
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "media") {
    gotMedia(answer);
  } else if (tag === "servers") {
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      currentServers = learnServers(mapOr(asArray(value), [], asSlice));
      draw();
    } else if (answer === "unsupported") {
      ask(
        "rooms.list",
        {
          limit: 400,
        },
        "rooms",
      );
    }
  } else if (tag === "rooms") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const rooms = answer.ok;
      const servers: [string, string][] = [];
      for (const room of items(rooms)) {
        const server = filterValue(asString(room?.server), (s) => s !== "@me");
        if (server == null) continue;
        if (
          servers.some((nextItem) => {
            const id = nextItem[0];
            return id === server;
          })
        )
          continue;
        const channels = rooms
          .filter((r) => getField(r, "server") === server)
          .map((r) => asString(getField(r, "name")))
          .filter((value) => value != null)
          .slice(0, 2)
          .map((n) => `#${n}`);
        servers.push([server, `Server · ${channels.join(", ")}`]);
      }
      currentServers = servers;
      draw();
    }
  } else if (tag === "message") {
    if (!(answer !== "unsupported" && "ok" in answer)) {
      currentJob.busy = false;
      currentJob.status = "Couldn't read that message.";
      return draw();
    }
    const message = answer.ok;
    const index = parseInteger(currentJob.link) ?? 0;
    const file = getField(message, "attachments")[index];
    const address = asString(file?.media) ?? asString(file?.url) ?? "";
    if (isEmpty(address)) {
      currentJob.busy = false;
      currentJob.status = "That picture has no address Yapfast can read.";
      return draw();
    }
    const name = mapValue(asString(file?.name), stem) ?? "picture";
    currentJob.name = currentJob.kind === "Emoji" ? emojiName(name) : stickerName(name);
    currentJob.link = address;
    currentJob.tries = [address];
    fetchNext();
  } else if (tag === "added") {
    const ok = answer !== "unsupported" && "ok" in answer;
    const words = ok
      ? "Successfully cloned " + currentJob.name + " to " + currentJob.target + "!"
      : "Failed to clone: " + (answerReason(answer) ?? "this Yapfast can't add emoji or stickers");
    currentJob.busy = false;
    currentJob.status = ok && host.boolean("toasts") ? "" : words;
    if (ok) {
      toast(words);
    } else {
      ui.toast(words);
    }
    draw();
  } else if (tag === "saved") {
    saving = false;
    if (answer !== "unsupported" && "ok" in answer && getField(answer.ok, "saved") === true) {
      const value = answer.ok;
      toast(`Saved ${asString(getField(value, "name")) ?? "the file"}`);
    } else if (
      !(answer !== "unsupported" && "ok" in answer) &&
      (hasField(answer, "denied") || hasField(answer, "error"))
    ) {
      const reason = answerReason(answer);
      ui.toast(`Couldn't save: ${reason}`);
    }
  }
}

function draw() {
  const job = currentJob;
  const nextKind = job.kind;
  if (nextKind == null) return;
  if (!shown) return;
  const rows = [ui.row([ui.title(job.title)])];
  if (job.link.startsWith("https://") && !job.link.includes(".json")) {
    const picture = ui.image(job.link, "");
    picture.width = 32;
    picture.height = 32;
    rows.push(ui.row([picture]));
  }
  if (job.busy) {
    rows.push(ui.row([ui.spinner(job.status)]));
  } else if (job.status.length !== 0) {
    rows.push(ui.row([ui.muted(job.status)]));
  }
  rows.push(ui.row([ui.caption("Custom Name")]));
  rows.push(
    ui.row([
      ui.input(
        "name",
        nextKind === "Emoji" ? "2 to 32 letters, digits or _" : "2 to 30 characters",
        job.name,
      ),
    ]),
  );
  if (nextKind === "Sticker") {
    rows.push(
      ui.row([
        ui.input("tags", "Related emoji", job.tags),
        ui.input("description", "Description (optional)", job.description),
      ]),
    );
  }
  const ready = job.bytes != null;
  const servers = orderedServers();
  if (isEmpty(servers)) {
    rows.push(ui.row([ui.spinner("Your servers are loading")]));
  } else {
    const cells = [...servers.slice(0, MOST_SERVERS).entries()]
      .filter((item) => {
        const id = item[1][0];
        return getField(mayAdd, id) ?? true;
      })
      .map((item) => {
        const index = item[0];
        const id = item[1][0];
        const name = item[1][1];
        let cell: Cell;
        const icon = icons[id];
        if (icon != null) {
          cell = {
            kind: "tile",
            id: `srv.${index}`,
            text: ui.clip(name, 64),
            src: icon,
            round: true,
            width: 80,
          };
        } else {
          cell = ui.button(`srv.${index}`, acronym(name));
        }
        cell.enabled = ready && !job.busy;
        return ui.tip(cell, name);
      });
    if (cells.length === 0) {
      rows.push(ui.row([ui.muted("None of your servers lets you add emoji or stickers.")]));
    } else {
      rows.push(ui.row([ui.grid(4, cells)]));
    }
  }
  const buttons = [];
  if (host.boolean("links") && job.link.length !== 0 && job.link.startsWith("https://")) {
    buttons.push(ui.small(ui.secondary("copy", "Copy link")));
    buttons.push(ui.small(ui.secondary("open", "Open link")));
  }
  buttons.push(ui.small(ui.secondary("save", "Save file")));
  rows.push(ui.end_buttons(buttons));
  ui.dialog(ui.tree(rows));
}

function save() {
  const nextBytes = currentJob.bytes;
  if (nextBytes == null) {
    currentJob.save_wanted = true;
    return;
  }
  if (saving) return;
  const name = `${currentJob.name}.${currentJob.ext}`;
  const payload = {
    name,
    bytes_base64: base64Encode(nextBytes),
  };
  saving = true;
  ask("files.save", payload, "saved");
}

function cloneTo(index: number) {
  const servers = orderedServers();
  const selectedServer = index < MOST_SERVERS ? servers[index] : undefined;
  if (selectedServer == null) return;
  const [server, serverName] = selectedServer;
  const bytes = currentJob.bytes;
  if (bytes == null) return;
  const kind = currentJob.kind;
  currentJob.name = kind === "Emoji" ? emojiName(currentJob.name) : stickerName(currentJob.name);
  currentJob.busy = true;
  currentJob.status = `Cloning to ${serverName}`;
  currentJob.target = serverName;
  putStored(host, "last", server);
  draw();
  const target = serverId(server);
  const image = base64Encode(bytes);
  if (kind === "Emoji") {
    ask(
      "discord.add_emoji",
      {
        server: target,
        name: currentJob.name,
        image_base64: image,
      },
      "added",
    );
  } else {
    const tags = currentJob.tags.trim().length === 0 ? host.string("sticker_tags") : currentJob.tags;
    const nextTags = tags.trim().length === 0 ? "👻" : tags;
    ask(
      "discord.add_sticker",
      {
        server: target,
        name: currentJob.name,
        tags: nextTags,
        description: currentJob.description,
        image_base64: image,
      },
      "added",
    );
  }
}

function copy(link: string) {
  if (link.length === 0) return;
  post("clipboard.write", {
    text: link,
  });
  toast("Link copied!");
}
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentRoom;
}

function menu(action: string, target: string) {
  if (action === "emoji" || action === "emoji-copy") {
    const customEmojiResult = customEmoji(target);
    if (customEmojiResult == null) {
      ui.toast("That's a Unicode emoji: only a server's custom emoji can be cloned or saved");
      return;
    }
    const id = customEmojiResult[0];
    const name = customEmojiResult[1];
    const animated = customEmojiResult[2];
    if (action === "emoji-copy") return copy(emojiLink(id, animated));
    start(
      Object.assign(new Job(), {
        kind: "Emoji",
        title: `Clone :${name}:`,
        tries: [emojiFile(id, animated)],
        link: emojiLink(id, animated),
        name: emojiName(name),
      }),
    );
  } else if (action === "sticker" || action === "sticker-copy" || action === "sticker-open") {
    const id = discordId(target) ?? target;
    if (action === "sticker-copy") return copy(stickerLink(id));
    if (action === "sticker-open") {
      post("open.url", {
        url: stickerLink(id),
      });
      return;
    }
    const known = names[id];
    const name = known ?? "sticker";
    start(
      Object.assign(new Job(), {
        kind: "Sticker",
        title: mapOrElse(
          known,
          () => "Clone the sticker",
          (nextName) => `Clone the sticker ${nextName}`,
        ),
        tries: [stickerFile(id, "png"), stickerFile(id, "gif"), `${stickerFile(id, "png")}?size=320`],
        link: stickerLink(id),
        name: stickerName(name),
      }),
    );
  } else if (action === "image-emoji" || action === "image-sticker") {
    const rsplitOnce = getRsplitOnce(target, ":");
    if (rsplitOnce == null) return;
    const [message, index] = rsplitOnce;
    const kind = action === "image-emoji" ? "Emoji" : "Sticker";
    start(
      Object.assign(new Job(), {
        kind,
        title: kind === "Emoji" ? "Upload this picture as an emoji" : "Upload this picture as a sticker",
        link: index,
      }),
    );
    const room = openRoom();
    ask(
      "messages.get",
      {
        room,
        message,
      },
      "message",
    );
  }
}

function dialogInput(id: string, value: string) {
  if (id === "name") {
    currentJob.name = value;
  } else if (id === "tags") {
    currentJob.tags = value;
  } else if (id === "description") {
    currentJob.description = value;
  } else if (id === "save") {
    askedAt = appNowMs();
    if (currentJob.bytes == null) {
      currentJob.save_wanted = true;
      currentJob.status = "Saving once the picture is read";
      draw();
    } else {
      save();
    }
  } else if (id === "copy") {
    const link = currentJob.link;
    copy(link);
  } else if (id === "open") {
    post("open.url", {
      url: currentJob.link,
    });
  } else {
    const index = parseInteger(stripPrefix(id, "srv."));
    if (index != null) {
      cloneTo(index);
    }
  }
}

function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  } else if (event?.kind === "message_create") {
    for (const sticker of asArray(getField(event.payload, "stickers")) ?? []) {
      const nextEntry = [asString(sticker?.id), asString(sticker?.name)] as const;
      if (nextEntry[0] != null && nextEntry[1] != null) {
        const [id, name] = nextEntry;
        if (Object.keys(names).length > 2000) {
          names = Object.create(null);
        }
        insert(names, id, name);
      }
    }
    if (currentRoom.length === 0) {
      const entry = event.room;
      if (entry != null) {
        const room = entry;
        if (roomParts(room) != null) {
          currentRoom = room;
        }
      }
    }
  }
}

register({
  activate() {
    host.load(manifest);
    ask("servers.list", {}, "servers");
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      let nextTarget;
      const nextEmoji = input.emoji;
      if (nextEmoji != null && action.startsWith("emoji")) {
        nextTarget = emojiMarkup(nextEmoji);
      } else {
        nextTarget = target;
      }
      menu(action, nextTarget);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      dialogInput(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      shown = false;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
