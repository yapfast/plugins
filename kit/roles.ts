import type { Answer } from "@yapfast/sdk";
import { getStored, putStored, type Host } from "./host";
import { value } from "./replies";
import { addChoice, byName, icon, isRecord, listHeader, modeRows, removeAt } from "./choices";
import * as ui from "./ui";
export const EXCEPT = "Every role except these";
export const ONLY = "Only these roles";
export const CHOOSE = "Choose a server";
export const OPTIONS = 64;
export class Labels {
  mode = "Which roles";
  except = EXCEPT;
  only = ONLY;
  list = "Roles";
  server = "Server";
  add = "Add a role";
  empty_except = "None yet, so every role counts.";
  empty_only = "None yet. No role counts until you add one.";

  static defaults() {
    return new Labels();
  }
}

function subLine(server: string, colour?: number) {
  const hex = colour == null ? "" : "#" + colour.toString(16).padStart(6, "0");
  return server && hex ? server + " · " + hex : server || hex;
}
export class Role {
  server = "";
  server_name = "";
  id = "";
  name = "";
  colour?: number;
  icon = "";
  toJSON() {
    return { ...this, icon: this.icon || undefined };
  }
}
export class Roles {
  allow = false;
  roles: Role[] = [];
  listed(server: string, role: string) {
    return this.roles.some((r) => r.id === role && r.server === server);
  }
  covers(server: string, role: string) {
    return this.listed(server, role) === this.allow;
  }
  coversAny(server: string, roles: string[]) {
    return roles.some((id) => this.listed(server, id)) === this.allow;
  }
}
type Server = { id: string; name: string; icon: string };

