import { ensureOwn } from "../../kit/collections";
import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  truncate,
  getField,
  clone,
  equal,
  hasField,
  asString,
  asArray,
  asBoolean,
  stripPrefix,
  splitOnce,
  filterInPlace,
  isEmpty,
  compare,
  parseInteger,
  splitLast,
  hydrate,
  addUnique,
  removeValue,
  setField,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, putStored } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, MemberRequest, redecorate } from "../../kit/index";
import { MemberBadge } from "../../kit/look";
import { Role, bare, hex, rolesOf } from "./roles";
import { roleTarget, roomParts } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const FRESH_MS = 10 * 60_000;
export const IN_FLIGHT = 2;
export const KNOWN = 4000;

/** The roles someone has, highest first, from what is known of them and the server's roles: their ids when the member list said, else their names. */
export function held(known: Known, table: Role[]) {
  if (known.ids.length !== 0) return table.filter((role) => known.ids.includes(role.id));
  return known.names.map(
    (name) =>
      table.find((role) => role.name === name) ??
      Object.assign(new Role(), {
        name,
      }),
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
  const top = look.which === "top_coloured" ? kept.find((role) => role.colour != null) : kept[0];
  const chosen = look.which === "all" ? kept.slice(0, 3) : top ? [top] : [];
  const out: Shown[] = [];
  function add(name: string, colour: number | undefined, tooltip: string) {
    const dot = look.dot && colour != null ? hex(colour) : undefined;
    const text = look.name || !dot ? uiLib.clip(name, 24) : "●";
    if (!text.trim()) return;
    out.push({
      text,
      tone: look.tone === "colour" ? "muted" : look.tone,
      colour: dot,
      tooltip,
    });
  }
  if (look.owner && owner) add("Owner", chosen[0]?.colour, "Owns this server");
  for (const { name, colour } of chosen) {
    const tooltip = name + " · role" + (colour == null ? "" : ", " + hex(colour));
    add(name, colour, tooltip);
  }
  if (!chosen.length && !nextHeld.length && look.everyone && !(look.owner && owner))
    add("@everyone", undefined, "No role of their own");
  const id = Object.assign(new Shown(), {
    text: person,
    tone: "muted",
    colour: undefined,
    tooltip: "User ID",
  });
  const idFits = person.length !== 0 && Array.from(person).length <= 24;
  const idPosition = look.user_id;
  if (idPosition === "before" && idFits) {
    out.unshift(id);
  } else if (idPosition === "after" && idFits) {
    truncate(out, 2);
    out.push(id);
  }
  truncate(out, 3);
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
const host = new Host();
const currentRoles: Record<string, [number, Role[]]> = Object.create(null);
const askedRoles: string[] = [];
const currentKnown: Record<string, Known> = Object.create(null);
const order: [string, string][] = [];

/** Profiles to read, and those being read. */
const queue: [string, string][] = [];
const reading: [string, string][] = [];
const tried: [string, string][] = [];
let currentServers: [string, string][] = [];

/** The server list was asked for; a failed answer is not asked again until the next room opens. */
let askedServers = false;

/** Each server's icon, by id, from the same list. */
const serverIcons: Record<string, string> = Object.create(null);

/** The page's picks: a server, and a role of it. */
let pageServer = "";
let pageRole = "";
let pageOff = "";

/** A role menu's toggle, waiting for its server's roles. */
let toggling: [string, string] | undefined;

/** The server of the open conversation, as `room_selected` said (none in a DM). */
let openServer: string | undefined;
function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function withLook() {
  return Object.assign(new Look(), {
    which: host.string("which"),
    name: host.boolean("name"),
    dot: host.boolean("dot"),
    tone: host.string("tone"),
    owner: host.boolean("owner"),
    everyone: host.boolean("everyone"),
    user_id: host.string("user_id"),
    mode: host.string("mode"),
  });
}
function getLists(): Record<string, Named[]> {
  return getStored(host, "lists") ?? Object.create(null);
}
function getOff(): Named[] {
  return getStored(host, "off") ?? [];
}
function getTable(server: string): Role[] | undefined {
  return getField(currentRoles, server)?.[1];
}

/** Asks for a server's roles unless they're fresh or being read. */
function wantRoles(server: string) {
  const now = appNowMs();
  const matchedValue = getField(currentRoles, server);
  const fresh = matchedValue != null && (now === 0 || Math.max(0, now - matchedValue[0]) < FRESH_MS);
  if (fresh || !addUnique(askedRoles, server)) return;
  ask(
    "servers.details",
    {
      server,
    },
    `details:${server}`,
  );
}
function learn(server: string, person: string, edit: (known: Known) => void) {
  const key: [string, string] = [server, person];
  const before = clone(getField(currentKnown, key));
  if (before == null) {
    order.push(key);
    while (order.length > KNOWN) {
      const old = order.shift();
      if (old != null) {
        delete currentKnown[String(old)];
      }
    }
  }
  const entry = (currentKnown[String(key)] ??= new Known());
  edit(entry);
  return !equal(before, entry);
}

/** The open member list, read again: true when someone's roles changed. */
function readMembers(server: string) {
  const reply = host.ask("people.members", {}, "members");
  if (!(reply != null && hasField(reply, "ok") && Array.isArray(reply.ok))) return false;
  const members = reply.ok;
  let changed = false;
  for (const member of members) {
    if (!member || typeof member !== "object" || Array.isArray(member)) continue;
    const entry = asString(member?.id) ?? asString(member?.person);
    if (entry == null) continue;
    const id = entry;
    const ids = (asArray(member?.roles) ?? [])
      .map(asString)
      .filter((value) => value != null)
      .map((nextId) => bare(nextId));
    const bot = asBoolean(member?.bot) ?? false;
    changed =
      learn(server, bare(id), (known: Known) => {
        known.ids = ids;
        known.bot = bot;
      }) || changed;
  }
  return changed;
}
function roomOpened(server: string | undefined) {
  if (server == null) return;
  wantRoles(server);
  if (readMembers(server)) {
    redecorate();
  }
}

/** Reads the next profiles in the queue, a few at a time. */
function pump() {
  while (reading.length < IN_FLIGHT) {
    const queued = queue.shift();
    if (queued == null) return;
    const [server, person] = queued;
    addUnique(reading, [server, person]);
    ask(
      "people.profile",
      {
        person,
        server,
      },
      `profile:${server}:${person}`,
    );
  }
}
function handleReply(tag: string, answer: Answer) {
  {
    const server = stripPrefix(tag, "details:");
    if (server != null) {
      removeValue(askedRoles, server);
      let roles;
      if (answer !== "unsupported" && "ok" in answer) {
        const details = answer.ok;
        roles = rolesOf(details);
      } else {
        roles = [];
      }
      setField(currentRoles, server, [appNowMs(), roles]);
      redecorate();
      if (pageServer === server) {
        drawPage();
      }
      const saved = clone(toggling);
      if (saved != null) {
        const [waiting, role] = saved;
        if (waiting === server) {
          toggling = undefined;
          toggle(server, role);
        }
      }
      return;
    }
  }
  const rest = stripPrefix(tag, "profile:");
  if (rest != null) {
    const parts = splitOnce(rest, ":");
    if (parts == null) return;
    const [server, person] = parts;
    const key: [string, string] = [server, person];
    removeValue(reading, key);
    if (answer !== "unsupported" && "ok" in answer) {
      const profile = answer.ok;
      const names = (asArray(getField(profile, "role_names")) ?? [])
        .map(asString)
        .filter((value) => value != null);
      if (
        learn(server, person, (known: Known) => {
          if (known.ids.length === 0) {
            known.names = names;
          }
        })
      ) {
        redecorate();
      }
    }
    pump();
    return;
  }
  if (tag === "servers") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const servers = answer.ok;
      for (const server of servers) {
        if (!server || typeof server !== "object" || Array.isArray(server)) continue;
        const matchedIcon = asString(server?.icon);
        const entry = [
          asString(server?.id),
          matchedIcon != null && matchedIcon.startsWith("https://") ? matchedIcon : undefined,
        ] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, icon] = entry;
          setField(serverIcons, bare(id), icon);
        }
      }
      currentServers = servers
        .map((server): [string, string] | undefined => {
          const id = asString(getField(server, "id"));
          if (id == null) return;
          const name = asString(getField(server, "name"));
          if (name == null) return;
          return [bare(id), name];
        })
        .filter((value) => value != null);
    }
    drawPage();
  }
}
function serverName(server: string) {
  return currentServers.find(([id]) => id === server)?.[1] ?? `Server ${server}`;
}

