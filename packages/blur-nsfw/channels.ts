import type { Host } from "../../kit/host";
import type { Answer, Json } from "@yapfast/sdk";
import {
  as_str as asString,
  clone,
  equal,
  filter as filterValue,
  get as getField,
  has as hasField,
  parse as parseInteger,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { room_parts as roomParts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const SERVERS_TAG = "channels.servers";
export const OPTIONS = 64;

/** The ids a string setting holds, split as the original splits them. */
export function ids(value: string) {
  return [
    ...new Set(
      value
        .split(/[, \n]/)
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  ];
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

export type Channel = {
  /** The channel's own id: the last part of its room id. */ id: string;
  name: string;
  icon: string;
};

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
    if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return false;
    const servers = answer.ok;
    for (const server of servers) {
      if (!server || typeof server !== "object" || Array.isArray(server)) continue;
      const entry = [asString(server?.id), asString(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        this.server_names[id] = name;
        const match = filterValue(asString(server?.icon), (icon) => icon.startsWith("https://"));
        if (match != null) {
          this.server_icons[id] = match;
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
        const serverName = this.server_names[server] ?? "";
        return {
          id: channelOf(id),
          name: !serverName?.length ? `#${name}` : `#${name} · ${serverName}`,
          icon: this.server_icons[server] ?? "",
        };
      })
      .filter((value) => value != null);
  }
  named(id: string) {
    return (
      this.candidates.find((c) => c.id === id) ?? {
        id,
        name: id,
        icon: "",
      }
    );
  }
  offered(list: string, taken: string[]) {
    const find = this.finding[list]?.trim().toLowerCase() ?? "";
    const matching = this.candidates
      .filter((c) => !taken.includes(c.id))
      .filter((c) => !find?.length || c.name.toLowerCase().includes(find));
    const more = Math.max(0, matching.length - OPTIONS);
    return [matching.slice(0, OPTIONS), more] as const;
  }

  /** The list's rows under its caption: each channel with its server's icon and Remove, then a search on a long sidebar, the picker and Add. */
  rows(list: string, caption: string, description: string, empty: string, taken: string[]) {
    const title = taken.length === 0 ? caption : `${caption} · ${taken.length}`;
    const rows = [ui.row([ui.caption(title)])];
    if (description.length !== 0) {
      rows.push(ui.row([ui.muted(description)]));
    }
    if (taken.length === 0) {
      rows.push(ui.row([ui.muted(empty)]));
    }
    for (const [index, id] of taken.entries()) {
      const channel = this.named(id);
      rows.push(
        ui.row([
          ui.list_row(channel.icon, channel.name, "", false, [ui.ghost(`${list}.remove.${index}`, "Remove")]),
        ]),
      );
    }
    const [free, more] = this.offered(list, taken);
    const finding = this.finding[list] ?? "";
    if (this.candidates.length > 12) {
      rows.push(ui.row([ui.input(`${list}.find`, "Search for a channel", finding)]));
    }
    if (free.length === 0) {
      const emptyMessage = finding
        ? "Nothing matches the search."
        : this.candidates.length
          ? "Nothing more to add."
          : "Your channels load here.";
      rows.push(ui.row([ui.muted(emptyMessage)]));
    } else {
      const options = free.map((c) => [c.name, c.icon]);
      const chosen =
        clone(filterValue(this.choosing[list], (chosen) => free.some((c) => equal(c.name, chosen)))) ??
        clone(free[0].name);
      rows.push(
        ui.row([
          ui.setting_with("Add a channel", "", [
            ui.picker_with_icons(`${list}.pick`, "", options, chosen),
            ui.small(ui.secondary(`${list}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows.push(ui.row([ui.muted(`${more} more: search to find them.`)]));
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
    } else if (rest === "find") {
      this.finding[list] = value;
      this.redraw = true;
      return;
    } else if (rest === "add") {
      const chosen = this.choosing[list];
      const choice = this.offered(list, taken);
      const free = choice[0];
      const parsedValue = free.find((c) => equal(c.name, chosen)) ?? free?.[0];
      if (parsedValue == null) return;
      const pick = parsedValue.id;
      const out = [...taken];
      out.push(pick);
      return out;
    } else {
      const suffix = stripPrefix(rest, "remove.");
      if (suffix == null) return;
      const index = parseInteger(suffix);
      if (index == null) return;
      if (index >= taken.length) return;
      const out = [...taken];
      if (index >= 0) out.splice(index, 1);
      return out;
    }
  }

  /** Whether a search changed, so the page wants drawing again. */
  takeRedraw() {
    const redraw = this.redraw;
    this.redraw = false;
    return redraw;
  }
}
