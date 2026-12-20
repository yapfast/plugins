import * as h from "./helpers";
export function url_encode(text) {
  let out = "";
  for (const item1 of h.items(h.bytes(text))) {
    let byte = item1;
    {
      const value2 = byte;
      if (
        (value2 >= "A".charCodeAt(0) && value2 <= "Z".charCodeAt(0)) ||
        (value2 >= "a".charCodeAt(0) && value2 <= "z".charCodeAt(0)) ||
        (value2 >= "0".charCodeAt(0) && value2 <= "9".charCodeAt(0)) ||
        value2 === "-".charCodeAt(0) ||
        value2 === "_".charCodeAt(0) ||
        value2 === ".".charCodeAt(0) ||
        value2 === "~".charCodeAt(0)
      ) {
        out = h.append(out, String.fromCodePoint(byte));
      } else {
        out += `%${h.format(byte, "02X")}`;
      }
    }
  }
  return out;
}
export function fill(template, values) {
  let out = "";
  let rest = template;
  {
    let value3;
    let open;
    while (((value3 = h.find(rest, "{")), value3 != null) && ((open = value3), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      {
        const value4 = h.find(after, "}");
        if (value4 != null) {
          let close = value4;
          {
            let name = after.slice(0, close);
            {
              const value5 = h.find(h.iter(values), (arg6) => {
                let key = arg6[0];
                return h.equal(key, name);
              });
              if (value5 != null) {
                let value = value5[1];
                out += value;
              } else if (value5 == null) {
                out = h.append(out, "{");
                out += name;
                out = h.append(out, "}");
              }
            }
            rest = after.slice(close + 1, undefined);
          }
        } else if (value4 == null) {
          out += rest.slice(open, undefined);
          rest = "";
        }
      }
    }
  }
  out += rest;
  return out;
}
export function colour(text) {
  try {
    let hex = h.requireValue(h.strip_prefix(text.trim(), "#"));
    let full7;
    {
      const value8 = h.len(hex);
      if (value8 === 3) {
        full7 = h.joinText(h.chars(hex).flat_map((c) => [c, c]));
      } else if (value8 === 6) {
        full7 = hex;
      } else {
        return undefined;
      }
    }
    return h.ok(h.from_str_radix(full7, 16));
  } catch (error) {
    return h.propagate(error);
  }
}
export function is_snowflake(text) {
  return h.contains(h.range(15, 21 + 1), h.len(text)) && h.bytes(text).all((byte) => h.is_ascii_digit(byte));
}
export function discord_id(id) {
  try {
    let tail = h.requireValue(
      h.find(
        h.rsplit(id, (c) => !h.is_ascii_digit(c)),
        (part) => !h.is_empty(part),
      ),
    );
    return is_snowflake(tail) ? tail : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export const room_parts = h.discord_room_parts,
  person_id = h.discord_person_id,
  server_id = h.discord_server_id,
  message_id = h.discord_message_id;
export const is_dm = (room) => room_parts(room)?.[0] === "@me";
export function user_mention(who) {
  const id = person_id(who);
  if (h.discord_is_snowflake(id)) return "<@" + id + ">";
  if (/^@.+:/.test(id)) return id;
}
export function channel_mention(room) {
  let id = room_parts(room)?.[1] ?? room.trim();
  if (h.discord_is_snowflake(id)) return "<#" + id + ">";
}
export function role_target(target) {
  return /^(\d{1,20}):(\d{1,20})$/.exec(target)?.slice(1) ?? [undefined, target];
}
export function role_mention(role) {
  const id = server_id(role_target(role)[1]);
  if (h.discord_is_snowflake(id)) return "<@&" + id + ">";
}
export function channel_link(room) {
  const pair = room_parts(room);
  if (pair) return "https://discord.com/channels/" + pair.join("/");
}
export function message_link(room, message) {
  const base = channel_link(room),
    id = message_id(message);
  if (base && id) return base + "/" + id;
}