/** Lists or takes a role off its server's list, from its menu. */
function toggle(server: string, role: string) {
  const name = getTable(server)?.find((r) => r.id === role)?.name;
  if (name == null) {
    uiLib.toast("Couldn't find the role: it isn't in its server any more");
    return;
  }
  const lists = getLists();
  const list: Named[] = ensureOwn(lists, server, (): Named[] => []);
  let listed;
  const at = list.findIndex((named) => named.id === role);
  if (at >= 0) {
    list.splice(at, 1);
    listed = false;
  } else {
    list.push(
      Object.assign(new Named(), {
        id: role,
        name: name,
      }),
    );
    listed = true;
  }
  filterInPlace(lists, (item, nextList) => nextList.length !== 0);
  putStored(host, "lists", lists);
  const only = host.string("mode") === "only";
  const shown = listed === only;
  uiLib.toast(`${name} is ${shown ? "shown" : "hidden"} in chat now`);
  redecorate();
  drawPage();
}

/** The server of the open conversation, as `room_selected` said. */
function selectedServer() {
  return openServer;
}
function drawPage() {
  if (currentServers.length === 0 && !askedServers) {
    askedServers = true;
    ask("servers.list", {}, "servers");
  }
  const only = host.string("mode") === "only";
  const lists = getLists();
  const listed: [string, number, Named][] = [];
  for (const [server, list] of Object.entries(lists)) {
    for (const [index, named] of list.entries()) {
      listed.push([server, index, named]);
    }
  }
  listed.sort((a, b) => compare([serverName(a[0]), a[2].name], [serverName(b[0]), b[2].name]));
  const title = only ? "Roles shown" : "Roles hidden";
  const caption = listed.length === 0 ? title : `${title} · ${listed.length}`;
  const rolesRows = [
    uiLib.row([
      uiLib.muted(
        only
          ? "Only these roles are shown, per server; a server with none listed shows none."
          : "These roles are never shown. Right-click a role on a profile to hide or show it.",
      ),
    ]),
  ];
  if (listed.length === 0) {
    rolesRows.push(
      uiLib.row([
        uiLib.emptyState("inbox", "No roles listed yet", "Pick a server and one of its roles below."),
      ]),
    );
  } else {
    for (const [server, index, named] of listed.slice(0, 60)) {
      const icon = clone(getField(serverIcons, server)) ?? "";
      rolesRows.push(
        uiLib.row([
          uiLib.listRow(icon, named.name, serverName(server), false, [
            uiLib.ghost(`remove.${server}.${index}`, "Remove"),
          ]),
        ]),
      );
    }
  }
  const serverOptions = currentServers
    .slice(0, 64)
    .map(([id, name]) => [uiLib.clip(name, 60), clone(getField(serverIcons, id)) ?? ""]);
  const serverLabels = serverOptions.map(([name]) => name);
  if (serverLabels.length === 0) {
    rolesRows.push(uiLib.row([uiLib.muted("Your servers appear here once Yapfast has listed them.")]));
  } else {
    if (!pageServer && currentServers.length) pageServer = currentServers[0][0];
    const chosenServer = uiLib.clip(serverName(pageServer), 60);
    rolesRows.push(
      uiLib.row([
        uiLib.setting(
          "Add a role from",
          "",
          uiLib.pickerWithIcons("pick-server", "", serverOptions, chosenServer),
        ),
      ]),
    );
    const server = pageServer;
    const roles = getTable(server);
    if (roles != null && roles.length !== 0) {
      const names = roles.slice(0, 64).map((role) => uiLib.clip(role.name, 60));
      if (!names.includes(pageRole)) {
        pageRole = names[0];
      }
      const refs = names;
      rolesRows.push(
        uiLib.row([
          uiLib.settingWith("Role", "", [
            uiLib.dropdown("pick-role", "", refs, pageRole),
            uiLib.small(uiLib.secondary("add-role", "Add")),
          ]),
        ]),
      );
    } else if (roles != null) {
      rolesRows.push(uiLib.row([uiLib.muted("This server has no roles of its own.")]));
    } else {
      wantRoles(server);
      rolesRows.push(uiLib.row([uiLib.spinner("Reading its roles")]));
    }
  }
  const off = getOff();
  const offCaption = off.length === 0 ? "Servers it stays off in" : `Servers it stays off in · ${off.length}`;
  const offRows = [uiLib.row([uiLib.muted("No roles are shown in these servers at all.")])];
  for (const [index, named] of off.entries()) {
    const icon = clone(getField(serverIcons, named.id)) ?? "";
    offRows.push(
      uiLib.row([uiLib.listRow(icon, named.name, "", false, [uiLib.ghost(`remove-off.${index}`, "Remove")])]),
    );
  }
  if (serverLabels.length !== 0) {
    const chosen = serverLabels.includes(pageOff) ? pageOff : clone(serverLabels[0]);
    offRows.push(
      uiLib.row([
        uiLib.settingWith("Add a server", "", [
          uiLib.pickerWithIcons("pick-off", "", serverOptions, chosen),
          uiLib.small(uiLib.secondary("add-off", "Add")),
        ]),
      ]),
    );
  }
  const form = (keys: string[]) => uiLib.row([uiLib.settingsForm(keys)]);
  const rows = [
    uiLib.row([
      uiLib.muted(
        "Puts a person's roles beside their name in chat and in the member list. Who has which role comes from the member list and, for people it hasn't sent, their server profile.",
      ),
    ]),
  ];
  rows.push(...uiLib.group("Where", [form(["chat", "member_list"])]));
  rows.push(...uiLib.group("Which roles", [form(["bots", "which", "owner", "everyone", "lookup"])]));
  rows.push(...uiLib.group("How it looks", [form(["dot", "name", "tone", "user_id"])]));
  const modes = ["Hidden", "The only ones shown"];
  rolesRows.unshift(
    uiLib.row([
      uiLib.setting(
        "The roles listed on this page are",
        "",
        uiLib.segmented("seg.mode", modes, modes[Number(only)]),
      ),
    ]),
  );
  rows.push(...uiLib.group(caption, rolesRows));
  rows.push(...uiLib.group(offCaption, offRows));
  const tree = uiLib.tree(rows);
  uiLib.setSlot("settings.page", tree);
}
function pageInput(id: string, value: string) {
  if (id !== "#opened")
    if (id === "pick-server") {
      const match = currentServers.find(([, name]) => uiLib.clip(name, 60) === value);
      if (match != null) {
        const server = match[0];
        pageServer = server;
        pageRole = "";
      }
    } else if (id === "pick-role") {
      pageRole = value;
    } else if (id === "seg.mode") {
      host.set("mode", value === "Hidden" ? "hide" : "only");
      redecorate();
    } else if (id === "pick-off") {
      pageOff = value;
    } else if (id === "add-role") {
      const server = pageServer;
      const role = getTable(server)?.find((role) => uiLib.clip(role.name, 60) === pageRole);
      if (role != null) {
        const lists = getLists();
        const list: Named[] = ensureOwn(lists, server, (): Named[] => []);
        if (!list.some((named) => named.id === role.id)) {
          list.push(
            Object.assign(new Named(), {
              id: role.id,
              name: role.name,
            }),
          );
        }
        putStored(host, "lists", lists);
        redecorate();
      }
    } else if (id === "add-off") {
      const label =
        pageOff.length === 0
          ? ((currentServers[0] == null ? undefined : uiLib.clip(currentServers[0][1], 60)) ?? "")
          : pageOff;
      const saved = clone(currentServers.find(([, name]) => uiLib.clip(name, 60) === label));
      if (saved != null) {
        const [server, name] = saved;
        const off = getOff();
        if (!off.some((named) => named.id === server)) {
          off.push(
            Object.assign(new Named(), {
              id: server,
              name,
            }),
          );
        }
        putStored(host, "off", off);
        redecorate();
      }
    } else {
      const rest = stripPrefix(id, "remove-off.");
      if (rest != null) {
        const off = getOff();
        const index = parseInteger(rest);
        if (index != null) {
          if (index < off.length) {
            off.splice(index, 1);
            putStored(host, "off", off);
            redecorate();
          }
        }
      } else {
        const rest = stripPrefix(id, "remove.");
        if (rest != null) {
          const parts = splitLast(rest, ".");
          if (parts == null) return;
          const [server, index] = parts;
          const lists = getLists();
          const entry = [getField(lists, server), parseInteger(index)] as const;
          if (entry[0] != null && entry[1] != null) {
            const [list, nextIndex] = entry;
            if (nextIndex < list.length) {
              list.splice(nextIndex, 1);
              filterInPlace(lists, (item, nextList) => nextList.length !== 0);
              putStored(host, "lists", lists);
              redecorate();
            }
          }
        } else {
          return;
        }
      }
    }
  drawPage();
}
function decorate(request: DecorateRequest) {
  if (!host.boolean("chat")) return;
  const data = roomParts(request.room);
  if (data == null) return;
  const server = data[0];
  if (server === "@me") return;
  const nextServer = bare(server);
  if (getOff().some((named) => named.id === nextServer)) return;
  const person = bare(request.author);
  wantRoles(nextServer);
  const key: [string, string] = [nextServer, person];
  const saved = clone(getField(currentKnown, key));
  if (saved == null) {
    if (host.boolean("lookup") && addUnique(tried, key)) {
      queue.push(key);
      pump();
    }
    return;
  }
  const known = saved;
  if (known.bot && !host.boolean("bots")) return;
  const table = getTable(nextServer) ?? [];
  const nextHeld = held(known, table);
  const listed = getField(getLists(), nextServer) ?? [];
  const shown = badges(withLook(), nextServer, person, nextHeld, known.owner, listed);
  if (shown.length === 0) return;
  return Decoration.author(
    shown.map((badge) => {
      const made = AuthorBadge.create(badge.text, badge.tone).tip(badge.tooltip);
      const nextColour = badge.colour;
      if (nextColour != null) {
        return made.textColour(nextColour);
      } else return made;
    }),
  ).toAnswer();
}
function getMember(request: MemberRequest) {
  const server = bare(request.server);
  const person = bare(request.member);
  const ids = request.roles.map((id) => bare(id));
  const changed = learn(server, person, (known: Known) => {
    known.ids = ids;
    known.owner = request.owner;
    known.bot = request.bot;
  });
  if (changed) {
    redecorate();
  }
  if (
    !host.boolean("member_list") ||
    (request.bot && !host.boolean("bots")) ||
    getOff().some((named) => named.id === server)
  )
    return;
  wantRoles(server);
  const table = getTable(server) ?? [];
  const known = clone(getField(currentKnown, [server, person])) ?? "";
  let nextHeld = held(known, table);
  if (nextHeld.length === 0 && table.length === 0) {
    nextHeld = request.role_names.map((name) =>
      Object.assign(new Role(), {
        name: name,
      }),
    );
  }
  const listed = getField(getLists(), server) ?? [];
  const look = withLook();
  look.user_id = "off";
  const [first] = badges(look, server, person, nextHeld, request.owner, listed);
  if (!first) return;
  const tone = first.tone === "normal" ? "muted" : first.tone;
  const made = MemberBadge.create(first.text, tone);
  return (first.colour == null ? made : made.textColour(first.colour)).toAnswer();
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    redecorate();
    drawPage();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    const matchedServer = event.payload == null ? undefined : getField(event.payload, "server");
    const matchedServer2 = matchedServer != null && !isEmpty(matchedServer) ? matchedServer : undefined;
    const server = matchedServer2 == null ? undefined : bare(matchedServer2);
    openServer = server;
    askedServers = false;
    roomOpened(server);
  } else if (event?.kind != null) {
    const server = selectedServer();
    if (server != null) {
      if (readMembers(server)) {
        redecorate();
      }
    }
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  member_decorate(request) {
    return getMember(hydrate(new MemberRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.readAll();
    getLists();
    getOff();
    drawPage();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "toggle-role") {
      const target = input.target;
      const [named, role] = roleTarget(target);
      const nextRole = bare(role);
      const fallback = (named == null ? undefined : bare(named)) ?? selectedServer();
      if (fallback == null) {
        uiLib.toast("Open one of the role's server's channels first");
        return;
      }
      const server = fallback;
      if (getTable(server) != null) {
        toggle(server, nextRole);
      } else {
        toggling = [server, nextRole];
        wantRoles(server);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      pageInput(id, value);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
