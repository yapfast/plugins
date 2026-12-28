import {
  call,
  encodeUtf8,
  register,
  type Answer,
  type Draft,
  type Fields,
  type Hook,
  type LockedEmoji,
  type LockedSticker,
  type Outcome,
} from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  utf8Bytes as asBytes,
  indexedCharacters as charIndices,
  after,
  answerValue,
  asString,
  contains,
  decodeBase64,
  dedup,
  encodeBase64,
  endsWith,
  isFailure,
  find as findItem,
  parseRadix as fromStrRadix,
  decodeText as fromUtf8,
  decodeLossy as fromUtf8Lossy,
  getField,
  hydrate,
  isAlphanumeric,
  isAsciiAlphanumeric,
  isEmpty,
  isWhitespace,
  splitOnce,
  stripPrefix,
  trimEndMatches,
  truncate,
} from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import { DecorateRequest, redecorate } from "../../kit/index";
import type { Input } from "../../kit/input";
import * as ui from "../../kit/ui";
import { toGif } from "./apng";
export const DEFAULT_EMOJI_SIZE = 48;
export const DEFAULT_STICKER_SIZE = 160;
export const MAX_LINKS = 16;
/** Discord's `format_type` of an animated PNG sticker, and of a GIF one. */
const APNG = 2;
const GIF = 4;
/** How soon the next part of a GIF is made: the shortest timer there is. */
const STEP_MS = 50;
/** The largest file one `messages.send` carries: a call is one 1 MiB frame, base64 costs a third more, and the call has fields of its own. */
export const MOST_GIF = Math.floor(((1 << 20) - 16 * 1024) / 4) * 3;
export function emojiIn(target: string) {
  const at = findItem(target, "/emojis/");
  if (at == null) return;
  const rest = target.slice(at + "/emojis/".length, undefined);
  const digits = rest.match(/^\d+/)?.[0].length ?? 0;
  if (digits === 0) return;
  const after = rest.slice(digits);
  const ext = ["png", "webp", "gif"].find((ext) => {
    const matchedTail = stripPrefix(after, ".");
    return matchedTail != null && matchedTail.startsWith(ext);
  });
  if (ext == null) return;
  return [rest.slice(0, digits), ext === "gif"];
}
export function stickerIn(target: string) {
  const at = findItem(target, "/stickers/");
  if (at == null) return;
  const rest = target.slice(at + "/stickers/".length, undefined);
  const digits = rest.match(/^\d+/)?.[0].length ?? 0;
  return digits > 0 && rest.slice(digits).startsWith(".") ? rest.slice(0, digits) : undefined;
}

/** A query parameter of an address, decoded (`%20` and `+` as spaces). */
export function param(target: string, key: string) {
  const start = target.indexOf("?");
  if (start < 0) return;
  for (const pair of target
    .slice(start + 1)
    .split("#", 1)[0]
    .split("&")) {
    const [name, value] = splitOnce(pair, "=") ?? [pair, ""];
    if (name === key) return decode(value);
  }
}
export function decode(value: string) {
  const bytes = asBytes(value);
  const out = [];
  let at = 0;
  while (at < bytes.length) {
    const nextAt = bytes[at];
    if (nextAt === "+".charCodeAt(0)) {
      out.push(" ".charCodeAt(0));
    } else if (nextAt === "%".charCodeAt(0) && at + 2 < bytes.length) {
      const hex = fromUtf8(bytes.slice(at + 1, at + 3)) ?? "";
      const byte = fromStrRadix(hex, 16);
      if (byte != null) {
        out.push(byte);
        at += 2;
      } else if (isFailure(byte)) {
        out.push("%".charCodeAt(0));
      }
    } else {
      out.push(nextAt);
    }
    at += 1;
  }
  return fromUtf8Lossy(out);
}

