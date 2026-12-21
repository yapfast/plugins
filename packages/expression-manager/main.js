import * as fileBytes from "../../kit/markers";
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const EMOJI_BYTES = 256 << 10;
export const STICKER_BYTES = 512 << 10;
export const GESTURE_MS = 4_500;
export const MOST_SERVERS = 120;
export function custom_emoji(key) {
  try {
    let emoji = h.requireValue(h.discord_Emoji_parse(key));
    let id = h.requireValue(emoji.id);
    return [id, h.split(emoji.name, "~").next() ?? emoji.name, emoji.animated];
  } catch (error) {
    return h.propagate(error);
  }
}
export function emoji_file(id, animated) {
  return h.discord_emoji_url(id, animated);
}
export function emoji_link(id, animated) {
  return `${emoji_file(id, animated)}?size=128&quality=lossless`;
}
export function sticker_file(id, ext) {
  return `https://media.discordapp.net/stickers/${id}.${ext}`;
}
export function sticker_link(id) {
  return `${sticker_file(id, "png")}?size=512&lossless=true`;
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
export function emoji_name(name) {
  let out = h.joinText(
    h
      .map(h.chars(name), (c) => {
        if (h.is_ascii_alphanumeric(c) || h.equal(c, "_")) {
          return c;
        } else {
          return "_";
        }
      })
      .take(32),
  );
  while (h.chars(out).count() < 2) {
    out = h.append(out, "_");
  }

  return out;
}
export function sticker_name(name) {
  let out = h.joinText(h.chars(name.trim()).take(30));
  while (h.chars(out).count() < 2) {
    out = h.append(out, "_");
  }

  return out;
}
export function stem(file) {
  let file1 = h.split(file, ["?", "#"]).next() ?? file;
  let file2 = h.rsplit(file1, "/").next() ?? file1;
  return (
    h.map(h.rsplit_once(file2, "."), (arg3) => {
      let stem4 = arg3[0];
      return stem4;
    }) ?? file2
  );
}
export function acronym(name) {
  return h.joinText(h.filter_map(h.split_whitespace(name), (word) => h.chars(word).next()).take(6));
}
export const ADMINISTRATOR = 1 << 3;
export const MANAGE_EXPRESSIONS = 1 << 30;
export const CREATE_EXPRESSIONS = 2 ** 43;
export function may_add_expressions(permissions) {
  try {
    let bits = h.requireValue(h.ok(h.parse(permissions.trim())));
    return !h.equal(h.bitAnd(bits, ADMINISTRATOR + MANAGE_EXPRESSIONS + CREATE_EXPRESSIONS), 0);
  } catch (error) {
    return h.propagate(error);
  }
}
export function icon_address(icon) {
  let lower = icon.toLowerCase();
  if (
    !(
      h.starts_with(lower, "https://cdn.discordapp.com/") ||
      h.starts_with(lower, "https://media.discordapp.net/")
    ) ||
    h.len(icon) > 2000
  ) {
    return undefined;
  }

  return `${h.split(icon, ["?", "#"]).next() ?? icon}?size=64`;
}
export class Job {
  kind = undefined;
  title = "";
  tries = [];
  link = "";
  name = "";
  tags = "";
  description = "";
  bytes = undefined;
  ext = "";
  status = "";
  busy = false;
  save_wanted = false;
  target = "";
}
export class Manager {
  host = new hostLib.Host();
  job = new Job();
  room = "";
  servers = [];
  icons = Object.create(null);
  may_add = Object.create(null);
  names = Object.create(null);
  asked_at = 0;
  saving = false;
  shown = false;
  $toast(text) {
    if (this.host.boolean("toasts")) {
      uiLib.toast(text);
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $learn_servers(list) {
    let servers = [];
    for (const item6 of h.items(list)) {
      let server = item6;
      let value7 = h.as_str(server?.["id"]);
      if (!(value7 != null)) {
        continue;
      }
      let id = value7;
      {
        let value8;
        let icon;
        if (
          ((value8 = h.and_then(h.as_str(server?.["icon"]), icon_address)), value8 != null) &&
          ((icon = value8), true)
        ) {
          h.insert(this.icons, id, icon);
        }
      }
      {
        let may = h.and_then(h.as_str(server?.["permissions"]), may_add_expressions);
        if (may != null) {
          h.insert(this.may_add, id, may);
        }
      }
      servers = h.append(servers, [id, h.as_str(server?.["name"]) ?? "Server"]);
    }
    h.sort_by_key(servers, (arg10) => {
      let name = arg10[1];
      return name.toLowerCase();
    });
    return servers;
  }
  $ordered_servers() {
    let servers = h.clone(this.servers);
    {
      let value11;
      let last;
      let value12;
      let at;
      if (
        this.host.boolean("last_first") &&
        ((value11 = hostLib.get(this.host, "last")), value11 != null) &&
        ((last = value11), true) &&
        ((value12 = h.position(h.iter(servers), (arg13) => {
          let id = arg13[0];
          return h.equal(id, last);
        })),
        value12 != null) &&
        ((at = value12), true)
      ) {
        let server = h.remove(servers, at);
        h.insert(servers, 0, server);
      }
    }
    return servers;
  }
  $start(job) {
    this.asked_at = hostLib.now_ms();
    this.job = job;
    this.shown = true;
    this.job.busy = true;
    this.job.status = "Reading the picture…";
    if (h.is_empty(this.servers)) {
      this.$ask("servers.list", {}, "servers");
    }

    this.$draw();
    this.$fetch_next();
  }
  $fetch_next() {
    if (h.is_empty(this.job.tries)) {
      this.job.busy = false;
      if (
        this.job.bytes == null &&
        !h.starts_with(this.job.status, "Couldn't") &&
        !h.contains(this.job.status, "Lottie")
      ) {
        this.job.status = "Couldn't read the picture.";
      }

      this.$draw();
      return;
    }

    let url = h.remove(this.job.tries, 0);
    this.$ask("media.get", { url: url }, "media");
  }
  $got_media(answer) {
    let bytes14;
    {
      const value15 = answer;
      if (h.has(value15, "ok")) {
        let value = value15.ok;
        bytes14 = h.and_then(h.as_str(value?.["bytes_base64"]), h.base64_decode);
      } else if (h.has(value15, "denied") || h.has(value15, "error")) {
        let reason = value15.error?.message ?? value15.denied?.reason;

        this.job.status = `Couldn't read the picture: ${reason}`;
        bytes14 = undefined;
      } else {
        bytes14 = undefined;
      }
    }
    let value16 = bytes14;
    if (!(value16 != null)) {
      return this.$fetch_next();
    }
    let bytes17 = value16;
    let cap18;
    if (h.equal(this.job.kind, "Sticker")) {
      cap18 = STICKER_BYTES;
    } else {
      cap18 = EMOJI_BYTES;
    }

    {
      const value19 = sniff(bytes17);
      if (value19 != null && value19 === "json") {
        this.job.tries = h.clear(this.job.tries);
        this.job.status =
          "This is a Lottie sticker (an animation Discord draws itself); Discord's upload takes PNG, APNG and GIF only.";
        return this.$fetch_next();
      } else if ((value19 != null && value19 === "webp") || value19 == null) {
        this.job.status = "That file isn't a PNG, JPEG or GIF, which is what Discord takes.";
        return this.$fetch_next();
      } else if (
        value19 != null &&
        (() => {
          let ext = value19;
          return h.len(bytes17) > cap18;
        })()
      ) {
        let ext = value19;

        this.job.status = `The ${ext.toUpperCase()} is ${h.div_ceil(h.len(bytes17), 1024)} KB; Discord takes ${(() => {
          if (h.equal(cap18, EMOJI_BYTES)) {
            return "emoji";
          } else {
            return "stickers";
          }
        })()} up to ${Math.trunc(cap18 / 1024)} KB.`;
        return this.$fetch_next();
      } else if (value19 != null) {
        let ext = value19;

        this.job.ext = ext;
        this.job.status = `${ext.toUpperCase()}, ${h.div_ceil(h.len(bytes17), 1024)} KB. Pick a server to add it to.`;
        this.job.bytes = bytes17;
        this.job.tries = h.clear(this.job.tries);
        this.job.busy = false;
      }
    }
    if (this.job.save_wanted) {
      this.job.save_wanted = false;
      if (h.saturating_sub(hostLib.now_ms(), this.asked_at) <= GESTURE_MS) {
        this.$save();
      } else {
        this.job.status += " Press Save file again.";
      }
    }

    this.$draw();
  }
  $reply(tag, answer) {
    const value20 = tag;
    if (value20 === "media") {
      this.$got_media(answer);
    } else if (value20 === "servers") {
      const value21 = answer;
      if (h.has(value21, "ok")) {
        let value = value21.ok;

        this.servers = this.$learn_servers(h.map_or(h.as_array(value), [], h.as_slice));
        this.$draw();
      } else if (value21 === "unsupported") {
        this.$ask("rooms.list", { limit: 400 }, "rooms");
      } else {
      }
    } else if (value20 === "rooms") {
      let value22;
      let rooms;
      if (
        ((value22 = answer), h.has(value22, "ok") && Array.isArray(value22.ok)) &&
        ((rooms = value22.ok), true)
      ) {
        let servers = [];
        for (const item23 of h.items(rooms)) {
          let room = item23;
          let value24 = h.filter(h.as_str(room?.["server"]), (s) => !h.equal(s, "@me"));
          if (!(value24 != null)) {
            continue;
          }
          let server = value24;
          if (
            h.any(h.iter(servers), (arg25) => {
              let id = arg25[0];
              return h.equal(id, server);
            })
          ) {
            continue;
          }

          let channels = h.collect(
            h.map(
              h
                .filter_map(
                  h.filter(h.iter(rooms), (r) => h.equal(r?.["server"], server)),
                  (r) => h.as_str(r?.["name"]),
                )
                .take(2),
              (n) => `#${n}`,
            ),
          );
          servers = h.append(servers, [server, `Server · ${channels.join(", ")}`]);
        }
        this.servers = servers;
        this.$draw();
      }
    } else if (value20 === "message") {
      let value26 = answer;
      if (!h.has(value26, "ok")) {
        this.job.busy = false;
        this.job.status = "Couldn't read that message.";
        return this.$draw();
      }
      let message = value26.ok;
      let index = h.parse(this.job.link) ?? 0;
      let file = message?.["attachments"][index];
      let address = h.as_str(file?.["media"]) ?? h.as_str(file?.["url"]) ?? "";
      if (h.is_empty(address)) {
        this.job.busy = false;
        this.job.status = "That picture has no address Yapfast can read.";
        return this.$draw();
      }

      let name = h.otherwise(h.map(h.as_str(file?.["name"]), stem), () => "picture");
      this.job.name = (() => {
        if (h.equal(this.job.kind, "Emoji")) {
          return emoji_name(name);
        } else {
          return sticker_name(name);
        }
      })();
      this.job.link = h.clone(address);
      this.job.tries = [address];
      this.$fetch_next();
    } else if (value20 === "added") {
      let value28 = (() => {
        const value27 = answer;
        if (h.has(value27, "ok")) {
          return [true, `Successfully cloned ${this.job.name} to ${this.job.target}!`];
        } else if (h.has(value27, "denied") || h.has(value27, "error")) {
          let reason = value27.error?.message ?? value27.denied?.reason;
          return [false, `Failed to clone: ${reason}`];
        } else {
          return [false, "Failed to clone: this Yapfast can't add emoji or stickers"];
        }
      })();
      let ok = value28[0];
      let words = value28[1];
      this.job.busy = false;
      this.job.status = (() => {
        if (ok && this.host.boolean("toasts")) {
          return "";
        } else {
          return h.clone(words);
        }
      })();
      if (ok) {
        this.$toast(words);
      } else {
        uiLib.toast(words);
      }

      this.$draw();
    } else if (value20 === "saved") {
      this.saving = false;
      {
        const value29 = answer;
        if (
          h.has(value29, "ok") &&
          (() => {
            let value = value29.ok;
            return h.equal(value?.["saved"], true);
          })()
        ) {
          let value = value29.ok;
          this.$toast(`Saved ${h.as_str(value?.["name"]) ?? "the file"}`);
        } else if (h.has(value29, "ok")) {
        } else if (h.has(value29, "denied") || h.has(value29, "error")) {
          let reason = value29.error?.message ?? value29.denied?.reason;
          uiLib.toast(`Couldn't save: ${reason}`);
        } else {
        }
      }
    } else {
    }
  }
  $draw() {
    let job = this.job;
    let value30 = job.kind;
    if (!(value30 != null)) {
      return;
    }
    let kind = value30;
    if (!this.shown) {
      return;
    }

    let rows = [uiLib.row([uiLib.title(job.title)])];
    if (h.starts_with(job.link, "https://") && !h.contains(job.link, ".json")) {
      let picture = uiLib.image(job.link, "");
      picture["width"] = 32;
      picture["height"] = 32;
      rows = h.append(rows, uiLib.row([picture]));
    }

    if (job.busy) {
      rows = h.append(rows, uiLib.row([uiLib.spinner(job.status)]));
    } else {
      if (!h.is_empty(job.status)) {
        rows = h.append(rows, uiLib.row([uiLib.muted(job.status)]));
      }
    }

    rows = h.append(rows, uiLib.row([uiLib.caption("Custom Name")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.input(
          "name",
          (() => {
            if (h.equal(kind, "Emoji")) {
              return "2 to 32 letters, digits or _";
            } else {
              return "2 to 30 characters";
            }
          })(),
          job.name,
        ),
      ]),
    );
    if (h.equal(kind, "Sticker")) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.input("tags", "Related emoji", job.tags),
          uiLib.input("description", "Description (optional)", job.description),
        ]),
      );
    }

    let ready = job.bytes != null;
    let servers = this.$ordered_servers();
    if (h.is_empty(servers)) {
      rows = h.append(rows, uiLib.row([uiLib.spinner("Your servers are loading")]));
    } else {
      let cells = h.collect(
        h.map(
          h.filter(h.enumerate(h.iter(servers).take(MOST_SERVERS)), (arg34) => {
            let id = arg34[1][0];
            return h.get(this.may_add, id) ?? true;
          }),
          (arg31) => {
            let index = arg31[0];
            let id = arg31[1][0];
            let name = arg31[1][1];
            let cell32;
            {
              const value33 = h.get(this.icons, id);
              if (value33 != null) {
                let icon = value33;
                cell32 = {
                  kind: "tile",
                  id: `srv.${index}`,
                  text: uiLib.clip(name, 64),
                  src: icon,
                  round: true,
                  width: 80,
                };
              } else if (value33 == null) {
                cell32 = uiLib.button(`srv.${index}`, acronym(name));
              }
            }
            cell32["enabled"] = ready && !job.busy;
            return uiLib.tip(cell32, name);
          },
        ),
      );
      if (h.is_empty(cells)) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.muted("None of your servers lets you add emoji or stickers.")]),
        );
      } else {
        rows = h.append(rows, uiLib.row([uiLib.grid(4, cells)]));
      }
    }

    let buttons = [];
    if (this.host.boolean("links") && !h.is_empty(job.link) && h.starts_with(job.link, "https://")) {
      buttons = h.append(buttons, uiLib.small(uiLib.secondary("copy", "Copy link")));
      buttons = h.append(buttons, uiLib.small(uiLib.secondary("open", "Open link")));
    }

    buttons = h.append(buttons, uiLib.small(uiLib.secondary("save", "Save file")));
    rows = h.append(rows, uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }
  $save() {
    let value35 = this.job.bytes;
    if (!(value35 != null)) {
      this.job.save_wanted = true;
      return;
    }
    let bytes = value35;
    if (this.saving) {
      return;
    }

    let name = `${this.job.name}.${this.job.ext}`;
    let payload = { name: name, bytes_base64: h.base64_encode(bytes) };
    this.saving = true;
    this.$ask("files.save", payload, "saved");
  }
  $clone_to(index) {
    let servers = this.$ordered_servers();
    let value36 = h.nth(h.iter(servers).take(MOST_SERVERS), index);
    if (!(value36 != null)) {
      return;
    }
    let server = value36[0];
    let server_name = value36[1];
    let value37 = h.clone(this.job.bytes);
    if (!(value37 != null)) {
      return;
    }
    let bytes = value37;
    let kind = this.job.kind;
    this.job.name = (() => {
      if (h.equal(kind, "Emoji")) {
        return emoji_name(this.job.name);
      } else {
        return sticker_name(this.job.name);
      }
    })();
    this.job.busy = true;
    this.job.status = `Cloning to ${server_name}`;
    this.job.target = server_name;
    hostLib.put(this.host, "last", server);
    this.$draw();
    let target = textLib.server_id(server);
    let image = h.base64_encode(bytes);
    if (h.equal(kind, "Emoji")) {
      this.$ask("discord.add_emoji", { server: target, name: this.job.name, image_base64: image }, "added");
    } else {
      let tags38;
      if (h.is_empty(this.job.tags.trim())) {
        tags38 = this.host.string("sticker_tags");
      } else {
        tags38 = h.clone(this.job.tags);
      }

      let tags39;
      if (h.is_empty(tags38.trim())) {
        tags39 = "👻";
      } else {
        tags39 = tags38;
      }

      this.$ask(
        "discord.add_sticker",
        {
          server: target,
          name: this.job.name,
          tags: tags39,
          description: this.job.description,
          image_base64: image,
        },
        "added",
      );
    }
  }
  $copy(link) {
    if (h.is_empty(link)) {
      return;
    }

    hostLib.post("clipboard.write", { text: link });
    this.$toast("Link copied!");
  }
  $open_room() {
    return h.clone(this.room);
  }
  $menu(action, target) {
    const value40 = action;
    if (value40 === "emoji" || value40 === "emoji-copy") {
      let value41 = custom_emoji(target);
      if (!(value41 != null)) {
        uiLib.toast("That's a Unicode emoji: only a server's custom emoji can be cloned or saved");
        return;
      }
      let id = value41[0];
      let name = value41[1];
      let animated = value41[2];
      if (h.equal(action, "emoji-copy")) {
        return this.$copy(emoji_link(id, animated));
      }

      this.$start(
        Object.assign(new Job(), {
          kind: "Emoji",
          title: `Clone :${name}:`,
          tries: [emoji_file(id, animated)],
          link: emoji_link(id, animated),
          name: emoji_name(name),
        }),
      );
    } else if (value40 === "sticker" || value40 === "sticker-copy" || value40 === "sticker-open") {
      let id = textLib.discord_id(target) ?? target;
      if (h.equal(action, "sticker-copy")) {
        return this.$copy(sticker_link(id));
      }

      if (h.equal(action, "sticker-open")) {
        hostLib.post("open.url", { url: sticker_link(id) });
        return;
      }

      let known = h.clone(h.get(this.names, id));
      let name = h.otherwise(h.clone(known), () => "sticker");
      this.$start(
        Object.assign(new Job(), {
          kind: "Sticker",
          title: h.map_or_else(
            known,
            () => "Clone the sticker",
            (name42) => `Clone the sticker ${name42}`,
          ),
          tries: [sticker_file(id, "png"), sticker_file(id, "gif"), `${sticker_file(id, "png")}?size=320`],
          link: sticker_link(id),
          name: sticker_name(name),
        }),
      );
    } else if (value40 === "image-emoji" || value40 === "image-sticker") {
      let value43 = h.rsplit_once(target, ":");
      if (!(value43 != null)) {
        return;
      }
      let message = value43[0];
      let index = value43[1];
      let kind44;
      if (h.equal(action, "image-emoji")) {
        kind44 = "Emoji";
      } else {
        kind44 = "Sticker";
      }

      this.$start(
        Object.assign(new Job(), {
          kind: kind44,
          title: (() => {
            if (h.equal(kind44, "Emoji")) {
              return "Upload this picture as an emoji";
            } else {
              return "Upload this picture as a sticker";
            }
          })(),
          link: index,
        }),
      );
      let room = this.$open_room();
      this.$ask("messages.get", { room: room, message: message }, "message");
    } else {
    }
  }
  $dialog_input(id, value) {
    const value45 = id;
    if (value45 === "name") {
      this.job.name = value;
    } else if (value45 === "tags") {
      this.job.tags = value;
    } else if (value45 === "description") {
      this.job.description = value;
    } else if (value45 === "save") {
      this.asked_at = hostLib.now_ms();
      if (this.job.bytes == null) {
        this.job.save_wanted = true;
        this.job.status = "Saving once the picture is read";
        this.$draw();
      } else {
        this.$save();
      }
    } else if (value45 === "copy") {
      let link = h.clone(this.job.link);
      this.$copy(link);
    } else if (value45 === "open") {
      hostLib.post("open.url", { url: this.job.link });
    } else {
      let value46;
      let index;
      if (
        ((value46 = h.and_then(h.strip_prefix(id, "srv."), (n) => h.ok(h.parse(n)))), value46 != null) &&
        ((index = value46), true)
      ) {
        this.$clone_to(index);
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$ask("servers.list", {}, "servers");
    return undefined;
  }
  $answered(ctx) {
    for (const item47 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item47[0];
      let answer = item47[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      const value48 = event;
      if (value48?.kind === "room_selected") {
        this.room = event.room ?? "";
      } else if (value48?.kind === "message_create") {
        let envelope = value48;

        for (const item49 of h.items(h.iter(h.as_array(envelope.payload?.["stickers"])))) {
          let sticker = item49;
          {
            let value50;
            let id;
            let name;
            if (
              ((value50 = [h.as_str(sticker?.["id"]), h.as_str(sticker?.["name"])]),
              value50[0] != null && value50[1] != null) &&
              ((id = value50[0]), true) &&
              ((name = value50[1]), true)
            ) {
              if (h.len(this.names) > 2000) {
                this.names = h.clear(this.names);
              }

              h.insert(this.names, id, name);
            }
          }
        }
        {
          let value51;
          let room;
          if (
            h.is_empty(this.room) &&
            ((value51 = event.room), value51 != null) &&
            ((room = value51), true) &&
            textLib.room_parts(room) != null
          ) {
            this.room = room;
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $input(ctx, input) {
    const value52 = input;
    if (value52?.kind === "menu") {
      let action = value52.action;
      let target = value52.target;
      {
        let target53;
        {
          const value54 = ctx.emoji;
          if (
            value54 != null &&
            (() => {
              let emoji = value54;
              return h.starts_with(action, "emoji");
            })()
          ) {
            let emoji = value54;
            target53 = h.emojiMarkup(emoji);
          } else {
            target53 = target;
          }
        }
        this.$menu(action, target53);
      }
    } else if (
      value52?.kind === "widget" &&
      (() => {
        let slot = value52.slot;
        let id = value52.id;
        let value = value52.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value52.slot;
      let id = value52.id;
      let value = value52.value;
      this.$dialog_input(id, value);
    } else if (
      value52?.kind === "dismissed" &&
      (() => {
        let slot = value52.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value52.slot;
      this.shown = false;
    } else {
    }
  }
}
const plugin = new Manager();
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
