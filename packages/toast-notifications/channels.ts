import type { Host } from "../../kit/host";
import type { Answer, Json } from "@yapfast/sdk";
import * as h from "../../kit/helpers";
import { room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SERVERS_TAG = "channels.servers";
export const OPTIONS = 64;

/** The ids a string setting holds, split as the original splits them. */
export function ids(value: string) {
  let out = [];
  for (const item of h.items(
    h.filter(h.map(h.split(value, [",", " ", "\n"]), h.trim), (id) => !h.is_empty(id)),
  )) {
    const id = item;
    if (!h.any(h.iter(out), (known) => h.equal(known, id))) {
      out = h.append(out, id);
    }
  }
  return out;
}

/** A room id's channel part (`discord:1:2` is `2`). */
export function channelOf(room: string) {
  return h.map(room_parts(room), (item) => item[1]) ?? room;
}

/** Writes a list back into its setting. */
export function store(host: Host, key: string, nextIds: string[]) {
  host.ask(
    "settings.set",
    {
      key,
      value: nextIds.join(", "),
    },
    "channels.set",
  );
}

export class Channel {
  /** The channel's own id: the last part of its room id. */
  id = "";
  name = "";
  icon = "";
}

export class Channels {
  rooms: Json[] = [];
  server_names: Record<string, string> = Object.create(null);
  server_icons: Record<string, string> = Object.create(null);
  candidates: Channel[] = [];
  choosing: Record<string, string> = Object.create(null);
  finding: Record<string, string> = Object.create(null);
  redraw = false;

  /** Asks for the sidebar's channels and the servers' names. */
  refresh(host: Host) {
    const askResult = host.ask(
      "rooms.list",
      {
        limit: 400,
      },
      "channels.rooms",
    );
    if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
      const rooms = askResult.ok;
      this.rooms = rooms;
    }
    const answer = host.ask("servers.list", {}, SERVERS_TAG);
    if (answer != null) {
      this.serversAnswered(answer);
    }
    this.build();
  }

  /** `servers.list`'s answer: only rebuilds; asking again from here would ask for ever. */
  serversAnswered(answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return false;
    const servers = answer.ok;
    for (const server of h.items(servers)) {
      const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        h.insert(this.server_names, id, name);
        const filterResult = h.filter(h.as_str(server?.icon), (icon) => h.starts_with(icon, "https://"));
        if (filterResult != null) {
          const icon = filterResult;
          h.insert(this.server_icons, id, icon);
        }
      }
    }
    this.build();
    return true;
  }

  build() {
    try {
      this.candidates = h.collect(
        h.filter_map(
          h.filter(h.iter(this.rooms), (room) => h.get(room, "dm") !== true),
          (room) => {
            try {
              const id = h.requireValue(h.as_str(h.get(room, "id")));
              const server = h.requireValue(h.as_str(h.get(room, "server")));
              const name = h.as_str(h.get(room, "name")) ?? "";
              const serverName = h.clone(h.get(this.server_names, server)) ?? "";
              return Object.assign(new Channel(), {
                id: channelOf(id),
                name: h.is_empty(serverName) ? `#${name}` : `#${name} · ${serverName}`,
                icon: h.clone(h.get(this.server_icons, server)) ?? "",
              });
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }

  named(id: string) {
    return (
      h.clone(this.candidates.find((c) => c.id === id)) ??
      Object.assign(new Channel(), {
        id,
        name: id,
        icon: "",
      })
    );
  }

  offered(list: string, taken: string[]) {
    const find = h.map(h.get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "";
    const matching = h.collect(
      h.filter(
        h.filter(h.iter(this.candidates), (c) => !h.contains(taken, c.id)),
        (c) => h.is_empty(find) || h.contains(c.name.toLowerCase(), find),
      ),
    );
    const more = h.saturating_sub(matching.length, OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more] as const;
  }

  /** The list's rows under its caption: each channel with its server's icon and Remove, then a search on a long sidebar, the picker and Add. */
  rows(list: string, caption: string, description: string, empty: string, taken: string[]) {
    const title = taken.length === 0 ? caption : `${caption} · ${taken.length}`;
    let rows = [uiLib.row([uiLib.caption(title)])];
    if (description.length !== 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(description)]));
    }
    if (taken.length === 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(empty)]));
    }
    for (const item of h.items(h.enumerate(h.iter(taken)))) {
      const [index, id] = item;
      const channel = this.named(id);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(channel.icon, channel.name, "", false, [
            uiLib.ghost(`${list}.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    const offeredResult = this.offered(list, taken);
    const [free, more] = offeredResult;
    const finding = h.clone(h.get(this.finding, list)) ?? "";
    if (this.candidates.length > 12) {
      rows = h.append(rows, uiLib.row([uiLib.input(`${list}.find`, "Search for a channel", finding)]));
    }
    if (free.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (!h.is_empty(finding)) return "Nothing matches the search.";
              if (this.candidates.length === 0) return "Your channels load here.";
              return "Nothing more to add.";
            })(),
          ),
        ]),
      );
    } else {
      const options = free.map((c) => [h.clone(c.name), h.clone(c.icon)]);
      const chosen = h.otherwise(
        h.clone(h.filter(h.get(this.choosing, list), (chosen) => free.some((c) => h.equal(c.name, chosen)))),
        () => h.clone(free[0].name),
      );
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Add a channel", "", [
            uiLib.picker_with_icons(`${list}.pick`, "", options, chosen),
            uiLib.small(uiLib.secondary(`${list}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
      }
    }
    return rows;
  }

  handleInput(list: string, id: string, value: string, taken: string[]) {
    try {
      const rest = h.requireValue(h.strip_prefix(h.requireValue(h.strip_prefix(id, list)), "."));
      if (rest === "pick") {
        h.insert(this.choosing, list, value);
        return;
      } else if (rest === "find") {
        h.insert(this.finding, list, value);
        this.redraw = true;
        return;
      } else if (rest === "add") {
        const chosen = h.clone(h.get(this.choosing, list));
        const offeredResult = this.offered(list, taken);
        const free = offeredResult[0];
        const pick = h.clone(h.requireValue(free.find((c) => h.equal(c.name, chosen)) ?? h.first(free)).id);
        let out = h.clone(taken);
        out = h.append(out, pick);
        return out;
      } else {
        const index = h.requireValue(h.ok(h.parse(h.requireValue(h.strip_prefix(rest, "remove.")))));
        return index < taken.length
          ? (() => {
              const out = h.clone(taken);
              h.remove(out, index);
              return out;
            })()
          : undefined;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Whether a search changed, so the page wants drawing again. */
  takeRedraw() {
    return h.take(this.redraw, (next) => (this.redraw = next));
  }
}