/** Every link in Discord's text, in order: `[text](https://…)` and bare `http(s)://` addresses (ending at whitespace), outside inline code. */
export function links(content: string) {
  const found: Link[] = [];
  let at = 0;
  if (!content.includes("http")) return found;
  while (at < content.length) {
    const rest = content.slice(at);
    if (content[at] === "`") {
      const findResult = findItem(rest.slice(1), "`");
      if (findResult != null) {
        const end = findResult;
        at += end + 2;
      } else {
        at += 1;
      }
      continue;
    }
    if (content[at] === "[") {
      const entry = findItem(rest, "](");
      if (entry != null) {
        const close = entry;
        if (close > 1 && !rest.slice(1, close).includes("\n")) {
          const targetStart = close + 2;
          const tail = rest.slice(targetStart);
          if (tail.startsWith("https://") || tail.startsWith("http://")) {
            const nextEntry = findItem(tail, ")");
            if (nextEntry != null) {
              const end = nextEntry;
              if (!contains(tail.slice(0, end), isWhitespace)) {
                const nextWritten = rest.slice(0, targetStart + end + 1);
                found.push({
                  written: nextWritten,
                  target: tail.slice(0, end),
                });
                at += nextWritten.length;
                continue;
              }
            }
          }
        }
      }
    }
    if (
      (rest.startsWith("https://") || rest.startsWith("http://")) &&
      (at === 0 || !endsWith(content.slice(0, at), (c: string) => isAlphanumeric(c)))
    ) {
      const end = findItem(rest, isWhitespace) ?? rest.length;
      const address = trimEndMatches(rest.slice(0, end), [".", ",", "!", "?", ")", ">"]);
      found.push({
        written: address,
        target: address,
      });
      at += Math.max(address.length, 1);
      continue;
    }
    at++;
  }
  return found;
}

/** The original's `hyperLinkOnlyRegex`: the whole message is one `[text](https://…)`. */
export function hyperlinkOnly(content: string, nextLinks: Link[]) {
  if (
    nextLinks.length === 1 &&
    nextLinks[0].written !== nextLinks[0].target &&
    nextLinks[0].written === content
  ) {
    return true;
  } else {
    return false;
  }
}

/** A custom emoji's name as Discord's markup takes it: letters, digits and `_`, at least two; `FakeNitroEmoji` otherwise, as the original falls back. */
export function emojiName(name: string | undefined) {
  const matchedNextName =
    name == null
      ? undefined
      : Array.from(name)
          .filter((c) => isAsciiAlphanumeric(c) || c === "_")
          .slice(0, 32)
          .join("");
  return (
    (matchedNextName != null && matchedNextName.length >= 2 ? matchedNextName : undefined) ?? "FakeNitroEmoji"
  );
}
export function transform(content: string, receive: Receive) {
  const out = new Transform();
  if (!receive.emojis && !receive.stickers) return out;
  const nextContent = content.trim();
  const found = links(nextContent);
  if (found.length === 0) return out;
  const alone = found.length === 1 && found[0].written === nextContent;
  if (!receive.compound && !alone && !hyperlinkOnly(nextContent, found)) return out;
  for (const link of found) {
    if (receive.stickers && stickerIn(link.target) != null) {
      out.replace.push([link.written, ""]);
      if (!out.sticker_links.includes(link.target)) {
        out.sticker_links.push(link.target);
      }
      continue;
    }
    if (receive.emojis) {
      const entry = emojiIn(link.target);
      if (entry != null) {
        const id = entry[0];
        const gif = entry[1];
        const animated = gif || param(link.target, "animated") === "true";
        const name = emojiName(param(link.target, "name"));
        const markup = `<${animated ? "a" : ""}:${name}:${id}>`;
        out.replace.push([link.written, markup]);
        if (!out.hide_links.includes(link.target)) {
          out.hide_links.push(link.target);
        }
      }
    }
  }
  dedup(out.replace);
  truncate(out.replace, 32);
  truncate(out.hide_links, MAX_LINKS);
  truncate(out.sticker_links, MAX_LINKS);
  return out;
}

/** The original's `getWordBoundary`: a space when the character at `at` isn't whitespace (or the text's edge). */
export function wordBoundary(text: string, at: number | undefined) {
  const match = at == null ? undefined : Array.from(text.slice(at))[0];
  if (match != null && !isWhitespace(match)) {
    return " ";
  } else {
    return "";
  }
}

/** How the sending side writes one item: the address, or `[text](address)`. */
export function written(address: string, name: string, hyperlink: boolean, text: string) {
  if (hyperlink) return `[${text.replaceAll("{{NAME}}", () => name)}](${address})`;
  return address;
}

/** The address the original sends for a custom emoji: `https://cdn.discordapp.com/emojis/<id>.<webp|gif>?size=N&name=…&lossless=true` (Discord's `getEmojiURL`, then `size`, `name` and `lossless` set). */
export function emojiLink(id: string, name: string, animated: boolean, size: number) {
  const ext = animated ? "gif" : "webp";
  return `https://cdn.discordapp.com/emojis/${id}.${ext}?size=${size}&name=${encode(name)}&lossless=true`;
}

