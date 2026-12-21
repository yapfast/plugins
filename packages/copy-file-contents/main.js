import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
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
export function is_text(name, kind, more) {
  let lower = name.toLowerCase();
  let extension = h.map_or(h.rsplit_once(lower, "."), h.as_str(lower), (arg1) => {
    let extension = arg1[1];
    return extension;
  });
  if (h.contains(TEXT, extension) || h.any(h.iter(more), (one) => h.equal(one, extension))) {
    return true;
  }

  return h.is_some_and(
    kind,
    (kind2) =>
      h.starts_with(kind2, "text/") ||
      h.contains(kind2, "json") ||
      h.contains(kind2, "xml") ||
      h.contains(kind2, "javascript") ||
      h.contains(kind2, "yaml"),
  );
}
export function extensions(list) {
  return h.collect(
    h.filter(
      h.map(h.split(list, [",", " ", ";", "\n"]), (one) =>
        h.trim_start_matches(one.trim(), ".").toLowerCase(),
      ),
      (one) => !h.is_empty(one),
    ),
  );
}
export function decoded(bytes, binary) {
  {
    let rest = h.strip_prefix(bytes, [0xef, 0xbb, 0xbf]);
    if (rest != null) {
      return decoded(rest, binary);
    }
  }
  let utf16 = (rest, big) => {
    let units = h.collect(
      h.map(h.chunks_exact(rest, 2), (pair) => {
        if (big) {
          return h.from_be_bytes([pair[0], pair[1]]);
        } else {
          return h.from_le_bytes([pair[0], pair[1]]);
        }
      }),
    );
    return h.map_err(h.from_utf16(units), (arg4) => "it says it's UTF-16 but isn't");
  };
  {
    let rest = h.strip_prefix(bytes, [0xff, 0xfe]);
    if (rest != null) {
      return utf16(rest, false);
    }
  }
  {
    let rest = h.strip_prefix(bytes, [0xfe, 0xff]);
    if (rest != null) {
      return utf16(rest, true);
    }
  }
  {
    const value7 = h.from_utf8(bytes);
    if (
      !h.failed(value7) &&
      (() => {
        let text = value7;
        return !h.contains(text, "\0");
      })()
    ) {
      let text = value7;
      return text;
    } else {
      const value8 = binary;
      if (value8 === "Refuse") {
        return h.error("it isn't text");
      } else if (value8 === "Lossy") {
        return h.replace(h.from_utf8_lossy(bytes), "\0", "");
      } else if (value8 === "Base64") {
        return h.base64_encode(bytes);
      }
    }
  }
}
export function sized(bytes) {
  const value9 = bytes;
  if (value9 >= 0 && value9 <= 1023) {
    return `${bytes} B`;
  } else if (value9 >= 1024 && value9 <= 1_048_575) {
    return `${h.format(bytes / 1024.0, ".1")} KB`;
  } else {
    return `${h.format(bytes / 1_048_576.0, ".1")} MB`;
  }
}
export function payload_size(text) {
  return h.map_or(h.json_to_string({ text: text }), h.MAX, (out) => h.len(out));
}
export function fitting(text) {
  if (payload_size(text) <= MOST_COPIED) {
    return text;
  }

  let value10 = [0, h.len(text)];
  let low = value10[0];
  let high = value10[1];
  while (low < high) {
    let mid = h.div_ceil(low + high, 2);
    let cut = mid;
    while (!h.is_char_boundary(text, cut)) {
      cut -= 1;
    }

    if (payload_size(text.slice(0, cut)) <= MOST_COPIED) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }

  let cut = low;
  while (!h.is_char_boundary(text, cut)) {
    cut -= 1;
  }

  let start = text.slice(0, cut);
  {
    const value11 = h.rfind(start, "\n");
    if (
      value11 != null &&
      (() => {
        let line = value11;
        return line > Math.trunc(cut / 2);
      })()
    ) {
      let line = value11;
      return text.slice(0, line + 1);
    } else {
      return start;
    }
  }
}
export class File {
  name = "";
  bytes = 0;
  media = "";
}
export class CopyFile {
  host = new hostLib.Host();
  room = "";
  files = [];
  ready = undefined;
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Which files", [form(["extensions", "any_file", "binary"])]);
    rows = h.extended(rows, uiLib.group("Copying", [form(["preview", "unix_lines", "toast"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $binary() {
    const value12 = h.as_str(this.host.string("binary"));
    if (value12 === "lossy") {
      return "Lossy";
    } else if (value12 === "base64") {
      return "Base64";
    } else {
      return "Refuse";
    }
  }
  $open_room() {
    return h.clone(this.room);
  }
  $start(message) {
    let room = this.$open_room();
    {
      let answer = this.host.ask("messages.get", { room: room, message: message }, "message");
      if (answer != null) {
        this.$reply("message", answer);
      }
    }
  }
  $listed(message) {
    try {
      let more = extensions(this.host.string("extensions"));
      let every = this.host.boolean("any_file");
      this.files = h.collect(
        h.filter(
          h.filter_map(
            h.filter(
              h.iter(h.as_array(message?.["attachments"])),
              (file) =>
                every || is_text(h.as_str(file?.["name"]) ?? "", h.as_str(file?.["content_type"]), more),
            ),
            (file) => {
              try {
                return Object.assign(new File(), {
                  name: h.requireValue(h.as_str(file?.["name"])),
                  bytes: h.as_u64(file?.["bytes"]) ?? 0,
                  media: h.requireValue(h.as_str(file?.["media"])),
                });
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
          (file) => !h.is_empty(file.media),
        ),
      );
      {
        const value14 = h.len(this.files);
        if (value14 === 0 && (() => every)()) {
          uiLib.toast("That message has no file");
        } else if (value14 === 0) {
          uiLib.toast("That message has no text file; turn on Offer every file for others");
        } else if (value14 === 1) {
          this.$read(0);
        } else {
          let rows = [uiLib.row([uiLib.title("Copy which file?")])];
          for (const item15 of h.items(h.enumerate(h.iter(this.files)))) {
            let index = item15[0];
            let file = item15[1];
            rows = h.append(
              rows,
              uiLib.row([
                uiLib.list_row("", uiLib.clip(file.name, 120), sized(file.bytes), false, [
                  uiLib.ghost(`file.${index}`, "Copy"),
                ]),
              ]),
            );
          }
          uiLib.dialog(uiLib.tree(rows));
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $read(index) {
    let value16 = h.clone(h.get(this.files, index));
    if (!(value16 != null)) {
      return;
    }
    let file = value16;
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

    let tag = `file:${index}`;
    {
      let answer = this.host.ask("media.get", { url: file.media }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $got(index, answer) {
    let name = h.map(h.get(this.files, index), (file) => h.clone(file.name)) ?? "";
    let bytes18;
    {
      const value19 = answer;
      if (h.has(value19, "ok")) {
        let value = value19.ok;
        bytes18 = h.and_then(h.as_str(value?.["bytes_base64"]), h.base64_decode);
      } else if (h.has(value19, "denied") || h.has(value19, "error")) {
        let reason = value19.error?.message ?? value19.denied?.reason;

        uiLib.toast(`Couldn't read ${name}: ${reason}`);
        return;
      } else {
        bytes18 = undefined;
      }
    }
    let value20 = bytes18;
    if (!(value20 != null)) {
      uiLib.toast(`Couldn't read ${name}`);
      return;
    }
    let bytes21 = value20;
    let text22;
    {
      const value23 = decoded(bytes21, this.$binary());
      if (!h.failed(value23)) {
        let text = value23;
        text22 = text;
      } else if (h.failed(value23)) {
        let why = value23.failure;

        uiLib.toast(`Couldn't copy ${name}: ${why}; the plugin's settings can copy such files too`);
        return;
      }
    }
    if (this.host.boolean("unix_lines")) {
      text22 = h.replace(text22, "\r\n", "\n");
    }

    if (this.host.boolean("preview")) {
      this.$show(name, text22, false);
      return;
    }

    this.$copy(name, text22);
  }
  $copy(name, text) {
    let part = fitting(text);
    if (h.len(part) < h.len(text)) {
      this.$show(name, text, true);
      return;
    }

    {
      const value24 = this.host.ask("clipboard.write", { text: text }, "copy");
      if (value24 != null && h.has(value24, "denied")) {
        this.$show(name, text, false);
      } else if (value24 != null && h.has(value24, "error")) {
        let message = value24.error?.message ?? value24.denied?.reason;
        uiLib.toast(`Couldn't copy ${name}: ${message}`);
      } else {
        if (this.host.boolean("toast")) {
          uiLib.toast("Copied to clipboard!");
        }
      }
    }
  }
  $show(name, text, too_big) {
    let rows = [
      uiLib.row([uiLib.title(uiLib.clip(name, 120))]),
      uiLib.row([uiLib.code(uiLib.clip(text, 3000))]),
    ];
    let footer = [uiLib.muted(sized(h.integer(h.len(text))))];
    if (too_big) {
      let part = h.len(fitting(text));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            `File too large to copy whole: the first ${sized(h.integer(part))} of ${sized(h.integer(h.len(text)))} fit in one copy from a plugin.`,
          ),
        ]),
      );
      footer = h.append(footer, uiLib.at_end(uiLib.icon_button("copy.ready", "copy", "Copy the first part")));
    } else {
      footer = h.append(footer, uiLib.at_end(uiLib.icon_button("copy.ready", "copy", "Copy File Contents")));
    }

    rows = h.append(rows, uiLib.row(footer));
    this.ready = [name, text];
    uiLib.dialog(uiLib.tree(rows));
  }
  $reply(tag, answer) {
    if (h.equal(tag, "message")) {
      const value25 = answer;
      if (h.has(value25, "ok")) {
        let message = value25.ok;
        this.$listed(message);
      } else if (h.has(value25, "error") || h.has(value25, "denied")) {
        let message = value25.error?.message ?? value25.denied?.reason;
        uiLib.toast(`Couldn't read that message: ${message}`);
      } else {
      }
    } else {
      let value26;
      let index;
      if (
        ((value26 = h.and_then(h.strip_prefix(tag, "file:"), (n) => h.ok(h.parse(n)))), value26 != null) &&
        ((index = value26), true)
      ) {
        this.$got(index, answer);
      } else {
        let value27;
        let reason;
        if (
          h.equal(tag, "copy") &&
          ((value27 = answer), h.has(value27, "denied") || h.has(value27, "error")) &&
          ((reason = value27.error?.message ?? value27.denied?.reason), true)
        ) {
          uiLib.toast(`Couldn't copy: ${reason}`);
        }
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    for (const item28 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item28[0];
      let answer = item28[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value29;
      if (((value29 = event), value29?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value30 = input;
    if (
      value30?.kind === "widget" &&
      (() => {
        let slot = value30.slot;
        let id = value30.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value30.slot;
      let id = value30.id;

      if (h.equal(id, "#opened")) {
        this.$page();
      }
    } else if (
      value30?.kind === "menu" &&
      (() => {
        let action = value30.action;
        let target = value30.target;
        return h.equal(action, "copy");
      })()
    ) {
      let action = value30.action;
      let target = value30.target;
      this.$start(target);
    } else if (
      value30?.kind === "widget" &&
      (() => {
        let slot = value30.slot;
        let id = value30.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value30.slot;
      let id = value30.id;

      if (h.equal(id, "copy.ready")) {
        let value31;
        let name;
        let text;
        if (
          ((value31 = h.take(this.ready, (v) => (this.ready = undefined))), value31 != null) &&
          ((name = value31[0]), true) &&
          ((text = value31[1]), true)
        ) {
          let part = fitting(text);
          this.$copy(name, part);
        }
      } else {
        let value32;
        let index;
        if (
          ((value32 = h.and_then(h.strip_prefix(id, "file."), (n) => h.ok(h.parse(n)))), value32 != null) &&
          ((index = value32), true)
        ) {
          this.$read(index);
        }
      }
    } else {
    }
  }
}
const plugin = new CopyFile();
register({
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
