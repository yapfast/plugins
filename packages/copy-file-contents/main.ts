import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import * as uiLib from "../../kit/ui";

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
  const extension = h.map_or(h.rsplit_once(lower, "."), lower, (item) => item[1]);
  if (h.contains(TEXT, extension) || more.some((one) => one === extension)) return true;
  return h.is_some_and(
    kind,
    (nextKind) =>
      nextKind.startsWith("text/") ||
      h.contains(nextKind, "json") ||
      h.contains(nextKind, "xml") ||
      h.contains(nextKind, "javascript") ||
      h.contains(nextKind, "yaml"),
  );
}

/** The extensions a setting lists, without dots or spaces, lowercase. */
export function extensions(list: string) {
  return h.collect(
    h.filter(
      h.map(h.split(list, [",", " ", ";", "\n"]), (one) =>
        h.trim_start_matches(one.trim(), ".").toLowerCase(),
      ),
      (one) => !h.is_empty(one),
    ),
  );
}

/** A file's bytes as text: UTF-8 (a byte order mark dropped), UTF-16 with its byte order mark, or what `binary` says for anything else. */
export function decoded(bytes: number[], binary: string) {
  {
    const rest = h.strip_prefix(bytes, [0xef, 0xbb, 0xbf]);
    if (rest != null) return decoded(rest, binary);
  }
  const utf = (rest: Uint8Array, big: boolean) => {
    const units = h.collect(
      h.map(h.chunks_exact(rest, 2), (pair) => {
        if (big) return h.from_be_bytes([pair[0], pair[1]]);
        return h.from_le_bytes([pair[0], pair[1]]);
      }),
    );
    return h.map_err(h.from_utf16(units), (item: unknown) => "it says it's UTF-16 but isn't");
  };
  {
    const rest = h.strip_prefix(bytes, [0xff, 0xfe]);
    if (rest != null) return utf(rest, false);
  }
  {
    const rest = h.strip_prefix(bytes, [0xfe, 0xff]);
    if (rest != null) return utf(rest, true);
  }
  const text = h.from_utf8(bytes);
  if (!h.failed(text) && !h.contains(text, "\0")) {
    return text;
  } else {
    if (binary === "Refuse") return h.error("it isn't text");
    if (binary === "Lossy") return h.replace(h.from_utf8_lossy(bytes), "\0", "");
    if (binary === "Base64") return h.base64_encode(bytes);
  }
}

/** 1.4 MB style sizes. */
export function sized(bytes: number) {
  if (bytes >= 0 && bytes <= 1023) return `${bytes} B`;
  if (bytes >= 1024 && bytes <= 1_048_575) return `${h.format(bytes / 1024.0, ".1")} KB`;
  return `${h.format(bytes / 1_048_576.0, ".1")} MB`;
}

/** How many bytes `text` takes as a `clipboard.write` payload's JSON. */
export function payloadSize(text: string) {
  return h.map_or(
    h.json_to_string({
      text,
    }),
    h.MAX,
    (out) => out.length,
  );
}

