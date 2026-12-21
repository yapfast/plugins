import { register, type Answer, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, getStored, integerSetting, post, putStored } from "../../kit/host";
import { fill, server_id as bare } from "../../kit/text";
import * as uiLib from "../../kit/ui";

type Named = { id: string; name: string };
type Place = Named & { server?: string; dm: boolean; people: (Named & { own: boolean })[] };
type Change = { kind: "join" | "move" | "leave"; person: string; room: string; from?: string };

function places(rooms: Json): Place[] {
  const active: Place[] = [];
  if (!Array.isArray(rooms)) return active;
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    if (typeof room.id !== "string" || !Array.isArray(room.voice) || !room.voice.length) continue;
    const people: Place["people"] = [];
    for (const person of room.voice) {
      if (!person || typeof person !== "object" || Array.isArray(person) || typeof person.id !== "string")
        continue;
      people.push({
        id: person.id,
        name: typeof person.name === "string" ? person.name : "",
        own: person.own === true,
      });
    }
    active.push({
      id: room.id,
      name: typeof room.name === "string" ? room.name : "",
      server: typeof room.server === "string" ? bare(room.server) : undefined,
      dm: room.dm === true,
      people,
    });
  }
  return active;
}

function changes(before: Map<string, string>, after: Map<string, string>) {
  const changes: Change[] = [];
  for (const [person, room] of after) {
    const from = before.get(person);
    if (from === undefined) changes.push({ kind: "join", person, room });
    else if (from !== room) changes.push({ kind: "move", person, from, room });
  }
  for (const [person, room] of before) {
    if (!after.has(person)) changes.push({ kind: "leave", person, room });
  }
  return changes;
}

function joined(names: string[]) {
  return names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names.at(-1);
}

/** What follows a join: who else is there, by name, by count, or both. */
export function company(others: string[], members: boolean, count: boolean) {
  if (!members && !count) return "";
  if (others.length === 0) return ", nobody else is in the voice channel";
  let out = "";
  if (count) {
    const n = others.length;
    out += ` with ${n} other member${n === 1 ? "" : "s"}`;
  }
  if (members) {
    out += count ? ", " : " with ";
    const nextShown = others.slice(0, 10);
    if (others.length > 10) {
      nextShown.push(`${others.length - 10} more`);
    }
    out += joined(nextShown);
  }
  return out;
}
function readList(value: Json | undefined): Named[] {
  const entries: Named[] = [];
  if (!Array.isArray(value)) return entries;
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.id !== "string") continue;
    entries.push({ id: item.id, name: typeof item.name === "string" ? item.name : "" });
  }
  return entries;
}

export const LISTS = [
  ["only", "Allowed friends", "None yet, so every friend counts.", "a friend"],
  ["never", "Ignored friends", "None yet.", "a friend"],
  ["servers", "Servers", "None yet.", "a server"],
  ["channels", "Voice channels", "None yet.", "a channel"],
];

/** A list entry's name as shown: a channel kept with the speaker sign older versions put before it loses it, since its server's icon stands there. */
function shown(name: string) {
  return name.replace(/^🔊 /, "");
}

function serverOf(room: string) {
  const [network, server, channel] = room.split(":");
  return network === "discord" && channel !== undefined && server !== "@me" ? server : undefined;
}

