import type { Answer, Json } from "@yapfast/sdk";
import { getStored, putStored, type Host } from "../../kit/host";
import * as h from "../../kit/helpers";
import { ids_in } from "../../kit/settings";
import { discord_id, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const MOST = 100;
export const OPTIONS = 64;

/** An id as the lists compare it: a Discord id's digits, however Yapfast wrote it. */
export function plain(id: string) {
  return discord_id(id) ?? id;
}

/** The old manifest list's rows (typed ids) as entries. */
export function fromRows(rows: Json) {
  try {
    const named = (text: string) =>
      ids_in(text).map((id) =>
        Object.assign(new Named(), {
          name: h.clone(id),
          id,
        }),
      );
    const entries = h.collect(
      h.map(h.iter(h.requireValue(h.as_array(rows))), (row) =>
        Object.assign(new Entry(), {
          find: h.as_str(row?.find) ?? "",
          ignore_case: row?.ignore_case === true,
          ignore_bots: row?.bots !== false,
          whitelist: named(h.as_str(row?.only_in) ?? ""),
          blacklist: named(h.as_str(row?.never_in) ?? ""),
          whitelist_first: row?.priority === "whitelist",
        }),
      ),
    );
    return entries;
  } catch (error) {
    return h.propagate(error);
  }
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
    const calls = [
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
    for (const item of h.items(calls)) {
      const call = item[0];
      const payload = item[1];
      const tag = item[2];
      const answer = host.ask(call, payload, tag);
      if (answer != null) {
        this.take(tag, answer);
      }
    }
    this.build();
  }

  handleResults(tag: string, answer: Answer) {
    if (!h.contains(TAGS, tag)) return false;
    this.take(tag, answer);
    this.build();
    return true;
  }

  take(tag: string, answer: Answer) {
    try {
      if (!h.has(answer, "ok")) return;
      const value = answer.ok;
      const person = (item: Json) => {
        try {
          const id = plain(h.requireValue(h.as_str(h.get(item, "id"))));
          const name = h.as_str(h.get(item, "display_name")) ?? h.as_str(h.get(item, "name")) ?? id;
          const icon = h.filter(h.as_str(h.get(item, "avatar")), (a) => h.starts_with(a, "https://")) ?? "";
          return Object.assign(new Named(), {
            id,
            name,
            kind: "person",
            icon,
          });
        } catch (error) {
          return h.propagate(error);
        }
      };
      if (tag === "kn.me") {
        const me = person(value);
        if (me != null) {
          this.seenPerson(me);
        }
      } else if (tag === "kn.friends" || tag === "kn.members") {
        const items =
          h.otherwise(h.clone(h.as_array(value)), () => h.clone(h.as_array(h.get(value, "members")))) ?? [];
        for (const nextItem of h.items(items)) {
          const found = h.otherwise(person(nextItem), () => person(nextItem?.person));
          if (found != null) {
            this.seenPerson(found);
          }
        }
      } else if (tag === "kn.rooms") {
        this.rooms = h.clone(h.as_array(value)) ?? [];
      } else if (tag === "kn.servers") {
        this.servers = h.collect(
          h.filter_map(h.iter(h.as_array(value)), (server) => {
            try {
              return Object.assign(new Named(), {
                id: h.requireValue(h.as_str(server?.id)),
                name: h.requireValue(h.as_str(server?.name)),
                kind: "server",
                icon: h.filter(h.as_str(server?.icon), (i) => h.starts_with(i, "https://")) ?? "",
              });
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
      }
    } catch (error) {
      return h.propagate(error);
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
      h.remove(this.people, 0);
    }
    this.people = h.append(this.people, person);
    return true;
  }

  build() {
    const serverName = (id: string) =>
      h.map(
        this.servers.find((server) => server.id === id),
        (server) => h.clone(server.name),
      );
    let candidates = h.clone(this.people);
    h.sort_by(candidates, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    for (const room of h.items(this.rooms)) {
      if (room?.dm === true) continue;
      const entry = [h.as_str(room?.id), h.as_str(room?.server)] as const;
      if (!(entry[0] != null && entry[1] != null)) continue;
      const [id, server] = entry;
      const channel = h.map(room_parts(id), (nextItem) => nextItem[1]) ?? id;
      const name = h.as_str(room?.name) ?? channel;
      let label;
      const nextServer = serverName(server);
      if (nextServer != null) {
        label = `#${name} · ${nextServer}`;
      } else {
        label = `#${name}`;
      }
      const icon =
        h.map(
          this.servers.find((s) => s.id === server),
          (s) => h.clone(s.icon),
        ) ?? "";
      candidates = h.append(
        candidates,
        Object.assign(new Named(), {
          id: channel,
          name: label,
          kind: "channel",
          icon,
        }),
      );
    }
    const servers = h.clone(this.servers);
    h.sort_by(servers, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    candidates = h.extended(candidates, servers);
    this.candidates = candidates;
  }

  /** An entry on a list as it shows: what the candidates know of it now. */
  withShown(named: Named) {
    const known = this.candidates.find(
      (c) => c.id === named.id && (named.kind.length === 0 || c.kind === named.kind),
    );
    if (known != null) {
      return h.clone(known);
    } else if (known == null && named.kind.length === 0) {
      return Object.assign(h.clone(named), {
        name: `ID ${named.id}`,
      });
    } else if (known == null) return h.clone(named);
  }

  offered(key: string, taken: Named[]) {
    const find = h.map(h.get(this.finding, key), (f) => f.trim().toLowerCase()) ?? "";
    const matching = h.collect(
      h.filter(
        h.filter(h.iter(this.candidates), (c) => !taken.some((t) => t.id === c.id)),
        (c) => h.is_empty(find) || h.contains(c.name.toLowerCase(), find),
      ),
    );
    const more = h.saturating_sub(matching.length, OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more] as const;
  }

  /** The label a candidate's option shows: a person by name, a channel by `#name · Server`, a server by its name and "(server)". */
  static option(named: Named) {
    if (named.kind === "server") return `${named.name} (server)`;
    return named.name;
  }

  listRows(index: number, list: string, title: string, taken: Named[]) {
    const key = `${index}.${list}`;
    const caption = taken.length === 0 ? title : `${title} · ${taken.length}`;
    let rows = [uiLib.row([uiLib.caption(caption)])];
    for (const item of h.items(h.enumerate(h.iter(taken)))) {
      const [at, named] = item;
      const shown = this.withShown(named);
      let sub;
      const asStrResult = h.as_str(shown.kind);
      if (asStrResult === "person") {
        sub = "Person";
      } else if (asStrResult === "channel") {
        sub = "Channel";
      } else if (asStrResult === "server") {
        sub = "Server";
      } else {
        sub = "Typed in an older version";
      }
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(shown.icon, shown.name, sub, shown.kind === "person", [
            uiLib.ghost(`kw.${key}.remove.${at}`, "Remove"),
          ]),
        ]),
      );
    }
    const offeredResult = this.offered(key, taken);
    const [free, more] = offeredResult;
    const finding = h.clone(h.get(this.finding, key)) ?? "";
    if (this.candidates.length > 12) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.input(`kw.${key}.find`, "Search for a person, channel or server", finding)]),
      );
    }
    if (free.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (!h.is_empty(finding)) return "Nothing matches the search.";
              if (this.candidates.length === 0) return "Your friends, channels and servers load here.";
              return "Nothing more to add.";
            })(),
          ),
        ]),
      );
    } else {
      const options = free.map((c) => [Editor.option(c), h.clone(c.icon)]);
      const chosen = h.otherwise(
        h.clone(
          h.filter(h.get(this.choosing, key), (chosen) =>
            options.some((item) => {
              const name = item[0];
              return h.equal(name, chosen);
            }),
          ),
        ),
        () => h.clone(options[0][0]),
      );
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Add", "", [
            uiLib.picker_with_icons(`kw.${key}.pick`, "", options, chosen),
            uiLib.small(uiLib.secondary(`kw.${key}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
      }
    }
    return rows;
  }

  /** The Keywords part of the page: the entries, then Add keyword entry. */
  rows() {
    let rows = [
      uiLib.row([
        uiLib.caption(this.entries.length === 0 ? "Keywords" : `Keywords · ${this.entries.length}`),
      ]),
    ];
    rows = h.append(rows, uiLib.row([uiLib.muted("Manage keywords")]));
    if (this.entries.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "search",
            "No keywords yet",
            "Add a keyword entry, then a word or a regular expression to be told about.",
          ),
        ]),
      );
    }
    for (const item of h.items(h.enumerate(h.iter(this.entries)))) {
      const [index, entry] = item;
      const title = `Keyword Entry ${index + 1}`;
      if (!h.equal(this.open, index)) {
        const find = h.is_empty(entry.find) ? "No keyword yet" : h.clone(entry.find);
        const sub = `${title} · Whitelist ${h.len(entry.whitelist)} · Blacklist ${h.len(entry.blacklist)}`;
        rows = h.append(
          rows,
          uiLib.row([uiLib.list_row("", find, sub, false, [uiLib.ghost(`kw.${index}.open`, "Edit")])]),
        );
        continue;
      }
      let part = [
        uiLib.row([
          uiLib.setting_with(title, "", [
            uiLib.small(uiLib.ghost(`kw.${index}.close`, "Close")),
            uiLib.small(uiLib.ghost(`kw.${index}.delete`, "Delete")),
          ]),
        ]),
        uiLib.row([uiLib.input(`kw.${index}.find`, "example|regex", entry.find)]),
        uiLib.row([uiLib.switch_(`kw.${index}.ignore_case`, "Ignore Case", "", entry.ignore_case)]),
        uiLib.row([
          uiLib.switch_(
            `kw.${index}.ignore_bots`,
            "Ignore Bots",
            "Ignore messages from bots",
            entry.ignore_bots,
          ),
        ]),
      ];
      part = h.extended(part, this.listRows(index, "white", "Whitelist", entry.whitelist));
      part = h.extended(part, this.listRows(index, "black", "Blacklist", entry.blacklist));
      part = h.append(
        part,
        uiLib.row([
          uiLib.setting(
            "List priority (Advanced)",
            "Which list to prioritize in case a message triggers both lists. If you are not sure, in most common scenarios it is usually set to Blacklist",
            uiLib.segmented(
              `kw.${index}.priority`,
              ["Whitelist", "Blacklist"],
              entry.whitelist_first ? "Whitelist" : "Blacklist",
            ),
          ),
        ]),
      );
      rows = h.append(
        rows,
        uiLib.card(h.flat_map(h.iter(part), (row) => h.clone(h.as_array(row?.cells)) ?? [])),
      );
    }
    if (this.entries.length < MOST) {
      rows = h.append(rows, uiLib.row([uiLib.secondary("kw.new", "Add keyword entry")]));
    }
    return rows;
  }

  handleInput(id: string, value: string) {
    const stripPrefixResult = h.strip_prefix(id, "kw.");
    if (stripPrefixResult == null) return "None";
    const rest = stripPrefixResult;
    if (rest === "new") {
      if (this.entries.length >= MOST) return "None";
      this.entries = h.append(this.entries, Entry.defaults());
      this.open = this.entries.length - 1;
      return "Changed";
    }
    const splitOnceResult = h.split_once(rest, ".");
    if (splitOnceResult == null) return "None";
    const [index, what] = splitOnceResult;
    const parseResult = h.parse(index);
    if (parseResult == null) return "None";
    if (parseResult >= this.entries.length) return "None";
    const on = value === "true";
    if (what === "open") {
      this.open = parseResult;
      return "Redraw";
    } else if (what === "close") {
      this.open = undefined;
      return "Redraw";
    } else if (what === "delete") {
      h.remove(this.entries, parseResult);
      this.open = undefined;
      return "Changed";
    } else if (what === "find") {
      this.entries[parseResult].find = h.joinText(h.chars(value).take(300));
      return "Typed";
    } else if (what === "ignore_case") {
      this.entries[parseResult].ignore_case = on;
    } else if (what === "ignore_bots") {
      this.entries[parseResult].ignore_bots = on;
    } else if (what === "priority") {
      this.entries[parseResult].whitelist_first = value === "Whitelist";
    } else {
      const nextSplitOnceResult = h.split_once(what, ".");
      if (nextSplitOnceResult == null) return "None";
      const [list, action] = nextSplitOnceResult;
      if (list !== "white" && list !== "black") return "None";
      const key = `${parseResult}.${list}`;
      const taken =
        list === "white"
          ? h.clone(this.entries[parseResult].whitelist)
          : h.clone(this.entries[parseResult].blacklist);
      let changed = h.clone(taken);
      if (action === "find") {
        h.insert(this.finding, key, value);
        return "Redraw";
      } else if (action === "pick") {
        h.insert(this.choosing, key, value);
        return "None";
      } else if (action === "add") {
        const chosen = h.clone(h.get(this.choosing, key));
        const offeredResult = this.offered(key, taken);
        const free = offeredResult[0];
        const mapResult = h.map(free.find((c) => h.equal(Editor.option(c), chosen)) ?? h.first(free), (c) =>
          h.clone(c),
        );
        if (mapResult == null) return "None";
        const pick = mapResult;
        changed = h.append(changed, pick);
      } else {
        const filterResult = h.filter(
          h.and_then(h.strip_prefix(action, "remove."), (n) => h.ok(h.parse(n))),
          (at) => at < h.len(changed),
        );
        if (filterResult == null) return "None";
        const at = filterResult;
        h.remove(changed, at);
      }
      if (list === "white") {
        this.entries[parseResult].whitelist = changed;
      } else {
        this.entries[parseResult].blacklist = changed;
      }
    }
    return "Changed";
  }
}
