import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, putStored } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, MemberRequest, redecorate } from "../../kit/index";
import { MemberBadge } from "../../kit/look";
import { Role, bare, hex, rolesOf } from "./roles";
import { role_target, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const FRESH_MS = 10 * 60_000;
export const IN_FLIGHT = 2;
export const KNOWN = 4000;

/** The roles someone has, highest first, from what is known of them and the server's roles: their ids when the member list said, else their names. */
export function held(known: Known, table: Role[]) {
  if (known.ids.length !== 0)
    return h.collect(h.clone(h.filter(h.iter(table), (role) => h.contains(known.ids, role.id))));
  return known.names.map((name) =>
    h.otherwise(h.clone(table.find((role) => h.equal(role.name, name))), () =>
      Object.assign(new Role(), {
        name,
      }),
    ),
  );
}

/** The badges for someone: `server` and `person` bare ids, `held` their roles highest first, `listed` the roles of the server's list. */
export function badges(
  look: Look,
  server: string,
  person: string,
  nextHeld: Role[],
  owner: boolean,
  listed: Named[],
) {
  const inList = (role: { id: string; name: string }) =>
    listed.some((named) => named.id === role.id || (named.id.length === 0 && named.name === role.name));
  const kept = nextHeld.filter((role) => {
    if (look.mode === "only") return inList(role);
    return !inList(role);
  });
  let chosen;
  const asStrResult = look.which;
  if (asStrResult === "all") {
    chosen = h.collect(h.iter(kept).take(3));
  } else if (asStrResult === "top_coloured") {
    chosen = h.collect(h.optional(kept.find((role) => role.colour != null)));
  } else {
    chosen = h.collect(h.optional(h.first(kept)));
  }
  const make = (name: string, colour: number | undefined, tooltip: string) => {
    const nextColour = h.map(
      h.filter(colour, (item) => look.dot),
      hex,
    );
    const text = look.name || nextColour == null ? uiLib.clip(name, 24) : "\u{25cf}";
    const tone = look.tone === "colour" ? "muted" : look.tone;
    return !h.is_empty(text.trim())
      ? Object.assign(new Shown(), {
          text,
          tone,
          colour: nextColour,
          tooltip,
        })
      : undefined;
  };
  let out: Shown[] = [];
  if (look.owner && owner) {
    const colour = h.and_then(h.first(chosen), (role) => role.colour);
    out = h.extended(out, make("Owner", colour, "Owns this server"));
  }
  for (const item of h.items(chosen)) {
    const role = item;
    let tooltip;
    const nextColour = role.colour;
    if (nextColour != null) {
      tooltip = `${role.name} · role, ${hex(nextColour)}`;
    } else {
      tooltip = `${role.name} · role`;
    }
    out = h.extended(out, make(role.name, role.colour, tooltip));
  }
  if (chosen.length === 0 && nextHeld.length === 0 && look.everyone && !(look.owner && owner)) {
    out = h.extended(out, make("@everyone", undefined, "No role of their own"));
  }
  const id = Object.assign(new Shown(), {
    text: person,
    tone: "muted",
    colour: undefined,
    tooltip: "User ID",
  });
  const idFits = person.length !== 0 && h.chars(person).count() <= 24;
  const nextAsStrResult = look.user_id;
  if (nextAsStrResult === "before" && idFits) {
    h.insert(out, 0, id);
  } else if (nextAsStrResult === "after" && idFits) {
    h.truncate(out, 2);
    out.push(id);
  }
  h.truncate(out, 3);
  return out;
}

export class Known {
  /** Their roles by id, from the member list. */
  ids: string[] = [];

  /** Their roles by name, highest first, from their profile. */
  names: string[] = [];
  owner = false;
  bot = false;
}

export class Named {
  id = "";
  name = "";
}

export class Look {
  which = "";
  name = false;
  dot = false;
  tone = "";
  owner = false;
  everyone = false;
  user_id = "";

  /** `hide` the listed roles, or show `only` them. */
  mode = "";

  static defaults() {
    return Object.assign(new Look(), {
      which: "top",
      name: true,
      dot: true,
      tone: "muted",
      owner: false,
      everyone: false,
      user_id: "off",
      mode: "hide",
    });
  }
}

export class Shown {
  text = "";
  tone = "";

  /** `#rrggbb`: the words in the role's colour, when Use Role Color is on. */
  colour: string | undefined = undefined;
  tooltip = "";
}

export class RolesInChat {
  host = new Host();
  roles: Record<string, [number, Role[]]> = Object.create(null);
  asked_roles: string[] = [];
  known: Record<string, Known> = Object.create(null);
  order: [string, string][] = [];

  /** Profiles to read, and those being read. */
  queue: [string, string][] = [];
  reading: [string, string][] = [];
  tried: [string, string][] = [];
  servers: [string, string][] = [];

  /** The server list was asked for; a failed answer is not asked again until the next room opens. */
  asked_servers = false;

  /** Each server's icon, by id, from the same list. */
  server_icons: Record<string, string> = Object.create(null);

  /** The page's picks: a server, and a role of it. */
  page_server = "";
  page_role = "";
  page_off = "";

  /** A role menu's toggle, waiting for its server's roles. */
  toggling: [string, string] | undefined = undefined;

  /** The server of the open conversation, as `room_selected` said (none in a DM). */
  open_server: string | undefined = undefined;

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  withLook() {
    return Object.assign(new Look(), {
      which: this.host.string("which"),
      name: this.host.boolean("name"),
      dot: this.host.boolean("dot"),
      tone: this.host.string("tone"),
      owner: this.host.boolean("owner"),
      everyone: this.host.boolean("everyone"),
      user_id: this.host.string("user_id"),
      mode: this.host.string("mode"),
    });
  }

  lists() {
    return getStored(this.host, "lists") ?? Object.create(null);
  }

  off() {
    return getStored(this.host, "off") ?? [];
  }

  table(server: string) {
    return h.map(h.get(this.roles, server), (item) => item[1]);
  }

  /** Asks for a server's roles unless they're fresh or being read. */
  wantRoles(server: string) {
    const now = appNowMs();
    const fresh = h.is_some_and(h.get(this.roles, server), (item) => {
      const at = item[0];
      return now === 0 || h.saturating_sub(now, at) < FRESH_MS;
    });
    if (fresh || !h.insert(this.asked_roles, server)) return;
    this.ask(
      "servers.details",
      {
        server,
      },
      `details:${server}`,
    );
  }

  learn(server: string, person: string, edit: (known: Known) => void) {
    const key = [server, person];
    const before = h.clone(h.get(this.known, key));
    if (before == null) {
      h.push_back(this.order, h.clone(key));
      while (this.order.length > KNOWN) {
        const old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.known, old);
        }
      }
    }
    const entry = h.entry(this.known, key).orInsertWith(() => new Known());
    edit(entry);
    return !h.equal(before, entry);
  }

  /** The open member list, read again: true when someone's roles changed. */
  readMembers(server: string) {
    const askResult = this.host.ask("people.members", {}, "members");
    if (!(askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok))) return false;
    const members = askResult.ok;
    let changed = false;
    for (const member of h.items(members)) {
      const entry = h.as_str(member?.id) ?? h.as_str(member?.person);
      if (entry == null) continue;
      const id = entry;
      const ids = h.collect(
        h.map(h.filter_map(h.iter(h.as_array(member?.roles)), h.as_str), (nextId) => bare(nextId)),
      );
      const bot = h.as_bool(member?.bot) ?? false;
      changed =
        this.learn(server, bare(id), (known: Known) => {
          known.ids = ids;
          known.bot = bot;
        }) || changed;
    }
    return changed;
  }

  roomOpened(server: string | undefined) {
    if (server == null) return;
    this.wantRoles(server);
    if (this.readMembers(server)) {
      redecorate();
    }
  }

  /** Reads the next profiles in the queue, a few at a time. */
  pump() {
    while (this.reading.length < IN_FLIGHT) {
      const popFrontResult = h.pop_front(this.queue);
      if (popFrontResult == null) return;
      const [server, person] = popFrontResult;
      h.insert(this.reading, [h.clone(server), h.clone(person)]);
      this.ask(
        "people.profile",
        {
          person,
          server,
        },
        `profile:${server}:${person}`,
      );
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      {
        const server = h.strip_prefix(tag, "details:");
        if (server != null) {
          h.remove(this.asked_roles, server);
          let roles;
          if (h.has(answer, "ok")) {
            const details = answer.ok;
            roles = rolesOf(details);
          } else {
            roles = [];
          }
          h.insert(this.roles, server, [appNowMs(), roles]);
          redecorate();
          if (this.page_server === server) {
            this.drawPage();
          }
          const cloneResult = h.clone(this.toggling);
          if (cloneResult != null) {
            const [waiting, role] = cloneResult;
            if (h.equal(waiting, server)) {
              this.toggling = undefined;
              this.toggle(server, role);
            }
          }
          return;
        }
      }
      const rest = h.strip_prefix(tag, "profile:");
      if (rest != null) {
        const splitOnceResult = h.split_once(rest, ":");
        if (splitOnceResult == null) return;
        const [server, person] = splitOnceResult;
        const key = [server, person];
        h.remove(this.reading, key);
        if (h.has(answer, "ok")) {
          const profile = answer.ok;
          const names = h.collect(h.filter_map(h.iter(h.as_array(h.get(profile, "role_names"))), h.as_str));
          if (
            this.learn(server, person, (known: Known) => {
              if (known.ids.length === 0) {
                known.names = names;
              }
            })
          ) {
            redecorate();
          }
        }
        this.pump();
        return;
      }
      if (tag === "servers") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const servers = answer.ok;
          for (const item of h.items(servers)) {
            const server = item;
            const entry = [
              h.as_str(server?.id),
              h.filter(h.as_str(server?.icon), (icon) => h.starts_with(icon, "https://")),
            ] as const;
            if (entry[0] != null && entry[1] != null) {
              const [id, icon] = entry;
              h.insert(this.server_icons, bare(id), icon);
            }
          }
          this.servers = h.collect(
            h.filter_map(h.iter(servers), (server) => {
              try {
                return [
                  bare(h.requireValue(h.as_str(h.get(server, "id")))),
                  h.requireValue(h.as_str(h.get(server, "name"))),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
        }
        this.drawPage();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  serverName(server: string) {
    return h.otherwise(
      h.map(
        this.servers.find((item) => {
          const id = item[0];
          return id === server;
        }),
        (item) => {
          const name = item[1];
          return h.clone(name);
        },
      ),
      () => `Server ${server}`,
    );
  }

  /** Lists or takes a role off its server's list, from its menu. */
  toggle(server: string, role: string) {
    const name = h.map(
      h.and_then(this.table(server), (roles) => h.find(h.iter(roles), (r) => h.equal(r.id, role))),
      (r) => h.clone(r.name),
    );
    if (name == null) {
      uiLib.toast("Couldn't find the role: it isn't in its server any more");
      return;
    }
    const lists = this.lists();
    let list = h.entry(lists, server).orDefault();
    let listed;
    const at = h.position(h.iter(list), (named) => h.equal(named.id, role));
    if (at != null) {
      h.remove(list, at);
      listed = false;
    } else {
      list = h.append(
        list,
        Object.assign(new Named(), {
          id: role,
          name: h.clone(name),
        }),
      );
      listed = true;
    }
    h.retain(lists, (item, nextList) => !h.is_empty(nextList));
    putStored(this.host, "lists", lists);
    const only = this.host.string("mode") === "only";
    const shown = listed === only;
    uiLib.toast(`${name} is ${shown ? "shown" : "hidden"} in chat now`);
    redecorate();
    this.drawPage();
  }

  /** The server of the open conversation, as `room_selected` said. */
  selectedServer() {
    return h.clone(this.open_server);
  }

  drawPage() {
    if (this.servers.length === 0 && !this.asked_servers) {
      this.asked_servers = true;
      this.ask("servers.list", {}, "servers");
    }
    const only = this.host.string("mode") === "only";
    const lists = this.lists();
    let listed = [];
    for (const item of h.items(lists)) {
      const [server, list] = item;
      for (const nextItem of h.items(h.enumerate(h.iter(list)))) {
        const [index, named] = nextItem;
        listed = h.append(listed, [h.clone(server), index, h.clone(named)]);
      }
    }
    h.sort_by(listed, (a, b) =>
      h.cmp([this.serverName(a[0]), a[2].name], [this.serverName(b[0]), b[2].name]),
    );
    const title = only ? "Roles shown" : "Roles hidden";
    const caption = h.is_empty(listed) ? title : `${title} · ${h.len(listed)}`;
    let rolesRows = [
      uiLib.row([
        uiLib.muted(
          only
            ? "Only these roles are shown, per server; a server with none listed shows none."
            : "These roles are never shown. Right-click a role on a profile to hide or show it.",
        ),
      ]),
    ];
    if (h.is_empty(listed)) {
      rolesRows = h.append(
        rolesRows,
        uiLib.row([
          uiLib.empty_state("inbox", "No roles listed yet", "Pick a server and one of its roles below."),
        ]),
      );
    } else {
      for (const item of h.items(h.iter(listed).take(60))) {
        const server = item[0];
        const index = item[1];
        const named = item[2];
        const icon = h.clone(h.get(this.server_icons, server)) ?? "";
        rolesRows = h.append(
          rolesRows,
          uiLib.row([
            uiLib.list_row(icon, named.name, this.serverName(server), false, [
              uiLib.ghost(`remove.${server}.${index}`, "Remove"),
            ]),
          ]),
        );
      }
    }
    const serverOptions = h.collect(
      h.map(h.iter(this.servers).take(64), (item) => {
        const [id, name] = item;
        return [uiLib.clip(name, 60), h.clone(h.get(this.server_icons, id)) ?? ""];
      }),
    );
    const serverLabels = serverOptions.map((item) => {
      const name = item[0];
      return h.clone(name);
    });
    if (serverLabels.length === 0) {
      rolesRows = h.append(
        rolesRows,
        uiLib.row([uiLib.muted("Your servers appear here once Yapfast has listed them.")]),
      );
    } else {
      let entry;
      let id;
      if (
        this.page_server.length === 0 &&
        ((entry = h.first(this.servers)), entry != null) &&
        ((id = entry[0]), true)
      ) {
        this.page_server = h.clone(id);
      }
      const chosenServer = uiLib.clip(this.serverName(this.page_server), 60);
      rolesRows = h.append(
        rolesRows,
        uiLib.row([
          uiLib.setting(
            "Add a role from",
            "",
            uiLib.picker_with_icons("pick-server", "", serverOptions, chosenServer),
          ),
        ]),
      );
      const server = this.page_server;
      const roles = h.clone(this.table(server));
      if (roles != null && !h.is_empty(roles)) {
        const names = h.collect(h.map(h.iter(roles).take(64), (role) => uiLib.clip(role.name, 60)));
        if (!h.contains(names, this.page_role)) {
          this.page_role = h.clone(names[0]);
        }
        const refs = h.collect(h.map(h.iter(names), h.as_str));
        rolesRows = h.append(
          rolesRows,
          uiLib.row([
            uiLib.setting_with("Role", "", [
              uiLib.dropdown("pick-role", "", refs, this.page_role),
              uiLib.small(uiLib.secondary("add-role", "Add")),
            ]),
          ]),
        );
      } else if (roles != null) {
        rolesRows = h.append(rolesRows, uiLib.row([uiLib.muted("This server has no roles of its own.")]));
      } else {
        this.wantRoles(server);
        rolesRows = h.append(rolesRows, uiLib.row([uiLib.spinner("Reading its roles")]));
      }
    }
    const off = this.off();
    const offCaption = h.is_empty(off)
      ? "Servers it stays off in"
      : `Servers it stays off in · ${h.len(off)}`;
    let offRows = [uiLib.row([uiLib.muted("No roles are shown in these servers at all.")])];
    for (const item of h.items(h.enumerate(h.iter(off)))) {
      const [index, named] = item;
      const icon = h.clone(h.get(this.server_icons, named.id)) ?? "";
      offRows = h.append(
        offRows,
        uiLib.row([
          uiLib.list_row(icon, named.name, "", false, [uiLib.ghost(`remove-off.${index}`, "Remove")]),
        ]),
      );
    }
    if (serverLabels.length !== 0) {
      const chosen = h.contains(serverLabels, this.page_off) ? this.page_off : h.clone(serverLabels[0]);
      offRows = h.append(
        offRows,
        uiLib.row([
          uiLib.setting_with("Add a server", "", [
            uiLib.picker_with_icons("pick-off", "", serverOptions, chosen),
            uiLib.small(uiLib.secondary("add-off", "Add")),
          ]),
        ]),
      );
    }
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Puts a person's roles beside their name in chat and in the member list. Who has which role comes from the member list and, for people it hasn't sent, their server profile.",
        ),
      ]),
    ];
    rows = h.extended(rows, uiLib.group("Where", [form(["chat", "member_list"])]));
    rows = h.extended(
      rows,
      uiLib.group("Which roles", [form(["bots", "which", "owner", "everyone", "lookup"])]),
    );
    rows = h.extended(rows, uiLib.group("How it looks", [form(["dot", "name", "tone", "user_id"])]));
    const modes = ["Hidden", "The only ones shown"];
    h.insert(
      rolesRows,
      0,
      uiLib.row([
        uiLib.setting(
          "The roles listed on this page are",
          "",
          uiLib.segmented("seg.mode", modes, modes[Number(only)]),
        ),
      ]),
    );
    rows = h.extended(rows, uiLib.group(caption, rolesRows));
    rows = h.extended(rows, uiLib.group(offCaption, offRows));
    const tree = uiLib.tree(rows);
    uiLib.set_slot("settings.page", tree);
  }

  pageInput(id: string, value: string) {
    if (id !== "#opened")
      if (id === "pick-server") {
        const findResult = this.servers.find((item) => {
          const name = item[1];
          return h.equal(uiLib.clip(name, 60), value);
        });
        if (findResult != null) {
          const server = findResult[0];
          this.page_server = h.clone(server);
          this.page_role = h.clear(this.page_role);
        }
      } else if (id === "pick-role") {
        this.page_role = value;
      } else if (id === "seg.mode") {
        this.host.set("mode", value === "Hidden" ? "hide" : "only");
        redecorate();
      } else if (id === "pick-off") {
        this.page_off = value;
      } else if (id === "add-role") {
        const server = this.page_server;
        const role = h.and_then(this.table(server), (roles) =>
          h.clone(h.find(h.iter(roles), (role) => h.equal(uiLib.clip(role.name, 60), this.page_role))),
        );
        if (role != null) {
          const lists = this.lists();
          let list = h.entry(lists, server).orDefault();
          if (!h.any(h.iter(list), (named) => h.equal(named.id, role.id))) {
            list = h.append(
              list,
              Object.assign(new Named(), {
                id: role.id,
                name: role.name,
              }),
            );
          }
          putStored(this.host, "lists", lists);
          redecorate();
        }
      } else if (id === "add-off") {
        const label =
          this.page_off.length === 0
            ? (h.map(h.first(this.servers), (item) => {
                const name = item[1];
                return uiLib.clip(name, 60);
              }) ?? "")
            : this.page_off;
        const cloneResult = h.clone(
          this.servers.find((item) => {
            const name = item[1];
            return h.equal(uiLib.clip(name, 60), label);
          }),
        );
        if (cloneResult != null) {
          const [server, name] = cloneResult;
          let off = this.off();
          if (!h.any(h.iter(off), (named) => h.equal(named.id, server))) {
            off = h.append(
              off,
              Object.assign(new Named(), {
                id: server,
                name,
              }),
            );
          }
          putStored(this.host, "off", off);
          redecorate();
        }
      } else {
        const rest = h.strip_prefix(id, "remove-off.");
        if (rest != null) {
          const off = this.off();
          const parseResult = h.parse(rest);
          if (parseResult != null) {
            const index = parseResult;
            if (index < h.len(off)) {
              h.remove(off, index);
              putStored(this.host, "off", off);
              redecorate();
            }
          }
        } else {
          const rest = h.strip_prefix(id, "remove.");
          if (rest != null) {
            const rsplitOnceResult = h.rsplit_once(rest, ".");
            if (rsplitOnceResult == null) return;
            const [server, index] = rsplitOnceResult;
            const lists = this.lists();
            const entry = [h.get_mut(lists, server), h.parse(index)] as const;
            if (entry[0] != null && entry[1] != null) {
              const [list, nextIndex] = entry;
              if (nextIndex < h.len(list)) {
                h.remove(list, nextIndex);
                h.retain(lists, (item, nextList) => !h.is_empty(nextList));
                putStored(this.host, "lists", lists);
                redecorate();
              }
            }
          } else {
            return;
          }
        }
      }
    this.drawPage();
  }

  decorate(request: DecorateRequest) {
    try {
      if (!this.host.boolean("chat")) return;
      const requireValueResult = h.requireValue(room_parts(request.room));
      const server = requireValueResult[0];
      if (server === "@me") return;
      const nextServer = bare(server);
      if (h.any(h.iter(this.off()), (named) => h.equal(named.id, nextServer))) return;
      const person = bare(request.author);
      this.wantRoles(nextServer);
      const key = [h.clone(nextServer), h.clone(person)];
      const cloneResult = h.clone(h.get(this.known, key));
      if (cloneResult == null) {
        if (this.host.boolean("lookup") && h.insert(this.tried, h.clone(key))) {
          h.push_back(this.queue, key);
          this.pump();
        }
        return;
      }
      const known = cloneResult;
      if (known.bot && !this.host.boolean("bots")) return;
      const table = h.clone(this.table(nextServer)) ?? "";
      const nextHeld = held(known, table);
      const listed = h.get(this.lists(), nextServer) ?? [];
      const shown = badges(this.withLook(), nextServer, person, nextHeld, known.owner, listed);
      if (shown.length === 0) return;
      return Decoration.author(
        h.map(h.iter(shown), (badge) => {
          const made = AuthorBadge.create(badge.text, badge.tone).tip(badge.tooltip);
          const nextColour = badge.colour;
          if (nextColour != null) {
            return made.textColour(nextColour);
          } else return made;
        }),
      ).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  member(request: MemberRequest) {
    try {
      const server = bare(request.server);
      const person = bare(request.member);
      const ids = request.roles.map((id) => bare(id));
      const changed = this.learn(server, person, (known: Known) => {
        known.ids = ids;
        known.owner = request.owner;
        known.bot = request.bot;
      });
      if (changed) {
        redecorate();
      }
      if (
        !this.host.boolean("member_list") ||
        (request.bot && !this.host.boolean("bots")) ||
        h.any(h.iter(this.off()), (named) => h.equal(named.id, server))
      )
        return;
      this.wantRoles(server);
      const table = h.clone(this.table(server)) ?? "";
      const known = h.clone(h.get(this.known, [h.clone(server), h.clone(person)])) ?? "";
      let nextHeld = held(known, table);
      if (nextHeld.length === 0 && h.is_empty(table)) {
        nextHeld = request.role_names.map((name) =>
          Object.assign(new Role(), {
            name: h.clone(name),
          }),
        );
      }
      const listed = h.get(this.lists(), server) ?? [];
      const look = this.withLook();
      look.user_id = "off";
      const first = h.requireValue(
        h.iter(badges(look, server, person, nextHeld, request.owner, listed)).next(),
      );
      const tone = first.tone === "normal" ? "muted" : first.tone;
      const made = MemberBadge.create(first.text, tone);
      return (() => {
        const nextColour = first.colour;
        if (nextColour != null) {
          return made.textColour(nextColour);
        } else return made;
      })().intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.lists();
    this.off();
    this.drawPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
      this.drawPage();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const server = h.map(
        h.filter(
          h.and_then(event.payload, (room) => h.get(room, "server")),
          (server) => !h.is_empty(server),
        ),
        (server) => bare(server),
      );
      this.open_server = h.clone(server);
      this.asked_servers = false;
      this.roomOpened(server);
    } else if (event?.kind != null) {
      const selectedServerResult = this.selectedServer();
      if (selectedServerResult != null) {
        const server = selectedServerResult;
        if (this.readMembers(server)) {
          redecorate();
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "toggle-role") {
      const target = input.target;
      const roleTargetResult = role_target(target);
      const [named, role] = roleTargetResult;
      const nextRole = bare(role);
      const otherwiseResult = h.otherwise(
        h.map(named, (server) => bare(server)),
        () => this.selectedServer(),
      );
      if (otherwiseResult == null) {
        uiLib.toast("Open one of the role's server's channels first");
        return;
      }
      const server = otherwiseResult;
      if (this.table(server) != null) {
        this.toggle(server, nextRole);
      } else {
        this.toggling = [h.clone(server), nextRole];
        this.wantRoles(server);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    }
  }
}

const plugin = new RolesInChat();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  member_decorate(request) {
    return plugin.member(h.hydrate(new MemberRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