/** The original's `getStickerLink` with `name` and `lossless` set: `https://media.discordapp.net/stickers/<id>.<png|gif>?size=N&name=…&lossless=true`. */
export function stickerLink(id: string, name: string, gif: boolean, size: number) {
  const ext = gif ? "gif" : "png";
  return `https://media.discordapp.net/stickers/${id}.${ext}?size=${size}&name=${encode(name)}&lossless=true`;
}
/** Writes a name as URLSearchParams does, which the original's `searchParams.set` uses. */
export function encode(value: string) {
  let out = "";
  for (const byte of encodeUtf8(value)) {
    if (
      (byte >= "A".charCodeAt(0) && byte <= "Z".charCodeAt(0)) ||
      (byte >= "a".charCodeAt(0) && byte <= "z".charCodeAt(0)) ||
      (byte >= "0".charCodeAt(0) && byte <= "9".charCodeAt(0)) ||
      byte === "-".charCodeAt(0) ||
      byte === "_".charCodeAt(0) ||
      byte === ".".charCodeAt(0) ||
      byte === "*".charCodeAt(0)
    ) {
      out += String.fromCodePoint(byte);
    } else if (byte === " ".charCodeAt(0)) {
      out += "+";
    } else {
      out += `%${Number(byte).toString(16).toUpperCase().padStart(2, "0")}`;
    }
  }
  return out;
}

/** The original's emoji replacement in a draft: `markup` (`<:name:id>`) at `offset` becomes its link, with a space either side where a word touches. */
export function swapEmoji(text: string, markup: string, link: string) {
  const offset = findItem(text, markup);
  if (offset == null) return text;
  const matchedAt = offset < 1 ? undefined : offset - 1;
  const before = wordBoundary(
    text,
    matchedAt == null ? undefined : (charIndices(text.slice(0, offset))?.at(-1)?.[0] ?? matchedAt),
  );
  const matchedEnd = offset + markup.length;
  const after = wordBoundary(text, matchedEnd != null && matchedEnd < text.length ? matchedEnd : undefined);
  return `${text.slice(0, offset)}${before}${link}${after}${text.slice(offset + markup.length, undefined)}`;
}

/** Every `markup` in `text` swapped for `link`, in order. */
export function swapEvery(text: string, markup: string, link: string) {
  let out = text;
  for (let left = text.split(markup).length - 1; left > 0; left--) out = swapEmoji(out, markup, link);
  return out;
}

export type Sending =
  /** Nothing of the bypass in it: it goes as it is. */
  | "unchanged"
  /** The text with its links. With `stickerOut` it goes in the sticker's place. */
  | { body: string; stickerOut: boolean }
  /** An animated sticker, which goes as a GIF the plugin makes. */
  | { animated: LockedSticker };

/** What the original's pre-send and pre-edit listeners make of a text: the sticker first, its link added after the text, then each emoji in every place it is written. */
export function sending(
  text: string,
  lockedEmoji: LockedEmoji[],
  sticker: LockedSticker | undefined,
  send: Send,
): Sending {
  let body = text;
  let changed = false;
  let stickerOut = false;
  if (send.stickers && sticker) {
    const { id, name, format } = sticker;
    if (format === APNG) return { animated: sticker };
    const link = stickerLink(id, name, format === GIF, send.stickerSize);
    const boundary = wordBoundary(body, charIndices(body).at(-1)?.[0]);
    body += boundary + written(link, name, send.stickerLinks, send.text);
    changed = stickerOut = true;
  }
  if (send.emoji) {
    for (const { id, name, animated = false } of lockedEmoji) {
      const markup = `<${animated ? "a" : ""}:${name}:${id}>`;
      if (!body.includes(markup)) continue;
      const link = emojiLink(id, name, animated, send.emojiSize);
      body = swapEvery(body, markup, written(link, name, send.emojiLinks, send.text));
      changed = true;
    }
  }
  return changed ? { body, stickerOut } : "unchanged";
}
const host = new Host();
/** The bypasses last asked for, so other settings do not ask again. */
let unlocked: string | undefined;
/** What the open dialog is about. */
let asking: Asking | undefined;
/** An edit to save without asking: its changed text, until the next try with the same text. */
let editAnyway: string | undefined;
/** The animated sticker on its way to a GIF. */
let making: Making | undefined;
let stickersAsked = 0;

function sendSettings(): Send {
  return {
    emoji: host.boolean("enable_emoji_bypass"),
    emojiSize: integerSetting(host, "emoji_size") || DEFAULT_EMOJI_SIZE,
    stickers: host.boolean("enable_sticker_bypass"),
    stickerSize: integerSetting(host, "sticker_size") || DEFAULT_STICKER_SIZE,
    emojiLinks: host.boolean("use_emoji_hyper_links"),
    stickerLinks: host.boolean("use_sticker_hyper_links"),
    text: host.string("hyper_link_text"),
  };
}

