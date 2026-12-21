import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  base64_encode as base64Encode,
  chunks_exact as chunksExact,
  collect,
  contains,
  error as failure,
  failed,
  format,
  from_be_bytes as fromBeBytes,
  from_le_bytes as fromLeBytes,
  from_utf16 as fromUtf16,
  from_utf8 as fromUtf8,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  has as hasField,
  integer as integerValue,
  is_char_boundary as isCharBoundary,
  json_to_string as jsonToString,
  map as mapValue,
  map_err as mapErr,
  map_or as mapOr,
  parse as parseInteger,
  reason as answerReason,
  replace as replaceText,
  rfind,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import * as ui from "../../kit/ui";

export const MOST_READ = Math.trunc(((1 << 20) - 4096) / 4) * 3;
export const MOST_COPIED = (1 << 20) - 16 * 1024 - 256;

export const TEXT = [
  "txt",
  "md",
  "markdown",
  "log",
  "json",
  "json5",
  "jsonc",
  "ndjson",
  "csv",
  "tsv",
  "xml",
  "html",
  "htm",
  "xhtml",
  "css",
  "scss",
  "sass",
  "less",
  "js",
  "mjs",
  "cjs",
  "ts",
  "mts",
  "cts",
  "jsx",
  "tsx",
  "py",
  "pyw",
  "rs",
  "c",
  "h",
  "cc",
  "cpp",
  "cxx",
  "hpp",
  "hh",
  "cs",
  "java",
  "kt",
  "kts",
  "go",
  "rb",
  "php",
  "sh",
  "bash",
  "zsh",
  "fish",
  "ps1",
  "psm1",
  "bat",
  "cmd",
  "ini",
  "cfg",
  "conf",
  "toml",
  "yaml",
  "yml",
  "lua",
  "luau",
  "sql",
  "srt",
  "vtt",
  "ass",
  "diff",
  "patch",
  "gradle",
  "properties",
  "env",
  "gitignore",
  "gitattributes",
  "editorconfig",
  "svg",
  "tex",
  "bib",
  "r",
  "swift",
  "dart",
  "scala",
  "pl",
  "pm",
  "hs",
  "ex",
  "exs",
  "erl",
  "el",
  "clj",
  "vim",
  "nix",
  "zig",
  "asm",
  "s",
  "m",
  "mm",
  "vue",
  "svelte",
  "astro",
  "gd",
  "cmake",
  "mk",
  "makefile",
  "dockerfile",
  "csproj",
  "sln",
  "vcxproj",
  "plist",
  "rst",
  "adoc",
  "org",
  "nfo",
  "lst",
  "graphql",
  "gql",
  "proto",
  "tf",
  "hcl",
  "glsl",
  "hlsl",
  "wgsl",
  "frag",
  "vert",
  "shader",
  "sv",
  "v",
  "vhd",
  "jl",
  "nim",
  "cr",
  "d",
  "f90",
  "pas",
  "lisp",
  "scm",
  "rkt",
  "ml",
  "mli",
  "fs",
  "fsx",
  "vb",
  "groovy",
  "coffee",
  "elm",
  "purs",
  "sol",
  "mdx",
  "rtf",
  "tsv",
  "pem",
  "crt",
  "pub",
  "asc",
  "sub",
  "lrc",
  "cue",
  "m3u",
  "m3u8",
  "reg",
  "inf",
  "url",
  "desktop",
  "service",
  "lock",
];

/** Whether a file reads as text by its name or type, or one of `more`. */
export function isText(name: string, kind: string | undefined, more: string[]) {
  const lower = name.toLowerCase();
  const extension = lower.slice(lower.lastIndexOf(".") + 1);
  return (
    TEXT.includes(extension) ||
    more.includes(extension) ||
    (!!kind && /^(?:text\/)|json|xml|javascript|yaml/.test(kind))
  );
}

/** The extensions a setting lists, without dots or spaces, lowercase. */
export function extensions(list: string) {
  return list
    .split(/[, ;\n]/)
    .map((part) => part.trim().replace(/^\.+/, "").toLowerCase())
    .filter(Boolean);
}