export class Picker {
  labels = Labels.defaults();
  fixed?: boolean;
  roles = new Roles();
  servers: Server[] = [];
  server?: string;
  private details = new Map<string, Role[]>();
  private asked = new Set<string>();
  choosing = "";
  finding = "";
  loaded = false;
  redraw = false;
  constructor(public name = "roles") {}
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
    this.roles.allow = allow;
    return this;
  }
  onlyAtFirst() {
    this.roles.allow = true;
    return this;
  }
  withName() {
    return this.name;
  }
  covers(server: string, role: string) {
    return this.roles.covers(server, role);
  }
  coversAny(server: string, roles: string[]) {
    return this.roles.coversAny(server, roles);
  }
  load(host: Host) {
    if (this.loaded) return;
    this.loaded = true;
    const saved = getStored(host, this.name);
    if (isRecord(saved)) {
      if (typeof saved.allow === "boolean") this.roles.allow = saved.allow;
      if (Array.isArray(saved.roles)) this.roles.roles = saved.roles;
    }
    if (this.fixed != null) this.roles.allow = this.fixed;
  }

  refresh(host: Host) {
    const result = host.ask("servers.list", {}, this.name + ".servers");
    if (result) this.takeServers(result);
    if (this.server) this.askRoles(host, this.server);
  }
  chooseServer(host: Host, server: string) {
    if (!server || server === "@me") return;
    this.server = server;
    this.askRoles(host, server);
  }
  private askRoles(host: Host, server: string) {
    if (this.asked.has(server)) return;
    this.asked.add(server);
    const result = host.ask("servers.details", { server }, this.name + ".roles." + server);
    if (result) this.takeRoles(server, result);
  }
  handleResults(tag: string, answer: Answer) {
    if (tag === this.name + ".servers") return this.takeServers(answer);
    const prefix = this.name + ".roles.";
    if (!tag.startsWith(prefix)) return false;
    this.takeRoles(tag.slice(prefix.length), answer);
    return true;
  }
  private takeServers(answer: Answer) {
    const data = value(answer);
    if (!Array.isArray(data)) return false;
    this.servers = [];
    for (const item of data) {
      if (isRecord(item) && typeof item.id === "string" && typeof item.name === "string")
        this.servers.push({ id: item.id, name: item.name, icon: icon(item.icon) });
    }
    this.servers.sort(byName);
    for (const server of this.servers) {
      for (const role of this.details.get(server.id) ?? []) role.server_name = server.name;
    }
    return true;
  }
  private takeRoles(server: string, answer: Answer) {
    const data = value(answer);
    const roles: { position: number; role: Role }[] = [];
    const server_name = this.servers.find((s) => s.id === server)?.name ?? "";
    if (isRecord(data) && Array.isArray(data.roles)) {
      for (const entry of data.roles) {
        if (!isRecord(entry) || typeof entry.id !== "string" || entry.id === server) continue;
        const { id, name, position, colour } = entry;
        const role = Object.assign(new Role(), {
          id,
          server,
          server_name,
          name: typeof name === "string" ? name : id,
          colour: typeof colour === "number" && colour > 0 && Number.isInteger(colour) ? colour : undefined,
          icon: icon(entry.icon),
        });
        roles.push({ position: typeof position === "number" ? position : 0, role });
      }
    }
    roles.sort((a, b) => b.position - a.position);
    this.details.set(
      server,
      roles.map((item) => item.role),
    );
  }
  private offered() {
    const search = this.finding.trim().toLowerCase();
    const choices: { label: string; role: Role }[] = [];
    const counts = new Map<string, number>();
    for (const role of this.details.get(this.server ?? "") ?? []) {
      // Number duplicates before filtering, so the labels survive a selection.
      const count = (counts.get(role.name) ?? 0) + 1;
      counts.set(role.name, count);
      if (this.roles.listed(role.server, role.id) || !role.name.toLowerCase().includes(search)) continue;
      const label = count === 1 ? role.name : `${role.name} (${count})`;
      choices.push({ label, role });
    }
    return choices;
  }
  takeRedraw() {
    const pending = this.redraw;
    this.redraw = false;
    return pending;
  }
  rows(what: string) {
    const {
      name,
      labels,
      roles: { allow, roles },
    } = this;
    const rows = modeRows(name, labels, allow, this.fixed, what);
    rows.push(...listHeader(labels.list, roles.length, labels, allow, this.fixed != null ? what : undefined));
    for (const [i, role] of roles.entries()) {
      const server = this.servers.find((s) => s.id === role.server);
      const sub = subLine(role.server_name || server?.name || "", role.colour);
      rows.push(
        ui.row([
          ui.list_row(role.icon || server?.icon || "", role.name, sub, false, [
            ui.ghost(`${name}.remove.${i}`, "Remove"),
          ]),
        ]),
      );
    }
    if (!this.servers.length) {
      rows.push(ui.row([ui.muted("Your servers show up here once Yapfast lists them.")]));
      return rows;
    }
    const options = this.servers.slice(0, 200).map((server) => [server.name, server.icon]);
    if (this.server == null) options.unshift([CHOOSE, ""]);
    const selected = this.servers.find((s) => s.id === this.server)?.name || CHOOSE;
    rows.push(
      ui.row([ui.setting(labels.server, "", ui.picker_with_icons(name + ".server", "", options, selected))]),
    );
    if (this.server == null) return rows;
    const rolesHere = this.details.get(this.server);
    if (!rolesHere) {
      rows.push(ui.row([ui.spinner("Reading the server's roles")]));
      return rows;
    }
    if (rolesHere.length > 12)
      rows.push(ui.row([ui.input(name + ".find", "Search for a role", this.finding)]));
    const free = this.offered();
    if (!free.length) {
      const line = !rolesHere.length
        ? "This server has no roles to pick."
        : this.finding.trim()
          ? "No role matches the search."
          : "Every role of this server is listed.";
      rows.push(ui.row([ui.muted(line)]));
    } else
      addChoice(
        rows,
        labels.add,
        name,
        free.slice(0, OPTIONS).map((c) => [c.label, c.role.icon]),
        this.choosing,
        free.length - OPTIONS,
      );
    return rows;
  }

  handleInput(host: Host, id: string, value: string) {
    if (!id.startsWith(this.name + ".")) return false;
    const action = id.slice(this.name.length + 1);
    if (action === "mode" && this.fixed == null) {
      const allow = value === this.labels.only;
      if (allow === this.roles.allow) return false;
      this.roles.allow = allow;
    } else if (action === "server") {
      const server = this.servers.find((s) => s.name === value);
      if (server && server.id !== this.server) {
        this.choosing = "";
        this.finding = "";
        this.chooseServer(host, server.id);
      }
      this.redraw = !!server;
      return false;
    } else if (action === "pick") {
      this.choosing = value;
      return false;
    } else if (action === "find") {
      this.finding = value;
      this.redraw = true;
      return false;
    } else if (action === "add") {
      const free = this.offered().slice(0, OPTIONS);
      const choice = free.find((c) => c.label === this.choosing) ?? free[0];
      if (!choice) return false;
      this.roles.roles.push(Object.assign(new Role(), choice.role));
      this.choosing = "";
    } else if (!action.startsWith("remove.") || !removeAt(this.roles.roles, action.slice(7))) return false;
    putStored(host, this.name, this.roles);
    return true;
  }
}