/** The original's patches: emoji and stickers this account can't use are offered as any other while their bypass is on. */
function unlock() {
  const options = {
    ...(host.boolean("enable_emoji_bypass") ? { locked_emoji: true } : {}),
    ...(host.boolean("enable_sticker_bypass") ? { locked_stickers: true } : {}),
  };
  const wanted = JSON.stringify(options);
  if (unlocked === wanted) return;
  const reply = call("ui.picker_options", options);
  if (reply !== "unsupported" && "ok" in reply) unlocked = wanted;
}

/** The original's `CannotEmbedNoticeModal`. */
function askEmbed() {
  ui.dialog(
    ui.tree([
      ui.row([ui.title("Hold on!")]),
      ui.row([
        ui.text(
          "You are trying to send/edit a message that contains a FakeNitro emoji or sticker, however you do not have permissions to embed links in the current channel. Are you sure you want to send this message? Your FakeNitro items will appear as a link only.",
        ),
      ]),
      ui.row([ui.toggle("dont_show", "Don't show again", host.boolean("disable_embed_permission_check"))]),
      ui.dialogButtons(["cancel", "Cancel"], ["send", "Send Anyway"], "primary"),
    ]),
  );
}

/** The original's notice for an animated sticker without Attach Files. */
function askNoFiles() {
  ui.dialog(
    ui.tree([
      ui.row([ui.title("Hold on!")]),
      ui.row([
        ui.text(
          "You cannot send this message because it contains an animated FakeNitro sticker, and you do not have permissions to attach files in the current channel. Please remove the sticker to proceed.",
        ),
      ]),
      ui.dialogButtons(undefined, ["ok", "OK"], "primary"),
    ]),
  );
}

/** Stands in for Discord's upload dialog, which the original opens with the GIF. */
function askUpload(name: string, bytes: number) {
  ui.dialog(
    ui.tree([
      ui.row([ui.title("Upload a file")]),
      ui.row([ui.text(`${name} (${Math.ceil(bytes / 1024)} KB), made of the animated sticker.`)]),
      ui.dialogButtons(["cancel", "Cancel"], ["upload", "Upload"], "primary"),
    ]),
  );
}

/** Starts on the GIF of an animated sticker. Its file is asked for by the timer: a kept one answers at once, and is too large to read inside a hook's 25 ms. */
function makeGif(room: string, id: string) {
  making = { room, id, side: sendSettings().stickerSize };
  after(STEP_MS, "gif");
}
/** Asks for the sticker's file, from the address the original fetches. */
function fetchSticker(sticker: Making) {
  const { id, side } = sticker;
  const tag = (sticker.tag = `apng:${++stickersAsked}`);
  const url = `https://media.discordapp.net/stickers/${id}.png?size=${side}`;
  const answer = host.ask("media.get", { url }, tag);
  if (answer != null) stickerFile(tag, answer);
}
function stickerFile(tag: string, answer: Answer) {
  if (making?.tag !== tag) return;
  const bytes = decodeBase64(asString(getField(answerValue(answer), "bytes_base64")));
  if (!bytes) {
    making = undefined;
    ui.toast("Fake Nitro couldn't get the animated sticker.");
    return;
  }
  making.gif = toGif(bytes, making.side, MOST_GIF);
  after(STEP_MS, "gif");
}
function gifStep() {
  if (!making) return;
  if (!making.tag) return fetchSticker(making);
  const { room, id, gif } = making;
  if (!gif) return;
  try {
    const step = gif.next();
    if (!step.done) {
      after(STEP_MS, "gif");
      return;
    }
    making = undefined;
    if (!step.value) {
      ui.toast(
        `Fake Nitro couldn't send the animated sticker: its GIF is past the ${Math.floor(MOST_GIF / 1024)} KB one plugin call carries.`,
      );
      return;
    }
    const name = `${id}.gif`;
    asking = { about: "upload", room, name, gif: step.value };
    askUpload(name, step.value.length);
  } catch (error) {
    making = undefined;
    ui.toast(`Fake Nitro couldn't make the GIF: ${error instanceof Error ? error.message : error}`);
  }
}

