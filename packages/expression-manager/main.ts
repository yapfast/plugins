import type { Input } from "../../kit/input";
import * as fileBytes from "../../kit/markers";
import { register, type Answer, type Batch, type Cell, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, post, putStored } from "../../kit/host";
import { discord_id, room_parts, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const EMOJI_BYTES = 256 << 10;
export const STICKER_BYTES = 512 << 10;
export const GESTURE_MS = 4_500;
export const MOST_SERVERS = 120;

/** A custom emoji from its key: `name:id` (how the host names one, with whether it moves in the menu input), `<:name:id>` or `<a:name:id>`; `undefined` for a Unicode one. */
export function customEmoji(key: string) {
  try {
    const emoji = h.requireValue(h.discord_Emoji_parse(key));
    const id = h.requireValue(emoji.id);
    return [id, h.split(emoji.name, "~").next() ?? emoji.name, emoji.animated];
  } catch (error) {
    return h.propagate(error);
  }
}

export function emojiFile(id: string, animated: boolean) {
  return h.discord_emoji_url(id, animated);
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
export function sniff(bytes: number[]) {
  if (h.starts_with(bytes, [137, 80, 78, 71, 13, 10, 26, 10])) return "png";
  if (h.starts_with(bytes, fileBytes.GIF8)) return "gif";
  if (h.starts_with(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (
    bytes.length > 12 &&
    h.equal(bytes.slice(0, 4), fileBytes.RIFF) &&
    h.equal(bytes.slice(8, 12), fileBytes.WEBP)
  )
    return "webp";
  if (
    h.equal(
      bytes.find((b) => !h.is_ascii_whitespace(b)),
      "{".charCodeAt(0),
    )
  )
    return "json";
}

/** A name Discord takes for an emoji: letters, digits and `_`, 2 to 32 of them. */
export function emojiName(name: string) {
  let out = h.joinText(
    h
      .map(h.chars(name), (c) => {
        if (h.is_ascii_alphanumeric(c) || c === "_") return c;
        return "_";
      })
      .take(32),
  );
  while (h.chars(out).count() < 2) {
    out += "_";
  }
  return out;
}

/** A sticker's name: 2 to 30 characters. */
export function stickerName(name: string) {
  let out = h.joinText(h.chars(name.trim()).take(30));
  while (h.chars(out).count() < 2) {
    out += "_";
  }
  return out;
}

/** A file's name without its extension, as a name to start from. */
export function stem(file: string) {
  const nextFile = h.split(file, ["?", "#"]).next() ?? file;
  const file2 = h.rsplit(nextFile, "/").next() ?? nextFile;
  return h.map(h.rsplit_once(file2, "."), (item) => item[0]) ?? file2;
}

/** A server's initials, as Discord draws a server with no icon. */
export function acronym(name: string) {
  return h.joinText(h.filter_map(h.split_whitespace(name), (word) => h.chars(word).next()).take(6));
}
export const ADMINISTRATOR = 1 << 3;
export const MANAGE_EXPRESSIONS = 1 << 30;
export const CREATE_EXPRESSIONS = 2 ** 43;

/** Whether a server's permission bits (a decimal string) let the account add emoji and stickers there; none when they're missing or aren't a number. */
export function mayAddExpressions(permissions: string) {
  try {
    const bits = h.requireValue(h.ok(h.parse(permissions.trim())));
    return h.bitAnd(bits, ADMINISTRATOR + MANAGE_EXPRESSIONS + CREATE_EXPRESSIONS) !== 0;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A server's icon at a size for a tile, when it is a picture on Discord's CDN. */
export function iconAddress(icon: string) {
  const lower = icon.toLowerCase();
  if (
    !(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")) ||
    icon.length > 2000
  )
    return;
  return `${h.split(icon, ["?", "#"]).next() ?? icon}?size=64`;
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
  bytes: number[] | undefined = undefined;
  ext = "";
  status = "";
  busy = false;
  save_wanted = false;

  /** The server a clone went to, for the answer's words. */
  target = "";
}

export class Manager {
  host = new Host();
  job = new Job();
  room = "";
  servers: [string, string][] = [];

  /** Each server's icon (a picture on Discord's CDN), and whether the account's permissions there let it add expressions, as `servers.list` says. */
  icons: Record<string, string> = Object.create(null);
  may_add: Record<string, boolean> = Object.create(null);
  names: Record<string, string> = Object.create(null);
  asked_at = 0;

  /** A dialog of `files.save` is open. */
  saving = false;

  /** The clone dialog is on screen; once closed, late answers don't reopen it. */
  shown = false;

  toast(text: string) {
    if (this.host.boolean("toasts")) {
      uiLib.toast(text);
    }
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** The servers of a `servers.list` answer, by name; their icons and whether the account may add expressions there are kept beside. */
  learnServers(list: Json[]) {
    let servers = [];
    for (const server of h.items(list)) {
      const asStrResult = h.as_str(server?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      const andThenResult = h.and_then(h.as_str(server?.icon), iconAddress);
      if (andThenResult != null) {
        const icon = andThenResult;
        h.insert(this.icons, id, icon);
      }
      const may = h.and_then(h.as_str(server?.permissions), mayAddExpressions);
      if (may != null) {
        h.insert(this.may_add, id, may);
      }
      servers = h.append(servers, [id, h.as_str(server?.name) ?? "Server"]);
    }
    h.sort_by_key(servers, (item) => {
      const name = item[1];
      return name.toLowerCase();
    });
    return servers;
  }

  /** Servers in the order the dialog shows them. */
  orderedServers() {
    const servers = h.clone(this.servers);
    let entry;
    let last: string | undefined;
    let nextEntry;
    let at;
    if (
      this.host.boolean("last_first") &&
      ((entry = getStored(this.host, "last")), entry != null) &&
      ((last = entry), true) &&
      ((nextEntry = h.position(h.iter(servers), (item) => {
        const id = item[0];
        return h.equal(id, last);
      })),
      nextEntry != null) &&
      ((at = nextEntry), true)
    ) {
      const server = h.remove(servers, at);
      h.insert(servers, 0, server);
    }
    return servers;
  }

  start(job: Job) {
    this.asked_at = appNowMs();
    this.job = job;
    this.shown = true;
    this.job.busy = true;
    this.job.status = "Reading the picture…";
    if (this.servers.length === 0) {
      this.ask("servers.list", {}, "servers");
    }
    this.draw();
    this.fetchNext();
  }

  fetchNext() {
    if (this.job.tries.length === 0) {
      this.job.busy = false;
      if (
        this.job.bytes == null &&
        !this.job.status.startsWith("Couldn't") &&
        !h.contains(this.job.status, "Lottie")
      ) {
        this.job.status = "Couldn't read the picture.";
      }
      this.draw();
      return;
    }
    const url = h.remove(this.job.tries, 0);
    this.ask(
      "media.get",
      {
        url,
      },
      "media",
    );
  }

  gotMedia(answer: Answer) {
    let bytes;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      bytes = h.and_then(h.as_str(h.get(value, "bytes_base64")), h.base64_decode);
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      this.job.status = `Couldn't read the picture: ${reason}`;
      bytes = undefined;
    } else {
      bytes = undefined;
    }
    const entry = bytes;
    if (entry == null) return this.fetchNext();
    const cap = this.job.kind === "Sticker" ? STICKER_BYTES : EMOJI_BYTES;
    const sniffResult = sniff(entry);
    if (sniffResult != null && sniffResult === "json") {
      this.job.tries = h.clear(this.job.tries);
      this.job.status =
        "This is a Lottie sticker (an animation Discord draws itself); Discord's upload takes PNG, APNG and GIF only.";
      return this.fetchNext();
    } else if ((sniffResult != null && sniffResult === "webp") || sniffResult == null) {
      this.job.status = "That file isn't a PNG, JPEG or GIF, which is what Discord takes.";
      return this.fetchNext();
    } else if (sniffResult != null && h.len(entry) > cap) {
      const ext = sniffResult;
      this.job.status = `The ${ext.toUpperCase()} is ${h.div_ceil(h.len(entry), 1024)} KB; Discord takes ${cap === EMOJI_BYTES ? "emoji" : "stickers"} up to ${Math.trunc(cap / 1024)} KB.`;
      return this.fetchNext();
    } else if (sniffResult != null) {
      const ext = sniffResult;
      this.job.ext = ext;
      this.job.status = `${ext.toUpperCase()}, ${h.div_ceil(h.len(entry), 1024)} KB. Pick a server to add it to.`;
      this.job.bytes = entry;
      this.job.tries = h.clear(this.job.tries);
      this.job.busy = false;
    }
    if (this.job.save_wanted) {
      this.job.save_wanted = false;
      if (h.saturating_sub(appNowMs(), this.asked_at) <= GESTURE_MS) {
        this.save();
      } else {
        this.job.status += " Press Save file again.";
      }
    }
    this.draw();
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "media") {
      this.gotMedia(answer);
    } else if (tag === "servers") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.servers = this.learnServers(h.map_or(h.as_array(value), [], h.as_slice));
        this.draw();
      } else if (answer === "unsupported") {
        this.ask(
          "rooms.list",
          {
            limit: 400,
          },
          "rooms",
        );
      }
    } else if (tag === "rooms") {
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const rooms = answer.ok;
        let servers = [];
        for (const room of h.items(rooms)) {
          const filterResult = h.filter(h.as_str(room?.server), (s) => s !== "@me");
          if (filterResult == null) continue;
          const server = filterResult;
          if (
            h.any(h.iter(servers), (nextItem) => {
              const id = nextItem[0];
              return h.equal(id, server);
            })
          )
            continue;
          const channels = h.collect(
            h.map(
              h
                .filter_map(
                  h.filter(h.iter(rooms), (r) => h.equal(h.get(r, "server"), server)),
                  (r) => h.as_str(h.get(r, "name")),
                )
                .take(2),
              (n) => `#${n}`,
            ),
          );
          servers = h.append(servers, [server, `Server · ${channels.join(", ")}`]);
        }
        this.servers = servers;
        this.draw();
      }
    } else if (tag === "message") {
      if (!h.has(answer, "ok")) {
        this.job.busy = false;
        this.job.status = "Couldn't read that message.";
        return this.draw();
      }
      const message = answer.ok;
      const index = h.parse(this.job.link) ?? 0;
      const file = h.get(message, "attachments")[index];
      const address = h.as_str(file?.media) ?? h.as_str(file?.url) ?? "";
      if (h.is_empty(address)) {
        this.job.busy = false;
        this.job.status = "That picture has no address Yapfast can read.";
        return this.draw();
      }
      const name = h.otherwise(h.map(h.as_str(file?.name), stem), () => "picture");
      this.job.name = this.job.kind === "Emoji" ? emojiName(name) : stickerName(name);
      this.job.link = h.clone(address);
      this.job.tries = [address];
      this.fetchNext();
    } else if (tag === "added") {
      const result = (() => {
        if (h.has(answer, "ok"))
          return [true, `Successfully cloned ${this.job.name} to ${this.job.target}!`] as const;
        if (h.has(answer, "denied") || h.has(answer, "error")) {
          const reason = h.reason(answer);
          return [false, `Failed to clone: ${reason}`] as const;
        } else {
          return [false, "Failed to clone: this Yapfast can't add emoji or stickers"] as const;
        }
      })();
      const [ok, words] = result;
      this.job.busy = false;
      this.job.status = ok && this.host.boolean("toasts") ? "" : words;
      if (ok) {
        this.toast(words);
      } else {
        uiLib.toast(words);
      }
      this.draw();
    } else if (tag === "saved") {
      this.saving = false;
      if (h.has(answer, "ok") && h.get(answer.ok, "saved") === true) {
        const value = answer.ok;
        this.toast(`Saved ${h.as_str(h.get(value, "name")) ?? "the file"}`);
      } else if (!h.has(answer, "ok") && (h.has(answer, "denied") || h.has(answer, "error"))) {
        const reason = h.reason(answer);
        uiLib.toast(`Couldn't save: ${reason}`);
      }
    }
  }

  draw() {
    const job = this.job;
    const nextKind = job.kind;
    if (nextKind == null) return;
    if (!this.shown) return;
    let rows = [uiLib.row([uiLib.title(job.title)])];
    if (job.link.startsWith("https://") && !h.contains(job.link, ".json")) {
      const picture = uiLib.image(job.link, "");
      picture.width = 32;
      picture.height = 32;
      rows = h.append(rows, uiLib.row([picture]));
    }
    if (job.busy) {
      rows = h.append(rows, uiLib.row([uiLib.spinner(job.status)]));
    } else if (job.status.length !== 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(job.status)]));
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("Custom Name")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.input(
          "name",
          nextKind === "Emoji" ? "2 to 32 letters, digits or _" : "2 to 30 characters",
          job.name,
        ),
      ]),
    );
    if (nextKind === "Sticker") {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.input("tags", "Related emoji", job.tags),
          uiLib.input("description", "Description (optional)", job.description),
        ]),
      );
    }
    const ready = job.bytes != null;
    const servers = this.orderedServers();
    if (h.is_empty(servers)) {
      rows = h.append(rows, uiLib.row([uiLib.spinner("Your servers are loading")]));
    } else {
      const cells = h.collect(
        h.map(
          h.filter(h.enumerate(h.iter(servers).take(MOST_SERVERS)), (item) => {
            const id = item[1][0];
            return h.get(this.may_add, id) ?? true;
          }),
          (item) => {
            const index = item[0];
            const id = item[1][0];
            const name = item[1][1];
            let cell: Cell;
            const icon = h.get(this.icons, id);
            if (icon != null) {
              cell = {
                kind: "tile",
                id: `srv.${index}`,
                text: uiLib.clip(name, 64),
                src: icon,
                round: true,
                width: 80,
              };
            } else {
              cell = uiLib.button(`srv.${index}`, acronym(name));
            }
            cell.enabled = ready && !job.busy;
            return uiLib.tip(cell, name);
          },
        ),
      );
      if (cells.length === 0) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.muted("None of your servers lets you add emoji or stickers.")]),
        );
      } else {
        rows = h.append(rows, uiLib.row([uiLib.grid(4, cells)]));
      }
    }
    let buttons = [];
    if (this.host.boolean("links") && job.link.length !== 0 && job.link.startsWith("https://")) {
      buttons.push(uiLib.small(uiLib.secondary("copy", "Copy link")));
      buttons.push(uiLib.small(uiLib.secondary("open", "Open link")));
    }
    buttons.push(uiLib.small(uiLib.secondary("save", "Save file")));
    rows = h.append(rows, uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }

  save() {
    const nextBytes = this.job.bytes;
    if (nextBytes == null) {
      this.job.save_wanted = true;
      return;
    }
    if (this.saving) return;
    const name = `${this.job.name}.${this.job.ext}`;
    const payload = {
      name,
      bytes_base64: h.base64_encode(nextBytes),
    };
    this.saving = true;
    this.ask("files.save", payload, "saved");
  }

  cloneTo(index: number) {
    const servers = this.orderedServers();
    const nthResult = h.nth(h.iter(servers).take(MOST_SERVERS), index);
    if (nthResult == null) return;
    const [server, serverName] = nthResult;
    const cloneResult = h.clone(this.job.bytes);
    if (cloneResult == null) return;
    const bytes = cloneResult;
    const kind = this.job.kind;
    this.job.name = kind === "Emoji" ? emojiName(this.job.name) : stickerName(this.job.name);
    this.job.busy = true;
    this.job.status = `Cloning to ${serverName}`;
    this.job.target = serverName;
    putStored(this.host, "last", server);
    this.draw();
    const target = server_id(server);
    const image = h.base64_encode(bytes);
    if (kind === "Emoji") {
      this.ask(
        "discord.add_emoji",
        {
          server: target,
          name: this.job.name,
          image_base64: image,
        },
        "added",
      );
    } else {
      const tags = this.job.tags.trim().length === 0 ? this.host.string("sticker_tags") : this.job.tags;
      const nextTags = h.is_empty(tags.trim()) ? "👻" : tags;
      this.ask(
        "discord.add_sticker",
        {
          server: target,
          name: this.job.name,
          tags: nextTags,
          description: this.job.description,
          image_base64: image,
        },
        "added",
      );
    }
  }

  copy(link: string) {
    if (link.length === 0) return;
    post("clipboard.write", {
      text: link,
    });
    this.toast("Link copied!");
  }

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  menu(action: string, target: string) {
    if (action === "emoji" || action === "emoji-copy") {
      const customEmojiResult = customEmoji(target);
      if (customEmojiResult == null) {
        uiLib.toast("That's a Unicode emoji: only a server's custom emoji can be cloned or saved");
        return;
      }
      const id = customEmojiResult[0];
      const name = customEmojiResult[1];
      const animated = customEmojiResult[2];
      if (action === "emoji-copy") return this.copy(emojiLink(id, animated));
      this.start(
        Object.assign(new Job(), {
          kind: "Emoji",
          title: `Clone :${name}:`,
          tries: [emojiFile(id, animated)],
          link: emojiLink(id, animated),
          name: emojiName(name),
        }),
      );
    } else if (action === "sticker" || action === "sticker-copy" || action === "sticker-open") {
      const id = discord_id(target) ?? target;
      if (action === "sticker-copy") return this.copy(stickerLink(id));
      if (action === "sticker-open") {
        post("open.url", {
          url: stickerLink(id),
        });
        return;
      }
      const known = h.clone(h.get(this.names, id));
      const name = h.otherwise(h.clone(known), () => "sticker");
      this.start(
        Object.assign(new Job(), {
          kind: "Sticker",
          title: h.map_or_else(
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
      const rsplitOnceResult = h.rsplit_once(target, ":");
      if (rsplitOnceResult == null) return;
      const [message, index] = rsplitOnceResult;
      const kind = action === "image-emoji" ? "Emoji" : "Sticker";
      this.start(
        Object.assign(new Job(), {
          kind,
          title: kind === "Emoji" ? "Upload this picture as an emoji" : "Upload this picture as a sticker",
          link: index,
        }),
      );
      const room = this.openRoom();
      this.ask(
        "messages.get",
        {
          room,
          message,
        },
        "message",
      );
    }
  }

  dialogInput(id: string, value: string) {
    if (id === "name") {
      this.job.name = value;
    } else if (id === "tags") {
      this.job.tags = value;
    } else if (id === "description") {
      this.job.description = value;
    } else if (id === "save") {
      this.asked_at = appNowMs();
      if (this.job.bytes == null) {
        this.job.save_wanted = true;
        this.job.status = "Saving once the picture is read";
        this.draw();
      } else {
        this.save();
      }
    } else if (id === "copy") {
      const link = this.job.link;
      this.copy(link);
    } else if (id === "open") {
      post("open.url", {
        url: this.job.link,
      });
    } else {
      const index = h.and_then(h.strip_prefix(id, "srv."), (n) => h.ok(h.parse(n)));
      if (index != null) {
        this.cloneTo(index);
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.ask("servers.list", {}, "servers");
  }

  handleResults(ctx: Batch) {
    for (const item of h.items(this.host.absorb(ctx).replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    } else if (event?.kind === "message_create") {
      for (const sticker of h.items(h.iter(h.as_array(h.get(event.payload, "stickers"))))) {
        const nextEntry = [h.as_str(sticker?.id), h.as_str(sticker?.name)] as const;
        if (nextEntry[0] != null && nextEntry[1] != null) {
          const [id, name] = nextEntry;
          if (h.len(this.names) > 2000) {
            this.names = h.clear(this.names);
          }
          h.insert(this.names, id, name);
        }
      }
      let entry;
      let room;
      if (
        this.room.length === 0 &&
        ((entry = event.room), entry != null) &&
        ((room = entry), true) &&
        room_parts(room) != null
      ) {
        this.room = room;
      }
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      let nextTarget;
      const nextEmoji = ctx.emoji;
      if (nextEmoji != null && action.startsWith("emoji")) {
        nextTarget = h.emojiMarkup(nextEmoji);
      } else {
        nextTarget = target;
      }
      this.menu(action, nextTarget);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      this.dialogInput(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.shown = false;
    }
  }
}

const plugin = new Manager();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
