import type { Host } from "../../kit/host";
import type { Answer, Json } from "@yapfast/sdk";
import {
  asString,
  clone,
  contains,
  getField,
  hasField,
  isEmpty,
  parseInteger,
  split as splitText,
  stripPrefix,
  trim,
} from "../../kit/helpers";
import { roomParts } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SERVERS_TAG = "channels.servers";
export const OPTIONS = 64;

/** The ids a string setting holds, split as the original splits them. */
export function ids(value: string) {
  const out: string[] = [];
  for (const id of splitText(value, [",", " ", "\n"])
    .map(trim)
    .filter((id) => id.length !== 0)) {
    if (!out.some((known) => known === id)) {
      out.push(id);
    }
  }
  return out;
}

/** A room id's channel part (`discord:1:2` is `2`). */
export function channelOf(room: string) {
  return roomParts(room)?.[1] ?? room;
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
    const reply = host.ask(
      "rooms.list",
      {
        limit: 400,
      },
      "channels.rooms",
    );
    if (reply != null && hasField(reply, "ok") && Array.isArray(reply.ok)) {
      const rooms = reply.ok;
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
    if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return false;
    const servers = answer.ok;
    for (const server of servers) {
      if (!server || typeof server !== "object" || Array.isArray(server)) continue;
      const entry = [asString(server?.id), asString(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        this.server_names[id] = name;
        const matchedIcon = asString(server?.icon);
        const icon = matchedIcon != null && matchedIcon.startsWith("https://") ? matchedIcon : undefined;
        if (icon != null) {
          this.server_icons[id] = icon;
        }
      }
    }
    this.build();
    return true;
  }
  build() {
    this.candidates = this.rooms
      .filter((room) => getField(room, "dm") !== true)
      .map((room) => {
        const id = asString(getField(room, "id"));
        if (id == null) return;
        const server = asString(getField(room, "server"));
        if (server == null) return;
        const name = asString(getField(room, "name")) ?? "";
        const serverName = clone(getField(this.server_names, server)) ?? "";
        return Object.assign(new Channel(), {
          id: channelOf(id),
          name: isEmpty(serverName) ? `#${name}` : `#${name} · ${serverName}`,
          icon: clone(getField(this.server_icons, server)) ?? "",
        });
      })
      .filter((item) => item != null);
  }
  named(id: string) {
    return (
      clone(this.candidates.find((c) => c.id === id)) ??
      Object.assign(new Channel(), {
        id,
        name: id,
        icon: "",
      })
    );
  }
  offered(list: string, taken: string[]) {
    const find = getField(this.finding, list)?.trim().toLowerCase() ?? "";
    const matching = this.candidates
      .filter((c) => !taken.includes(c.id))
      .filter((c) => isEmpty(find) || contains(c.name.toLowerCase(), find));
    const more = Math.max(0, matching.length - OPTIONS);
    return [matching.slice(0, OPTIONS), more] as const;
  }

  /** The list's rows under its caption: each channel with its server's icon and Remove, then a search on a long sidebar, the picker and Add. */
  rows(list: string, caption: string, description: string, empty: string, taken: string[]) {
    const title = taken.length === 0 ? caption : `${caption} · ${taken.length}`;
    const rows = [uiLib.row([uiLib.caption(title)])];
    if (description.length !== 0) {
      rows.push(uiLib.row([uiLib.muted(description)]));
    }
    if (taken.length === 0) {
      rows.push(uiLib.row([uiLib.muted(empty)]));
    }
    for (const [index, id] of taken.entries()) {
      const channel = this.named(id);
      rows.push(
        uiLib.row([
          uiLib.listRow(channel.icon, channel.name, "", false, [
            uiLib.ghost(`${list}.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    const [free, more] = this.offered(list, taken);
    const finding = clone(getField(this.finding, list)) ?? "";
    if (this.candidates.length > 12) {
      rows.push(uiLib.row([uiLib.input(`${list}.find`, "Search for a channel", finding)]));
    }
    if (free.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.muted(
            (() => {
              if (!isEmpty(finding)) return "Nothing matches the search.";
              if (this.candidates.length === 0) return "Your channels load here.";
              return "Nothing more to add.";
            })(),
          ),
        ]),
      );
    } else {
      const options = free.map((c) => [c.name, c.icon]);
      const matchedChosen = getField(this.choosing, list);
      const chosen =
        clone(
          matchedChosen != null && free.some((c) => c.name === matchedChosen) ? matchedChosen : undefined,
        ) ?? free[0].name;
      rows.push(
        uiLib.row([
          uiLib.settingWith("Add a channel", "", [
            uiLib.pickerWithIcons(`${list}.pick`, "", options, chosen),
            uiLib.small(uiLib.secondary(`${list}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows.push(uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
      }
    }
    return rows;
  }
  handleInput(list: string, id: string, value: string, taken: string[]) {
    const suffix = stripPrefix(id, list);
    if (suffix == null) return;
    const rest = stripPrefix(suffix, ".");
    if (rest == null) return;
    if (rest === "pick") {
      this.choosing[list] = value;
      return;
    }
    if (rest === "find") {
      this.finding[list] = value;
      this.redraw = true;
      return;
    }
    if (rest === "add") {
      const chosen = clone(getField(this.choosing, list));
      const offeredResult = this.offered(list, taken);
      const free = offeredResult[0];
      const value1 = free.find((c) => c.name === chosen) ?? free[0];
      if (value1 == null) return;
      const pick = value1.id;
      let out = clone(taken);
      out.push(pick);
      return out;
    } else {
      const suffix1 = stripPrefix(rest, "remove.");
      if (suffix1 == null) return;
      const index = parseInteger(suffix1);
      if (index == null) return;
      return index < taken.length
        ? (() => {
            const out = clone(taken);
            out.splice(index, 1);
            return out;
          })()
        : undefined;
    }
  }

  /** Whether a search changed, so the page wants drawing again. */
  takeRedraw() {
    const previousRedraw = this.redraw;
    this.redraw = false;
    return previousRedraw;
  }
}
