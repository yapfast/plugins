import type { Fields, Json, MessageView } from "@yapfast/sdk";
import {
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  as_u64 as asUnsigned,
  clone,
  filter as filterValue,
  format,
  get as getField,
  is_some_and as matchesValue,
  map_or as mapOr,
  rsplit_once as rsplitOnce,
  split as splitText,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { room_parts } from "../../kit/text";
import { iso, localText, parseIso } from "./time";

export function hasExtension(name: string, wanted: string[]) {
  return matchesValue(rsplitOnce(name, "."), (item) => {
    const ext = item[1];
    return wanted.includes(asString(ext.toLowerCase()));
  });
}

/** Discord's raw text (`<@id>`, `<:name:id>`, `<t:..>`: what a live message holds) as words a person reads, for every place the log shows a message's text. */
export function plainWords(text: string) {
  return text.replace(/<([^>]{0,64})>/g, (original, token: string) => {
    if (/^@&\d+$/.test(token)) return "@role";
    const user = /^@!?(\d+)$/.exec(token);
    if (user) return "@user";
    if (/^#\d+$/.test(token)) return "#channel";
    const emoji = /^a?:([^:]+):\d+$/.exec(token);
    if (emoji) return ":" + emoji[1] + ":";
    if (/^t:\d+(?::|$)/.test(token)) return "a time";
    return original;
  });
}

export function isZero(n: number) {
  return n === 0;
}

/** A message's id without Yapfast's `d:` marker, as Discord writes it. */
export function bareId(id: string) {
  return stripPrefix(id, "d:") ?? id;
}

/** Discord's avatar hash of a CDN avatar address, if it is one. */
export function avatarHash(url: string) {
  const tail = stripPrefix(url, "https://cdn.discordapp.com/avatars/");
  if (tail == null) return;
  const parts = splitOnce(tail, "/");
  if (parts == null) return;
  const file = parts[1];
  return splitText(file, [".", "?"]).next() || undefined;
}

/** Equicord's record for `rec`: what its Export logs writes, so its Import logs reads this plugin's file. */
export function toEquicord(rec: Rec) {
  const id = bareId(rec.id);
  const channel = rec.channel();
  const attachments = Array.from(rec.files.entries()).map(([n, file]) => {
    const value: Fields = {
      id: `${id}${n}`,
      filename: file.name,
      size: file.bytes,
    };
    if ((file.content_type?.length ?? 0) > 0) {
      value.content_type = file.content_type;
    }
    return value;
  });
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
  const serverId = rec.server();
  if (serverId != null) {
    const server = serverId;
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
  const message = getField(entry, "message");
  if (message == null) return;
  const id = (asString(message?.id) ?? asString(getField(entry, "message_id"))) || undefined;
  if (id == null) return;
  const channel = (asString(message?.channel_id) ?? asString(getField(entry, "channel_id"))) || undefined;
  if (channel == null) return;
  const at = parseIso(asString(message.timestamp) ?? "");
  if (at == null) return;
  const server = ((asString(message?.guildId) ?? asString(message?.guild_id)) || undefined) ?? "@me";
  const author = message?.author;
  const authorId = asString(author?.id) ?? "";
  const username = asString(author?.username) ?? "";
  const name = (asString(author?.globalName) || undefined) ?? username;
  let avatar;
  const selectedAvatar = asString(author?.avatar);
  if (selectedAvatar != null && selectedAvatar.startsWith("https://")) {
    const url = selectedAvatar;
    avatar = url;
  } else if (selectedAvatar != null && (selectedAvatar?.length ?? 0) > 0 && (authorId?.length ?? 0) > 0) {
    const hash = selectedAvatar;
    avatar = `https://cdn.discordapp.com/avatars/${authorId}/${hash}.png`;
  } else {
    avatar = "";
  }
  const ghost = asBoolean(message?.ghostPinged) ?? false;
  const edits: Edit[] = [];
  for (const edit of asArray(message.editHistory) ?? []) {
    const at = parseIso(asString(edit?.timestamp) ?? "");
    if (at != null && typeof edit?.content === "string")
      edits.push({
        at,
        body: edit.content,
      });
  }
  const deleted = asBoolean(message?.deleted) ?? false;
  let status;
  const mode = asString(getField(entry, "status"));
  if (mode != null && mode === "GHOST_PINGED") {
    status = "Ghost";
  } else if (mode != null && mode === "EDITED") {
    status = "Edited";
  } else if (mode != null && mode === "DELETED") {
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
    username: username === name ? "" : username,
    avatar,
    body: asString(message?.content) ?? "",
    at,
    edits,
    deleted_at: andThen(asString(message?.deletedTimestamp), parseIso) ?? 0,
    bot: asBoolean(author?.bot) ?? false,
    webhook: matchesValue(asString(message?.webhookId), (nextId) => (nextId?.length ?? 0) > 0),
    mentions_me: ghost,
    files: (asArray(message?.attachments) ?? []).map((file) =>
      Object.assign(new FileRef(), {
        name: asString(file?.filename) ?? "file",
        bytes: asUnsigned(file?.size) ?? 0,
        content_type: asString(file?.content_type) ?? "",
        media: "",
        kept: undefined,
      }),
    ),
  });
}

/** One line of the plain text export. */
export function line(rec: Rec, offsetMinutes: number) {
  const when = localText(rec.at, offsetMinutes);
  const files =
    rec.files.length === 0
      ? ""
      : ` with files ${format(
          rec.files.map((file) => file.name),
          "?",
        )}`;
  const edits = rec.edits.map((edit) => `\n    was: ${format(edit.body, "?")}`).join("");
  let what;
  const status = rec.status;
  if (status === "Deleted") {
    what = "deleted";
  } else if (status === "Ghost") {
    what = "ghost pinged and deleted";
  } else if (status === "Edited") {
    what = "edited";
  }
  return `[${when}] ${rec.name} in ${rec.room} ${what}: ${format(rec.body, "?")}${files}${edits}`;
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
      room: message.room,
      author: author.id,
      name: (author.display_name || undefined) ?? author.name,
      username: author.name,
      avatar: filterValue(author.avatar, (avatar) => avatar.startsWith("https://")) ?? "",
      body: !message.body_raw?.length ? message.body : message.body_raw,
      at: message.at,
      bot: author.bot,
      webhook: message.webhook,
      own: author.own,
      mentions_me: message.mentions_me,
      files: (message.attachments ?? []).map((file) =>
        Object.assign(new FileRef(), {
          name: file.name,
          bytes: file.bytes,
          content_type: file.content_type ?? "",
          media: file.media,
          kept: undefined,
        }),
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
  static of(id: string, said: Said, status: string) {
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
        Object.assign(clone(file), {
          media: "",
        }),
      ),
    });
  }

  /** The channel and server it was in: a room is `discord:<server>:<channel>`. */
  channel() {
    return mapOr(room_parts(this.room), this.room, (item) => item[1]);
  }
  server() {
    return filterValue(room_parts(this.room)?.[0], (server) => server !== "@me");
  }
}

function statusName(s: string) {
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