const host = new Host();
/** The last look: person to room, and the rooms by id. */
let previous: Map<string, string> | undefined;
let currentRooms = new Map<string, Place>();
let friends: Named[] = [];
let blocked = new Set<string>();
let serversByName: Named[] = [];
/** Friends' avatars and servers' icons by id, for the page's lists. */
const pictures: Record<string, string> = Object.create(null);
/** Looks since the friends were read. */
let looks = 0;
/** The picker's choice per list, by label. */
const choosing: Record<string, string> = Object.create(null);
let currentInterval = 0;
function allowed(key: string) {
  return readList(getStored(host, key));
}
function startTimer() {
  const interval = Math.min(120, Math.max(2, integerSetting(host, "interval")));
  if (interval === currentInterval) return;
  if (currentInterval !== 0) {
    post("timers.cancel", {
      tag: "look",
    });
  }
  currentInterval = interval;
  post("timers.every", {
    interval_ms: interval * 1000,
    tag: "look",
  });
}
function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function readPeople() {
  looks = 0;
  ask("people.friends", {}, "friends");
  if (host.boolean("ignore_blocked")) {
    ask("people.blocked", {}, "blocked");
  }
}
function pollRooms() {
  looks += 1;
  if (looks >= 12) {
    readPeople();
  }
  ask(
    "rooms.list",
    {
      limit: 200,
    },
    "rooms",
  );
}
function handleReply(tag: string, answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer)) return;
  const value = answer.ok;
  if (tag === "friends") {
    keepPictures(value, "avatar");
    friends = readList(value);
    friends.sort(byName);
  } else if (tag === "blocked") {
    blocked = new Set(readList(value).map((person) => person.id));
  } else if (tag === "servers") {
    keepPictures(value, "icon");
    const servers = readList(value);
    for (const server of servers) {
      server.id = bare(server.id);
    }
    servers.sort(byName);
    serversByName = servers;
    drawPage();
  } else if (tag === "rooms") {
    compare(value);
  }
}
function byName(a: Named, b: Named) {
  const left = a.name.toLowerCase(),
    right = b.name.toLowerCase();
  return left < right ? -1 : left > right ? 1 : 0;
}

function keepPictures(list: Json, key: string) {
  if (!Array.isArray(list)) return;
  for (const item of list) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const url = item[key];
    if (typeof item.id === "string" && typeof url === "string" && url.startsWith("https://"))
      pictures[bare(item.id)] = url;
  }
}
function getPicture(key: string, id: string) {
  return pictures[key === "channels" ? (serverOf(id) ?? "") : id] ?? "";
}

function compare(rooms: Json) {
  const found = places(rooms);
  remember(found);
  const mine = new Set<string>();
  const now = new Map<string, string>();
  for (const room of found) {
    for (const { id, own } of room.people) {
      if (own) mine.add(room.id);
      else if (!now.has(id)) now.set(id, room.id);
    }
  }

  // Keep the previous snapshot for people who left the last occupied room.
  const before = currentRooms;
  currentRooms = new Map(found.map((place) => [place.id, place]));
  const last = previous;
  previous = now;
  if (!last && !host.boolean("startup")) return;

  const lines: [string, string, string][] = [];
  for (const change of changes(last ?? new Map(), now)) {
    if (!wanted(change, mine)) continue;
    const text = describe(change, before);
    if (text) lines.push([text, change.room, change.kind]);
  }
  tell(lines);
}

function remember(found: Place[]) {
  const seen = allowed("seen");
  let changed = false;
  for (const place of found) {
    if (place.dm) continue;
    const server = place.server ? serverName(place.server) : undefined;
    const name = server === undefined ? place.name : place.name + " · " + server;
    const entry = seen.find((entry) => entry.id === place.id);
    if (entry?.name === name) continue;
    if (entry) entry.name = name;
    else seen.push({ id: place.id, name });
    changed = true;
  }
  if (changed) putStored(host, "seen", seen.slice(-200));
}
function serverName(server: string) {
  return serversByName.find((entry) => entry.id === server)?.name;
}

