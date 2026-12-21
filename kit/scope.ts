import { room_parts } from "./text";
import type { Answer } from "@yapfast/sdk";
import { getStored, putStored, type Host } from "./host";
import { value } from "./replies";
import { addChoice, byName, icon, isRecord, listHeader, modeRows, removeAt } from "./choices";
import * as ui from "./ui";
export const EXCEPT = "Everywhere except these";
export const ONLY = "Only in these";
export const OPTIONS = 64;
export const SERVERS_TAG = "scope.servers";
export class Labels {
  mode = "Where it works";
  except = EXCEPT;
  only = ONLY;
  servers = "Servers";
  channels = "Channels and DMs";
  empty_except = "None yet, so it works in all of them.";
  empty_only = "None yet. It works nowhere until you add one.";

  static defaults() {
    return new Labels();
  }
}

type List = "servers" | "channels";
export class Named {
  constructor(
    public id = "",
    public name = "",
    public icon = "",
  ) {}
  toJSON() {
    return { id: this.id, name: this.name, icon: this.icon || undefined };
  }
}
export class Scope {
  allow = false;
  servers: Named[] = [];
  channels: Named[] = [];
  covers(room: string) {
    const server = room_parts(room)?.[0];
    const listed =
      this.channels.some((channel) => channel.id === room) ||
      (server != null && server !== "@me" && this.servers.some((s) => s.id === server));
    return listed === this.allow;
  }
  listMut(list: string) {
    if (list === "servers" || list === "channels") return this[list];
  }
  list(list: string) {
    return list === "servers" ? this.servers : this.channels;
  }
}

export class Picker {
  private servers = new Map<string, Named>();
  private candidates: Record<List, Named[]> = { servers: [], channels: [] };
  private rooms: unknown[] = [];
  private choosing = { servers: "", channels: "" };
  private finding = { servers: "", channels: "" };
  scope = new Scope();
  loaded = false;
  redraw = false;
  labels = Labels.defaults();
  fixed?: boolean;
  constructor(public name = "scope") {}
  static defaults() {
    return new Picker();
  }
  static named(name: string) {
    return new Picker(name);
  }
  withLabels(labels: Labels) {
    this.labels = labels;
    return this;
  }
  withFixed(allow: boolean) {
    this.fixed = allow;
    this.scope.allow = allow;
    return this;
  }
  withName() {
    return this.name;
  }
  serversTag() {
    return this.name + ".servers";
  }
  handleResults(tag: string, answer: Answer) {
    if (tag === this.serversTag()) return this.serversAnswered(answer);
    if (tag !== this.name + ".rooms") return false;
    const rooms = value(answer);
    if (!Array.isArray(rooms)) return false;
    this.rooms = rooms;
    this.build();
    return true;
  }

  load(host: Host) {
    if (this.loaded) return;
    this.loaded = true;
    const saved = getStored(host, this.name);
    if (isRecord(saved)) {
      if (typeof saved.allow === "boolean") this.scope.allow = saved.allow;
      if (Array.isArray(saved.servers)) this.scope.servers = saved.servers;
      if (Array.isArray(saved.channels)) this.scope.channels = saved.channels;
    }
    if (this.fixed != null) this.scope.allow = this.fixed;
  }

  refresh(host: Host) {
    const reply = host.ask("rooms.list", { limit: 400 }, this.name + ".rooms");
    const rooms = reply && value(reply);
    this.rooms = Array.isArray(rooms) ? rooms : [];
    const servers = host.ask("servers.list", {}, this.serversTag());
    if (!servers || !this.serversAnswered(servers)) this.build();
  }