/** The longest start of `text` that fits a `clipboard.write`, cut at a line end where one is near. */
export function fitting(text: string) {
  if (payloadSize(text) <= MOST_COPIED) return text;
  const entry = [0, text.length];
  let [low, high] = entry;
  while (low < high) {
    const mid = h.div_ceil(low + high, 2);
    let cut = mid;
    while (!h.is_char_boundary(text, cut)) {
      cut -= 1;
    }
    if (payloadSize(text.slice(0, cut)) <= MOST_COPIED) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  let cut = low;
  while (!h.is_char_boundary(text, cut)) {
    cut -= 1;
  }
  const start = text.slice(0, cut);
  const line = h.rfind(start, "\n");
  if (line != null && line > Math.trunc(cut / 2)) {
    return text.slice(0, line + 1);
  } else {
    return start;
  }
}

export class File {
  name = "";
  bytes = 0;
  media = "";
}

export class CopyFile {
  host = new Host();
  room = "";

  /** The text files of the message the menu was about. */
  files: File[] = [];

  /** What was read and is waiting to be copied (a dialog's Copy). */
  ready: [string, string] | undefined = undefined;

  /** The page: the manifest's settings in groups. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Which files", [form(["extensions", "any_file", "binary"])]);
    rows = h.extended(rows, uiLib.group("Copying", [form(["preview", "unix_lines", "toast"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  binary() {
    const asStrResult = this.host.string("binary");
    if (asStrResult === "lossy") return "Lossy";
    if (asStrResult === "base64") return "Base64";
    return "Refuse";
  }

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  start(message: string) {
    const room = this.openRoom();
    const answer = this.host.ask(
      "messages.get",
      {
        room,
        message,
      },
      "message",
    );
    if (answer != null) {
      this.handleReply("message", answer);
    }
  }

  listed(message: Json) {
    try {
      const more = extensions(this.host.string("extensions"));
      const every = this.host.boolean("any_file");
      this.files = h.collect(
        h.filter(
          h.filter_map(
            h.filter(
              h.iter(h.as_array(h.get(message, "attachments"))),
              (file) => every || isText(h.as_str(file?.name) ?? "", h.as_str(file?.content_type), more),
            ),
            (file) => {
              try {
                return Object.assign(new File(), {
                  name: h.requireValue(h.as_str(file?.name)),
                  bytes: h.as_u64(file?.bytes) ?? 0,
                  media: h.requireValue(h.as_str(file?.media)),
                });
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
          (file) => !h.is_empty(file.media),
        ),
      );
      const lenResult = this.files.length;
      if (lenResult === 0 && every) {
        uiLib.toast("That message has no file");
      } else if (lenResult === 0) {
        uiLib.toast("That message has no text file; turn on Offer every file for others");
      } else if (lenResult === 1) {
        this.read(0);
      } else {
        let rows = [uiLib.row([uiLib.title("Copy which file?")])];
        for (const item of h.items(h.enumerate(h.iter(this.files)))) {
          const [index, file] = item;
          rows.push(
            uiLib.row([
              uiLib.list_row("", uiLib.clip(file.name, 120), sized(file.bytes), false, [
                uiLib.ghost(`file.${index}`, "Copy"),
              ]),
            ]),
          );
        }
        uiLib.dialog(uiLib.tree(rows));
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  read(index: number) {
    const cloneResult = h.clone(h.get(this.files, index));
    if (cloneResult == null) return;
    const file = cloneResult;
    if (file.bytes > MOST_READ) {
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title(uiLib.clip(file.name, 120))]),
          uiLib.row([
            uiLib.text(
              `This file is ${sized(file.bytes)}, and Yapfast hands a plugin at most ${sized(MOST_READ)} of a file in one answer, so it can't be copied from here. Open it from the message instead.`,
            ),
          ]),
        ]),
      );
      return;
    }
    const tag = `file:${index}`;
    const answer = this.host.ask(
      "media.get",
      {
        url: file.media,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  got(index: number, answer: Answer) {
    const name = h.map(h.get(this.files, index), (file) => h.clone(file.name)) ?? "";
    let bytes;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      bytes = h.and_then(h.as_str(h.get(value, "bytes_base64")), h.base64_decode);
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      uiLib.toast(`Couldn't read ${name}: ${reason}`);
      return;
    } else {
      bytes = undefined;
    }
    const entry = bytes;
    if (entry == null) {
      uiLib.toast(`Couldn't read ${name}`);
      return;
    }
    let nextText;
    const text = decoded(entry, this.binary());
    if (!h.failed(text)) {
      nextText = text;
    } else if (h.failed(text)) {
      const why = text.failure;
      uiLib.toast(`Couldn't copy ${name}: ${why}; the plugin's settings can copy such files too`);
      return;
    }
    if (this.host.boolean("unix_lines")) {
      nextText = h.replace(nextText, "\r\n", "\n");
    }
    if (this.host.boolean("preview")) {
      this.show(name, nextText, false);
      return;
    }
    this.copy(name, nextText);
  }

  /** Copies, or, when the copy is refused (the click was too long ago) or too big, shows the file with a button that copies. */
  copy(name: string, text: string) {
    const part = fitting(text);
    if (part.length < text.length) {
      this.show(name, text, true);
      return;
    }
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    if (askResult != null && h.has(askResult, "denied")) {
      this.show(name, text, false);
    } else if (askResult != null && h.has(askResult, "error")) {
      const message = h.reason(askResult);
      uiLib.toast(`Couldn't copy ${name}: ${message}`);
    } else if (this.host.boolean("toast")) {
      uiLib.toast("Copied to clipboard!");
    }
  }

  /** Discord's text file preview, with Vencord's button: the contents in a code block under the file's name, and under it the size with the copy icon at the end (tooltip Copy File Contents). */
  show(name: string, text: string, tooBig: boolean) {
    let rows = [
      uiLib.row([uiLib.title(uiLib.clip(name, 120))]),
      uiLib.row([uiLib.code(uiLib.clip(text, 3000))]),
    ];
    let footer = [uiLib.muted(sized(h.integer(text.length)))];
    if (tooBig) {
      const part = fitting(text).length;
      rows.push(
        uiLib.row([
          uiLib.muted(
            `File too large to copy whole: the first ${sized(h.integer(part))} of ${sized(h.integer(text.length))} fit in one copy from a plugin.`,
          ),
        ]),
      );
      footer.push(uiLib.at_end(uiLib.icon_button("copy.ready", "copy", "Copy the first part")));
    } else {
      footer.push(uiLib.at_end(uiLib.icon_button("copy.ready", "copy", "Copy File Contents")));
    }
    rows.push(uiLib.row(footer));
    this.ready = [name, text];
    uiLib.dialog(uiLib.tree(rows));
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "message") {
      if (h.has(answer, "ok")) {
        const message = answer.ok;
        this.listed(message);
      } else if (h.has(answer, "error") || h.has(answer, "denied")) {
        const message = h.reason(answer);
        uiLib.toast(`Couldn't read that message: ${message}`);
      }
    } else {
      const index = h.and_then(h.strip_prefix(tag, "file:"), (n) => h.ok(h.parse(n)));
      if (index != null) {
        this.got(index, answer);
      } else {
        let entry;
        let reason;
        if (
          tag === "copy" &&
          ((entry = answer), h.has(entry, "denied") || h.has(entry, "error")) &&
          ((reason = h.reason(entry)), true)
        ) {
          uiLib.toast(`Couldn't copy: ${reason}`);
        }
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      }
    } else if (input.kind === "menu" && input.action === "copy") {
      const target = input.target;
      this.start(target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "copy.ready") {
        const takeResult = h.take(this.ready, (v) => (this.ready = undefined));
        if (takeResult != null) {
          const [name, text] = takeResult;
          const part = fitting(text);
          this.copy(name, part);
        }
      } else {
        const index = h.and_then(h.strip_prefix(id, "file."), (n) => h.ok(h.parse(n)));
        if (index != null) {
          this.read(index);
        }
      }
    }
  }
}

const plugin = new CopyFile();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
