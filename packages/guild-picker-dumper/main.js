import * as fileBytes from "../../kit/markers";
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
import * as zipLib from "./zip";
export const PER_CALL = 6;
export const AHEAD = 2;
export function clean(name) {
  let cleaned = h.joinText(
    h.map(h.chars(name), (c) => {
      if (
        (() => {
          const value1 = c;
          if (
            value1 === "<" ||
            value1 === ">" ||
            value1 === ":" ||
            value1 === '"' ||
            value1 === "/" ||
            value1 === "\\" ||
            value1 === "|" ||
            value1 === "?" ||
            value1 === "*"
          ) {
            return true;
          } else {
            return false;
          }
        })() ||
        h.is_control(c)
      ) {
        return "_";
      } else {
        return c;
      }
    }),
  );
  let cleaned2 = h.trim_start_matches(cleaned.trim(), ".");
  if (h.is_empty(cleaned2)) {
    return "unnamed";
  } else {
    return cleaned2;
  }
}
export function items(details, emojis, stickers, size, lottie, unavailable) {
  let out = [];
  if (emojis) {
    for (const item3 of h.items(h.iter(h.as_array(details?.["emojis"])))) {
      let emoji = item3;
      let value4 = h.as_str(emoji?.["id"]);
      if (!(value4 != null)) {
        continue;
      }
      let id = value4;
      if (!unavailable && h.equal(emoji?.["available"], false)) {
        continue;
      }

      let animated = h.as_bool(emoji?.["animated"]) ?? false;
      let base = h.discord_emoji_url(id, animated);
      let url5;
      if (h.equal(size, "original")) {
        url5 = base;
      } else {
        url5 = `${base}?size=${size}&quality=lossless`;
      }

      out = h.append(
        out,
        Object.assign(new Item(), {
          kind: "Emoji",
          id: id,
          name: h.as_str(emoji?.["name"]) ?? "emoji",
          tries: [url5],
          animated: animated,
          format: 0,
        }),
      );
    }
  }

  if (stickers) {
    for (const item6 of h.items(h.iter(h.as_array(details?.["stickers"])))) {
      let sticker = item6;
      let value7 = h.as_str(sticker?.["id"]);
      if (!(value7 != null)) {
        continue;
      }
      let id = value7;
      let format = h.as_u64(sticker?.["format"]) ?? 1;
      let file = (ext) => `https://media.discordapp.net/stickers/${id}.${ext}`;
      let tries8;
      {
        const value9 = format;
        if (value9 === 3 && (() => !lottie)()) {
          continue;
        } else if (value9 === 3) {
          tries8 = [file("json")];
        } else if (value9 === 4) {
          tries8 = [file("gif")];
        } else if (value9 === 2) {
          tries8 = [file("png"), file("gif")];
        } else {
          tries8 = [file("png")];
        }
      }
      out = h.append(
        out,
        Object.assign(new Item(), {
          kind: "Sticker",
          id: id,
          name: h.as_str(sticker?.["name"]) ?? "sticker",
          tries: tries8,
          animated: h.equal(format, 2) || h.equal(format, 4),
          format: format,
        }),
      );
    }
  }

  return out;
}
export function sniff(bytes) {
  if (h.starts_with(bytes, [137, 80, 78, 71, 13, 10, 26, 10])) {
    return "png";
  } else {
    if (h.starts_with(bytes, fileBytes.GIF8)) {
      return "gif";
    } else {
      if (h.starts_with(bytes, [0xff, 0xd8, 0xff])) {
        return "jpg";
      } else {
        if (
          h.len(bytes) > 12 &&
          h.equal(bytes.slice(0, 4), fileBytes.RIFF) &&
          h.equal(bytes.slice(8, 12), fileBytes.WEBP)
        ) {
          return "webp";
        } else {
          if (
            h.equal(
              h.find(h.iter(bytes), (b) => !h.is_ascii_whitespace(b)),
              "{".charCodeAt(0),
            )
          ) {
            return "json";
          } else {
            return undefined;
          }
        }
      }
    }
  }
}
export function extension(item, sniffed, apng) {
  if (h.equal(item.kind, "Sticker") && h.equal(item.format, 2) && h.equal(sniffed, "png")) {
    return apng;
  }

  return sniffed;
}
export function file_name(item, ext, naming) {
  let name = clean(item.name);
  {
    const value10 = naming;
    if (value10 === "name") {
      return `${name}.${ext}`;
    } else if (value10 === "id") {
      return `${item.id}.${ext}`;
    } else {
      return `${name}_${item.id}.${ext}`;
    }
  }
}
export function unique(name, used) {
  if (h.insert(used, name)) {
    return name;
  }

  let value11 = h.rsplit_once(name, ".") ?? [name, ""];
  let stem = value11[0];
  let ext = value11[1];
  for (const item12 of h.items(h.range(2, undefined))) {
    let n = item12;
    let candidate13;
    if (h.is_empty(ext)) {
      candidate13 = `${stem}_${n}`;
    } else {
      candidate13 = `${stem}_${n}.${ext}`;
    }

    if (h.insert(used, h.clone(candidate13))) {
      return candidate13;
    }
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
export function draw_page() {
  formLib.show(undefined, SECTIONS);
}
export class Item {
  kind = "Emoji";
  id = "";
  name = "";
  tries = [];
  animated = false;
  format = 0;
}
export class Out {
  name = "";
  bytes = [];
}
export class Dumper {
  host = new hostLib.Host();
  servers = [];
  server = "";
  what = "";
  items = [];
  next = 0;
  reading = false;
  url = "";
  zip = undefined;
  parts = 0;
  used = [];
  ready = [];
  saving = false;
  saved = 0;
  failed = [];
  listed = [];
  finished = false;
  running = false;
  shown = false;
  status = "";
  $ask(method, payload, tag) {
    return this.host.ask(method, payload, tag);
  }
  $server_name() {
    return h.otherwise(
      h.map(
        h.find(h.iter(this.servers), (arg15) => {
          let id = arg15[0];
          return h.equal(id, this.server);
        }),
        (arg14) => {
          let name = arg14[1];
          return h.clone(name);
        },
      ),
      () => `server-${this.server}`,
    );
  }
  $start(server, action) {
    if (this.running && !this.finished) {
      this.shown = true;
      this.status = "A download is already under way; finish or cancel it first.";
      this.$draw();
      return;
    }

    Object.assign(
      this,
      Object.assign(new Dumper(), {
        host: h.take(this.host, (next) => (this.host = next)),
        servers: h.take(this.servers, (next) => (this.servers = next)),
      }),
    );
    this.server = textLib.discord_id(server) ?? server;
    this.what = action;
    this.running = true;
    this.shown = true;
    this.status = "Reading the server's emoji and stickers";
    this.$draw();
    {
      let value16;
      let answer;
      if (
        h.is_empty(this.servers) &&
        ((value16 = this.$ask("servers.list", {}, "servers")), value16 != null) &&
        ((answer = value16), true)
      ) {
        this.$reply("servers", answer);
      }
    }
    {
      let answer = this.$ask("servers.details", { server: this.server }, "details");
      if (answer != null) {
        this.$reply("details", answer);
      }
    }
  }
  $kinds_word() {
    const value18 = h.as_str(this.what);
    if (value18 === "emojis") {
      return "emojis";
    } else if (value18 === "stickers") {
      return "stickers";
    } else {
      return "emojis-and-stickers";
    }
  }
  $details(value) {
    let emojis = !h.equal(this.what, "stickers");
    let stickers = !h.equal(this.what, "emojis");
    this.items = items(
      value,
      emojis,
      stickers,
      this.host.string("emoji_size"),
      this.host.boolean("lottie"),
      this.host.boolean("unavailable"),
    );
    if (h.is_empty(this.items)) {
      this.finished = true;
      this.status = `This server has no ${(() => {
        if (emojis && stickers) {
          return "emoji or stickers";
        } else {
          if (emojis) {
            return "emoji";
          } else {
            return "stickers";
          }
        }
      })()} to download.`;
      this.$draw();
      return;
    }

    this.status = `Reading ${h.len(this.items)} files`;
    this.$pump();
  }
  $pump() {
    let read = 0;
    while (this.running && !this.reading && this.next < h.len(this.items) && h.len(this.ready) < AHEAD) {
      if (read >= PER_CALL) {
        h.timers_after(50, "pump");
        break;
      }

      read += 1;
      this.$read_current();
    }

    if (this.running && !this.reading && this.next >= h.len(this.items) && !this.finished) {
      this.$finish();
    }

    this.$draw();
  }
  $read_current() {
    let value19 = h.get_mut(this.items, this.next);
    if (!(value19 != null)) {
      return;
    }
    let item = value19;
    if (h.is_empty(item.tries)) {
      let name = h.clone(item.name);
      this.failed = h.append(this.failed, name);
      this.next += 1;
      return;
    }

    let url = h.remove(item.tries, 0);
    this.url = h.clone(url);
    this.reading = true;
    {
      let answer = this.$ask("media.get", { url: url }, "media");
      if (answer != null) {
        this.$got(answer);
      }
    }
  }
  $got(answer) {
    this.reading = false;
    let bytes21;
    {
      const value22 = answer;
      if (h.has(value22, "ok")) {
        let value = value22.ok;
        bytes21 = h.and_then(h.as_str(value?.["bytes_base64"]), h.base64_decode);
      } else {
        bytes21 = undefined;
      }
    }
    let value23 = h.clone(h.get(this.items, this.next));
    if (!(value23 != null)) {
      return;
    }
    let item = value23;
    let sniffed = h.and_then(bytes21, sniff);
    let value24 = [bytes21, sniffed];
    if (!(value24[0] != null && value24[1] != null)) {
      if (h.is_empty(this.items[this.next].tries)) {
        this.failed = h.append(this.failed, h.clone(item.name));
        this.next += 1;
      }

      return;
    }
    let bytes25 = value24[0];
    let sniffed26 = value24[1];
    this.next += 1;
    let ext = extension(item, sniffed26, this.host.string("apng_ext"));
    let name = file_name(item, ext, this.host.string("naming"));
    if (this.host.boolean("list")) {
      this.listed = h.append(this.listed, {
        kind: (() => {
          if (h.equal(item.kind, "Emoji")) {
            return "emoji";
          } else {
            return "sticker";
          }
        })(),
        id: item.id,
        name: item.name,
        animated: item.animated,
        file: name,
        url: h.split(this.url, "?").next() ?? "",
      });
    }

    this.$put(name, item.kind, bytes25);
  }
  $part_bytes() {
    return h.integer(h.clamp(hostLib.integer(this.host, "part_kb"), 64, 740)) << 10;
  }
  $put(name, kind, bytes) {
    let zipped = !h.equal(this.host.string("packing"), "files");
    if (!zipped) {
      let name27 = unique(name, this.used);
      h.push_back(this.ready, Object.assign(new Out(), { name: name27, bytes: bytes }));
      return;
    }

    let folder28;
    if (!this.host.boolean("folders") || !h.equal(this.what, "both")) {
      folder28 = "";
    } else {
      if (h.equal(kind, "Emoji")) {
        folder28 = "emojis/";
      } else {
        folder28 = "stickers/";
      }
    }

    let name29 = unique(`${folder28}${name}`, this.used);
    let most = this.$part_bytes();
    {
      let value30;
      let zip;
      if (
        ((value30 = this.zip), value30 != null) &&
        ((zip = value30), true) &&
        !h.is_empty(zip) &&
        zip.$size_with(name29, h.len(bytes)) > most
      ) {
        this.$close_part();
      }
    }
    (this.zip ??= (() => zipLib.Zip.new_(hostLib.now_ms()))()).$add(name29, bytes);
  }
  $close_part() {
    let value31 = h.take(this.zip, (v) => (this.zip = undefined));
    if (!(value31 != null)) {
      return;
    }
    let zip = value31;
    if (h.is_empty(zip)) {
      return;
    }

    this.parts += 1;
    let base = `${clean(this.$server_name())}-${this.$kinds_word()}`;
    let name32;
    if (h.equal(this.parts, 1)) {
      name32 = `${base}.zip`;
    } else {
      name32 = `${base}-${this.parts}.zip`;
    }

    h.push_back(this.ready, Object.assign(new Out(), { name: name32, bytes: zip.$finish() }));
  }
  $finish() {
    this.finished = true;
    if (!h.is_empty(this.listed)) {
      let list =
        h.json_to_string_pretty({ server: this.server, name: this.$server_name(), items: this.listed }) ?? "";
      let name = `${clean(this.$server_name())}-${this.$kinds_word()}-list.json`;
      this.$put(name, "Emoji", h.into_bytes(list));
    }

    this.$close_part();
    this.status = h.clear(this.status);
  }
  $save() {
    if (this.saving) {
      return;
    }

    let value33 = h.front(this.ready);
    if (!(value33 != null)) {
      return;
    }
    let out = value33;
    if (h.len(out.bytes) > 740 << 10) {
      this.status = `${out.name} is ${h.div_ceil(h.len(out.bytes), 1024)} KB, more than one save carries; it is skipped.`;
      h.pop_front(this.ready);
      return this.$pump();
    }

    this.saving = true;
    let payload = { name: out.name, bytes_base64: h.base64_encode(out.bytes) };
    {
      let answer = this.$ask("files.save", payload, "saved");
      if (answer != null) {
        this.$reply("saved", answer);
      }
    }
    this.$draw();
  }
  $reply(tag, answer) {
    try {
      const value35 = tag;
      if (value35 === "servers") {
        const value36 = answer;
        if (h.has(value36, "ok")) {
          let value = value36.ok;

          this.servers = h.collect(
            h.filter_map(h.iter(h.as_array(value)), (server) => {
              try {
                return [
                  textLib.discord_id(h.requireValue(h.as_str(server?.["id"]))) ?? "",
                  h.requireValue(h.as_str(server?.["name"])),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
        } else if (value36 === "unsupported") {
        } else {
        }
      } else if (value35 === "details") {
        const value37 = answer;
        if (h.has(value37, "ok")) {
          let value = value37.ok;
          this.$details(value);
        } else if (h.has(value37, "denied") || h.has(value37, "error")) {
          let reason = value37.error?.message ?? value37.denied?.reason;

          this.finished = true;
          this.running = false;
          this.status = `Yapfast couldn't read that server: ${reason}`;
          this.$draw();
        } else {
        }
      } else if (value35 === "media") {
        this.$got(answer);
        this.$pump();
      } else if (value35 === "saved") {
        this.saving = false;
        {
          const value38 = answer;
          if (
            h.has(value38, "ok") &&
            (() => {
              let value = value38.ok;
              return h.equal(value?.["saved"], true);
            })()
          ) {
            let value = value38.ok;

            h.pop_front(this.ready);
            this.saved += 1;
            uiLib.toast(`Saved ${h.as_str(value?.["name"]) ?? "the file"}`);
          } else if (h.has(value38, "ok")) {
            this.status = "Not saved; Save tries it again, Skip leaves it out.";
          } else if (h.has(value38, "denied") || h.has(value38, "error")) {
            let reason = value38.error?.message ?? value38.denied?.reason;
            this.status = `Couldn't save: ${reason}`;
          } else {
          }
        }
        this.$pump();
      } else {
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw() {
    if (!this.shown) {
      return;
    }

    let title = `Download ${this.$server_name()}'s ${h.replace(this.$kinds_word(), "-", " ")}`;
    let rows = [uiLib.row([uiLib.title(title)])];
    let total = Math.max(h.len(this.items), 1);
    if (!h.is_empty(this.items)) {
      let bar = uiLib.progress(
        `${Math.min(this.next, h.len(this.items))} of ${h.len(this.items)} read`,
        Math.min(this.next, total),
        0.0,
        total,
        "accent",
      );
      bar["fill"] = true;
      rows = h.append(rows, uiLib.row([bar]));
    }

    if (!h.is_empty(this.status)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.status)]));
    }

    let buttons = [];
    if (this.running && !this.finished) {
      buttons = h.append(buttons, uiLib.secondary("cancel", "Cancel"));
    }

    {
      let out = h.front(this.ready);
      if (out != null) {
        let size = h.div_ceil(h.len(out.bytes), 1024);
        let waiting = h.len(this.ready) - 1;
        let more40;
        if (h.equal(waiting, 0)) {
          more40 = "";
        } else {
          more40 = ` · ${waiting} more waiting`;
        }

        rows = h.append(rows, uiLib.card([uiLib.heading(out.name), uiLib.muted(`${size} KB${more40}`)]));
        buttons = h.append(buttons, uiLib.ghost("skip", "Skip it"));
        buttons = h.append(
          buttons,
          uiLib.enabled(uiLib.primary("save", `Save ${uiLib.clip(out.name, 48)}`), !this.saving),
        );
      } else {
        if (this.finished && this.running) {
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.text(
                `Done: ${this.saved} file${(() => {
                  if (h.equal(this.saved, 1)) {
                    return "";
                  } else {
                    return "s";
                  }
                })()} saved.`,
              ),
            ]),
          );
        } else {
          if (this.running) {
            rows = h.append(rows, uiLib.row([uiLib.spinner("Reading")]));
          }
        }
      }
    }
    if (!h.is_empty(this.failed)) {
      let shown = h.collect(h.clone(h.iter(this.failed).take(12)));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            `Couldn't read: ${shown.join(", ")}${(() => {
              if (h.len(this.failed) > 12) {
                return ", …";
              } else {
                return "";
              }
            })()}`,
          ),
        ]),
      );
    }

    if (h.len(this.ready) > 1 && h.equal(this.saved, 0)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            "Yapfast saves 768 KB at most per file, one click each, so a big server comes in parts.",
          ),
        ]),
      );
    }

    if (!h.is_empty(buttons)) {
      rows = h.append(rows, uiLib.end_buttons(buttons));
    }

    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    for (const item41 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item41[0];
      let answer = item41[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "pump")) {
      this.$pump();
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value42 = input;
    if (value42?.kind === "menu") {
      let action = value42.action;
      let target = value42.target;
      this.$start(target, action);
    } else if (
      value42?.kind === "widget" &&
      (() => {
        let slot = value42.slot;
        let id = value42.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value42.slot;
      let id = value42.id;
      {
        const value43 = h.as_str(id);
        if (value43 === "save") {
          this.$save();
        } else if (value43 === "skip") {
          h.pop_front(this.ready);
          this.$pump();
        } else if (value43 === "cancel") {
          this.running = false;
          this.finished = true;
          this.ready = h.clear(this.ready);
          this.zip = undefined;
          this.status = "Cancelled.";
          this.$draw();
        } else {
        }
      }
    } else if (
      value42?.kind === "widget" &&
      (() => {
        let slot = value42.slot;
        let id = value42.id;
        return h.equal(slot, "settings.page") && h.equal(id, "#opened");
      })()
    ) {
      let slot = value42.slot;
      let id = value42.id;
      draw_page();
    } else if (
      value42?.kind === "dismissed" &&
      (() => {
        let slot = value42.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value42.slot;
      this.shown = false;
    } else {
    }
  }
}
const plugin = new Dumper();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
