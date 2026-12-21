import type { Input } from "../../kit/input";
import { inflateSync } from "fflate";
import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import * as uiLib from "../../kit/ui";

function inflateBounded(bytes: Uint8Array | number[], limit: number) {
  try {
    const out = inflateSync(Uint8Array.from(bytes), {
      out: new Uint8Array(limit + 1),
    });
    return out.length > limit ? h.error("too large") : out;
  } catch {
    return h.error("invalid compressed data");
  }
}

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

export function u16At(bytes: number[], at: number) {
  try {
    return h.from_le_bytes(h.requireValue(h.ok(h.requireValue(h.get(bytes, h.range(at, at + 2))))));
  } catch (error) {
    return h.propagate(error);
  }
}

export function u32At(bytes: number[], at: number) {
  try {
    return h.from_le_bytes(h.requireValue(h.ok(h.requireValue(h.get(bytes, h.range(at, at + 4))))));
  } catch (error) {
    return h.propagate(error);
  }
}

/** The entries of a ZIP's central directory. */
export function entries(bytes: number[]) {
  try {
    if (bytes.length < 22) return h.error("that isn't a ZIP file");
    const from = h.saturating_sub(bytes.length, 22 + 65_535);
    let end = bytes.length - 22;
    while (end >= from) {
      if (
        bytes[end] === 0x50 &&
        bytes[end + 1] === 0x4b &&
        bytes[end + 2] === 5 &&
        bytes[end + 3] === 6 &&
        end + 22 + u16At(bytes, end + 20) === bytes.length
      )
        break;
      end--;
    }
    if (end < from) return h.error("that isn't a ZIP file");
    const count = h.integer(h.requireValue(h.ok_or(u16At(bytes, end + 10), "the directory is cut short")));
    const offset = h.integer(h.requireValue(h.ok_or(u32At(bytes, end + 16), "the directory is cut short")));
    if (offset === 0xffff_ffff || count === 0xffff)
      return h.error("this is a ZIP64 file, which this plugin can't list");
    let out = [];
    let at = offset;
    for (let i = 0; i < count; ++i) {
      if (!h.equal(h.get(bytes, h.range(at, at + 4)), [0x50, 0x4b, 0x01, 0x02]))
        return h.error("the directory is damaged");
      const flags = h.requireValue(h.ok_or(u16At(bytes, at + 8), "damaged"));
      const method = h.requireValue(h.ok_or(u16At(bytes, at + 10), "damaged"));
      const local = Number(h.requireValue(h.ok_or(u32At(bytes, at + 42), "damaged")));
      const time = h.requireValue(h.ok_or(u16At(bytes, at + 12), "damaged"));
      const date = h.requireValue(h.ok_or(u16At(bytes, at + 14), "damaged"));
      const packed = Number(h.requireValue(h.ok_or(u32At(bytes, at + 20), "damaged")));
      const size = Number(h.requireValue(h.ok_or(u32At(bytes, at + 24), "damaged")));
      const nameLength = h.integer(h.requireValue(h.ok_or(u16At(bytes, at + 28), "damaged")));
      const extra = h.integer(h.requireValue(h.ok_or(u16At(bytes, at + 30), "damaged")));
      const comment = h.integer(h.requireValue(h.ok_or(u16At(bytes, at + 32), "damaged")));
      if (at + 46 + nameLength + extra + comment > end) return h.error("the directory is damaged");
      const raw = bytes.slice(at + 46, at + 46 + nameLength);
      const name = h.from_utf8_lossy(raw);
      out = h.append(
        out,
        Object.assign(new Entry(), {
          folder: name.endsWith("/"),
          name,
          packed,
          size,
          date: `${h.format(1980 + (date >> 9), "04")}-${h.format((date >> 5) & 15, "02")}-${h.format(date & 31, "02")} ${h.format(time >> 11, "02")}:${h.format((time >> 5) & 63, "02")}`,
          encrypted: (flags & 1) === 1,
          method,
          offset: local,
        }),
      );
      at += 46 + nameLength + extra + comment;
    }
    return out;
  } catch (error) {
    return h.propagate(error);
  }
}
export const MOST_SHOWN = 64 * 1024;

