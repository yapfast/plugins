import { inflateSync } from "fflate";
function inflateBounded(bytes, limit) {
  try {
    const out = inflateSync(Uint8Array.from(bytes), { out: new Uint8Array(limit + 1) });
    return out.length > limit ? h.error("too large") : out;
  } catch {
    return h.error("invalid compressed data");
  }
}
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const ZIPPY = [
  "zip",
  "jar",
  "apk",
  "cbz",
  "epub",
  "docx",
  "xlsx",
  "pptx",
  "odt",
  "ods",
  "odp",
  "mcpack",
  "mrpack",
  "xpi",
  "aab",
  "war",
  "ipa",
];
export function u16_at(bytes, at) {
  try {
    return h.from_le_bytes(h.requireValue(h.ok(h.requireValue(h.get(bytes, h.range(at, at + 2))))));
  } catch (error) {
    return h.propagate(error);
  }
}
export function u32_at(bytes, at) {
  try {
    return h.from_le_bytes(h.requireValue(h.ok(h.requireValue(h.get(bytes, h.range(at, at + 4))))));
  } catch (error) {
    return h.propagate(error);
  }
}
export function entries(bytes) {
  try {
    if (h.len(bytes) < 22) {
      return h.error("that isn't a ZIP file");
    }

    let from = h.saturating_sub(h.len(bytes), 22 + 65_535);
    let end = bytes.length - 22;
    while (end >= from) {
      if (
        bytes[end] === 0x50 &&
        bytes[end + 1] === 0x4b &&
        bytes[end + 2] === 5 &&
        bytes[end + 3] === 6 &&
        end + 22 + u16_at(bytes, end + 20) === bytes.length
      )
        break;
      end--;
    }
    if (end < from) return h.error("that isn't a ZIP file");
    let count = h.integer(h.requireValue(h.ok_or(u16_at(bytes, end + 10), "the directory is cut short")));
    let offset = h.integer(h.requireValue(h.ok_or(u32_at(bytes, end + 16), "the directory is cut short")));
    if (h.equal(offset, 0xffff_ffff) || h.equal(count, 0xffff)) {
      return h.error("this is a ZIP64 file, which this plugin can't list");
    }

    let out = [];
    let at = offset;
    for (let i = 0; i < count; ++i) {
      if (!h.equal(h.get(bytes, h.range(at, at + 4)), [0x50, 0x4b, 0x01, 0x02])) {
        return h.error("the directory is damaged");
      }

      let flags = h.requireValue(h.ok_or(u16_at(bytes, at + 8), "damaged"));
      let method = h.requireValue(h.ok_or(u16_at(bytes, at + 10), "damaged"));
      let local = Number(h.requireValue(h.ok_or(u32_at(bytes, at + 42), "damaged")));
      let time = h.requireValue(h.ok_or(u16_at(bytes, at + 12), "damaged"));
      let date = h.requireValue(h.ok_or(u16_at(bytes, at + 14), "damaged"));
      let packed = Number(h.requireValue(h.ok_or(u32_at(bytes, at + 20), "damaged")));
      let size = Number(h.requireValue(h.ok_or(u32_at(bytes, at + 24), "damaged")));
      let name_length = h.integer(h.requireValue(h.ok_or(u16_at(bytes, at + 28), "damaged")));
      let extra = h.integer(h.requireValue(h.ok_or(u16_at(bytes, at + 30), "damaged")));
      let comment = h.integer(h.requireValue(h.ok_or(u16_at(bytes, at + 32), "damaged")));
      if (at + 46 + name_length + extra + comment > end) return h.error("the directory is damaged");
      const raw = bytes.slice(at + 46, at + 46 + name_length);
      let name = h.from_utf8_lossy(raw);
      out = h.append(
        out,
        Object.assign(new Entry(), {
          folder: h.ends_with(name, "/"),
          name: name,
          packed: packed,
          size: size,
          date: `${h.format(1980 + (date >> 9), "04")}-${h.format((date >> 5) & 15, "02")}-${h.format(date & 31, "02")} ${h.format(time >> 11, "02")}:${h.format((time >> 5) & 63, "02")}`,
          encrypted: h.equal(flags & 1, 1),
          method: method,
          offset: local,
        }),
      );
      at += 46 + name_length + extra + comment;
    }
    return out;
  } catch (error) {
    return h.propagate(error);
  }
}
export const MOST_SHOWN = 64 * 1024;
export function contents(bytes, entry) {
  try {
    if (entry.encrypted) {
      return h.error("this file is encrypted");
    }

    if (entry.size > MOST_SHOWN) {
      return h.error("this file is too large to preview");
    }

    let at = h.requireValue(h.map_err(Number(entry.offset), (arg3) => "damaged"));
    if (!h.equal(h.get(bytes, h.range(at, at + 4)), [0x50, 0x4b, 0x03, 0x04])) {
      return h.error("the file is damaged");
    }

    let name_length = h.integer(h.requireValue(h.ok_or(u16_at(bytes, at + 26), "damaged")));
    let extra = h.integer(h.requireValue(h.ok_or(u16_at(bytes, at + 28), "damaged")));
    let start = at + 30 + name_length + extra;
    if (start + entry.packed > bytes.length) return h.error("the file is cut short");
    if (entry.method === 0 && entry.packed !== entry.size) return h.error("the file is damaged");
    const packed = bytes.slice(start, start + entry.packed);
    {
      const value4 = entry.method;
      if (value4 === 0) {
        return packed;
      } else if (value4 === 8) {
        return h.map_err(inflateBounded(packed, h.integer(MOST_SHOWN)), (arg5) => "the file is damaged");
      } else {
        return h.error("this file is packed in a way this plugin can't read");
      }
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export function sized(bytes) {
  const value6 = bytes;
  if (value6 >= 0 && value6 <= 1023) {
    return `${bytes} B`;
  } else if (value6 >= 1024 && value6 <= 1_048_575) {
    return `${h.format(bytes / 1024.0, ".2")} KB`;
  } else {
    return `${h.format(bytes / 1_048_576.0, ".2")} MB`;
  }
}
export function visible(all, path) {
  let prefix7;
  if (h.is_empty(path)) {
    prefix7 = "";
  } else {
    prefix7 = `${path}/`;
  }

  let folders = [];
  let files = [];
  for (const item8 of h.items(all)) {
    let entry = item8;
    let value9 = h.strip_prefix(entry.name, prefix7);
    if (!(value9 != null)) {
      continue;
    }
    let rest = value9;
    {
      const value10 = h.find(rest, "/");
      if (value10 == null && (() => !h.is_empty(rest))()) {
        files = h.append(files, entry);
      } else if (value10 != null) {
        let slash = value10;
        {
          let folder = rest.slice(0, slash);
          if (!h.contains(folders, folder)) {
            folders = h.append(folders, folder);
          }
        }
      } else if (value10 == null) {
      }
    }
  }
  folders.sort();
  return [folders, files];
}
export function state_line(why) {
  let chars = h.chars(why);
  let first = h.map(chars.next(), (c) => h.joinText(c.toUpperCase())) ?? [];
  return `${first}${h.trim_end_matches(h.as_str(chars), ".")}.`;
}
export class Entry {
  name = "";
  packed = 0;
  size = 0;
  date = "";
  folder = false;
  encrypted = false;
  method = 0;
  offset = 0;
}
export class Zip {
  host = new hostLib.Host();
  room = "";
  files = [];
  shown = undefined;
  bytes = [];
  path = "";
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
  $reply(tag, answer) {
    try {
      if (h.equal(tag, "message")) {
        let value12 = answer;
        if (!h.has(value12, "ok")) {
          return;
        }
        let message = value12.ok;
        this.files = h.collect(
          h.filter_map(
            h.filter(h.iter(h.as_array(message?.["attachments"])), (a) => {
              let name = (h.as_str(a?.["name"]) ?? "").toLowerCase();
              let kind = h.as_str(a?.["content_type"]) ?? "";
              return (
                h.is_some_and(h.rsplit(name, ".").next(), (ext) => h.contains(ZIPPY, ext)) ||
                h.equal(kind, "application/zip")
              );
            }),
            (a) => {
              try {
                return [h.requireValue(h.as_str(a?.["name"])), h.requireValue(h.as_str(a?.["media"]))];
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
        );
        {
          const value13 = h.len(this.files);
          if (value13 === 0) {
            uiLib.toast("No ZIP in that message");
          } else if (value13 === 1) {
            this.$open(0);
          } else {
            let rows = [
              uiLib.row([uiLib.title("Which ZIP?")]),
              uiLib.row([uiLib.muted("The message has several. Pick the one to look inside.")]),
            ];
            for (const item14 of h.items(h.enumerate(h.iter(this.files)))) {
              let i = item14[0];
              let name = item14[1][0];
              rows = h.append(rows, uiLib.row([uiLib.list_choice(`zip${i}`, "", name, "", false, false)]));
            }
            uiLib.dialog(uiLib.tree(rows));
          }
        }
      } else {
        let value15;
        let index;
        if (
          ((value15 = h.and_then(h.strip_prefix(tag, "file:"), (n) => h.ok(h.parse(n)))), value15 != null) &&
          ((index = value15), true)
        ) {
          let name =
            h.map(h.get(this.files, index), (arg16) => {
              let n = arg16[0];
              return h.clone(n);
            }) ?? "";
          this.$show(name, answer);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $open(index) {
    let value17 = h.clone(h.get(this.files, index));
    if (!(value17 != null)) {
      return;
    }
    let media = value17[1];
    let tag = `file:${index}`;
    {
      let answer = this.host.ask("media.get", { url: media }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $show(name, answer) {
    let bytes19;
    {
      const value20 = answer;
      if (h.has(value20, "ok")) {
        let value = value20.ok;
        bytes19 = h.and_then(h.as_str(value?.["bytes_base64"]), h.base64_decode);
      } else if (h.has(value20, "denied") || h.has(value20, "error")) {
        let reason = value20.error?.message ?? value20.denied?.reason;
        return this.$state(name, reason);
      } else {
        bytes19 = undefined;
      }
    }
    let value21 = bytes19;
    if (!(value21 != null)) {
      return this.$state(name, "Failed to preview ZIP.");
    }
    let bytes22 = value21;
    {
      const value23 = entries(bytes22);
      if (h.failed(value23)) {
        let why = value23.failure;
        this.$state(name, why);
      } else if (!h.failed(value23)) {
        let all = value23;

        this.shown = [name, all];
        this.bytes = bytes22;
        this.path = h.clear(this.path);
        this.$draw();
      }
    }
  }
  $state(name, why) {
    this.shown = undefined;
    uiLib.dialog(uiLib.tree([uiLib.row([uiLib.title(name)]), uiLib.row([uiLib.muted(state_line(why))])]));
  }
  $draw() {
    let value24 = this.shown;
    if (!(value24 != null)) {
      return;
    }
    let name = value24[0];
    let all = value24[1];
    let tree = [
      uiLib.row([uiLib.title(name)]),
      uiLib.row([uiLib.muted(sized(h.integer(h.len(this.bytes))))]),
    ];
    let files_only = h.collect(h.filter(h.iter(all), (e) => !e.folder));
    if (h.is_empty(files_only)) {
      tree = h.append(tree, uiLib.row([uiLib.muted("This ZIP is empty.")]));
      return uiLib.dialog(uiLib.tree(tree));
    }

    let crumbs = [];
    if (!h.is_empty(this.path)) {
      crumbs = h.append(crumbs, uiLib.link("crumb.0", "/"));
      let parts = h.collect(h.split(this.path, "/"));
      for (const item25 of h.items(h.enumerate(h.iter(parts)))) {
        let index = item25[0];
        let part = item25[1];
        if (h.equal(index + 1, h.len(parts))) {
          crumbs = h.append(crumbs, uiLib.muted(`${part}/`));
        } else {
          crumbs = h.append(crumbs, uiLib.link(`crumb.${index + 1}`, part));
        }
      }
    }

    if (!h.is_empty(crumbs)) {
      tree = h.append(tree, uiLib.row(crumbs));
    }

    let most = h.integer(h.clamp(hostLib.integer(this.host, "rows"), 5, 60));
    let value26 = visible(all, this.path);
    let folders = value26[0];
    let files = value26[1];
    if (h.len(folders) + h.len(files) > most) {
      tree = h.append(tree, uiLib.row([uiLib.muted(`Only showing first ${most} entries.`)]));
    }

    if (h.is_empty(folders) && h.is_empty(files)) {
      tree = h.append(tree, uiLib.row([uiLib.muted("This folder is empty.")]));
    }

    for (const item27 of h.items(h.enumerate(h.iter(folders)).take(most))) {
      let index = item27[0];
      let folder = item27[1];
      tree = h.append(
        tree,
        uiLib.row([uiLib.glyph("folder", "muted"), uiLib.link(`dir.${index}`, `${folder}/`)]),
      );
    }
    for (const item28 of h.items(h.iter(files).take(h.saturating_sub(most, h.len(folders))))) {
      let entry = item28;
      let leaf = h.rsplit(entry.name, "/").next() ?? entry.name;
      let at = h.position(h.iter(all), (each) => h.ptr_eq(each, entry)) ?? "";
      tree = h.append(
        tree,
        uiLib.row([
          uiLib.glyph("file", "muted"),
          uiLib.link(`file.${at}`, leaf),
          uiLib.muted(`(${sized(entry.size)})`),
        ]),
      );
    }
    uiLib.dialog(uiLib.tree(tree));
  }
  $view(at) {
    let value29 = this.shown;
    if (!(value29 != null)) {
      return;
    }
    let all = value29[1];
    let value30 = h.get(all, at);
    if (!(value30 != null)) {
      return;
    }
    let entry = value30;
    let leaf = h.rsplit(entry.name, "/").next() ?? entry.name;
    let tree = [uiLib.row([uiLib.title(leaf)])];
    {
      const value31 = h.and_then(contents(this.bytes, entry), (data) =>
        h.map_err(h.from_utf8(data), (arg32) => "this file isn't text, so it can't be previewed"),
      );
      if (!h.failed(value31)) {
        let text = value31;
        {
          let shown = uiLib.clip(text, 3900);
          tree = h.append(tree, uiLib.row([uiLib.code(shown)]));
          if (h.len(shown) < h.len(text)) {
            tree = h.append(tree, uiLib.row([uiLib.muted("Only the start of the file is shown.")]));
          }

          tree = h.append(
            tree,
            uiLib.end_buttons([uiLib.secondary("back", "Back"), uiLib.primary(`copy.${at}`, "Copy")]),
          );
        }
      } else if (h.failed(value31)) {
        let why = value31.failure;

        tree = h.append(tree, uiLib.row([uiLib.muted(state_line(why))]));
        tree = h.append(tree, uiLib.end_buttons([uiLib.secondary("back", "Back")]));
      }
    }
    uiLib.dialog(uiLib.tree(tree));
  }
  $copy(at) {
    let value33 = this.shown;
    if (!(value33 != null)) {
      return;
    }
    let all = value33[1];
    let value34 = h.and_then(
      h.and_then(h.get(all, at), (entry) => h.ok(contents(this.bytes, entry))),
      (data) => h.ok(h.from_utf8(data)),
    );
    if (!(value34 != null)) {
      return;
    }
    let text = value34;
    this.host.ask("clipboard.write", { text: text }, "copy");
    uiLib.toast("Copied to clipboard");
  }
  $navigate(id) {
    let value35 = this.shown;
    if (!(value35 != null)) {
      return;
    }
    let all = value35[1];
    {
      let value36;
      let index;
      if (
        ((value36 = h.and_then(h.strip_prefix(id, "dir."), (n) => h.ok(h.parse(n)))), value36 != null) &&
        ((index = value36), true)
      ) {
        let value37 = visible(all, this.path);
        let folders = value37[0];
        let value38 = h.get(folders, index);
        if (!(value38 != null)) {
          return;
        }
        let folder = value38;
        this.path = (() => {
          if (h.is_empty(this.path)) {
            return h.clone(folder);
          } else {
            return `${this.path}/${folder}`;
          }
        })();
      } else {
        let value39;
        let at;
        if (
          ((value39 = h.and_then(h.strip_prefix(id, "file."), (n) => h.ok(h.parse(n)))), value39 != null) &&
          ((at = value39), true)
        ) {
          return this.$view(at);
        } else {
          let value40;
          let at;
          if (
            ((value40 = h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n)))), value40 != null) &&
            ((at = value40), true)
          ) {
            return this.$copy(at);
          } else {
            if (h.equal(id, "back")) {
            } else {
              let value41;
              let depth;
              if (
                ((value41 = h.and_then(h.strip_prefix(id, "crumb."), (n) => h.ok(h.parse(n)))),
                value41 != null) &&
                ((depth = value41), true)
              ) {
                this.path = h.collect(h.split(this.path, "/").take(depth)).join("/");
              } else {
                return;
              }
            }
          }
        }
      }
    }
    this.$draw();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    for (const item42 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item42[0];
      let answer = item42[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value43;
      if (((value43 = event), value43?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value44 = input;
    if (
      value44?.kind === "menu" &&
      (() => {
        let action = value44.action;
        let target = value44.target;
        return h.equal(action, "zip");
      })()
    ) {
      let action = value44.action;
      let target = value44.target;
      this.$start(target);
    } else if (value44?.kind === "widget") {
      let id = value44.id;

      let value45;
      let index;
      if (
        ((value45 = h.and_then(h.strip_prefix(id, "zip"), (n) => h.ok(h.parse(n)))), value45 != null) &&
        ((index = value45), true)
      ) {
        this.$open(index);
      } else {
        this.$navigate(id);
      }
    } else {
    }
  }
}
const plugin = new Zip();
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
