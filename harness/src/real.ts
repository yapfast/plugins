// Realistic snowflakes, so a port that slices or parses ids meets real lengths.
export const ME = "1100000000000000001";
export const ALICE = "1206166457415639041";
export const BOB = "1206166457415639042";
export const GUILD = "1300000000000000001";
export const CHANNEL = "1300000000000000002";
export const THREAD = "1300000000000000003";
export const DM_CHANNEL = "1300000000000000004";
export const ROLE = "1300000000000000005";
export const MESSAGE = "1400000000000000001";
export const EMOJI = "1500000000000000001";
export const STICKER = "1500000000000000002";
// When the messages these build were sent, in ms.
export const AT = 1_767_225_600_000;
// `account.me.id` and `account_ready.account`: the account's own snowflake,
// the same id its messages' `author.id` carries.
export const ACCOUNT_ID = ME;
// A person: the bare snowflake on every surface (timeline included).
export function person_id(snowflake) {
  return snowflake;
}

// A channel or thread of a server: `discord:<guild>:<channel>`.
export function room(guild, channel) {
  return `discord:${guild}:${channel}`;
}

// A DM or a group DM: `discord:@me:<channel>`.
export function dm_room(channel) {
  return `discord:@me:${channel}`;
}

// A server: the bare guild id on every surface (`server_join`, the server
// menus, `servers.list`, `RoomView.server`, `profile_open`).
export function server_id(guild) {
  return guild;
}

// A message as every payload names it: `d:<snowflake>`.
export function message_id(snowflake) {
  return `d:${snowflake}`;
}

// The row id an older build gave a message this account sent this session:
// `n:<nonce>`. The host sends `d:<id>` for it now; a call still takes this.
export function sent_row_id(nonce) {
  return `n:${nonce}`;
}

export const Text = (text: string) => ({ kind: "Text", text });
export function raw_text(parts: any[]) {
  return parts
    .map((p) => {
      switch (p.kind) {
        case "Text":
          return p.text;
        case "User":
          return `<@${p.id}>`;
        case "Role":
          return `<@&${p.id}>`;
        case "Channel":
          return `<#${p.id}>`;
        case "Emoji":
          return `<${p.animated ? "a" : ""}:${p.name}:${p.id}>`;
        case "Time":
          return `<t:${p.unix}:${p.style}>`;
        default:
          throw Error("Unknown message part");
      }
    })
    .join("");
}
export function shown_text(parts: any[]) {
  return parts
    .map((p) => {
      switch (p.kind) {
        case "Text":
          return p.text;
        case "User":
        case "Role":
          return "@" + p.name;
        case "Channel":
          return "#" + p.name;
        case "Emoji":
          return ":" + p.name + ":";
        case "Time":
          return p.shown;
        default:
          throw Error("Unknown message part");
      }
    })
    .join("");
}
export function timeline_raw_text(parts: any[]) {
  return parts.map((p) => (p.kind === "Time" ? p.shown : raw_text([p]))).join("");
}
// Live messages keep `body_raw` as Discord holds it (`<@id>`, `<:name:id>`). The envelope
// `author` of an event is the same bare snowflake.
export function message(room, snowflake, author, author_name, parts) {
  return {
    id: message_id(snowflake),
    room: room,
    author: {
      id: author,
      name: author_name,
      own: author === ME,
      bot: false,
      avatar: `https://cdn.discordapp.com/avatars/${author}/a.webp`,
    },
    body: shown_text(parts),
    body_raw: raw_text(parts),
    at: AT,
    edited: false,
    deleted: false,
    attachments: [] as Record<string, any>[],
    mentions_me: false,
    pinned: false,
    webhook: false,
  };
}

// The same message as read from the room on screen: a `<t:…>` time in
// `body_raw` is its date text. `row_id` is `d:<snowflake>`.
export function timeline_message(room, row_id, author, author_name, parts) {
  let view = message(room, row_id.replace(/^d:/, ""), author, author_name, parts);
  view["id"] = row_id;
  view["body_raw"] = timeline_raw_text(parts);
  return view;
}

