import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type Message,
  type Row,
  type Cell,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  collect,
  rev,
  chars,
  as_str as asString,
  equal,
  get as getField,
  remove,
  retain,
  clone,
  find as findItem,
  flatten,
  values,
  len as lengthOf,
  contains_key as hasKey,
  keys,
  insert,
  filter as filterValue,
  as_array as asArray,
  requireValue,
  propagate,
  sort_by_key as sortByKey,
  and_then as andThen,
  strip_prefix as stripPrefix,
  entry as mapEntry,
  map as mapValue,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  split_once as splitOnce,
  parse as parseInteger,
  has as hasField,
  hydrate,
} from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { discord_id as discordId, person_id as personId, room_parts as roomParts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const NAMES = 2000;

export function has(list: Named[], id: string) {
  return list.some((entry) => entry.id === id);
}

/** Labels for a drop-down, each once: a name seen twice gets its id's end. */
export function labels(entries: Named[]) {
  return entries.map((entry) => {
    const twice = entries.filter((other) => other.name === entry.name).length > 1;
    if (twice) {
      const tail = collect(rev(chars(entry.id)).take(4))
        .slice()
        .reverse()
        .join("");
      return `${entry.name} · ${tail}`;
    } else {
      return entry.name;
    }
  });
}

/** Servers named by their channels, for a Yapfast without `servers.list`: "Server · #general, #memes +3". */
export function serversOfRooms(rooms: Json[]) {
  const servers: Named[] = [];
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const choice = asString(room?.server);
    if (choice == null) continue;
    const server = choice;
    if (server === "@me" || servers.some((entry) => equal(entry.id, server))) continue;
    const names = rooms
      .filter((other) => equal(getField(other, "server"), server))
      .map((other) => asString(getField(other, "name")))
      .filter((value) => value != null);
    let nextName;
    const more = names.length;
    if (more === 0) {
      nextName = `Server ${server}`;
    } else if (more === 1 || more === 2) {
      nextName = `Server · ${names.map((name) => `#${name}`).join(", ")}`;
    } else {
      nextName = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
    }
    servers.push(
      Object.assign(new Named(), {
        id: server,
        name: nextName,
      }),
    );
  }
  return servers;
}
export const OPTIONS = 64;

/** The entries whose name holds the search, at most a drop-down's worth, and how many more match. */
export function narrowed(from: Named[], find: string) {
  const nextFind = find.trim().toLowerCase();
  const matching = from.filter(
    (entry) => nextFind.length === 0 || entry.name.toLowerCase().includes(nextFind),
  );
  const more = Math.max(0, matching.length - OPTIONS);
  return [matching.slice(0, OPTIONS), more] as const;
}

export class Named {
  id = "";
  name = "";
}

export class Lists {
  /** Stickers hidden wherever they are. */
  blocked: Named[] = [];

  /** Stickers that always show, whatever else says. */
  allowed: Named[] = [];

  /** People whose stickers are hidden. */
  people: Named[] = [];

  /** Servers where every sticker is hidden. */
  servers: Named[] = [];
  list(name: string) {
    if (name === "allowed") return this.allowed;
    if (name === "people") return this.people;
    if (name === "servers") return this.servers;
    return this.blocked;
  }
  listMut(name: string) {
    if (name === "allowed") return this.allowed;
    if (name === "people") return this.people;
    if (name === "servers") return this.servers;
    return this.blocked;
  }

  /** Whether a sticker in a message by `author` in `server` is hidden, and why. */
  hides(blockAll: boolean, sticker: string, author: string, server: string | undefined) {
    if (has(this.allowed, sticker)) return;
    if (has(this.blocked, sticker)) return "Blocked";
    if (author.length !== 0 && has(this.people, author)) return "Person";
    if (server != null) {
      if (has(this.servers, server)) return "Server";
    }
    return blockAll ? "All" : undefined;
  }

  /** Adds or takes away one entry; whether it is listed now. */
  toggle(list: string, entry: Named) {
    const items = this.listMut(list);
    const at = items.findIndex((item) => item.id === entry.id);
    if (at >= 0) {
      items.splice(at, 1);
      return false;
    } else {
      items.push(entry);
      return true;
    }
  }