function wanted({ kind, person, room }: Change, mine: Set<string>) {
  if (!host.boolean(kind)) return false;
  if (host.string("who") !== "everyone") {
    if (!friends.some((friend) => friend.id === person)) return false;
    const only = allowed("only");
    if (only.length && !only.some((entry) => entry.id === person)) return false;
  }
  if (allowed("never").some((entry) => entry.id === person)) return false;
  if (host.boolean("ignore_blocked") && blocked.has(person)) return false;
  if (!host.boolean("same_channel") && mine.has(room)) return false;
  const place = currentRooms.get(room);
  if (place?.dm || room.includes(":@me:")) return host.boolean("dm_calls");
  const server = place?.server ?? serverOf(room);
  const listed =
    allowed("channels").some((entry) => entry.id === room) ||
    allowed("servers").some((entry) => entry.id === server);
  return host.string("places") === "allow" ? listed : !listed;
}

function describe({ kind, room, person, from }: Change, before: Map<string, Place>) {
  const template = host.string(kind + "_text");
  if (!template.trim()) return;
  const place = currentRooms.get(room) ?? before.get(room);
  const origin = from ? (currentRooms.get(from) ?? before.get(from)) : undefined;
  const member = place?.people.find((p) => p.id === person) ?? origin?.people.find((p) => p.id === person);
  const name = member?.name || friends.find((friend) => friend.id === person)?.name || "Someone";
  const channel = place?.dm ? "a call in " + place.name : (place?.name ?? "a voice channel");
  const server = place?.server ? (serverName(place.server) ?? "") : "";
  const text = fill(template, [
    ["user", name],
    ["channel", channel],
    ["server", server],
    ["from", origin?.name ?? ""],
  ]);
  if (kind === "leave") return text;
  const others = place?.people.filter((p) => p.id !== person).map((p) => (p.own ? "you" : p.name)) ?? [];
  return text + company(others, host.boolean("members"), host.boolean("count"));
}

function tell(lines: [string, string, string][]) {
  if (lines.length === 0) return;
  const most = Math.trunc(Math.min(50, Math.max(1, integerSetting(host, "most"))));
  const toast = host.boolean("toast");
  const notify = host.boolean("notify");
  const notice = host.boolean("notice");
  for (const [text, room] of lines.slice(0, most)) {
    if (toast) {
      uiLib.toast_with(text, room, "voice");
    }
    if (notify) {
      post("notify.send", {
        text: uiLib.clip(text, 400),
        room,
      });
    }
    if (notice) {
      uiLib.notice(text);
    }
  }
  if (lines.length > most) {
    const rest = `${lines.length - most} more voice changes`;
    if (toast) {
      uiLib.toast(rest);
    }
    if (notify) {
      post("notify.send", {
        text: rest,
      });
    }
    if (notice) {
      uiLib.notice(rest);
    }
  }
  if (host.boolean("sound")) {
    const kind = lines[0][2];
    post("audio.play", {
      asset: kind,
      volume: Math.min(100, Math.max(0, integerSetting(host, "volume"))),
    });
  }
}
/** What each list's picker offers, as (label, entry). */
function getCandidates(key: string) {
  const pool =
    key === "only" || key === "never" ? friends : key === "servers" ? serversByName : allowed("seen");
  const taken = new Set(allowed(key).map((entry) => entry.id));
  const options = new Map<string, Named>();
  for (const item of pool) {
    if (taken.has(item.id)) continue;
    let label = item.name.trim() ? shown(item.name) : item.id;
    if (options.has(label)) label += " (" + item.id + ")";
    options.set(label, item);
    if (options.size >= 100) break;
  }
  return options;
}