// A decorate request: `author` the author's bare id, `author_name` the display
// name, `body` what the timeline shows, `body_raw` Discord's text.
export function decorate_request(room, snowflake, author, author_name, parts) {
  return {
    room: room,
    message: message_id(snowflake),
    author: author,
    author_name: author_name,
    body: shown_text(parts),
    body_raw: timeline_raw_text(parts),
    own: author === ME,
    pinned: false,
    stickers: [],
  };
}

// An attachment: id `d:<snowflake>:<index>` on every surface, as [`menu_image`].
export function live_attachment(message, index, name, url) {
  return { id: `${message_id(message.replace(/^d:/, ""))}:${index}`, name: name, bytes: 1024, media: url };
}

// `message_delete`'s payload: `{id: "d:<snowflake>", message?: <live view>}`.
export function message_delete(snowflake, kept) {
  return { id: message_id(snowflake), ...(kept == null ? {} : { message: kept }) };
}

// `reaction_add`/`reaction_remove` payload for a custom emoji: `key` is
// `:name:`, `emoji` the API form `name:id`, `person` bare. Envelope author is
// `person` too.
export function reaction(message, name, emoji_id, person) {
  return { message: message_id(message), key: `:${name}:`, emoji: `${name}:${emoji_id}`, person: person };
}

// The same for a unicode emoji: key and emoji are the character.
export function reaction_unicode(message, emoji, person) {
  return { message: message_id(message), key: emoji, emoji: emoji, person: person };
}

// A `message_pre_send` hook subject: the composer text as TYPED (`@Name`,
// `:name:`), which the host wires to `<@id>`/`<:name:id>` after the hook.
// `reply_to` is `d:<snowflake>`.
export function pre_send(room, typed, reply_to) {
  let draft = { room: room, body: typed, attachments: [] as Record<string, any>[] };
  {
    const reply = reply_to;
    if (reply != null) {
      draft["reply_to"] = message_id(reply);
      draft["reply_ping"] = true;
    }
  }
  return { draft: draft };
}

// A `message_pre_edit` hook subject: the timeline's text ([`shown_text`]).
export function pre_edit(room, parts) {
  return { draft: { room: room, body: shown_text(parts), attachments: [] as Record<string, any>[] } };
}

// A RoomView (`rooms.*`, `room_selected`): `server` is the BARE guild, null
// for a DM.
export function room_view(room, name) {
  const guild = /^discord:([^:]+):/.exec(room)?.[1];
  const server = guild === "@me" ? null : (guild ?? null);
  return { id: room, name: name, network: "discord", server, dm: server == null, nsfw: false, voice: [] };
}

// `server_join`/`server_remove` payload: `server` the bare guild.
export function server_join(guild, name) {
  return { server: server_id(guild), name: name };
}

// `profile_open` payload: person bare, server bare or null.
export function profile_open(person, guild) {
  return { person: person, server: guild, large: false, beside_dm: false };
}

// Menu target of a message (`message` menu, `message.actions`,
// `message.under`, `menu.message` slots): `d:<snowflake>`.
export function menu_message(snowflake) {
  return message_id(snowflake);
}

// Menu target of a person (`user`, `user_profile`, `menu.user`, profile and
// member badge slots): the BARE snowflake.
export function menu_person(snowflake) {
  return snowflake;
}

// Menu target of a server (`server`, `server_header`): the bare guild.
export function menu_server(guild) {
  return server_id(guild);
}

// Menu target of a role: `<guild>:<role>` while a server room is open,
// else the bare role.
export function menu_role(guild, role) {
  return guild == null ? role : guild + ":" + role;
}

// Menu target of an emoji (`emoji`): `name:id` for a custom emoji, else the
// character. A custom emoji's menu input also carries `emoji` ([`menu_emoji_input`]).
export function menu_emoji(name_or_char, id) {
  return id == null ? name_or_char : name_or_char + ":" + id;
}

// The `emoji` object a custom emoji's menu input carries beside its target.
export function menu_emoji_input(name, id, animated) {
  return {
    key: `${name}:${id}`,
    id: id,
    name: name,
    animated: animated,
    url: `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}`,
  };
}

// Menu target of a picture (`image`): `<row id>:<index>`, e.g. `d:<snowflake>:0`.
export function menu_image(row_id, index) {
  return `${row_id}:${index}`;
}
