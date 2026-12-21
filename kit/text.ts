import * as h from "./helpers";
// Query values and path segments leave only RFC 3986 unreserved bytes intact.
export function url_encode(text: string) {
  // encodeURIComponent throws on isolated surrogates. Preserve the worker's
  // byte representation for strings sliced across a surrogate pair.
  if (/[\uD800-\uDFFF]/u.test(text)) {
    let out = "";
    for (const byte of h.as_bytes(text)) {
      const c = String.fromCharCode(byte);
      out += /[A-Za-z0-9._~-]/.test(c) ? c : "%" + byte.toString(16).padStart(2, "0").toUpperCase();
    }
    return out;
  }
  return encodeURIComponent(text).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
  );
}
export function fill(template: string, values: readonly (readonly string[])[]) {
  let start = 0;
  let out = "";
  while (start < template.length) {
    const open = template.indexOf("{", start);
    if (open < 0) break;
    const close = template.indexOf("}", open + 1);
    if (close < 0) break;
    const name = template.slice(open + 1, close);
    const match = values.find(([key]) => key === name);
    out += template.slice(start, open) + (match ? match[1] : template.slice(open, close + 1));
    start = close + 1;
  }
  return out + template.slice(start);
}

export function colour(text: string) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim())?.[1];
  if (!hex) return;
  return parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
}

export function is_snowflake(text: string) {
  return /^[0-9]{15,21}$/.test(text);
}

export function discord_id(id: string) {
  const last = /([0-9]+)[^0-9]*$/.exec(id)?.[1];
  if (last && is_snowflake(last)) return last;
}
export const room_parts = h.discord_room_parts,
  person_id = h.discord_person_id,
  server_id = h.discord_server_id,
  message_id = h.discord_message_id;
export const is_dm = (room: string) => room_parts(room)?.[0] === "@me";
export function user_mention(who: string) {
  const id = person_id(who);
  if (h.discord_is_snowflake(id)) return "<@" + id + ">";
  if (/^@.+:/.test(id)) return id;
}
export function channel_mention(room: string) {
  const id = room_parts(room)?.[1] ?? room.trim();
  if (h.discord_is_snowflake(id)) return "<#" + id + ">";
}
export function role_target(target: string): [string | undefined, string] {
  const pair = /^(\d{1,20}):(\d{1,20})$/.exec(target);
  return pair ? [pair[1], pair[2]] : [undefined, target];
}
export function role_mention(role: string) {
  const id = server_id(role_target(role)[1]);
  if (h.discord_is_snowflake(id)) return "<@&" + id + ">";
}
export function channel_link(room: string) {
  const pair = room_parts(room);
  if (pair) return "https://discord.com/channels/" + pair.join("/");
}
export function message_link(room: string, message: string) {
  const base = channel_link(room),
    id = message_id(message);
  if (base && id) return base + "/" + id;
}