function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = [form(["join", "members", "count", "same_channel", "notify"])];
  function block(key: string) {
    const [, title, empty, singular] = LISTS.find(([id]) => id === key) ?? LISTS[0];
    const entries = allowed(key);
    const people = key === "only" || key === "never";
    rows.push(uiLib.row([uiLib.caption(entries.length ? title + " · " + entries.length : title)]));
    if (key === "only") rows.push(uiLib.row([uiLib.muted("Friends you want to receive join messages from")]));
    if (key === "never")
      rows.push(uiLib.row([uiLib.muted("Friends you don't want to receive join messages from")]));
    if (!entries.length) rows.push(uiLib.row([uiLib.muted(empty)]));
    for (const [index, entry] of entries.slice(0, 40).entries()) {
      rows.push(
        uiLib.row([
          uiLib.list_row(getPicture(key, entry.id), shown(entry.name), "", people, [
            uiLib.ghost("remove." + key + "." + index, "Remove"),
          ]),
        ]),
      );
    }
    const candidates = getCandidates(key);
    if (!candidates.size) {
      const hint =
        key === "channels"
          ? "Voice channels show up here once someone has been in them while the plugin runs."
          : key === "servers"
            ? "Reading your servers…"
            : "No more friends to add.";
      rows.push(uiLib.row([uiLib.muted(hint)]));
      return;
    }
    const options = Array.from(candidates, ([label, entry]) => [label, getPicture(key, entry.id)]);
    const chosen = candidates.has(choosing[key]) ? choosing[key] : options[0][0];
    rows.push(
      uiLib.row([
        uiLib.setting_with("Add " + singular, "", [
          uiLib.picker_with_icons("pick." + key, "", options, chosen),
          uiLib.small(uiLib.secondary("add." + key, "Add")),
        ]),
      ]),
    );
  }
  block("only");
  block("never");
  rows.push(form(["ignore_blocked"]));
  rows.push(...uiLib.group("Whose joins and where", [form(["who", "places", "dm_calls"])]));
  block("servers");
  block("channels");
  rows.push(...uiLib.group("Messages", [form(["join_text", "leave", "leave_text", "move", "move_text"])]));
  rows.push(
    ...uiLib.group("How you're told", [
      form(["toast", "notice", "sound", "volume", "interval", "most", "startup"]),
    ]),
  );
  rows.push(
    uiLib.row([
      uiLib.setting_with("Try it", "Shows an example message and plays the chime.", [
        uiLib.small(uiLib.secondary("try", "Show an example")),
        uiLib.small(uiLib.secondary("listen", "Play the chime")),
      ]),
    ]),
  );
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
function pageInput(id: string, value: string) {
  if (id === "#opened") {
    ask("servers.list", {}, "servers");
    drawPage();
    return;
  }
  if (id === "try") {
    const text = fill(host.string("join_text"), [
      ["user", "Ada"],
      ["channel", "Lounge"],
      ["server", "Book Club"],
      ["from", ""],
    ]);
    const nextText = `${text}${company(["Bo", "Cy"], host.boolean("members"), host.boolean("count"))}`;
    uiLib.toast(nextText);
    return;
  }
  if (id === "listen") {
    post("audio.play", {
      asset: "join",
      volume: Math.min(100, Math.max(0, integerSetting(host, "volume"))),
    });
    return;
  }
  const [action, key, index] = id.split(".");
  if (!LISTS.some(([name]) => name === key)) return;
  if (action === "pick") {
    choosing[key] = value;
    return;
  }
  const list = allowed(key);
  if (action === "add") {
    const candidates = getCandidates(key);
    const pick = candidates.get(choosing[key]) ?? candidates.values().next().value;
    if (!pick) return;
    list.push(pick);
    delete choosing[key];
  } else if (action === "remove" && /^\d+$/.test(index) && Number(index) < list.length) {
    list.splice(Number(index), 1);
  } else return;
  putStored(host, key, list);
  drawPage();
}

register({
  activate() {
    host.load(manifest);
    readPeople();
    ask("servers.list", {}, "servers");
    startTimer();
    pollRooms();
  },
  input({ kind, slot, id, value }) {
    if (kind === "widget" && slot === "settings.page" && id) pageInput(id, value ?? "");
  },
  event(batch) {
    const { settings, replies } = host.absorb(batch);
    if (settings.includes("interval")) startTimer();
    if (settings.includes("ignore_blocked")) readPeople();
    for (const [tag, answer] of replies) handleReply(tag, answer);
    for (const tag of batch.timers ?? []) if (tag === "look") pollRooms();
  },
});
