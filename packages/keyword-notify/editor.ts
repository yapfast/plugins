import type { Answer, Json } from "@yapfast/sdk";
import { getStored, putStored, type Host } from "../../kit/host";
import {
  as_array as asArray,
  as_str as asString,
  clone,
  cmp,
  filter as filterValue,
  get as getField,
  has as hasField,
  map as mapValue,
  parse as parseInteger,
  remove,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { ids_in } from "../../kit/settings";
import { discord_id, room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const MOST = 100;
export const OPTIONS = 64;

/** An id as the lists compare it: a Discord id's digits, however Yapfast wrote it. */
export function plain(id: string) {
  return discord_id(id) ?? id;
}

/** The old manifest list's rows (typed ids) as entries. */
export function fromRows(rows: Json) {
  const named = (text: string) =>
    ids_in(text).map((id) =>
      Object.assign(new Named(), {
        name: id,
        id,
      }),
    );
  const list = asArray(rows);
  if (!list) return;
  const entries = list.map((row) =>
    Object.assign(new Entry(), {
      find: asString(row?.find) ?? "",
      ignore_case: row?.ignore_case === true,
      ignore_bots: row?.bots !== false,
      whitelist: named(asString(row?.only_in) ?? ""),
      blacklist: named(asString(row?.never_in) ?? ""),
      whitelist_first: row?.priority === "whitelist",
    }),
  );
  return entries;
}

export const TAGS = ["kn.me", "kn.friends", "kn.members", "kn.rooms", "kn.servers"];

export class Named {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.kind.length === 0) delete result.kind;
    if (this.icon.length === 0) delete result.icon;
    return result;
  }

  /** A person's or server's Discord id, or a channel's own id. */
  id = "";
  name = "";

  /** `person`, `channel` or `server`; empty for an id typed in an older version. */
  kind = "";
  icon = "";
}

export class Entry {
  find = "";
  ignore_case = false;
  ignore_bots = false;
  whitelist: Named[] = [];
  blacklist: Named[] = [];

  /** List priority (Advanced): the whitelist wins when a message is on both. */
  whitelist_first = false;
  static defaults() {
    return Object.assign(new Entry(), {
      find: "",
      ignore_case: false,
      ignore_bots: true,
      whitelist: [],
      blacklist: [],
      whitelist_first: false,
    });
  }
}

export class Editor {
  entries: Entry[] = [];
  open: number | undefined = undefined;
  people: Named[] = [];
  rooms: Json[] = [];
  servers: Named[] = [];
  candidates: Named[] = [];

  /** Each list's search and pick, by `<entry>.<list>`. */
  finding: Record<string, string> = Object.create(null);
  choosing: Record<string, string> = Object.create(null);
  load(host: Host) {
    this.entries = getStored(host, "entries") ?? [];
  }
  save(host: Host) {
    putStored(host, "entries", this.entries);
  }
  refresh(host: Host) {
    const calls: [string, object, string][] = [
      ["account.me", {}, TAGS[0]],
      ["people.friends", {}, TAGS[1]],
      ["people.members", {}, TAGS[2]],
      [
        "rooms.list",
        {
          limit: 400,
        },
        TAGS[3],
      ],
      ["servers.list", {}, TAGS[4]],
    ];
    for (const [call, payload, tag] of calls) {
      const answer = host.ask(call, payload, tag);
      if (answer != null) {
        this.take(tag, answer);
      }
    }
    this.build();
  }
  handleResults(tag: string, answer: Answer) {
    if (!TAGS.includes(tag)) return false;
    this.take(tag, answer);
    this.build();
    return true;
  }
  take(tag: string, answer: Answer) {
    if (!hasField(answer, "ok")) return;
    const value = answer.ok;
    const person = (item: Json) => {
      const raw = asString(getField(item, "id"));
      if (raw == null) return;
      const id = plain(raw);
      const name = asString(getField(item, "display_name")) ?? asString(getField(item, "name")) ?? id;
      const icon = filterValue(asString(getField(item, "avatar")), (a) => a.startsWith("https://")) ?? "";
      return Object.assign(new Named(), {
        id,
        name,
        kind: "person",
        icon,
      });
    };
    if (tag === "kn.me") {
      const me = person(value);
      if (me != null) {
        this.seenPerson(me);
      }
    } else if (tag === "kn.friends" || tag === "kn.members") {
      const items = asArray(value) ?? asArray(getField(value, "members")) ?? [];
      for (const nextItem of items) {
        const found = person(nextItem) ?? person(nextItem?.person);
        if (found != null) {
          this.seenPerson(found);
        }
      }
    } else if (tag === "kn.rooms") {
      this.rooms = asArray(value) ?? [];
    } else if (tag === "kn.servers") {
      this.servers = (asArray(value) ?? [])
        .map((server) => {
          if (typeof server?.id !== "string" || typeof server?.name !== "string") return;
          return Object.assign(new Named(), {
            id: server.id,
            name: server.name,
            kind: "server",
            icon: filterValue(asString(server?.icon), (i) => i.startsWith("https://")) ?? "",
          });
        })
        .filter((value) => value != null);
    }
  }