  private build() {
    const servers = Array.from(this.servers.values()).sort(byName);
    const unnamed = new Set<string>();
    const channels: Named[] = [];
    const dms: Named[] = [];
    for (const room of this.rooms) {
      if (!isRecord(room) || typeof room.id !== "string" || !room.id) continue;
      const name = typeof room.name === "string" ? room.name : "";
      if (room.dm === true) {
        dms.push(new Named(room.id, name));
        continue;
      }
      if (typeof room.server !== "string") continue;
      const server = this.servers.get(room.server);
      if (!server && !unnamed.has(room.server)) {
        servers.push(new Named(room.server, "Server with #" + name));
        unnamed.add(room.server);
      }
      const label = server?.name ? "#" + name + " · " + server.name : "#" + name;
      channels.push(new Named(room.id, label, server?.icon));
    }
    this.candidates = { servers, channels: channels.concat(dms) };
  }

  serversAnswered(answer: Answer) {
    const data = value(answer);
    if (!Array.isArray(data)) return false;
    for (const server of data) {
      if (!isRecord(server) || typeof server.id !== "string" || typeof server.name !== "string") continue;
      const picture = icon(server.icon) || this.servers.get(server.id)?.icon;
      this.servers.set(server.id, new Named(server.id, server.name, picture));
    }
    this.build();
    return true;
  }
  server(id: string) {
    return this.servers.get(id);
  }
  candidate(list: string, id: string) {
    if (list !== "servers" && list !== "channels") return;
    const found = this.candidates[list].find((c) => c.id === id);
    if (found) return new Named(found.id, found.name, found.icon);
  }

  private offered(list: List) {
    const search = this.finding[list].trim().toLowerCase();
    const taken = new Set(this.scope[list].map((item) => item.id));
    return this.candidates[list].filter((c) => !taken.has(c.id) && c.name.toLowerCase().includes(search));
  }
  takeRedraw() {
    const pending = this.redraw;
    this.redraw = false;
    return pending;
  }
  rows(what: string) {
    const { name, labels, scope } = this;
    const rows = modeRows(name, labels, scope.allow, this.fixed, what);
    for (const list of ["servers", "channels"] as const) {
      const singular = list === "servers" ? "a server" : "a channel or DM";
      const entries = scope[list];
      if (rows.length) rows.push(ui.row([ui.divider()]));
      rows.push(...listHeader(labels[list], entries.length, labels, scope.allow));
      for (const [index, entry] of entries.entries()) {
        const button = ui.ghost(`${name}.remove.${list}.${index}`, "Remove");
        rows.push(ui.row([ui.list_row(entry.icon, entry.name, "", list === "servers", [button])]));
      }
      const free = this.offered(list);
      const search = this.finding[list];
      if (this.candidates[list].length > 12)
        rows.push(ui.row([ui.input(name + ".find." + list, "Search for " + singular, search)]));
      if (free.length)
        addChoice(
          rows,
          "Add " + singular,
          name,
          free.slice(0, OPTIONS).map((c) => [c.name, c.icon]),
          this.choosing[list],
          free.length - OPTIONS,
          "." + list,
        );
      else rows.push(ui.row([ui.muted(search ? "Nothing matches the search." : "Nothing more to add.")]));
    }
    return rows;
  }

  handleInput(host: Host, id: string, value: string) {
    if (!id.startsWith(this.name + ".")) return false;
    const rest = id.slice(this.name.length + 1);
    if (rest === "mode" || rest === "mode.block" || rest === "mode.allow") {
      if (this.fixed != null) return false;
      this.scope.allow = rest === "mode" ? value === this.labels.only : rest === "mode.allow";
    } else {
      const [action, list, index] = rest.split(".");
      if (list !== "servers" && list !== "channels") return false;
      if (action === "pick") {
        this.choosing[list] = value;
        return false;
      }
      if (action === "find") {
        this.finding[list] = value;
        this.redraw = true;
        return false;
      }
      if (action === "add") {
        const free = this.offered(list).slice(0, OPTIONS);
        const choice = free.find((c) => c.name === this.choosing[list]) ?? free[0];
        if (!choice) return false;
        this.scope[list].push(new Named(choice.id, choice.name, choice.icon));
      } else if (action !== "remove" || !removeAt(this.scope[list], index)) return false;
    }
    putStored(host, this.name, this.scope);
    return true;
  }
}