  /** A sticker shown or hidden from its menu: one that hides now shows (it leaves the blocklist, and joins the always-shown when another rule still hides it); one that shows is blocked. */
  flipSticker(blockAll: boolean, sticker: Named, author: string, server: string | undefined) {
    if (this.hides(blockAll, sticker.id, author, server) != null) {
      retain(this.blocked, (entry) => entry.id !== sticker.id);
      if (this.hides(blockAll, sticker.id, author, server) != null) {
        this.allowed.push(sticker);
      }
      return false;
    } else {
      retain(this.allowed, (entry) => entry.id !== sticker.id);
      if (!has(this.blocked, sticker.id)) {
        this.blocked.push(sticker);
      }
      return true;
    }
  }
}
const host = new Host();
let currentLists = new Lists();
const currentNames: Record<string, string> = Object.create(null);
const peopleNames: Record<string, string> = Object.create(null);
const shownOnce: string[] = [];
let currentServers: Named[] = [];
const currentStickers: Record<string, Named[]> = Object.create(null);
let people: Named[] = [];
const currentChosen: Record<string, string> = Object.create(null);

/** What each picker's search holds. */
const currentFinding: Record<string, string> = Object.create(null);

/** Pictures for the lists and pickers, by id: servers' icons, people's avatars and stickers' own pictures, as Yapfast's answers carry them. */
const pictures: Record<string, string> = Object.create(null);

/** The sticker menu was asked about this id before its server was known. */
let pageOpen = false;

function save() {
  const lists = clone(currentLists);
  putStored(host, "lists", lists);
  redecorate();
  if (pageOpen) {
    drawPage();
  }
}

function stickerName(id: string) {
  {
    const name = getField(currentNames, id);
    if (name != null) return name;
  }
  return findItem(flatten(values(currentStickers)), (entry) => entry.id === id)?.name ?? `Sticker ${id}`;
}

function learn(id: string, name: string) {
  if (id.length === 0 || name.length === 0) return;
  if (lengthOf(currentNames) >= NAMES && !hasKey(currentNames, id)) {
    const first = keys(currentNames).next();
    if (first != null) {
      remove(currentNames, first);
    }
  }
  insert(currentNames, id, name);
  let renamed = false;
  for (const list of [currentLists.blocked, currentLists.allowed]) {
    for (const item of list) {
      if (item.id !== id || !item.name.startsWith("Sticker ")) continue;
      item.name = name;
      renamed = true;
    }
  }
  if (renamed) {
    const lists = clone(currentLists);
    putStored(host, "lists", lists);
  }
}

function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  try {
    if (tag === "servers" && answer === "unsupported") {
      ask(
        "rooms.list",
        {
          limit: 400,
        },
        "rooms",
      );
      return;
    }
    if (!(answer !== "unsupported" && "ok" in answer)) return;
    const value = answer.ok;
    if (tag === "rooms") {
      const rooms = clone(asArray(value)) ?? [];
      currentServers = serversOfRooms(rooms);
    } else if (tag === "servers") {
      currentServers = (asArray(value) ?? [])
        .map((server) => {
          try {
            return Object.assign(new Named(), {
              id: requireValue(asString(server?.id)),
              name: asString(server?.name) ?? "Server",
            });
          } catch (error) {
            return propagate(error);
          }
        })
        .filter((value) => value != null);
      for (const server of asArray(value) ?? []) {
        keepPicture(asString(server?.id), asString(server?.icon));
      }
      sortByKey(currentServers, (server) => server.name.toLowerCase());
    } else if (tag === "friends" || tag === "blocked") {
      for (const person of asArray(value) ?? []) {
        const match = andThen(asString(person?.id), discordId);
        if (match == null) continue;
        const id = match;
        const name = asString(person?.name) ?? asString(person?.username) ?? id;
        insert(peopleNames, id, name);
        keepPicture(id, asString(person?.avatar));
      }
      refreshPeople();
    } else {
      const server = stripPrefix(tag, "details:");
      if (server != null) {
        const list = (asArray(getField(value, "stickers")) ?? [])
          .map((sticker) => {
            try {
              return Object.assign(new Named(), {
                id: requireValue(asString(sticker?.id)),
                name: asString(sticker?.name) ?? "sticker",
              });
            } catch (error) {
              return propagate(error);
            }
          })
          .filter((value) => value != null);
        for (const sticker of list) {
          mapEntry(currentNames, sticker.id).orInsertWith(() => sticker.name);
        }
        for (const sticker of asArray(getField(value, "stickers")) ?? []) {
          keepPicture(asString(sticker?.id), asString(sticker?.url));
        }
        insert(currentStickers, server, list);
      }
    }
    if (pageOpen) {
      drawPage();
    }
  } catch (error) {
    return propagate(error);
  }
}

function refreshPeople() {
  people = Object.entries(peopleNames).map(([id, name]) =>
    Object.assign(new Named(), {
      id,
      name,
    }),
  );
  sortByKey(people, (person) => person.name.toLowerCase());
}