/** A file's bytes as text: UTF-8 (a byte order mark dropped), UTF-16 with its byte order mark, or what `binary` says for anything else. */
export function decoded(bytes: number[] | Uint8Array, binary: string): string | { failure: string } {
  {
    const rest = stripPrefix(bytes, [0xef, 0xbb, 0xbf]);
    if (rest != null) return decoded(rest, binary);
  }
  const utf = (rest: number[] | Uint8Array, big: boolean) => {
    const units = collect(
      mapValue(chunksExact(rest, 2), (pair) => {
        if (big) return fromBeBytes([pair[0], pair[1]]);
        return fromLeBytes([pair[0], pair[1]]);
      }),
    );
    return mapErr(fromUtf16(units), (item: unknown) => "it says it's UTF-16 but isn't");
  };
  {
    const rest = stripPrefix(bytes, [0xff, 0xfe]);
    if (rest != null) return utf(rest, false);
  }
  {
    const rest = stripPrefix(bytes, [0xfe, 0xff]);
    if (rest != null) return utf(rest, true);
  }
  const text = fromUtf8(bytes);
  if (!failed(text) && !contains(text, "\0")) {
    return text;
  } else {
    if (binary === "Refuse") return failure("it isn't text");
    if (binary === "Lossy") return replaceText(fromUtf8Lossy(bytes), "\0", "");
    if (binary === "Base64") return base64Encode(bytes);
    return failure("it isn't text");
  }
}

/** 1.4 MB style sizes. */
export function sized(bytes: number) {
  if (bytes >= 0 && bytes <= 1023) return `${bytes} B`;
  if (bytes >= 1024 && bytes <= 1_048_575) return `${format(bytes / 1024.0, ".1")} KB`;
  return `${format(bytes / 1_048_576.0, ".1")} MB`;
}

/** How many bytes `text` takes as a `clipboard.write` payload's JSON. */
export function payloadSize(text: string) {
  return mapOr(
    jsonToString({
      text,
    }),
    MAX,
    (out) => out.length,
  );
}

/** The longest start of `text` that fits a `clipboard.write`, cut at a line end where one is near. */
export function fitting(text: string) {
  if (payloadSize(text) <= MOST_COPIED) return text;
  let [low, high] = [0, text.length];
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    let cut = mid;
    while (!isCharBoundary(text, cut)) {
      cut -= 1;
    }
    if (payloadSize(text.slice(0, cut)) <= MOST_COPIED) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  let cut = low;
  while (!isCharBoundary(text, cut)) {
    cut -= 1;
  }
  const start = text.slice(0, cut);
  const line = rfind(start, "\n");
  if (line != null && line > Math.trunc(cut / 2)) {
    return text.slice(0, line + 1);
  } else {
    return start;
  }
}

export type File = {
  name: string;
  bytes: number;
  media: string;
};

