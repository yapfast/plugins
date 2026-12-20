import * as h from "../../kit/helpers";
import * as textLib from "../../kit/text";
import * as timeLib from "./time";
export function has_extension(name, wanted) {
  return h.is_some_and(h.rsplit_once(name, "."), (arg1) => {
    let ext = arg1[1];
    return h.contains(wanted, h.as_str(ext.toLowerCase()));
  });
}
export function plain_words(text) {
  let out = "";
  let rest = text;
  {
    let value2;
    let open;
    while (((value2 = h.find(rest, "<")), value2 != null) && ((open = value2), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value3 = h.filter(h.find(after, ">"), (close) => close <= 64);
      if (!(value3 != null)) {
        out = h.append(out, "<");
        rest = after;
        continue;
      }
      let close = value3;
      let inside = after.slice(0, close);
      let digits = (s) => !h.is_empty(s) && h.bytes(s).all((b) => h.is_ascii_digit(b));
      let replaced4;
      if (h.is_some_and(h.strip_prefix(inside, "@&"), digits)) {
        replaced4 = "@role";
      } else {
        if (
          h.is_some_and(
            h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
            digits,
          )
        ) {
          replaced4 = "@user";
        } else {
          if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
            replaced4 = "#channel";
          } else {
            let value5;
            let emoji;
            if (
              ((value5 = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"))),
              value5 != null) &&
              ((emoji = value5), true)
            ) {
              replaced4 = h.map(
                h.filter(h.split_once(emoji, ":"), (arg7) => {
                  let name = arg7[0];
                  let id = arg7[1];
                  return !h.is_empty(name) && digits(id);
                }),
                (arg6) => {
                  let name = arg6[0];
                  return `:${name}:`;
                },
              );
            } else {
              if (
                h.is_some_and(
                  h.and_then(h.strip_prefix(inside, "t:"), (s) => h.split(s, ":").next()),
                  digits,
                )
              ) {
                replaced4 = "a time";
              } else {
                replaced4 = undefined;
              }
            }
          }
        }
      }

      {
        const value8 = replaced4;
        if (value8 != null) {
          let words = value8;
          out += words;
        } else if (value8 == null) {
          out = h.append(out, "<");
          out += inside;
          out = h.append(out, ">");
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export function is_zero(n) {
  return h.equal(n, 0);
}
export function bare_id(id) {
  return h.strip_prefix(id, "d:") ?? id;
}
export function avatar_hash(url) {
  try {
    let tail = h.requireValue(h.strip_prefix(url, "https://cdn.discordapp.com/avatars/"));
    let value9 = h.requireValue(h.split_once(tail, "/"));
    let file = value9[1];
    return h.filter(h.split(file, [".", "?"]).next(), (hash) => !h.is_empty(hash));
  } catch (error) {
    return h.propagate(error);
  }
}
export function to_equicord(rec) {
  let id = bare_id(rec.id);
  let channel = rec.$channel();
  let attachments = h.collect(
    h.map(h.iter(rec.files).enumerate(), (arg10) => {
      let n = arg10[0];
      let file = arg10[1];
      let value = { id: `${id}${n}`, filename: file.name, size: file.bytes };
      if (!h.is_empty(file.content_type)) {
        value["content_type"] = file.content_type;
      }

      return value;
    }),
  );
  let author = {
    id: rec.author,
    username: (() => {
      if (h.is_empty(rec.username)) {
        return rec.name;
      } else {
        return rec.username;
      }
    })(),
    globalName: rec.name,
    bot: rec.bot,
    discriminator: "0",
  };
  {
    let hash = avatar_hash(rec.avatar);
    if (hash != null) {
      author["avatar"] = hash;
    }
  }
  let message = {
    id: id,
    channel_id: channel,
    content: rec.body,
    timestamp: timeLib.iso(rec.at),
    author: author,
    attachments: attachments,
    embeds: [],
    mentions: [],
    mention_everyone: false,
    deleted: !h.equal(rec.status, "Edited"),
    editHistory: h.collect(
      h.map(h.iter(rec.edits), (edit) => ({ timestamp: timeLib.iso(edit.at), content: edit.body })),
    ),
    ghostPinged: h.equal(rec.status, "Ghost") || rec.mentions_me,
    type: 0,
  };
  {
    let value12;
    let server;
    if (((value12 = rec.$server()), value12 != null) && ((server = value12), true)) {
      message["guildId"] = server;
    }
  }
  if (rec.deleted_at > 0) {
    message["deletedTimestamp"] = timeLib.iso(rec.deleted_at);
  }

  if (rec.webhook) {
    message["webhookId"] = id;
  }

  return { message_id: id, channel_id: channel, status: statusName(rec.status), message: message };
}
export function from_equicord(entry) {
  try {
    let message = h.requireValue(h.get(entry, "message"));
    let id = h.requireValue(
      h.filter(h.as_str(message?.["id"]) ?? h.as_str(entry?.["message_id"]), (id) => !h.is_empty(id)),
    );
    let channel = h.requireValue(
      h.filter(
        h.as_str(message?.["channel_id"]) ?? h.as_str(entry?.["channel_id"]),
        (id13) => !h.is_empty(id13),
      ),
    );
    let at = h.requireValue(timeLib.parse_iso(h.requireValue(h.as_str(message?.["timestamp"]))));
    let server =
      h.filter(
        h.as_str(message?.["guildId"]) ?? h.as_str(message?.["guild_id"]),
        (id14) => !h.is_empty(id14),
      ) ?? "@me";
    let author = message?.["author"];
    let author_id = h.as_str(author?.["id"]) ?? "";
    let username = h.as_str(author?.["username"]) ?? "";
    let name = h.filter(h.as_str(author?.["globalName"]), (name) => !h.is_empty(name)) ?? username;
    let avatar15;
    {
      const value16 = h.as_str(author?.["avatar"]);
      if (
        value16 != null &&
        (() => {
          let url = value16;
          return h.starts_with(url, "https://");
        })()
      ) {
        let url = value16;
        avatar15 = url;
      } else if (
        value16 != null &&
        (() => {
          let hash = value16;
          return !h.is_empty(hash) && !h.is_empty(author_id);
        })()
      ) {
        let hash = value16;
        avatar15 = `https://cdn.discordapp.com/avatars/${author_id}/${hash}.png`;
      } else {
        avatar15 = "";
      }
    }
    let ghost = h.as_bool(message?.["ghostPinged"]) ?? false;
    let edits = h.collect(
      h.iter(h.as_array(message?.["editHistory"])).filter_map((edit) => {
        try {
          return Object.assign(new Edit(), {
            at: h.requireValue(timeLib.parse_iso(h.requireValue(h.as_str(edit?.["timestamp"])))),
            body: h.requireValue(h.as_str(edit?.["content"])),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    let deleted = h.as_bool(message?.["deleted"]) ?? false;
    let status17;
    {
      const value18 = h.as_str(entry?.["status"]);
      if (value18 != null && value18 === "GHOST_PINGED") {
        status17 = "Ghost";
      } else if (value18 != null && value18 === "EDITED") {
        status17 = "Edited";
      } else if (value18 != null && value18 === "DELETED") {
        status17 = "Deleted";
      } else if (true && (() => ghost && deleted)()) {
        status17 = "Ghost";
      } else if (true && (() => deleted)()) {
        status17 = "Deleted";
      } else {
        status17 = "Edited";
      }
    }
    if (h.equal(status17, "Edited") && h.is_empty(edits)) {
      return undefined;
    }

    return Object.assign(new Rec(), {
      id: `d:${id}`,
      room: `discord:${server}:${channel}`,
      status: status17,
      author: author_id,
      name: name,
      username: (() => {
        if (h.equal(username, name)) {
          return "";
        } else {
          return username;
        }
      })(),
      avatar: avatar15,
      body: h.as_str(message?.["content"]) ?? "",
      at: at,
      edits: edits,
      deleted_at: h.and_then(h.as_str(message?.["deletedTimestamp"]), timeLib.parse_iso) ?? 0,
      bot: h.as_bool(author?.["bot"]) ?? false,
      webhook: h.is_some_and(h.as_str(message?.["webhookId"]), (id19) => !h.is_empty(id19)),
      mentions_me: ghost,
      files: h.collect(
        h.map(h.iter(h.as_array(message?.["attachments"])), (file) =>
          Object.assign(new FileRef(), {
            name: h.as_str(file?.["filename"]) ?? "file",
            bytes: h.as_u64(file?.["size"]) ?? 0,
            content_type: h.as_str(file?.["content_type"]) ?? "",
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
export function line(rec, offset_minutes) {
  let when = timeLib.local_text(rec.at, offset_minutes);
  let files20;
  if (h.is_empty(rec.files)) {
    files20 = "";
  } else {
    files20 = ` with files ${h.format(
      h.collect(h.map(h.iter(rec.files), (file) => h.as_str(file.name))),
      "?",
    )}`;
  }

  let edits = h.joinText(h.map(h.iter(rec.edits), (edit) => `\n    was: ${h.format(edit.body, "?")}`));
  let what21;
  {
    const value22 = rec.status;
    if (value22 === "Deleted") {
      what21 = "deleted";
    } else if (value22 === "Ghost") {
      what21 = "ghost pinged and deleted";
    } else if (value22 === "Edited") {
      what21 = "edited";
    }
  }
  return `[${when}] ${rec.name} in ${rec.room} ${what21}: ${h.format(rec.body, "?")}${files20}${edits}`;
}
export class FileRef {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.content_type)) delete result.content_type;
    if (h.is_empty(this.media)) delete result.media;
    if (this.kept == null) delete result.kept;
    return result;
  }
  name = "";
  bytes = 0;
  content_type = "";
  media = "";
  kept = undefined;
  $is_image() {
    return (
      h.starts_with(this.content_type, "image") ||
      has_extension(this.name, ["png", "jpg", "jpeg", "gif", "webp", "bmp", "avif"])
    );
  }
  $is_video() {
    return (
      h.starts_with(this.content_type, "video") || has_extension(this.name, ["mp4", "webm", "mov", "mkv"])
    );
  }
}
export class Said {
  room = "";
  author = "";
  name = "";
  username = "";
  avatar = "";
  body = "";
  at = 0;
  bot = false;
  webhook = false;
  own = false;
  mentions_me = false;
  files = [];
  strict = false;
  static of(message) {
    let author = message.author;
    return Object.assign(new Said(), {
      room: h.clone(message.room),
      author: h.clone(author.id),
      name: h.otherwise(
        h.filter(h.clone(author.display_name), (name) => !h.is_empty(name)),
        () => h.clone(author.name),
      ),
      username: h.clone(author.name),
      avatar: h.filter(h.clone(author.avatar), (avatar) => h.starts_with(avatar, "https://")) ?? "",
      body: (() => {
        if (h.is_empty(message.body_raw)) {
          return h.clone(message.body);
        } else {
          return h.clone(message.body_raw);
        }
      })(),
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
    const result = { ...this, status: statusName(this.status) };
    if (h.is_empty(this.username)) delete result.username;
    if (h.is_empty(this.avatar)) delete result.avatar;
    if (h.is_empty(this.edits)) delete result.edits;
    if (!this.deleted_at) delete result.deleted_at;
    if (!this.bot) delete result.bot;
    if (!this.webhook) delete result.webhook;
    if (!this.mentions_me) delete result.mentions_me;
    if (h.is_empty(this.files)) delete result.files;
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
  edits = [];
  deleted_at = 0;
  bot = false;
  webhook = false;
  mentions_me = false;
  files = [];
  static of(id, said, status) {
    return Object.assign(new Rec(), {
      id: id,
      room: h.clone(said.room),
      status: status,
      author: h.clone(said.author),
      name: h.clone(said.name),
      username: h.clone(said.username),
      avatar: h.clone(said.avatar),
      body: h.clone(said.body),
      at: said.at,
      edits: [],
      deleted_at: 0,
      bot: said.bot,
      webhook: said.webhook,
      mentions_me: said.mentions_me,
      files: h.collect(h.map(h.iter(said.files), (file) => Object.assign(h.clone(file), { media: "" }))),
    });
  }
  $channel() {
    return h.map_or(textLib.room_parts(this.room), h.as_str(this.room), (arg23) => {
      let channel = arg23[1];
      return channel;
    });
  }
  $server() {
    return h.filter(
      h.map(textLib.room_parts(this.room), (arg24) => {
        let server = arg24[0];
        return server;
      }),
      (server) => !h.equal(server, "@me"),
    );
  }
}
function statusName(s) {
  return { Deleted: "DELETED", Edited: "EDITED", Ghost: "GHOST_PINGED" }[s] ?? s;
}
export class Status {
  $tab() {
    const value25 = this;
    if (value25 === "Deleted") {
      return "Deleted";
    } else if (value25 === "Edited") {
      return "Edited";
    } else if (value25 === "Ghost") {
      return "Ghost Pinged";
    }
  }
  static of_tab(tab) {
    const value26 = tab;
    if (value26 === "Edited") {
      return "Edited";
    } else if (value26 === "Ghost Pinged") {
      return "Ghost";
    } else {
      return "Deleted";
    }
  }
}
