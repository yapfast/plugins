import * as h from "./helpers";
import * as lookLib from "./look";
import * as requestLib from "./request";
import * as uiLib from "./ui";
export const NAME_CHARS = 100;
export function folders() {
  return requestLib.Request.new_("servers.folders", {});
}
export function read(answer_) {
  return requestLib.answer(answer_);
}
export function changed(payload) {
  try {
    return requestLib.answer({ ok: h.clone(h.requireValue(h.get(payload, "entries"))) });
  } catch (error) {
    return h.propagate(error);
  }
}
export function arrange(entries) {
  let entries1 = h.collect(h.map(h.iter(entries), clean));
  return requestLib.Request.new_("servers.arrange", { entries: entries1 });
}
export function clean(entry) {
  let entry2 = h.clone(entry);
  {
    let value3;
    let folder;
    if (((value3 = entry2.folder), value3 != null) && ((folder = value3), true)) {
      folder.name = h.filter(
        h.map(
          h.take(folder.name, (v) => (folder.name = undefined)),
          (n) => uiLib.clip((h.lines(n).next() ?? "").trim(), NAME_CHARS),
        ),
        (n) => !h.is_empty(n),
      );
      folder.colour = h.and_then(
        h.take(folder.colour, (v) => (folder.colour = undefined)),
        (c) => lookLib.own_colour(c),
      );
    }
  }
  return entry2;
}
export function new_folder(servers4) {
  return { folder: {}, servers: h.collect(h.map(h.iter(servers4), h.to_owned)) };
}
export function servers(list) {
  return h.collect(h.flat_map(h.iter(list), (e) => h.map(h.iter(e.servers), h.as_str)));
}
export function find(list, id) {
  return h.find(h.iter(list), (e) =>
    h.equal(
      h.and_then(e.folder, (f) => f.id),
      id,
    ),
  );
}
export function move_to_folder(list, server, id) {
  let server5 = h.discord_server_id(server);
  if (find(list, id) == null || !h.contains(servers(list), server5)) {
    return false;
  }

  for (const item6 of h.items(h.iter(list))) {
    let entry = item6;
    h.retain(entry.servers, (s) => !h.equal(s, server5));
  }
  {
    let value7;
    let entry;
    if (
      ((value7 = h.find(h.iter(list), (e) =>
        h.equal(
          h.and_then(e.folder, (f) => f.id),
          id,
        ),
      )),
      value7 != null) &&
      ((entry = value7), true)
    ) {
      entry.servers = h.append(entry.servers, server5);
    }
  }
  h.retain(list, (e) => e.folder != null || !h.is_empty(e.servers));
  return true;
}
export function folder_of_target(target) {
  return h.filter(h.strip_prefix(target.trim(), "discord-folder:"), (id) => !h.is_empty(id));
}
export class RailEntry {
  $named(name) {
    {
      let value8;
      let folder;
      if (((value8 = this.folder), value8 != null) && ((folder = value8), true)) {
        folder.name = name;
      }
    }
    return this;
  }
  $colour(colour) {
    {
      let value9;
      let folder;
      if (((value9 = this.folder), value9 != null) && ((folder = value9), true)) {
        folder.colour = colour;
      }
    }
    return this;
  }
}