/** One file's contents out of the archive, as Equicord's file view reads them: stored or deflated, never encrypted, and not too big to show. */
export function contents(bytes: number[], entry: Entry) {
  try {
    if (entry.encrypted) return h.error("this file is encrypted");
    if (entry.size > MOST_SHOWN) return h.error("this file is too large to preview");
    const at = h.requireValue(h.map_err(Number(entry.offset), (item: unknown) => "damaged"));
    if (!h.equal(h.get(bytes, h.range(at, at + 4)), [0x50, 0x4b, 0x03, 0x04]))
      return h.error("the file is damaged");
    const nameLength = h.integer(h.requireValue(h.ok_or(u16At(bytes, at + 26), "damaged")));
    const extra = h.integer(h.requireValue(h.ok_or(u16At(bytes, at + 28), "damaged")));
    const start = at + 30 + nameLength + extra;
    if (start + entry.packed > bytes.length) return h.error("the file is cut short");
    if (entry.method === 0 && entry.packed !== entry.size) return h.error("the file is damaged");
    const packed = bytes.slice(start, start + entry.packed);
    const method = entry.method;
    if (method === 0) return packed;
    if (method === 8)
      return h.map_err(
        inflateBounded(packed, Math.trunc(MOST_SHOWN)),
        (item: unknown) => "the file is damaged",
      );
    return h.error("this file is packed in a way this plugin can't read");
  } catch (error) {
    return h.propagate(error);
  }
}

/** Sizes as Equicord's formatBytes writes them: `5 B`, `1.50 KB`, `2.25 MB`. */
export function sized(bytes: number) {
  if (bytes >= 0 && bytes <= 1023) return `${bytes} B`;
  if (bytes >= 1024 && bytes <= 1_048_575) return `${h.format(bytes / 1024.0, ".2")} KB`;
  return `${h.format(bytes / 1_048_576.0, ".2")} MB`;
}

/** What one folder of the archive holds, as Equicord's getVisibleEntries finds it: the folders under it (sorted, once each) and its own files. */
export function visible(all: Entry[], path: string) {
  const prefix = path.length === 0 ? "" : `${path}/`;
  let folders = [];
  let files = [];
  for (const entry of all) {
    const stripPrefixResult = h.strip_prefix(entry.name, prefix);
    if (stripPrefixResult == null) continue;
    const rest = stripPrefixResult;
    const slash = h.find(rest, "/");
    if (slash == null && !h.is_empty(rest)) {
      files = h.append(files, entry);
    } else if (slash != null) {
      const folder = rest.slice(0, slash);
      if (!h.contains(folders, folder)) {
        folders = h.append(folders, folder);
      }
    }
  }
  folders.sort();
  return [folders, files];
}

/** `that isn't a ZIP file` as Equicord's state lines read: `That isn't a ZIP file.` */
export function stateLine(why: string) {
  const chars = h.chars(why);
  const first = h.map(chars.next(), (c) => h.joinText(c.toUpperCase())) ?? [];
  return `${first}${h.trim_end_matches(h.as_str(chars), ".")}.`;
}

export class Entry {
  name = "";
  packed = 0;
  size = 0;
  date = "";
  folder = false;
  encrypted = false;

  /** How it is packed (0 stored, 8 deflated) and where its local header is. */
  method = 0;
  offset = 0;
}

export class Zip {
  host = new Host();
  room = "";

  /** Zip attachments of the message being looked at: (name, media). */
  files: [string, string][] = [];

  /** The archive shown: its name, its entries and the folder open in it. */
  shown: [string, Entry[]] | undefined = undefined;

