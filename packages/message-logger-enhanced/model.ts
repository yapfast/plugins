import type { Fields, Json, MessageView } from "@yapfast/sdk";
import * as h from "../../kit/helpers";
import { room_parts } from "../../kit/text";
import { iso, localText, parseIso } from "./time";

export function hasExtension(name: string, wanted: string[]) {
  return h.is_some_and(h.rsplit_once(name, "."), (item) => {
    const ext = item[1];
    return h.contains(wanted, h.as_str(ext.toLowerCase()));
  });
}

/** Discord's raw text (`<@id>`, `<:name:id>`, `<t:..>`: what a live message holds) as words a person reads, for every place the log shows a message's text. */
export function plainWords(text: string) {
  let out = "";
  let rest = text;
  let entry;
  let open;
  while (((entry = h.find(rest, "<")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const filterResult = h.filter(h.find(after, ">"), (close) => close <= 64);
    if (filterResult == null) {
      out += "<";
      rest = after;
      continue;
    }
    const close = filterResult;
    const inside = after.slice(0, close);
    const digits = (s: string) => s.length !== 0 && /^[0-9]*$/.test(s);
    let replaced;
    if (h.is_some_and(h.strip_prefix(inside, "@&"), digits)) {
      replaced = "@role";
    } else if (
      h.is_some_and(
        h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
        digits,
      )
    ) {
      replaced = "@user";
    } else if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
      replaced = "#channel";
    } else {
      const emoji = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"));
      if (emoji != null) {
        replaced = h.map(
          h.filter(h.split_once(emoji, ":"), (item) => {
            const [name, id] = item;
            return !h.is_empty(name) && digits(id);
          }),
          (item) => {
            const name = item[0];
            return `:${name}:`;
          },
        );
      } else if (
        h.is_some_and(
          h.and_then(h.strip_prefix(inside, "t:"), (s) => h.split(s, ":").next()),
          digits,
        )
      ) {
        replaced = "a time";
      } else {
        replaced = undefined;
      }
    }
    const words = replaced;
    if (words != null) {
      out += words;
    } else {
      out += "<";
      out += inside;
      out += ">";
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}

export function isZero(n: number) {
  return n === 0;
}

/** A message's id without Yapfast's `d:` marker, as Discord writes it. */
export function bareId(id: string) {
  return h.strip_prefix(id, "d:") ?? id;
}

/** Discord's avatar hash of a CDN avatar address, if it is one. */
export function avatarHash(url: string) {
  try {
    const tail = h.requireValue(h.strip_prefix(url, "https://cdn.discordapp.com/avatars/"));
    const requireValueResult = h.requireValue(h.split_once(tail, "/"));
    const file = requireValueResult[1];
    return h.filter(h.split(file, [".", "?"]).next(), (hash) => !h.is_empty(hash));
  } catch (error) {
    return h.propagate(error);
  }
}

/** Equicord's record for `rec`: what its Export logs writes, so its Import logs reads this plugin's file. */
export function toEquicord(rec: Rec) {
  const id = bareId(rec.id);
  const channel = rec.channel();
  const attachments = h.collect(
    h.map(h.enumerate(h.iter(rec.files)), (item) => {
      const [n, file] = item;
      const value: Fields = {
        id: `${id}${n}`,
        filename: file.name,
        size: file.bytes,
      };
      if (!h.is_empty(file.content_type)) {
        value.content_type = file.content_type;
      }
      return value;
    }),
  );
  const author: Fields = {
    id: rec.author,
    username: rec.username.length === 0 ? rec.name : rec.username,
    globalName: rec.name,
    bot: rec.bot,
    discriminator: "0",
  };
  const hash = avatarHash(rec.avatar);
  if (hash != null) {
    author.avatar = hash;
  }
  const message: Fields = {
    id,
    channel_id: channel,
    content: rec.body,
    timestamp: iso(rec.at),
    author,
    attachments,
    embeds: [],
    mentions: [],
    mention_everyone: false,
    deleted: rec.status !== "Edited",
    editHistory: rec.edits.map((edit) => ({
      timestamp: iso(edit.at),
      content: edit.body,
    })),
    ghostPinged: rec.status === "Ghost" || rec.mentions_me,
    type: 0,
  };
  const serverResult = rec.server();
  if (serverResult != null) {
    const server = serverResult;
    message.guildId = server;
  }
  if (rec.deleted_at > 0) {
    message.deletedTimestamp = iso(rec.deleted_at);
  }
  if (rec.webhook) {
    message.webhookId = id;
  }
  return {
    message_id: id,
    channel_id: channel,
    status: statusName(rec.status),
    message,
  };
}

/** A record from Equicord's (or this plugin's) export entry. */
export function fromEquicord(entry: Json) {
  try {
    const message = h.requireValue(h.get(entry, "message"));
    const id = h.requireValue(
      h.filter(h.as_str(message?.id) ?? h.as_str(h.get(entry, "message_id")), (id) => !h.is_empty(id)),
    );
    const channel = h.requireValue(
      h.filter(
        h.as_str(message?.channel_id) ?? h.as_str(h.get(entry, "channel_id")),
        (nextId) => !h.is_empty(nextId),
      ),
    );
    const at = h.requireValue(parseIso(h.requireValue(h.as_str(message?.timestamp))));
    const server =
      h.filter(h.as_str(message?.guildId) ?? h.as_str(message?.guild_id), (nextId) => !h.is_empty(nextId)) ??
      "@me";
    const author = message?.author;
    const authorId = h.as_str(author?.id) ?? "";
    const username = h.as_str(author?.username) ?? "";
    const name = h.filter(h.as_str(author?.globalName), (name) => !h.is_empty(name)) ?? username;
    let avatar;
    const asStrResult = h.as_str(author?.avatar);
    if (asStrResult != null && h.starts_with(asStrResult, "https://")) {
      const url = asStrResult;
      avatar = url;
    } else if (asStrResult != null && !h.is_empty(asStrResult) && !h.is_empty(authorId)) {
      const hash = asStrResult;
      avatar = `https://cdn.discordapp.com/avatars/${authorId}/${hash}.png`;
    } else {
      avatar = "";
    }
    const ghost = h.as_bool(message?.ghostPinged) ?? false;
    const edits = h.collect(
      h.filter_map(h.iter(h.as_array(message?.editHistory)), (edit) => {
        try {
          return Object.assign(new Edit(), {
            at: h.requireValue(parseIso(h.requireValue(h.as_str(edit?.timestamp)))),
            body: h.requireValue(h.as_str(edit?.content)),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    const deleted = h.as_bool(message?.deleted) ?? false;
    let status;
    const nextAsStrResult = h.as_str(h.get(entry, "status"));
    if (nextAsStrResult != null && nextAsStrResult === "GHOST_PINGED") {
      status = "Ghost";
    } else if (nextAsStrResult != null && nextAsStrResult === "EDITED") {
      status = "Edited";
    } else if (nextAsStrResult != null && nextAsStrResult === "DELETED") {
      status = "Deleted";
    } else if (ghost && deleted) {
      status = "Ghost";
    } else if (deleted) {
      status = "Deleted";
    } else {
      status = "Edited";
    }
    if (status === "Edited" && edits.length === 0) return;
    return Object.assign(new Rec(), {
      id: `d:${id}`,
      room: `discord:${server}:${channel}`,
      status,
      author: authorId,
      name,
      username: h.equal(username, name) ? "" : username,
      avatar,
      body: h.as_str(message?.content) ?? "",
      at,
      edits,
      deleted_at: h.and_then(h.as_str(message?.deletedTimestamp), parseIso) ?? 0,
      bot: h.as_bool(author?.bot) ?? false,
      webhook: h.is_some_and(h.as_str(message?.webhookId), (nextId) => !h.is_empty(nextId)),
      mentions_me: ghost,
      files: h.collect(
        h.map(h.iter(h.as_array(message?.attachments)), (file) =>
          Object.assign(new FileRef(), {
            name: h.as_str(file?.filename) ?? "file",
            bytes: h.as_u64(file?.size) ?? 0,
            content_type: h.as_str(file?.content_type) ?? "",
            media: "",
            kept: undefined,
          }),
        ),
      ),
    });
  } catch (error) {
    return h.propagate(error);
  }
}

/** One line of the plain text export. */
export function line(rec: Rec, offsetMinutes: number) {
  const when = localText(rec.at, offsetMinutes);
  const files =
    rec.files.length === 0
      ? ""
      : ` with files ${h.format(
          rec.files.map((file) => file.name),
          "?",
        )}`;
  const edits = h.joinText(h.map(h.iter(rec.edits), (edit) => `\n    was: ${h.format(edit.body, "?")}`));
  let what;
  const status = rec.status;
  if (status === "Deleted") {
    what = "deleted";
  } else if (status === "Ghost") {
    what = "ghost pinged and deleted";
  } else if (status === "Edited") {
    what = "edited";
  }
  return `[${when}] ${rec.name} in ${rec.room} ${what}: ${h.format(rec.body, "?")}${files}${edits}`;
}

export class FileRef {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.content_type.length === 0) delete result.content_type;
    if (this.media.length === 0) delete result.media;
    if (this.kept == null) delete result.kept;
    return result;
  }
  name = "";
  bytes = 0;
  content_type = "";

  /** What `media.get` reads it by: only while the message is in memory. */
  media = "";

  /** The storage key of the copy kept of it. */
  kept: string | undefined = undefined;

  /** Whether it is a picture, by its type or its name. */
  isImage() {
    return (
      this.content_type.startsWith("image") ||
      hasExtension(this.name, ["png", "jpg", "jpeg", "gif", "webp", "bmp", "avif"])
    );
  }

  isVideo() {
    return this.content_type.startsWith("video") || hasExtension(this.name, ["mp4", "webm", "mov", "mkv"]);
  }
}

export class Said {
  room = "";
  author = "";

  /** The name shown: display name, else username. */
  name = "";
  username = "";
  avatar = "";
  body = "";
  at = 0;
  bot = false;
  webhook = false;
  own = false;
  mentions_me = false;
  files: FileRef[] = [];

  /** Remembered by Enhanced's own cache (a DM, a whitelisted id, or Cache Messages From Servers), as `isCachedByUs` says. */
  strict = false;

  static of(message: MessageView) {
    const author = message.author;
    return Object.assign(new Said(), {
      room: h.clone(message.room),
      author: h.clone(author.id),
      name: h.otherwise(
        h.filter(h.clone(author.display_name), (name) => !h.is_empty(name)),
        () => h.clone(author.name),
      ),
      username: h.clone(author.name),
      avatar: h.filter(h.clone(author.avatar), (avatar) => h.starts_with(avatar, "https://")) ?? "",
      body: h.is_empty(message.body_raw) ? h.clone(message.body) : h.clone(message.body_raw),
      at: message.at,
      bot: author.bot,
      webhook: message.webhook,
      own: author.own,
      mentions_me: message.mentions_me,
      files: h.collect(
        h.map(h.iter(message.attachments), (file) =>
          Object.assign(new FileRef(), {
            name: h.clone(file.name),
            bytes: file.bytes,
            content_type: h.clone(file.content_type) ?? "",
            media: h.clone(file.media),
            kept: undefined,
          }),
        ),
      ),
      strict: false,
    });
  }
}

export class Edit {
  at = 0;
  body = "";
}

export class Rec {
  toJSON() {
    const result: Partial<Rec> = {
      ...this,
      status: statusName(this.status),
    };
    if (this.username.length === 0) delete result.username;
    if (this.avatar.length === 0) delete result.avatar;
    if (this.edits.length === 0) delete result.edits;
    if (!this.deleted_at) delete result.deleted_at;
    if (!this.bot) delete result.bot;
    if (!this.webhook) delete result.webhook;
    if (!this.mentions_me) delete result.mentions_me;
    if (this.files.length === 0) delete result.files;
    return result;
  }
  id = "";
  room = "";
  status = "Deleted";
  author = "";
  name = "";
  username = "";
  avatar = "";
  body = "";
  at = 0;
  edits: Edit[] = [];
  deleted_at = 0;
  bot = false;
  webhook = false;
  mentions_me = false;
  files: FileRef[] = [];

  /** A record of `said` with `status`. */
  static of(id: string, said: Said, status: any) {
    return Object.assign(new Rec(), {
      id,
      room: said.room,
      status,
      author: said.author,
      name: said.name,
      username: said.username,
      avatar: said.avatar,
      body: said.body,
      at: said.at,
      edits: [],
      deleted_at: 0,
      bot: said.bot,
      webhook: said.webhook,
      mentions_me: said.mentions_me,
      files: said.files.map((file) =>
        Object.assign(h.clone(file), {
          media: "",
        }),
      ),
    });
  }

  /** The channel and server it was in: a room is `discord:<server>:<channel>`. */
  channel() {
    return h.map_or(room_parts(this.room), this.room, (item) => item[1]);
  }

  server() {
    return h.filter(
      h.map(room_parts(this.room), (item) => item[0]),
      (server) => server !== "@me",
    );
  }
}

function statusName(s: any) {
  const labels: Record<string, string> = {
    Deleted: "DELETED",
    Edited: "EDITED",
    Ghost: "GHOST_PINGED",
  };
  return labels[s] ?? s;
}

export class Status {
  /** The tab's words: Deleted, Edited, Ghost Pinged. */
  static tab(entry: string) {
    if (entry === "Deleted") return "Deleted";
    if (entry === "Edited") return "Edited";
    if (entry === "Ghost") return "Ghost Pinged";
  }

  static of_tab(tab: string) {
    if (tab === "Edited") return "Edited";
    if (tab === "Ghost Pinged") return "Ghost";
    return "Deleted";
  }
}
