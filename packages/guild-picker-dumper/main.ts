import type { Input } from "../../kit/input";
import * as fileBytes from "../../kit/markers";
import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";
import { Zip } from "./zip";

export const PER_CALL = 6;
export const AHEAD = 2;

/** Characters a file name can't hold on some system, made `_`. */
export function clean(name: string) {
  const cleaned = h.joinText(
    h.map(h.chars(name), (c) => {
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
        h.is_control(c)
      )
        return "_";
      return c;
    }),
  );
  const nextCleaned = h.trim_start_matches(cleaned.trim(), ".");
  if (h.is_empty(nextCleaned)) return "unnamed";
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
  let out = [];
  if (emojis) {
    for (const emoji of h.items(h.iter(h.as_array(h.get(details, "emojis"))))) {
      const asStrResult = h.as_str(emoji?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      if (!unavailable && emoji?.available === false) continue;
      const animated = h.as_bool(emoji?.animated) ?? false;
      const base = h.discord_emoji_url(id, animated);
      const url = size === "original" ? base : `${base}?size=${size}&quality=lossless`;
      out = h.append(
        out,
        Object.assign(new Item(), {
          kind: "Emoji",
          id,
          name: h.as_str(emoji?.name) ?? "emoji",
          tries: [url],
          animated,
          format: 0,
        }),
      );
    }
  }
  if (stickers) {
    for (const sticker of h.items(h.iter(h.as_array(h.get(details, "stickers"))))) {
      const asStrResult = h.as_str(sticker?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      const format = h.as_u64(sticker?.format) ?? 1;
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
      out = h.append(
        out,
        Object.assign(new Item(), {
          kind: "Sticker",
          id,
          name: h.as_str(sticker?.name) ?? "sticker",
          tries,
          animated: format === 2 || format === 4,
          format,
        }),
      );
    }
  }
  return out;
}

/** What a file is from its first bytes. */
export function sniff(bytes: number[] | Uint8Array) {
  if (h.starts_with(bytes, [137, 80, 78, 71, 13, 10, 26, 10])) return "png";
  if (h.starts_with(bytes, fileBytes.GIF8)) return "gif";
  if (h.starts_with(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (
    h.len(bytes) > 12 &&
    h.equal(bytes.slice(0, 4), fileBytes.RIFF) &&
    h.equal(bytes.slice(8, 12), fileBytes.WEBP)
  )
    return "webp";
  if (
    h.equal(
      h.find(h.iter(bytes), (b) => !h.is_ascii_whitespace(b)),
      "{".charCodeAt(0),
    )
  )
    return "json";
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
  if (h.insert(used, name)) return name;
  const entry = h.rsplit_once(name, ".") ?? [name, ""];
  const [stem, ext] = entry;
  for (const n of h.items(h.range(2, undefined))) {
    const candidate = h.is_empty(ext) ? `${stem}_${n}` : `${stem}_${n}.${ext}`;
    if (h.insert(used, candidate)) return candidate;
  }
  return (() => {
    throw Error("unexpected state");
  })();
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

export class Item {
  kind = "Emoji";
  id = "";
  name = "";

  /** Addresses to read, the first that answers wins. */
  tries: string[] = [];
  animated = false;

  /** A sticker's format: 1 PNG, 2 APNG, 3 Lottie, 4 GIF. */
  format = 0;
}

export class Out {
  name = "";
  bytes: number[] | Uint8Array = [];
}

export class Dumper {
  host = new Host();
  servers: [string, string][] = [];
  server = "";
  what = "";
  items: Item[] = [];
  next = 0;

  /** A read is out, waiting for its answer. */
  reading = false;
  url = "";
  zip: any = undefined;
  parts = 0;
  used: string[] = [];
  ready: Out[] = [];
  saving = false;
  saved = 0;
  failed: string[] = [];
  listed: Json[] = [];
  finished = false;
  running = false;
  shown = false;
  status = "";

  ask(method: string, payload: Json, tag: string) {
    return this.host.ask(method, payload, tag);
  }

  serverName() {
    return h.otherwise(
      h.map(
        this.servers.find((item) => {
          const id = item[0];
          return id === this.server;
        }),
        (item) => {
          const name = item[1];
          return h.clone(name);
        },
      ),
      () => `server-${this.server}`,
    );
  }

  start(server: string, action: string) {
    if (this.running && !this.finished) {
      this.shown = true;
      this.status = "A download is already under way; finish or cancel it first.";
      this.draw();
      return;
    }
    Object.assign(
      this,
      Object.assign(new Dumper(), {
        host: h.take(this.host, (next) => (this.host = next)),
        servers: h.take(this.servers, (next) => (this.servers = next)),
      }),
    );
    this.server = discord_id(server) ?? server;
    this.what = action;
    this.running = true;
    this.shown = true;
    this.status = "Reading the server's emoji and stickers";
    this.draw();
    {
      let entry;
      let answer;
      if (
        this.servers.length === 0 &&
        ((entry = this.ask("servers.list", {}, "servers")), entry != null) &&
        ((answer = entry), true)
      ) {
        this.handleReply("servers", answer);
      }
    }
    {
      const answer = this.ask(
        "servers.details",
        {
          server: this.server,
        },
        "details",
      );
      if (answer != null) {
        this.handleReply("details", answer);
      }
    }
  }

  kindsWord() {
    const asStrResult = this.what;
    if (asStrResult === "emojis") return "emojis";
    if (asStrResult === "stickers") return "stickers";
    return "emojis-and-stickers";
  }

  details(value: Json) {
    const emojis = this.what !== "stickers";
    const stickers = this.what !== "emojis";
    this.items = items(
      value,
      emojis,
      stickers,
      this.host.string("emoji_size"),
      this.host.boolean("lottie"),
      this.host.boolean("unavailable"),
    );
    if (this.items.length === 0) {
      this.finished = true;
      this.status = `This server has no ${(() => {
        if (emojis && stickers) return "emoji or stickers";
        if (emojis) return "emoji";
        return "stickers";
      })()} to download.`;
      this.draw();
      return;
    }
    this.status = `Reading ${this.items.length} files`;
    this.pump();
  }

  /** Reads files until one is out, the saves waiting are enough, or this call has read its share; a timer carries on. */
  pump() {
    let read = 0;
    while (this.running && !this.reading && this.next < this.items.length && this.ready.length < AHEAD) {
      if (read >= PER_CALL) {
        h.timers_after(50, "pump");
        break;
      }
      read += 1;
      this.readCurrent();
    }
    if (this.running && !this.reading && this.next >= this.items.length && !this.finished) {
      this.finish();
    }
    this.draw();
  }

  readCurrent() {
    const getMutResult = h.get_mut(this.items, this.next);
    if (getMutResult == null) return;
    if (h.is_empty(getMutResult.tries)) {
      const name = h.clone(getMutResult.name);
      this.failed.push(name);
      this.next += 1;
      return;
    }
    const url = h.remove(getMutResult.tries, 0);
    this.url = h.clone(url);
    this.reading = true;
    const answer = this.ask(
      "media.get",
      {
        url,
      },
      "media",
    );
    if (answer != null) {
      this.got(answer);
    }
  }

  got(answer: Answer) {
    this.reading = false;
    let bytes;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      bytes = h.and_then(h.as_str(h.get(value, "bytes_base64")), h.base64_decode);
    } else {
      bytes = undefined;
    }
    const cloneResult = h.clone(h.get(this.items, this.next));
    if (cloneResult == null) return;
    const sniffed = h.and_then(bytes, sniff);
    const entry = [bytes, sniffed] as const;
    if (!(entry[0] != null && entry[1] != null)) {
      if (this.items[this.next].tries.length === 0) {
        this.failed.push(h.clone(cloneResult.name));
        this.next += 1;
      }
      return;
    }
    const [nextBytes, nextSniffed] = entry;
    this.next += 1;
    const ext = extension(cloneResult, nextSniffed, this.host.string("apng_ext"));
    const name = fileName(cloneResult, ext, this.host.string("naming"));
    if (this.host.boolean("list")) {
      this.listed.push({
        kind: cloneResult.kind === "Emoji" ? "emoji" : "sticker",
        id: cloneResult.id,
        name: cloneResult.name,
        animated: cloneResult.animated,
        file: name,
        url: h.split(this.url, "?").next() ?? "",
      });
    }
    this.put(name, cloneResult.kind, nextBytes);
  }

  partBytes() {
    return Math.trunc(h.clamp(integerSetting(this.host, "part_kb"), 64, 740)) << 10;
  }

  /** One file into the current zip, or handed over by itself. */
  put(name: string, kind: string, bytes: number[] | Uint8Array) {
    const zipped = this.host.string("packing") !== "files";
    if (!zipped) {
      const name27 = unique(name, this.used);
      h.push_back(
        this.ready,
        Object.assign(new Out(), {
          name: name27,
          bytes,
        }),
      );
      return;
    }
    let folder;
    if (!this.host.boolean("folders") || this.what !== "both") {
      folder = "";
    } else if (kind === "Emoji") {
      folder = "emojis/";
    } else {
      folder = "stickers/";
    }
    const nextName = unique(`${folder}${name}`, this.used);
    const most = this.partBytes();
    const nextZip = this.zip;
    if (nextZip != null) {
      if (!h.is_empty(nextZip) && nextZip.sizeWith(nextName, h.len(bytes)) > most) {
        this.closePart();
      }
    }
    (this.zip ??= Zip.create(appNowMs())).add(nextName, bytes);
  }

  closePart() {
    const takeResult = h.take(this.zip, (v) => (this.zip = undefined));
    if (takeResult == null) return;
    const zip = takeResult;
    if (h.is_empty(zip)) return;
    this.parts += 1;
    const base = `${clean(this.serverName())}-${this.kindsWord()}`;
    const name = this.parts === 1 ? `${base}.zip` : `${base}-${this.parts}.zip`;
    h.push_back(
      this.ready,
      Object.assign(new Out(), {
        name,
        bytes: zip.finish(),
      }),
    );
  }

  finish() {
    this.finished = true;
    if (this.listed.length !== 0) {
      const list =
        h.json_to_string_pretty({
          server: this.server,
          name: this.serverName(),
          items: this.listed,
        }) ?? "";
      const name = `${clean(this.serverName())}-${this.kindsWord()}-list.json`;
      this.put(name, "Emoji", h.into_bytes(list));
    }
    this.closePart();
    this.status = h.clear(this.status);
  }

  save() {
    if (this.saving) return;
    const frontResult = h.front(this.ready);
    if (frontResult == null) return;
    const out = frontResult;
    if (h.len(out.bytes) > 740 << 10) {
      this.status = `${out.name} is ${h.div_ceil(h.len(out.bytes), 1024)} KB, more than one save carries; it is skipped.`;
      h.pop_front(this.ready);
      return this.pump();
    }
    this.saving = true;
    const payload = {
      name: out.name,
      bytes_base64: h.base64_encode(out.bytes),
    };
    const answer = this.ask("files.save", payload, "saved");
    if (answer != null) {
      this.handleReply("saved", answer);
    }
    this.draw();
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "servers") {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          this.servers = h.collect(
            h.filter_map(h.iter(h.as_array(value)), (server) => {
              try {
                return [
                  discord_id(h.requireValue(h.as_str(server?.id))) ?? "",
                  h.requireValue(h.as_str(server?.name)),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
        } else if (answer === "unsupported") {
        }
      } else if (tag === "details") {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          this.details(value);
        } else if (h.has(answer, "denied") || h.has(answer, "error")) {
          const reason = h.reason(answer);
          this.finished = true;
          this.running = false;
          this.status = `Yapfast couldn't read that server: ${reason}`;
          this.draw();
        }
      } else if (tag === "media") {
        this.got(answer);
        this.pump();
      } else if (tag === "saved") {
        this.saving = false;
        if (h.has(answer, "ok") && h.get(answer.ok, "saved") === true) {
          const value = answer.ok;
          h.pop_front(this.ready);
          this.saved += 1;
          uiLib.toast(`Saved ${h.as_str(h.get(value, "name")) ?? "the file"}`);
        } else if (h.has(answer, "ok")) {
          this.status = "Not saved; Save tries it again, Skip leaves it out.";
        } else if (h.has(answer, "denied") || h.has(answer, "error")) {
          const reason = h.reason(answer);
          this.status = `Couldn't save: ${reason}`;
        }
        this.pump();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  draw() {
    if (!this.shown) return;
    const title = `Download ${this.serverName()}'s ${h.replace(this.kindsWord(), "-", " ")}`;
    let rows = [uiLib.row([uiLib.title(title)])];
    const total = Math.max(this.items.length, 1);
    if (this.items.length !== 0) {
      const bar = uiLib.progress(
        `${Math.min(this.next, this.items.length)} of ${this.items.length} read`,
        Math.min(this.next, total),
        0.0,
        total,
        "accent",
      );
      bar.fill = true;
      rows.push(uiLib.row([bar]));
    }
    if (this.status.length !== 0) {
      rows.push(uiLib.row([uiLib.muted(this.status)]));
    }
    let buttons = [];
    if (this.running && !this.finished) {
      buttons.push(uiLib.secondary("cancel", "Cancel"));
    }
    const out = h.front(this.ready);
    if (out != null) {
      const size = h.div_ceil(h.len(out.bytes), 1024);
      const waiting = this.ready.length - 1;
      const more = waiting === 0 ? "" : ` · ${waiting} more waiting`;
      rows.push(uiLib.card([uiLib.heading(out.name), uiLib.muted(`${size} KB${more}`)]));
      buttons.push(uiLib.ghost("skip", "Skip it"));
      buttons.push(uiLib.enabled(uiLib.primary("save", `Save ${uiLib.clip(out.name, 48)}`), !this.saving));
    } else if (this.finished && this.running) {
      rows.push(uiLib.row([uiLib.text(`Done: ${this.saved} file${this.saved === 1 ? "" : "s"} saved.`)]));
    } else if (this.running) {
      rows.push(uiLib.row([uiLib.spinner("Reading")]));
    }
    if (this.failed.length !== 0) {
      const shown = h.collect(h.clone(h.iter(this.failed).take(12)));
      rows.push(
        uiLib.row([uiLib.muted(`Couldn't read: ${shown.join(", ")}${this.failed.length > 12 ? ", …" : ""}`)]),
      );
    }
    if (this.ready.length > 1 && this.saved === 0) {
      rows.push(
        uiLib.row([
          uiLib.muted(
            "Yapfast saves 768 KB at most per file, one click each, so a big server comes in parts.",
          ),
        ]),
      );
    }
    if (buttons.length !== 0) {
      rows.push(uiLib.end_buttons(buttons));
    }
    uiLib.dialog(uiLib.tree(rows));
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

  handleTimer(tag: string) {
    if (tag === "pump") {
      this.pump();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.start(target, action);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "save") {
        this.save();
      } else if (id === "skip") {
        h.pop_front(this.ready);
        this.pump();
      } else if (id === "cancel") {
        this.running = false;
        this.finished = true;
        this.ready = h.clear(this.ready);
        this.zip = undefined;
        this.status = "Cancelled.";
        this.draw();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.shown = false;
    }
  }
}

const plugin = new Dumper();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