function openPage() {
  pageOpen = true;
  refreshPeople();
  ask("servers.list", {}, "servers");
  ask("people.friends", {}, "friends");
  ask("people.blocked", {}, "blocked");
  drawPage();
}

/** What a picker offers under its search: `servers`, `people`, or a sticker picker's `<list>.server`. */
function getOffered(key: string) {
  const from = key === "people" ? people : currentServers;
  return narrowed(from, mapValue(getField(currentFinding, key), asString) ?? "");
}

/** Keeps an `https://` picture for `id`, at most `NAMES` of them. */
function keepPicture(id: string | undefined, picture: string | undefined) {
  if (id != null && picture?.startsWith("https://") && (lengthOf(pictures) < NAMES || hasKey(pictures, id))) {
    insert(pictures, id, picture);
  }
}

function getPicture(id: string) {
  return clone(getField(pictures, id)) ?? "";
}

/** Picker options, each with its picture. */
function getOptions(entries: Named[]) {
  return labels(entries).map((label, i) => [label, getPicture(entries[i].id)]);
}

/** A search field over a picker, when it has more than a drop-down takes or a search is typed. */
function searchRows(key: string, more: number, what: string) {
  const finding = clone(getField(currentFinding, key)) ?? "";
  const rows: Row[] = [];
  if (more > 0 || !isEmpty(finding)) {
    rows.push(uiLib.row([uiLib.input(`find.${key}`, `Search for ${what}`, finding)]));
  }
  if (more > 0) {
    rows.push(uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
  }
  return rows;
}

/** The server a sticker picker shows, asking for its stickers once. */
function selectedEntry(entries: Named[], key: string) {
  const selected = getField(currentChosen, key);
  const index = selected == null ? -1 : labels(entries).indexOf(selected);
  return entries[Math.max(index, 0)];
}
function pickerServer(list: string) {
  const key = list + ".server";
  const [servers] = getOffered(key);
  const server = selectedEntry(servers, key);
  if (!server) return;
  if (!hasKey(currentStickers, server.id)) {
    insert(currentStickers, server.id, []);
    ask("servers.details", { server: server.id }, `details:${server.id}`);
  }
  return server;
}

/** A list's caption and its entries, each with its picture and Remove, or `empty` when it has none. */
function listRows(list: string, title: string, empty: Cell) {
  const entries = currentLists.list(list);
  const caption = entries.length === 0 ? title : `${title} · ${entries.length}`;
  const rows = [uiLib.row([uiLib.caption(caption)])];
  if (entries.length === 0) {
    rows.push(uiLib.row([empty]));
  }
  for (const [index, entry] of entries.entries()) {
    rows.push(
      uiLib.row([
        uiLib.list_row(getPicture(entry.id), entry.name, "", list === "people", [
          uiLib.ghost(`remove.${list}.${index}`, "Remove"),
        ]),
      ]),
    );
  }
  return rows;
}

function stickerPicker(list: string) {
  const key = `${list}.server`;
  const [offered, more] = getOffered(key);
  const rows = searchRows(key, more, "a server");
  const selectedPickerServer = pickerServer(list);
  if (selectedPickerServer == null) {
    rows.push(
      uiLib.row([
        uiLib.muted(
          currentServers.length === 0
            ? "Your servers load here. You can also right-click a sticker in a message."
            : "No server matches the search.",
        ),
      ]),
    );
    return rows;
  }
  const server = selectedPickerServer;
  const servers = getOptions(offered);
  const serverLabel =
    servers[
      Math.max(
        0,
        offered.findIndex((entry) => entry.id === server.id),
      )
    ][0];
  rows.push(
    uiLib.row([
      uiLib.setting(
        "Add a sticker from",
        "",
        uiLib.picker_with_icons(`pick.${list}.server`, "", servers, serverLabel),
      ),
    ]),
  );
  const stickers = clone(getField(currentStickers, server.id)) ?? [];
  if (isEmpty(stickers)) {
    rows.push(uiLib.row([uiLib.muted("No stickers in this server, or they are still loading.")]));
  } else {
    const options = getOptions(stickers);
    const chosen =
      clone(
        filterValue(getField(currentChosen, `${list}.sticker`), (label) =>
          options.some((item) => {
            const name = item[0];
            return equal(name, label);
          }),
        ),
      ) ?? clone(options[0][0]);
    rows.push(
      uiLib.row([
        uiLib.setting_with("Sticker", "", [
          uiLib.picker_with_icons(`pick.${list}.sticker`, "", options, chosen),
          uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
        ]),
      ]),
    );
  }
  return rows;
}

function simplePicker(list: string, label: string, what: string, none: string) {
  const [from, more] = getOffered(list);
  const rows = searchRows(list, more, what);
  if (from.length === 0) {
    const searched = matchesValue(getField(currentFinding, list), (find) => !!find.trim());
    rows.push(uiLib.row([uiLib.muted(searched ? "Nothing matches the search." : none)]));
    return rows;
  }
  const options = getOptions(from);
  const chosen =
    clone(
      filterValue(getField(currentChosen, list), (value) =>
        options.some((item) => {
          const name = item[0];
          return equal(name, value);
        }),
      ),
    ) ?? clone(options[0][0]);
  rows.push(
    uiLib.row([
      uiLib.setting_with(label, "", [
        uiLib.picker_with_icons(`pick.${list}`, "", options, chosen),
        uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
      ]),
    ]),
  );
  return rows;
}

function drawPage() {
  const rows = [uiLib.row([uiLib.settings_form(["picture", "line", "button"])])];
  rows.push(
    ...listRows(
      "blocked",
      "Blocked Stickers",
      uiLib.muted(
        "None yet. Right-click a sticker in a message and pick Hide or show this sticker, or add one here.",
      ),
    ),
  );
  rows.push(...stickerPicker("blocked"));
  rows.push(
    uiLib.row([
      uiLib.muted(
        "Hiding a sticker hides its message's pictures and files too: Yapfast hides a message's media together.",
      ),
    ]),
  );
  rows.push(uiLib.row([uiLib.settings_form(["block_all", "spare_own"])]));
  rows.push(
    ...listRows(
      "allowed",
      "Always shown",
      uiLib.muted("None yet. These show even where stickers are hidden, and while every sticker is."),
    ),
  );
  rows.push(...stickerPicker("allowed"));
  rows.push(
    ...listRows(
      "people",
      "People whose stickers are hidden",
      uiLib.muted("Nobody yet. You can also use a person's menu."),
    ),
  );
  rows.push(
    ...simplePicker(
      "people",
      "Add a person",
      "a person",
      "Your friends, the people you blocked and those whose messages you saw while this plugin ran show up here.",
    ),
  );
  rows.push(
    ...listRows(
      "servers",
      "Servers where stickers are hidden",
      uiLib.muted("None yet. You can also use a server's menu."),
    ),
  );
  rows.push(...simplePicker("servers", "Add a server", "a server", "Your servers load here."));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function pageInput(id: string, value: string) {
  if (id === "#opened") {
    openPage();
    return;
  }
  const key = stripPrefix(id, "find.");
  if (key != null) {
    insert(currentFinding, key, value);
    drawPage();
    return;
  }
  const what = stripPrefix(id, "pick.");
  if (what != null) {
    insert(currentChosen, what, value);
    if (what.endsWith(".server")) {
      drawPage();
    }
    return;
  }
  if (id.startsWith("add.")) {
    const list = id.slice(4);
    let entry: Named | undefined;
    if (list === "blocked" || list === "allowed") {
      const server = pickerServer(list);
      if (!server) return;
      entry = selectedEntry(getField(currentStickers, server.id) ?? [], list + ".sticker");
    } else if (list === "people" || list === "servers") entry = selectedEntry(getOffered(list)[0], list);
    if (!entry) return;
    const items = currentLists.listMut(list);
    if (!has(items, entry.id)) items.push(clone(entry));
    save();
    return;
  }
  const rest = stripPrefix(id, "remove.");
  if (rest != null) {
    const parts = splitOnce(rest, ".");
    if (parts == null) return;
    const [list, index] = parts;
    const parsed = parseInteger(index);
    if (parsed == null) return;
    const items = currentLists.listMut(list);
    if (parsed < items.length) {
      remove(items, parsed);
    }
    save();
    return;
  }
}

function menu(action: string, target: string) {
  const blockAll = host.boolean("block_all");
  if (action === "sticker") {
    const id = discordId(target) ?? target;
    const name = stickerName(id);
    const hidden = currentLists.flipSticker(
      blockAll,
      Object.assign(new Named(), {
        id,
        name: name,
      }),
      "",
      undefined,
    );
    uiLib.toast(hidden ? `${name} is hidden now` : `${name} shows again`);
    save();
  } else if (action === "person") {
    const id = discordId(target) ?? target;
    const name = personName(id);
    const on = currentLists.toggle(
      "people",
      Object.assign(new Named(), {
        id,
        name: name,
      }),
    );
    uiLib.toast(on ? `${name}'s stickers are hidden now` : `${name}'s stickers show again`);
    save();
  } else if (action === "server") {
    const id = discordId(target) ?? target;
    const name = currentServers.find((server) => server.id === id)?.name ?? `Server ${id}`;
    const on = currentLists.toggle(
      "servers",
      Object.assign(new Named(), {
        id,
        name: name,
      }),
    );
    uiLib.toast(on ? `Stickers in ${name} are hidden now` : `Stickers in ${name} show again`);
    save();
  }
}

function personName(id: string) {
  {
    const name = getField(peopleNames, id);
    if (name != null) return name;
  }
  const reply = host.ask(
    "people.get",
    {
      person: id,
    },
    "person",
  );
  if (reply != null && hasField(reply, "ok") && reply.ok != null) {
    const person = reply.ok;
    return asString(getField(person, "display_name")) ?? asString(getField(person, "name")) ?? id;
  } else {
    return `User ${id}`;
  }
}

function decorationInput(id: string, subject: string) {
  if (id === "show") {
    insert(shownOnce, subject);
    redecorate();
    return;
  }
  const sticker = stripPrefix(id, "unblock-");
  if (sticker != null) {
    retain(currentLists.blocked, (entry) => entry.id !== sticker);
    save();
  } else {
    const sticker = stripPrefix(id, "always-");
    if (sticker != null) {
      const name = stickerName(sticker);
      if (!has(currentLists.allowed, sticker)) {
        currentLists.allowed.push(
          Object.assign(new Named(), {
            id: sticker,
            name,
          }),
        );
      }
      save();
    }
  }
}

function decorate(row: Message) {
  if (isEmpty(row.stickers) || shownOnce.includes(row.message)) return;
  if (row.own && host.boolean("spare_own")) return;
  const blockAll = host.boolean("block_all");
  const author = personId(row.author);
  const server = filterValue(roomParts(row.room)?.[0], (server) => server !== "@me");
  const hidden: [string, string][] = [];
  if (!Array.isArray(row.stickers)) return;
  for (const sticker of row.stickers) {
    if (typeof sticker !== "string") continue;
    const id = discordId(sticker) ?? sticker;
    const why = currentLists.hides(blockAll, id, author, server);
    if (why) hidden.push([id, why]);
  }
  if (hidden.length === 0) return;
  const rows: Row[] = [];
  if (host.boolean("picture")) {
    const picture = uiLib.image("asset:assets/blocked.png", "sticker blocked");
    picture.width = 160;
    picture.height = 188;
    rows.push(uiLib.row([picture]));
  }
  for (const [id, why] of hidden) {
    const name = stickerName(id);
    if (host.boolean("line")) {
      let reason;
      if (why === "Blocked") {
        reason = "Blocked Sticker";
      } else if (why === "All") {
        reason = "Hidden Sticker (every sticker is)";
      } else if (why === "Person") {
        reason = "Hidden Sticker (from someone whose stickers you hide)";
      } else if (why === "Server") {
        reason = "Hidden Sticker (in a server whose stickers you hide)";
      }
      rows.push(uiLib.row([uiLib.text(`${reason}. ID: ${id}, NAME: ${name}`)]));
    }
    if (host.boolean("button")) {
      const called = name === `Sticker ${id}` ? "this sticker" : name;
      const [button, words] =
        why === "Blocked"
          ? [`unblock-${id}`, `Unblock ${called}`]
          : [`always-${id}`, `Always show ${called}`];
      const unblock = why === "Blocked" ? uiLib.danger(button, words) : uiLib.secondary(button, words);
      rows.push(uiLib.row([unblock, uiLib.secondary("show", "Show once")]));
    }
  }
  return Object.assign(new Decoration(), {
    hide_media: true,
    tree: rows.length !== 0 ? uiLib.tree(rows) : undefined,
  }).intoAnswer();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    redecorate();
    if (pageOpen) {
      drawPage();
    }
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "message_create") {
    const payload = event.payload;
    for (const sticker of asArray(getField(payload, "stickers")) ?? []) {
      const id = asString(sticker?.id) ?? "";
      const name = asString(sticker?.name) ?? "";
      learn(id, name);
    }
    const author = getField(payload, "author");
    const id = andThen(asString(author?.id), discordId);
    if (id != null) {
      if (author?.own !== true) {
        const name = asString(author?.display_name) ?? asString(author?.name) ?? id;
        if (lengthOf(peopleNames) < NAMES || hasKey(peopleNames, id)) {
          insert(peopleNames, id, name);
        }
      }
    }
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    currentLists = getStored(host, "lists") ?? new Lists();
    ask("servers.list", {}, "servers");
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      menu(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      pageInput(id, value);
    } else if (input.kind === "widget" && input.slot === "message") {
      const id = input.id;
      const subject = input.subject;
      decorationInput(id, subject);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