const host = new Host();
let currentRoom = "";
/** The text files of the message the menu was about. */
let files: File[] = [];
/** What was read and is waiting to be copied (a dialog's Copy). */
let ready: [string, string] | undefined;
/** The page: the manifest's settings in groups. */
function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Which files", [form(["extensions", "any_file", "binary"])]);
  rows.push(...ui.group("Copying", [form(["preview", "unix_lines", "toast"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function onBinary() {
  const binary = host.string("binary");
  if (binary === "lossy") return "Lossy";
  if (binary === "base64") return "Base64";
  return "Refuse";
}
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentRoom;
}

function onStart(message: string) {
  const room = openRoom();
  const answer = host.ask(
    "messages.get",
    {
      room,
      message,
    },
    "message",
  );
  if (answer != null) {
    handleReply("message", answer);
  }
}

function listed(message: Json) {
  const more = extensions(host.string("extensions"));
  const every = host.boolean("any_file");
  files = (asArray(getField(message, "attachments")) ?? [])
    .filter((file) => every || isText(asString(file?.name) ?? "", asString(file?.content_type), more))
    .map((file) => {
      const name = asString(file?.name);
      if (name == null) return;
      const media = asString(file?.media);
      if (media == null) return;
      return {
        name,
        bytes: asUnsigned(file?.bytes) ?? 0,
        media,
      };
    })
    .filter((value) => value != null)
    .filter((file) => !!file.media?.length);
  const count = files.length;
  if (count === 0 && every) {
    ui.toast("That message has no file");
  } else if (count === 0) {
    ui.toast("That message has no text file; turn on Offer every file for others");
  } else if (count === 1) {
    read(0);
  } else {
    const rows = [ui.row([ui.title("Copy which file?")])];
    for (const [index, file] of files.entries()) {
      rows.push(
        ui.row([
          ui.list_row("", ui.clip(file.name, 120), sized(file.bytes), false, [
            ui.ghost(`file.${index}`, "Copy"),
          ]),
        ]),
      );
    }
    ui.dialog(ui.tree(rows));
  }
}

function read(index: number) {
  const file = files[index];
  if (file == null) return;
  if (file.bytes > MOST_READ) {
    ui.dialog(
      ui.tree([
        ui.row([ui.title(ui.clip(file.name, 120))]),
        ui.row([
          ui.text(
            `This file is ${sized(file.bytes)}, and Yapfast hands a plugin at most ${sized(MOST_READ)} of a file in one answer, so it can't be copied from here. Open it from the message instead.`,
          ),
        ]),
      ]),
    );
    return;
  }
  const tag = `file:${index}`;
  const answer = host.ask(
    "media.get",
    {
      url: file.media,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function got(index: number, answer: Answer) {
  const name = files[index]?.name ?? "";
  let bytes;
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    bytes = mapValue(asString(getField(value, "bytes_base64")), base64Decode);
  } else if (
    (answer !== "unsupported" && "denied" in answer) ||
    (answer !== "unsupported" && "error" in answer)
  ) {
    const reason = answerReason(answer);
    ui.toast(`Couldn't read ${name}: ${reason}`);
    return;
  } else {
    bytes = undefined;
  }
  const entry = bytes;
  if (entry == null) {
    ui.toast(`Couldn't read ${name}`);
    return;
  }
  const text = decoded(entry, onBinary());
  if (failed(text)) {
    const why = text.failure;
    ui.toast(`Couldn't copy ${name}: ${why}; the plugin's settings can copy such files too`);
    return;
  }
  let nextText = text;
  if (host.boolean("unix_lines")) {
    nextText = replaceText(nextText, "\r\n", "\n");
  }
  if (host.boolean("preview")) {
    show(name, nextText, false);
    return;
  }
  copy(name, nextText);
}
/** Copies, or, when the copy is refused (the click was too long ago) or too big, shows the file with a button that copies. */
function copy(name: string, text: string) {
  const part = fitting(text);
  if (part.length < text.length) {
    show(name, text, true);
    return;
  }
  const reply = host.ask(
    "clipboard.write",
    {
      text,
    },
    "copy",
  );
  if (reply != null && hasField(reply, "denied")) {
    show(name, text, false);
  } else if (reply != null && hasField(reply, "error")) {
    const message = answerReason(reply);
    ui.toast(`Couldn't copy ${name}: ${message}`);
  } else if (host.boolean("toast")) {
    ui.toast("Copied to clipboard!");
  }
}
/** Discord's text file preview, with Vencord's button: the contents in a code block under the file's name, and under it the size with the copy icon at the end (tooltip Copy File Contents). */
function show(name: string, text: string, tooBig: boolean) {
  const rows = [ui.row([ui.title(ui.clip(name, 120))]), ui.row([ui.code(ui.clip(text, 3000))])];
  const footer = [ui.muted(sized(text.length))];
  if (tooBig) {
    const part = fitting(text).length;
    rows.push(
      ui.row([
        ui.muted(
          `File too large to copy whole: the first ${sized(integerValue(part))} of ${sized(text.length)} fit in one copy from a plugin.`,
        ),
      ]),
    );
    footer.push(ui.at_end(ui.icon_button("copy.ready", "copy", "Copy the first part")));
  } else {
    footer.push(ui.at_end(ui.icon_button("copy.ready", "copy", "Copy File Contents")));
  }
  rows.push(ui.row(footer));
  ready = [name, text];
  ui.dialog(ui.tree(rows));
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "message") {
    if (answer !== "unsupported" && "ok" in answer) {
      const message = answer.ok;
      listed(message);
    } else if (
      (answer !== "unsupported" && "error" in answer) ||
      (answer !== "unsupported" && "denied" in answer)
    ) {
      const message = answerReason(answer);
      ui.toast(`Couldn't read that message: ${message}`);
    }
  } else {
    const index = parseInteger(stripPrefix(tag, "file:"));
    if (index != null) {
      got(index, answer);
    } else {
      const reason = tag === "copy" ? answerReason(answer) : undefined;
      if (reason != null) {
        ui.toast(`Couldn't copy: ${reason}`);
      }
    }
  }
}

function handleResults(batch: Batch) {
  for (const [tag, answer] of host.absorb(batch).replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

register({
  activate() {
    host.load(manifest);
    page();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        page();
      }
    } else if (input.kind === "menu" && input.action === "copy") {
      const target = input.target;
      onStart(target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "copy.ready") {
        const previous = ready;
        ready = undefined;
        if (previous != null) {
          const [name, text] = previous;
          const part = fitting(text);
          copy(name, part);
        }
      } else {
        const index = parseInteger(stripPrefix(id, "file."));
        if (index != null) {
          read(index);
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