/** The original's pre-send and pre-edit listeners. */
function intercept(hook: Hook): Outcome {
  if (hook.hook !== "message_pre_send" && hook.hook !== "message_pre_edit") return "unchanged";
  const { draft } = hook.subject;
  const edit = hook.hook === "message_pre_edit";
  const sticker = edit ? undefined : draft.locked_stickers?.find(({ id }) => id === draft.stickers?.[0]);
  const found = sending(draft.body, draft.locked_emoji ?? [], sticker, sendSettings());
  if (found === "unchanged") return "unchanged";
  const change = (fields: Partial<Draft>): Outcome => ({ changed: { draft: { ...draft, ...fields } } });
  // A sticker's draft with nothing left in it sends nothing.
  const nothing = { body: "", stickers: [] };
  if ("animated" in found) {
    if (draft.attach_files === false) {
      asking = { about: "no-files" };
      askNoFiles();
    } else {
      makeGif(draft.room, found.animated.id);
    }
    return change(nothing);
  }
  const { body, stickerOut } = found;
  const anyway = edit && editAnyway === body;
  if (anyway) editAnyway = undefined;
  if (!anyway && draft.embed_links === false && !host.boolean("disable_embed_permission_check")) {
    const typed = draft.stickers == null;
    asking = { about: "embed", room: draft.room, body, edit, typed };
    askEmbed();
    // A typed message or an edit stops with its text kept until the answer.
    return typed ? { block: { reason: "Fake Nitro is asking before this goes." } } : change(nothing);
  }
  return change(stickerOut ? { body, stickers: [] } : { body });
}
function pressed(id: string) {
  if (id === "dont_show") {
    host.set("disable_embed_permission_check", !host.boolean("disable_embed_permission_check"));
    askEmbed();
    return;
  }
  if (!["send", "upload", "cancel", "ok"].includes(id)) return;
  const asked = asking;
  asking = undefined;
  ui.clearSlot("dialog");
  if (id === "send" && asked?.about === "embed") {
    const { room, body, edit, typed } = asked;
    if (edit) {
      editAnyway = body;
      ui.toast("Press Enter again to save the edit.");
      return;
    }
    // The composer kept the text when the send stopped.
    if (typed) post("composer.set_draft", { room, body: "" });
    post("messages.send", { room, body });
  } else if (id === "upload" && asked?.about === "upload") {
    const { room, name, gif } = asked;
    post("messages.send", { room, body: "", attachments: [{ name, bytes_base64: encodeBase64(gif) }] });
  }
}
function input(input: Input): undefined {
  if (input.kind === "widget" && input.slot === "dialog") pressed(input.id);
  else if (input.kind === "dismissed" && input.slot === "dialog") asking = undefined;
}
function onReceive() {
  return {
    emojis: host.boolean("transform_emojis"),
    stickers: host.boolean("transform_stickers"),
    compound: host.boolean("transform_compound_sentence"),
  };
}
function decorate(request: DecorateRequest) {
  const found = transform(request.body_raw, onReceive());
  if (isEmpty(found)) return;
  const replace = found.replace.map(([from, to]) => ({
    from,
    to,
  }));
  const answer: Fields = {
    replace,
  };
  if (found.hide_links.length !== 0) {
    answer.hide_links = found.hide_links;
  }
  if (found.sticker_links.length !== 0) {
    answer.sticker_links = found.sticker_links;
  }
  return answer;
}
export type Receive = {
  emojis: boolean;
  stickers: boolean;
  compound: boolean;
};
/** How the sending side is set. */
export type Send = {
  emoji: boolean;
  emojiSize: number;
  stickers: boolean;
  stickerSize: number;
  emojiLinks: boolean;
  stickerLinks: boolean;
  text: string;
};
type Asking =
  /** No Embed Links where it goes. `typed` when the text came from the composer, not from a sticker. */
  | { about: "embed"; room: string; body: string; edit: boolean; typed: boolean }
  /** An animated sticker can't go without Attach Files. */
  | { about: "no-files" }
  /** The GIF made of an animated sticker, to upload or not. */
  | { about: "upload"; room: string; name: string; gif: Uint8Array };
type Making = { room: string; id: string; side: number; tag?: string; gif?: ReturnType<typeof toGif> };
export type Link = {
  /** The link as written: the address, or the whole `[text](address)`. */ written: string;
  target: string;
};
export class Transform {
  replace: [string, string][] = [];
  hide_links: string[] = [];
  sticker_links: string[] = [];
  isEmpty() {
    return this.replace.length === 0 && this.hide_links.length === 0 && this.sticker_links.length === 0;
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.readAll();
    unlock();
  },
  hook: intercept,
  event(batch) {
    if (batch.results.length) {
      const answers = host.absorb(batch);
      if (answers.touched()) {
        redecorate();
        unlock();
      }
      for (const [tag, answer] of answers.replies) stickerFile(tag, answer);
    }
    if (batch.timers?.includes("gif")) gifStep();
  },
  input: (event) => input(event as Input),
});
