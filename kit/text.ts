import * as h from "./helpers";
// Query values and path segments leave only RFC 3986 unreserved bytes intact.
export function urlEncode(text: string) {
  // encodeURIComponent throws on isolated surrogates. Preserve the worker's
  // byte representation for strings sliced across a surrogate pair.
  if (/[\uD800-\uDFFF]/u.test(text)) {
    let out = "";
    for (const byte of h.utf8Bytes(text)) {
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

export function isSnowflake(text: string) {
  return /^[0-9]{15,21}$/.test(text);
}

export function discordId(id: string) {
  const last = /([0-9]+)[^0-9]*$/.exec(id)?.[1];
  if (last && isSnowflake(last)) return last;
}
export const roomParts = h.discordRoomParts,
  personId = h.discordPersonId,
  serverId = h.discordServerId,
  messageId = h.discordMessageId;
export const isDm = (room: string) => roomParts(room)?.[0] === "@me";
export function userMention(who: string) {
  const id = personId(who);
  if (h.discordIsSnowflake(id)) return "<@" + id + ">";
  if (/^@.+:/.test(id)) return id;
}
export function channelMention(room: string) {
  const id = roomParts(room)?.[1] ?? room.trim();
  if (h.discordIsSnowflake(id)) return "<#" + id + ">";
}
export function roleTarget(target: string): [string | undefined, string] {
  const pair = /^(\d{1,20}):(\d{1,20})$/.exec(target);
  return pair ? [pair[1], pair[2]] : [undefined, target];
}
export function roleMention(role: string) {
  const id = serverId(roleTarget(role)[1]);
  if (h.discordIsSnowflake(id)) return "<@&" + id + ">";
}
export function channelLink(room: string) {
  const pair = roomParts(room);
  if (pair) return "https://discord.com/channels/" + pair.join("/");
}
export function messageLink(room: string, message: string) {
  const base = channelLink(room),
    id = messageId(message);
  if (base && id) return base + "/" + id;
}