  /** The archive's bytes, for the file view. */
  bytes: number[] = [];
  path = "";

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

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "message") {
        if (!h.has(answer, "ok")) return;
        const message = answer.ok;
        this.files = h.collect(
          h.filter_map(
            h.filter(h.iter(h.as_array(h.get(message, "attachments"))), (a) => {
              const name = (h.as_str(a?.name) ?? "").toLowerCase();
              const kind = h.as_str(a?.content_type) ?? "";
              return (
                h.is_some_and(h.rsplit(name, ".").next(), (ext) => h.contains(ZIPPY, ext)) ||
                kind === "application/zip"
              );
            }),
            (a) => {
              try {
                return [h.requireValue(h.as_str(a?.name)), h.requireValue(h.as_str(a?.media))];
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
        );
        const lenResult = this.files.length;
        if (lenResult === 0) {
          uiLib.toast("No ZIP in that message");
        } else if (lenResult === 1) {
          this.open(0);
        } else {
          let rows = [
            uiLib.row([uiLib.title("Which ZIP?")]),
            uiLib.row([uiLib.muted("The message has several. Pick the one to look inside.")]),
          ];
          for (const item of h.items(h.enumerate(h.iter(this.files)))) {
            const i = item[0];
            const name = item[1][0];
            rows.push(uiLib.row([uiLib.list_choice(`zip${i}`, "", name, "", false, false)]));
          }
          uiLib.dialog(uiLib.tree(rows));
        }
      } else {
        const index = h.and_then(h.strip_prefix(tag, "file:"), (n) => h.ok(h.parse(n)));
        if (index != null) {
          const name =
            h.map(h.get(this.files, index), (item) => {
              const n = item[0];
              return h.clone(n);
            }) ?? "";
          this.show(name, answer);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  open(index: number) {
    const cloneResult = h.clone(h.get(this.files, index));
    if (cloneResult == null) return;
    const media = cloneResult[1];
    const tag = `file:${index}`;
    const answer = this.host.ask(
      "media.get",
      {
        url: media,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  show(name: string, answer: Answer) {
    let bytes;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      bytes = h.and_then(h.as_str(h.get(value, "bytes_base64")), h.base64_decode);
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      return this.state(name, reason);
    } else {
      bytes = undefined;
    }
    const entry = bytes;
    if (entry == null) return this.state(name, "Failed to preview ZIP.");
    const all = entries(entry);
    if (h.failed(all)) {
      const why = all.failure;
      this.state(name, why);
    } else if (!h.failed(all)) {
      this.shown = [name, all];
      this.bytes = entry;
      this.path = h.clear(this.path);
      this.draw();
    }
  }

  /** A dialog with only one of Equicord's muted state lines. */
  state(name: string, why: string) {
    this.shown = undefined;
    uiLib.dialog(uiLib.tree([uiLib.row([uiLib.title(name)]), uiLib.row([uiLib.muted(stateLine(why))])]));
  }

  /** Equicord's inline browser in the dialog: the path as a breadcrumb of links (/ then each folder, the open one muted), the folders as links ending in /, then the files with their size. */
  draw() {
    const shown = this.shown;
    if (shown == null) return;
    const [name, all] = shown;
    let tree = [
      uiLib.row([uiLib.title(name)]),
      uiLib.row([uiLib.muted(sized(h.integer(this.bytes.length)))]),
    ];
    const filesOnly = all.filter((e) => !e.folder);
    if (filesOnly.length === 0) {
      tree.push(uiLib.row([uiLib.muted("This ZIP is empty.")]));
      return uiLib.dialog(uiLib.tree(tree));
    }
    let crumbs = [];
    if (this.path.length !== 0) {
      crumbs.push(uiLib.link("crumb.0", "/"));
      const parts = h.collect(h.split(this.path, "/"));
      for (const item of h.items(h.enumerate(h.iter(parts)))) {
        const [index, part] = item;
        if (h.equal(index + 1, parts.length)) {
          crumbs.push(uiLib.muted(`${part}/`));
        } else {
          crumbs.push(uiLib.link(`crumb.${index + 1}`, part));
        }
      }
    }
    if (crumbs.length !== 0) {
      tree.push(uiLib.row(crumbs));
    }
    const most = Math.trunc(h.clamp(integerSetting(this.host, "rows"), 5, 60));
    const visibleResult = visible(all, this.path);
    const [folders, files] = visibleResult;
    if (h.len(folders) + h.len(files) > most) {
      tree.push(uiLib.row([uiLib.muted(`Only showing first ${most} entries.`)]));
    }
    if (h.is_empty(folders) && h.is_empty(files)) {
      tree.push(uiLib.row([uiLib.muted("This folder is empty.")]));
    }
    for (const item of h.items(h.enumerate(h.iter(folders)).take(most))) {
      const [index, folder] = item;
      tree.push(uiLib.row([uiLib.glyph("folder", "muted"), uiLib.link(`dir.${index}`, `${folder}/`)]));
    }
    for (const entry of h.items(h.iter(files).take(h.saturating_sub(most, h.len(folders))))) {
      const leaf = h.rsplit(entry.name, "/").next() ?? entry.name;
      const at = h.position(h.iter(all), (each) => h.ptr_eq(each, entry)) ?? "";
      tree.push(
        uiLib.row([
          uiLib.glyph("file", "muted"),
          uiLib.link(`file.${at}`, leaf),
          uiLib.muted(`(${sized(entry.size)})`),
        ]),
      );
    }
    uiLib.dialog(uiLib.tree(tree));
  }

  /** Equicord's file view: the file's name, its text as a code block, and Copy; Back returns to the folder it was in. */
  view(at: number) {
    const nextShown = this.shown;
    if (nextShown == null) return;
    const all = nextShown[1];
    const getResult = h.get(all, at);
    if (getResult == null) return;
    const leaf = h.rsplit(getResult.name, "/").next() ?? getResult.name;
    let tree = [uiLib.row([uiLib.title(leaf)])];
    const text = h.and_then(contents(this.bytes, getResult), (data) =>
      h.map_err(h.from_utf8(data), (item: unknown) => "this file isn't text, so it can't be previewed"),
    );
    if (!h.failed(text)) {
      const shown = uiLib.clip(text, 3900);
      tree.push(uiLib.row([uiLib.code(shown)]));
      if (h.len(shown) < h.len(text)) {
        tree.push(uiLib.row([uiLib.muted("Only the start of the file is shown.")]));
      }
      tree.push(uiLib.end_buttons([uiLib.secondary("back", "Back"), uiLib.primary(`copy.${at}`, "Copy")]));
    } else if (h.failed(text)) {
      const why = text.failure;
      tree.push(uiLib.row([uiLib.muted(stateLine(why))]));
      tree.push(uiLib.end_buttons([uiLib.secondary("back", "Back")]));
    }
    uiLib.dialog(uiLib.tree(tree));
  }

  copy(at: number) {
    const shown = this.shown;
    if (shown == null) return;
    const all = shown[1];
    const andThenResult = h.and_then(
      h.and_then(h.get(all, at), (entry) => h.ok(contents(this.bytes, entry))),
      (data) => h.ok(h.from_utf8(data)),
    );
    if (andThenResult == null) return;
    const text = andThenResult;
    this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    uiLib.toast("Copied to clipboard");
  }

  navigate(id: string) {
    const shown = this.shown;
    if (shown == null) return;
    const all = shown[1];
    const index = h.and_then(h.strip_prefix(id, "dir."), (n) => h.ok(h.parse(n)));
    if (index != null) {
      const visibleResult = visible(all, this.path);
      const folders = visibleResult[0];
      const getResult = h.get(folders, index);
      if (getResult == null) return;
      const folder = getResult;
      this.path = this.path.length === 0 ? h.clone(folder) : `${this.path}/${folder}`;
    } else {
      const nextAndThenResult = h.and_then(h.strip_prefix(id, "file."), (n) => h.ok(h.parse(n)));
      if (nextAndThenResult != null) {
        const at = nextAndThenResult;
        return this.view(at);
      }
      const value40 = h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n)));
      if (value40 != null) {
        const at = value40;
        return this.copy(at);
      }
      if (id !== "back") {
        const depth = h.and_then(h.strip_prefix(id, "crumb."), (n) => h.ok(h.parse(n)));
        if (depth != null) {
          this.path = h.collect(h.split(this.path, "/").take(depth)).join("/");
        } else {
          return;
        }
      }
    }
    this.draw();
  }

  activate() {
    this.host.load(manifest);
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
    if (input.kind === "menu" && input.action === "zip") {
      const target = input.target;
      this.start(target);
    } else if (input.kind === "widget") {
      const id = input.id;
      const index = h.and_then(h.strip_prefix(id, "zip"), (n) => h.ok(h.parse(n)));
      if (index != null) {
        this.open(index);
      } else {
        this.navigate(id);
      }
    }
  }
}

const plugin = new Zip();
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