  /** Someone who wrote while the plugin ran, offered from now on. */
  seen(id: string, name: string, avatar: string) {
    const nextAvatar = avatar.startsWith("https://") ? avatar : "";
    if (
      this.seenPerson(
        Object.assign(new Named(), {
          id: plain(id),
          name,
          kind: "person",
          icon: nextAvatar,
        }),
      )
    ) {
      this.build();
    }
  }
  seenPerson(person: Named) {
    if (person.id.length === 0 || this.people.some((known) => known.id === person.id)) return false;
    if (this.people.length >= 500) {
      remove(this.people, 0);
    }
    this.people.push(person);
    return true;
  }
  build() {
    const serverName = (id: string) => this.servers.find((server) => server.id === id)?.name;
    const candidates = this.people.slice();
    candidates.sort((a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    for (const room of this.rooms) {
      if (!room || typeof room !== "object" || Array.isArray(room)) continue;
      if (room?.dm === true) continue;
      const entry = [asString(room?.id), asString(room?.server)] as const;
      if (!(entry[0] != null && entry[1] != null)) continue;
      const [id, server] = entry;
      const channel = room_parts(id)?.[1] ?? id;
      const name = asString(room?.name) ?? channel;
      let label;
      const nextServer = serverName(server);
      if (nextServer != null) {
        label = `#${name} · ${nextServer}`;
      } else {
        label = `#${name}`;
      }
      const icon = this.servers.find((s) => s.id === server)?.icon ?? "";
      candidates.push(
        Object.assign(new Named(), {
          id: channel,
          name: label,
          kind: "channel",
          icon,
        }),
      );
    }
    const servers = this.servers.slice();
    servers.sort((a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    candidates.push(...servers);
    this.candidates = candidates;
  }

  /** An entry on a list as it shows: what the candidates know of it now. */
  withShown(named: Named) {
    const known = this.candidates.find(
      (c) => c.id === named.id && (named.kind.length === 0 || c.kind === named.kind),
    );
    if (known != null) {
      return clone(known);
    } else if (known == null && named.kind.length === 0) {
      return Object.assign(clone(named), {
        name: `ID ${named.id}`,
      });
    } else if (known == null) return clone(named);
  }
  offered(key: string, taken: Named[]) {
    const find = mapValue(this.finding[key], (f) => f.trim().toLowerCase()) ?? "";
    const matching = this.candidates
      .filter((c) => !taken.some((t) => t.id === c.id))
      .filter((c) => !find?.length || c.name.toLowerCase().includes(find));
    const more = Math.max(0, matching.length - OPTIONS);
    return [matching.slice(0, OPTIONS), more] as const;
  }

  /** The label a candidate's option shows: a person by name, a channel by `#name · Server`, a server by its name and "(server)". */
  static option(named: Named) {
    if (named.kind === "server") return `${named.name} (server)`;
    return named.name;
  }
  listRows(index: number, list: string, title: string, taken: Named[]) {
    const key = `${index}.${list}`;
    const caption = taken.length === 0 ? title : `${title} · ${taken.length}`;
    const rows = [ui.row([ui.caption(caption)])];
    for (const [at, named] of taken.entries()) {
      const shown = this.withShown(named) ?? named;
      let sub;
      const kind = asString(shown.kind);
      if (kind === "person") {
        sub = "Person";
      } else if (kind === "channel") {
        sub = "Channel";
      } else if (kind === "server") {
        sub = "Server";
      } else {
        sub = "Typed in an older version";
      }
      rows.push(
        ui.row([
          ui.list_row(shown.icon, shown.name, sub, shown.kind === "person", [
            ui.ghost(`kw.${key}.remove.${at}`, "Remove"),
          ]),
        ]),
      );
    }
    const [free, more] = this.offered(key, taken);
    const finding = this.finding[key] ?? "";
    if (this.candidates.length > 12) {
      rows.push(ui.row([ui.input(`kw.${key}.find`, "Search for a person, channel or server", finding)]));
    }
    if (free.length === 0) {
      rows.push(
        ui.row([
          ui.muted(
            (finding?.length ?? 0) > 0
              ? "Nothing matches the search."
              : this.candidates.length === 0
                ? "Your friends, channels and servers load here."
                : "Nothing more to add.",
          ),
        ]),
      );
    } else {
      const options = free.map((c) => [Editor.option(c), c.icon]);
      const chosen =
        clone(
          filterValue(this.choosing[key], (chosen) =>
            options.some((item) => {
              const name = item[0];
              return name === chosen;
            }),
          ),
        ) ?? options[0][0];
      rows.push(
        ui.row([
          ui.setting_with("Add", "", [
            ui.picker_with_icons(`kw.${key}.pick`, "", options, chosen),
            ui.small(ui.secondary(`kw.${key}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows.push(ui.row([ui.muted(`${more} more: search to find them.`)]));
      }
    }
    return rows;
  }

  /** The Keywords part of the page: the entries, then Add keyword entry. */
  rows() {
    const rows = [
      ui.row([ui.caption(this.entries.length === 0 ? "Keywords" : `Keywords · ${this.entries.length}`)]),
    ];
    rows.push(ui.row([ui.muted("Manage keywords")]));
    if (this.entries.length === 0) {
      rows.push(
        ui.row([
          ui.empty_state(
            "search",
            "No keywords yet",
            "Add a keyword entry, then a word or a regular expression to be told about.",
          ),
        ]),
      );
    }
    for (const [index, entry] of this.entries.entries()) {
      const title = `Keyword Entry ${index + 1}`;
      if (this.open !== index) {
        const find = !entry.find?.length ? "No keyword yet" : entry.find;
        const sub = `${title} · Whitelist ${entry.whitelist.length} · Blacklist ${entry.blacklist.length}`;
        rows.push(ui.row([ui.list_row("", find, sub, false, [ui.ghost(`kw.${index}.open`, "Edit")])]));
        continue;
      }
      const part = [
        ui.row([
          ui.setting_with(title, "", [
            ui.small(ui.ghost(`kw.${index}.close`, "Close")),
            ui.small(ui.ghost(`kw.${index}.delete`, "Delete")),
          ]),
        ]),
        ui.row([ui.input(`kw.${index}.find`, "example|regex", entry.find)]),
        ui.row([ui.switch_(`kw.${index}.ignore_case`, "Ignore Case", "", entry.ignore_case)]),
        ui.row([
          ui.switch_(
            `kw.${index}.ignore_bots`,
            "Ignore Bots",
            "Ignore messages from bots",
            entry.ignore_bots,
          ),
        ]),
      ];
      part.push(...this.listRows(index, "white", "Whitelist", entry.whitelist));
      part.push(...this.listRows(index, "black", "Blacklist", entry.blacklist));
      part.push(
        ui.row([
          ui.setting(
            "List priority (Advanced)",
            "Which list to prioritize in case a message triggers both lists. If you are not sure, in most common scenarios it is usually set to Blacklist",
            ui.segmented(
              `kw.${index}.priority`,
              ["Whitelist", "Blacklist"],
              entry.whitelist_first ? "Whitelist" : "Blacklist",
            ),
          ),
        ]),
      );
      rows.push(ui.card(part.flatMap((row) => asArray(row?.cells) ?? [])));
    }
    if (this.entries.length < MOST) {
      rows.push(ui.row([ui.secondary("kw.new", "Add keyword entry")]));
    }
    return rows;
  }
  handleInput(id: string, value: string) {
    const rest = stripPrefix(id, "kw.");
    if (rest == null) return "None";
    if (rest === "new") {
      if (this.entries.length >= MOST) return "None";
      this.entries.push(Entry.defaults());
      this.open = this.entries.length - 1;
      return "Changed";
    }
    const parts = splitOnce(rest, ".");
    if (parts == null) return "None";
    const [index, what] = parts;
    const parsedIndex = parseInteger(index);
    if (parsedIndex == null) return "None";
    if (parsedIndex >= this.entries.length) return "None";
    const on = value === "true";
    if (what === "open") {
      this.open = parsedIndex;
      return "Redraw";
    } else if (what === "close") {
      this.open = undefined;
      return "Redraw";
    } else if (what === "delete") {
      remove(this.entries, parsedIndex);
      this.open = undefined;
      return "Changed";
    } else if (what === "find") {
      this.entries[parsedIndex].find = [...value].slice(0, 300).join("");
      return "Typed";
    } else if (what === "ignore_case") {
      this.entries[parsedIndex].ignore_case = on;
    } else if (what === "ignore_bots") {
      this.entries[parsedIndex].ignore_bots = on;
    } else if (what === "priority") {
      this.entries[parsedIndex].whitelist_first = value === "Whitelist";
    } else {
      const fields = splitOnce(what, ".");
      if (fields == null) return "None";
      const [list, action] = fields;
      if (list !== "white" && list !== "black") return "None";
      const key = `${parsedIndex}.${list}`;
      const taken =
        list === "white"
          ? clone(this.entries[parsedIndex].whitelist)
          : clone(this.entries[parsedIndex].blacklist);
      const changed = taken.slice();
      if (action === "find") {
        this.finding[key] = value;
        return "Redraw";
      } else if (action === "pick") {
        this.choosing[key] = value;
        return "None";
      } else if (action === "add") {
        const chosen = this.choosing[key];
        const [free] = this.offered(key, taken);
        const pick = mapValue(free.find((c) => Editor.option(c) === chosen) ?? free[0], (c) => clone(c));
        if (pick == null) return "None";
        changed.push(pick);
      } else {
        const match = filterValue(
          parseInteger(stripPrefix(action, "remove.") ?? ""),
          (at) => at < changed.length,
        );
        if (match == null) return "None";
        const at = match;
        remove(changed, at);
      }
      if (list === "white") {
        this.entries[parsedIndex].whitelist = changed;
      } else {
        this.entries[parsedIndex].blacklist = changed;
      }
    }
    return "Changed";
  }
}
