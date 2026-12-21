import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type Message,
  type Row,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { discord_id, person_id, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const NAMES = 2000;

export function has(list: Named[], id: string) {
  return list.some((entry) => entry.id === id);
}

/** Labels for a drop-down, each once: a name seen twice gets its id's end. */
export function labels(entries: Named[]) {
  return entries.map((entry) => {
    const twice = h.filter(h.iter(entries), (other) => other.name === entry.name).count() > 1;
    if (twice) {
      const tail = h.joinText(h.rev(h.iter(h.collect(h.rev(h.chars(entry.id)).take(4)))));
      return `${entry.name} · ${tail}`;
    } else {
      return entry.name;
    }
  });
}

/** Servers named by their channels, for a Yapfast without `servers.list`: "Server · #general, #memes +3". */
export function serversOfRooms(rooms: Json[]) {
  let servers = [];
  for (const room of h.items(rooms)) {
    const asStrResult = h.as_str(room?.server);
    if (asStrResult == null) continue;
    const server = asStrResult;
    if (server === "@me" || h.any(h.iter(servers), (entry) => h.equal(entry.id, server))) continue;
    const names = h.collect(
      h.filter_map(
        h.filter(h.iter(rooms), (other) => h.equal(h.get(other, "server"), server)),
        (other) => h.as_str(h.get(other, "name")),
      ),
    );
    let nextName;
    const more = names.length;
    if (more === 0) {
      nextName = `Server ${server}`;
    } else if (more === 1 || more === 2) {
      nextName = `Server · ${names.map((name) => `#${name}`).join(", ")}`;
    } else {
      nextName = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
    }
    servers = h.append(
      servers,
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
  const matching = h.collect(
    h.clone(
      h.filter(
        h.iter(from),
        (entry) => nextFind.length === 0 || h.contains(entry.name.toLowerCase(), nextFind),
      ),
    ),
  );
  const more = h.saturating_sub(matching.length, OPTIONS);
  return [h.collect(h.iter(matching).take(OPTIONS)), more] as const;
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
    let items = this.listMut(list);
    const at = h.position(h.iter(items), (item) => item.id === entry.id);
    if (at != null) {
      h.remove(items, at);
      return false;
    } else {
      items = h.append(items, entry);
      return true;
    }
  }

  /** A sticker shown or hidden from its menu: one that hides now shows (it leaves the blocklist, and joins the always-shown when another rule still hides it); one that shows is blocked. */
  flipSticker(blockAll: boolean, sticker: Named, author: string, server: string | undefined) {
    if (this.hides(blockAll, sticker.id, author, server) != null) {
      h.retain(this.blocked, (entry) => entry.id !== sticker.id);
      if (this.hides(blockAll, sticker.id, author, server) != null) {
        this.allowed = h.append(this.allowed, sticker);
      }
      return false;
    } else {
      h.retain(this.allowed, (entry) => entry.id !== sticker.id);
      if (!has(this.blocked, sticker.id)) {
        this.blocked = h.append(this.blocked, sticker);
      }
      return true;
    }
  }
}

export class Blocker {
  host = new Host();
  lists = new Lists();
  names: Record<string, string> = Object.create(null);
  people_names: Record<string, string> = Object.create(null);
  shown_once: string[] = [];
  servers: Named[] = [];
  stickers: Record<string, Named[]> = Object.create(null);
  people: Named[] = [];
  chosen: Record<string, string> = Object.create(null);

  /** What each picker's search holds. */
  finding: Record<string, string> = Object.create(null);

  /** Pictures for the lists and pickers, by id: servers' icons, people's avatars and stickers' own pictures, as Yapfast's answers carry them. */
  pictures: Record<string, string> = Object.create(null);

  /** The sticker menu was asked about this id before its server was known. */
  page_open = false;

  save() {
    const lists = h.clone(this.lists);
    putStored(this.host, "lists", lists);
    redecorate();
    if (this.page_open) {
      this.drawPage();
    }
  }

  stickerName(id: string) {
    {
      const name = h.get(this.names, id);
      if (name != null) return h.clone(name);
    }
    return h.otherwise(
      h.map(
        h.find(h.flatten(h.values(this.stickers)), (entry) => h.equal(entry.id, id)),
        (entry) => h.clone(entry.name),
      ),
      () => `Sticker ${id}`,
    );
  }

  learn(id: string, name: string) {
    if (id.length === 0 || name.length === 0) return;
    if (h.len(this.names) >= NAMES && !h.contains_key(this.names, id)) {
      const first = h.keys(this.names).next();
      if (first != null) {
        h.remove(this.names, first);
      }
    }
    h.insert(this.names, id, name);
    let renamed = false;
    for (const list of h.items([this.lists.blocked, this.lists.allowed])) {
      for (const nextItem of h.items(
        h.filter(h.iter(list), (entry) => h.equal(entry.id, id) && h.starts_with(entry.name, "Sticker ")),
      )) {
        nextItem.name = name;
        renamed = true;
      }
    }
    if (renamed) {
      const lists = h.clone(this.lists);
      putStored(this.host, "lists", lists);
    }
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "servers" && answer === "unsupported") {
        this.ask(
          "rooms.list",
          {
            limit: 400,
          },
          "rooms",
        );
        return;
      }
      if (!h.has(answer, "ok")) return;
      const value = answer.ok;
      if (tag === "rooms") {
        const rooms = h.clone(h.as_array(value)) ?? [];
        this.servers = serversOfRooms(rooms);
      } else if (tag === "servers") {
        this.servers = h.collect(
          h.filter_map(h.iter(h.as_array(value)), (server) => {
            try {
              return Object.assign(new Named(), {
                id: h.requireValue(h.as_str(server?.id)),
                name: h.as_str(server?.name) ?? "Server",
              });
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        for (const item of h.items(h.iter(h.as_array(value)))) {
          const server = item;
          this.keepPicture(h.as_str(server?.id), h.as_str(server?.icon));
        }
        h.sort_by_key(this.servers, (server) => server.name.toLowerCase());
      } else if (tag === "friends" || tag === "blocked") {
        for (const person of h.items(h.iter(h.as_array(value)))) {
          const andThenResult = h.and_then(h.as_str(person?.id), discord_id);
          if (andThenResult == null) continue;
          const id = andThenResult;
          const name = h.as_str(person?.name) ?? h.as_str(person?.username) ?? id;
          h.insert(this.people_names, id, name);
          this.keepPicture(id, h.as_str(person?.avatar));
        }
        this.refreshPeople();
      } else {
        const server = h.strip_prefix(tag, "details:");
        if (server != null) {
          const list = h.collect(
            h.filter_map(h.iter(h.as_array(h.get(value, "stickers"))), (sticker) => {
              try {
                return Object.assign(new Named(), {
                  id: h.requireValue(h.as_str(sticker?.id)),
                  name: h.as_str(sticker?.name) ?? "sticker",
                });
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          for (const item of h.items(list)) {
            const sticker = item;
            h.entry(this.names, h.clone(sticker.id)).orInsertWith(() => h.clone(sticker.name));
          }
          for (const item of h.items(h.iter(h.as_array(h.get(value, "stickers"))))) {
            const sticker = item;
            this.keepPicture(h.as_str(sticker?.id), h.as_str(sticker?.url));
          }
          h.insert(this.stickers, server, list);
        }
      }
      if (this.page_open) {
        this.drawPage();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  refreshPeople() {
    this.people = h.collect(
      h.map(h.iter(this.people_names), (item) => {
        const [id, name] = item;
        return Object.assign(new Named(), {
          id,
          name,
        });
      }),
    );
    h.sort_by_key(this.people, (person) => person.name.toLowerCase());
  }

  openPage() {
    this.page_open = true;
    this.refreshPeople();
    this.ask("servers.list", {}, "servers");
    this.ask("people.friends", {}, "friends");
    this.ask("people.blocked", {}, "blocked");
    this.drawPage();
  }

  /** What a picker offers under its search: `servers`, `people`, or a sticker picker's `<list>.server`. */
  offered(key: string) {
    const from = key === "people" ? this.people : this.servers;
    return narrowed(from, h.map(h.get(this.finding, key), h.as_str) ?? "");
  }

  /** Keeps an `https://` picture for `id`, at most `NAMES` of them. */
  keepPicture(id: string | undefined, picture: string | undefined) {
    const entry = [id, picture] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const [nextId, nextPicture] = entry;
    if (
      nextPicture.startsWith("https://") &&
      (h.len(this.pictures) < NAMES || h.contains_key(this.pictures, nextId))
    ) {
      h.insert(this.pictures, nextId, nextPicture);
    }
  }

  picture(id: string) {
    return h.clone(h.get(this.pictures, id)) ?? "";
  }

  /** Picker options, each with its picture. */
  options(entries: Named[]) {
    return h.collect(
      h.map(h.zip(h.iter(labels(entries)), entries), (item) => {
        const [label, entry] = item;
        return [label, this.picture(entry.id)];
      }),
    );
  }

  /** A search field over a picker, when it has more than a drop-down takes or a search is typed. */
  searchRows(key: string, more: number, what: string) {
    const finding = h.clone(h.get(this.finding, key)) ?? "";
    let rows: Row[] = [];
    if (more > 0 || !h.is_empty(finding)) {
      rows = h.append(rows, uiLib.row([uiLib.input(`find.${key}`, `Search for ${what}`, finding)]));
    }
    if (more > 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
    }
    return rows;
  }

  /** The server a sticker picker shows, asking for its stickers once. */
  pickerServer(list: string) {
    try {
      const label = h.clone(h.get(this.chosen, `${list}.server`));
      const offeredResult = this.offered(`${list}.server`);
      const servers = offeredResult[0];
      const names = labels(servers);
      const at =
        h.and_then(label, (nextLabel) => h.position(h.iter(names), (name) => h.equal(name, nextLabel))) ?? 0;
      const server = h.requireValue(h.clone(h.get(servers, at)));
      if (!h.contains_key(this.stickers, server.id)) {
        h.insert(this.stickers, h.clone(server.id), []);
        this.ask(
          "servers.details",
          {
            server: server.id,
          },
          `details:${server.id}`,
        );
      }
      return server;
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** A list's caption and its entries, each with its picture and Remove, or `empty` when it has none. */
  listRows(list: string, title: string, empty: Json) {
    const entries = this.lists.list(list);
    const caption = entries.length === 0 ? title : `${title} · ${entries.length}`;
    let rows = [uiLib.row([uiLib.caption(caption)])];
    if (entries.length === 0) {
      rows = h.append(rows, uiLib.row([empty]));
    }
    for (const item of h.items(h.enumerate(h.iter(entries)))) {
      const [index, entry] = item;
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(this.picture(entry.id), entry.name, "", list === "people", [
            uiLib.ghost(`remove.${list}.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    return rows;
  }

  stickerPicker(list: string) {
    const key = `${list}.server`;
    const offeredResult = this.offered(key);
    const [offered, more] = offeredResult;
    let rows = this.searchRows(key, more, "a server");
    const pickerServerResult = this.pickerServer(list);
    if (pickerServerResult == null) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            this.servers.length === 0
              ? "Your servers load here. You can also right-click a sticker in a message."
              : "No server matches the search.",
          ),
        ]),
      );
      return rows;
    }
    const server = pickerServerResult;
    const servers = this.options(offered);
    const serverLabel = h.clone(
      servers[h.position(h.iter(offered), (s) => h.equal(s.id, server.id)) ?? 0][0],
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Add a sticker from",
          "",
          uiLib.picker_with_icons(`pick.${list}.server`, "", servers, serverLabel),
        ),
      ]),
    );
    const stickers = h.clone(h.get(this.stickers, server.id)) ?? [];
    if (h.is_empty(stickers)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("No stickers in this server, or they are still loading.")]),
      );
    } else {
      const options = this.options(stickers);
      const chosen = h.otherwise(
        h.clone(
          h.filter(h.get(this.chosen, `${list}.sticker`), (label) =>
            options.some((item) => {
              const name = item[0];
              return h.equal(name, label);
            }),
          ),
        ),
        () => h.clone(options[0][0]),
      );
      rows = h.append(
        rows,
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

  simplePicker(list: string, label: string, what: string, none: string) {
    const offeredResult = this.offered(list);
    const [from, more] = offeredResult;
    let rows = this.searchRows(list, more, what);
    if (from.length === 0) {
      const searched = h.is_some_and(h.get(this.finding, list), (find) => !h.is_empty(find.trim()));
      rows = h.append(rows, uiLib.row([uiLib.muted(searched ? "Nothing matches the search." : none)]));
      return rows;
    }
    const options = this.options(from);
    const chosen = h.otherwise(
      h.clone(
        h.filter(h.get(this.chosen, list), (value) =>
          options.some((item) => {
            const name = item[0];
            return h.equal(name, value);
          }),
        ),
      ),
      () => h.clone(options[0][0]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with(label, "", [
          uiLib.picker_with_icons(`pick.${list}`, "", options, chosen),
          uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
        ]),
      ]),
    );
    return rows;
  }

  drawPage() {
    let rows = [uiLib.row([uiLib.settings_form(["picture", "line", "button"])])];
    rows = h.extended(
      rows,
      this.listRows(
        "blocked",
        "Blocked Stickers",
        uiLib.muted(
          "None yet. Right-click a sticker in a message and pick Hide or show this sticker, or add one here.",
        ),
      ),
    );
    rows = h.extended(rows, this.stickerPicker("blocked"));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "Hiding a sticker hides its message's pictures and files too: Yapfast hides a message's media together.",
        ),
      ]),
    );
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["block_all", "spare_own"])]));
    rows = h.extended(
      rows,
      this.listRows(
        "allowed",
        "Always shown",
        uiLib.muted("None yet. These show even where stickers are hidden, and while every sticker is."),
      ),
    );
    rows = h.extended(rows, this.stickerPicker("allowed"));
    rows = h.extended(
      rows,
      this.listRows(
        "people",
        "People whose stickers are hidden",
        uiLib.muted("Nobody yet. You can also use a person's menu."),
      ),
    );
    rows = h.extended(
      rows,
      this.simplePicker(
        "people",
        "Add a person",
        "a person",
        "Your friends, the people you blocked and those whose messages you saw while this plugin ran show up here.",
      ),
    );
    rows = h.extended(
      rows,
      this.listRows(
        "servers",
        "Servers where stickers are hidden",
        uiLib.muted("None yet. You can also use a server's menu."),
      ),
    );
    rows = h.extended(
      rows,
      this.simplePicker("servers", "Add a server", "a server", "Your servers load here."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  pageInput(id: string, value: string) {
    if (id === "#opened") {
      this.openPage();
      return;
    }
    const key = h.strip_prefix(id, "find.");
    if (key != null) {
      h.insert(this.finding, key, value);
      this.drawPage();
      return;
    }
    const what = h.strip_prefix(id, "pick.");
    if (what != null) {
      h.insert(this.chosen, what, value);
      if (h.ends_with(what, ".server")) {
        this.drawPage();
      }
      return;
    }
    {
      const list = h.strip_prefix(id, "add.");
      if (list != null) {
        let entry;
        if (list === "blocked" || list === "allowed") {
          const pickerServerResult = this.pickerServer(list);
          if (pickerServerResult == null) return;
          const server = pickerServerResult;
          const stickers = h.clone(h.get(this.stickers, server.id)) ?? [];
          const names = labels(stickers);
          const label = h.clone(h.get(this.chosen, `${list}.sticker`));
          const at =
            h.and_then(label, (nextLabel) => h.position(h.iter(names), (name) => h.equal(name, nextLabel))) ??
            0;
          entry = h.clone(h.get(stickers, at));
        } else if (list === "people" || list === "servers") {
          const offeredResult = this.offered(list);
          const from = offeredResult[0];
          const names = labels(from);
          const label = h.clone(h.get(this.chosen, list));
          const at =
            h.and_then(label, (nextLabel) => h.position(h.iter(names), (name) => h.equal(name, nextLabel))) ??
            0;
          entry = h.clone(h.get(from, at));
        } else {
          entry = undefined;
        }
        const nextEntry = entry;
        if (nextEntry == null) return;
        let items = this.lists.listMut(list);
        if (!has(items, nextEntry.id)) {
          items = h.append(items, nextEntry);
        }
        this.save();
        return;
      }
    }
    const rest = h.strip_prefix(id, "remove.");
    if (rest != null) {
      const splitOnceResult = h.split_once(rest, ".");
      if (splitOnceResult == null) return;
      const [list, index] = splitOnceResult;
      const parseResult = h.parse(index);
      if (parseResult == null) return;
      const items = this.lists.listMut(list);
      if (parseResult < items.length) {
        h.remove(items, parseResult);
      }
      this.save();
      return;
    }
  }

  menu(action: string, target: string) {
    const blockAll = this.host.boolean("block_all");
    if (action === "sticker") {
      const id = discord_id(target) ?? target;
      const name = this.stickerName(id);
      const hidden = this.lists.flipSticker(
        blockAll,
        Object.assign(new Named(), {
          id,
          name: h.clone(name),
        }),
        "",
        undefined,
      );
      uiLib.toast(hidden ? `${name} is hidden now` : `${name} shows again`);
      this.save();
    } else if (action === "person") {
      const id = discord_id(target) ?? target;
      const name = this.personName(id);
      const on = this.lists.toggle(
        "people",
        Object.assign(new Named(), {
          id,
          name: h.clone(name),
        }),
      );
      uiLib.toast(on ? `${name}'s stickers are hidden now` : `${name}'s stickers show again`);
      this.save();
    } else if (action === "server") {
      const id = discord_id(target) ?? target;
      const name = h.otherwise(
        h.map(
          this.servers.find((server) => server.id === id),
          (server) => h.clone(server.name),
        ),
        () => `Server ${id}`,
      );
      const on = this.lists.toggle(
        "servers",
        Object.assign(new Named(), {
          id,
          name: h.clone(name),
        }),
      );
      uiLib.toast(on ? `Stickers in ${name} are hidden now` : `Stickers in ${name} show again`);
      this.save();
    }
  }

  personName(id: string) {
    {
      const name = h.get(this.people_names, id);
      if (name != null) return h.clone(name);
    }
    const askResult = this.host.ask(
      "people.get",
      {
        person: id,
      },
      "person",
    );
    if (askResult != null && h.has(askResult, "ok") && askResult.ok != null) {
      const person = askResult.ok;
      return h.as_str(h.get(person, "display_name")) ?? h.as_str(h.get(person, "name")) ?? id;
    } else {
      return `User ${id}`;
    }
  }

  decorationInput(id: string, subject: string) {
    if (id === "show") {
      h.insert(this.shown_once, subject);
      redecorate();
      return;
    }
    const sticker = h.strip_prefix(id, "unblock-");
    if (sticker != null) {
      h.retain(this.lists.blocked, (entry) => entry.id !== sticker);
      this.save();
    } else {
      const sticker = h.strip_prefix(id, "always-");
      if (sticker != null) {
        const name = this.stickerName(sticker);
        if (!has(this.lists.allowed, sticker)) {
          this.lists.allowed = h.append(
            this.lists.allowed,
            Object.assign(new Named(), {
              id: sticker,
              name,
            }),
          );
        }
        this.save();
      }
    }
  }

  decorate(row: Message) {
    if (h.is_empty(row.stickers) || h.contains(this.shown_once, row.message)) return;
    if (row.own && this.host.boolean("spare_own")) return;
    const blockAll = this.host.boolean("block_all");
    const author = person_id(row.author);
    const server = h.filter(
      h.map(room_parts(row.room), (item) => item[0]),
      (server) => server !== "@me",
    );
    const hidden = h.collect(
      h.filter_map(h.iter(row.stickers), (sticker) => {
        const id = discord_id(sticker) ?? sticker;
        return h.map(this.lists.hides(blockAll, id, author, server), (why) => [id, why]);
      }),
    );
    if (hidden.length === 0) return;
    let rows: Row[] = [];
    if (this.host.boolean("picture")) {
      const picture = uiLib.image("asset:assets/blocked.png", "sticker blocked");
      picture.width = 160;
      picture.height = 188;
      rows = h.append(rows, uiLib.row([picture]));
    }
    for (const item of h.items(hidden)) {
      const [id, why] = item;
      const name = this.stickerName(id);
      if (this.host.boolean("line")) {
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
        rows = h.append(rows, uiLib.row([uiLib.text(`${reason}. ID: ${id}, NAME: ${name}`)]));
      }
      if (this.host.boolean("button")) {
        const called = h.equal(name, `Sticker ${id}`) ? "this sticker" : h.clone(name);
        const entry =
          why === "Blocked"
            ? [`unblock-${id}`, `Unblock ${called}`]
            : [`always-${id}`, `Always show ${called}`];
        const [button, words] = entry;
        const unblock = why === "Blocked" ? uiLib.danger(button, words) : uiLib.secondary(button, words);
        rows = h.append(rows, uiLib.row([unblock, uiLib.secondary("show", "Show once")]));
      }
    }
    return Object.assign(new Decoration(), {
      hide_media: true,
      tree: rows.length !== 0 ? uiLib.tree(rows) : undefined,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.lists = getStored(this.host, "lists") ?? new Lists();
    this.ask("servers.list", {}, "servers");
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
      if (this.page_open) {
        this.drawPage();
      }
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "message_create") {
      const payload = event.payload;
      for (const sticker of h.items(h.iter(h.as_array(h.get(payload, "stickers"))))) {
        const id = h.as_str(sticker?.id) ?? "";
        const name = h.as_str(sticker?.name) ?? "";
        this.learn(id, name);
      }
      const author = h.get(payload, "author");
      const andThenResult = h.and_then(h.as_str(author?.id), discord_id);
      if (andThenResult != null) {
        const id = andThenResult;
        if (author?.own !== true) {
          const name = h.as_str(author?.display_name) ?? h.as_str(author?.name) ?? id;
          if (h.len(this.people_names) < NAMES || h.contains_key(this.people_names, id)) {
            h.insert(this.people_names, id, name);
          }
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.menu(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    } else if (input.kind === "widget" && input.slot === "message") {
      const id = input.id;
      const subject = input.subject;
      this.decorationInput(id, subject);
    }
  }
}

const plugin = new Blocker();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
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
