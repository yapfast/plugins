import { register, type Answer, type Batch, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, integerSetting, post, putStored } from "../../kit/host";
import { fill, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** The voice rooms of a `rooms.list` answer, those with someone in them. */
export function places(rooms: Json) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(rooms)), (room) => {
        try {
          const voice = h.requireValue(h.as_array(room?.voice));
          if (h.is_empty(voice)) return;
          return Object.assign(new Place(), {
            id: h.requireValue(h.as_str(room?.id)),
            name: h.as_str(room?.name) ?? "",
            server: h.map(h.as_str(room?.server), bare),
            dm: room?.dm === true,
            people: h.collect(
              h.filter_map(h.iter(voice), (person) => {
                try {
                  return [
                    h.requireValue(h.as_str(person?.id)),
                    h.as_str(person?.name) ?? "",
                    person?.own === true,
                  ];
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            ),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** A server id without the network's prefix, so every answer's ids compare. */
export function bare(id: string) {
  return server_id(id);
}

/** Where everyone is: person to room. */
export function whereabouts(nextPlaces: Place[]) {
  const out = Object.create(null);
  for (const place of nextPlaces) {
    for (const nextItem of h.items(place.people)) {
      const id = nextItem[0];
      const own = nextItem[2];
      if (!own) {
        h.entry(out, h.clone(id)).orInsertWith(() => h.clone(place.id));
      }
    }
  }
  return out;
}

export function changes(before: Record<string, string>, after: Record<string, string>) {
  let out = [];
  for (const item of h.items(after)) {
    const [person, room] = item;
    const getResult = h.get(before, person);
    if (getResult == null) {
      out = h.append(out, {
        variant: "Join",
        ...{
          person: h.clone(person),
          room: h.clone(room),
        },
      });
    } else if (getResult != null && !h.equal(getResult, room)) {
      const from = getResult;
      out = h.append(out, {
        variant: "Move",
        ...{
          person: h.clone(person),
          from: h.clone(from),
          room: h.clone(room),
        },
      });
    }
  }
  for (const item of h.items(before)) {
    const [person, room] = item;
    if (!h.contains_key(after, person)) {
      out = h.append(out, {
        variant: "Leave",
        ...{
          person: h.clone(person),
          room: h.clone(room),
        },
      });
    }
  }
  return out;
}

/** `a`, `a and b`, `a, b and c`. */
export function joined(names: string[]) {
  if (names.length === 0) return "";
  if (names.length === 1) {
    const one = names[0];
    return one;
  } else if (names.length >= 2) {
    const rest = names.slice(0, -1);
    const last = names.at(-1);
    return `${rest.join(", ")} and ${last}`;
  }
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
    let nextShown = h.collect(h.clone(h.iter(others).take(10)));
    if (others.length > 10) {
      nextShown.push(`${others.length - 10} more`);
    }
    out += joined(nextShown);
  }
  return out;
}

export function readList(value: Json | undefined) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.and_then(value, (entry) => h.clone(h.as_array(entry))) ?? []), (entry) => {
        try {
          return Object.assign(new Named(), {
            id: h.requireValue(h.as_str(h.get(entry, "id"))),
            name: h.as_str(h.get(entry, "name")) ?? "",
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

export function writeList(list: Named[]) {
  return list.map((entry) => ({
    id: entry.id,
    name: entry.name,
  }));
}
export const LISTS = [
  ["only", "Allowed friends", "None yet, so every friend counts.", "a friend"],
  ["never", "Ignored friends", "None yet.", "a friend"],
  ["servers", "Servers", "None yet.", "a server"],
  ["channels", "Voice channels", "None yet.", "a channel"],
];

/** A list entry's name as shown: a channel kept with the speaker sign older versions put before it loses it, since its server's icon stands there. */
export function shown(name: string) {
  return h.strip_prefix(name, "🔊 ") ?? name;
}

/** The server of a Discord channel's room id, `discord:<server>:<channel>`. */
export function serverOf(room: string) {
  try {
    const requireValueResult = h.requireValue(
      h.split_once(h.requireValue(h.strip_prefix(room, "discord:")), ":"),
    );
    const server = requireValueResult[0];
    return server !== "@me" ? server : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export class Place {
  id = "";
  name = "";
  server: string | undefined = undefined;
  dm = false;

  /** Who is in it: (id, name, own). */
  people: [string, string, boolean][] = [];
}

export class Named {
  id = "";
  name = "";
}

export class Messages {
  host = new Host();

  /** The last look: person to room, and the rooms by id. */
  last: Record<string, string> | undefined = undefined;
  rooms: Record<string, Place> = Object.create(null);
  friends: Named[] = [];
  blocked: string[] = [];
  servers: Named[] = [];

  /** Friends' avatars and servers' icons by id, for the page's lists. */
  pictures: Record<string, string> = Object.create(null);

  /** Looks since the friends were read. */
  looks = 0;

  /** The picker's choice per list, by label. */
  choosing: Record<string, string> = Object.create(null);
  interval = 0;

  list(key: string) {
    return readList(getStored(this.host, key));
  }

  startTimer() {
    const interval = h.clamp(integerSetting(this.host, "interval"), 2, 120);
    if (interval === this.interval) return;
    if (this.interval !== 0) {
      post("timers.cancel", {
        tag: "look",
      });
    }
    this.interval = interval;
    post("timers.every", {
      interval_ms: interval * 1000,
      tag: "look",
    });
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  readPeople() {
    this.looks = 0;
    this.ask("people.friends", {}, "friends");
    if (this.host.boolean("ignore_blocked")) {
      this.ask("people.blocked", {}, "blocked");
    }
  }

  withLook() {
    this.looks += 1;
    if (this.looks >= 12) {
      this.readPeople();
    }
    this.ask(
      "rooms.list",
      {
        limit: 200,
      },
      "rooms",
    );
  }

  handleReply(tag: string, answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const value = answer.ok;
    if (tag === "friends") {
      this.keepPictures(value, "avatar");
      this.friends = readList(value);
      h.sort_by_key(this.friends, (friend) => friend.name.toLowerCase());
    } else if (tag === "blocked") {
      this.blocked = h.unique(h.map(h.iter(readList(value)), (person) => person.id));
    } else if (tag === "servers") {
      this.keepPictures(value, "icon");
      const servers = readList(value);
      for (const item of h.items(servers)) {
        const server = item;
        server.id = bare(server.id);
      }
      h.sort_by_key(servers, (server) => server.name.toLowerCase());
      this.servers = servers;
      this.drawPage();
    } else if (tag === "rooms") {
      this.compare(value);
    }
  }

  /** The new look against the last: what to say. */
  keepPictures(list: Json, key: string) {
    for (const entry of h.items(h.iter(h.as_array(list)))) {
      const nextEntry = [
        h.as_str(entry?.id),
        h.filter(h.as_str(entry[key]), (p) => h.starts_with(p, "https://")),
      ] as const;
      if (nextEntry[0] != null && nextEntry[1] != null) {
        const [id, picture] = nextEntry;
        h.insert(this.pictures, bare(id), picture);
      }
    }
  }

  /** The picture before a list's entry: a person's avatar, a server's icon, or a channel's server's icon. */
  picture(key: string, id: string) {
    const nextId = key === "channels" ? (serverOf(id) ?? "") : id;
    return h.clone(h.get(this.pictures, nextId)) ?? "";
  }

  compare(rooms: Json) {
    const found = places(rooms);
    this.remember(found);
    const now = whereabouts(found);
    const before = h.clone(this.rooms);
    this.rooms = h.dictionary(h.map(h.iter(found), (place) => [h.clone(place.id), h.clone(place)]));
    const last = this.last;
    this.last = h.clone(now);
    let nextChanges;
    if (last != null) {
      nextChanges = changes(last, now);
    } else if (last == null && this.host.boolean("startup")) {
      nextChanges = changes(Object.create(null), now);
    } else if (last == null) return;
    const mine = h.unique(
      h.map(
        h.filter(h.iter(found), (place) => h.any(h.iter(place.people), (item) => item[2])),
        (place) => h.clone(place.id),
      ),
    );
    const lines = h.collect(
      h.filter_map(
        h.filter(h.iter(nextChanges), (change) => this.wanted(change, mine)),
        (change) =>
          h.map(this.withLine(change, before), (item) => {
            const [text, kind] = item;
            return [text, Change.withRoom(change), kind];
          }),
      ),
    );
    this.tell(lines);
  }

  /** The voice channels seen, for the channel picker. */
  remember(found: Place[]) {
    let seen = this.list("seen");
    let grew = false;
    for (const item of h.items(h.filter(h.iter(found), (place) => !place.dm))) {
      const place = item;
      const label = this.placeLabel(place);
      const findResult = h.find(h.iter(seen), (entry) => h.equal(entry.id, place.id));
      if (findResult != null && h.equal(findResult.name, label)) {
      } else if (findResult != null) {
        findResult.name = label;
        grew = true;
      } else {
        seen = h.append(
          seen,
          Object.assign(new Named(), {
            id: h.clone(place.id),
            name: label,
          }),
        );
        grew = true;
      }
    }
    if (grew) {
      if (h.len(seen) > 200) {
        h.drain(seen, h.range(0, h.len(seen) - 200));
      }
      putStored(this.host, "seen", writeList(seen));
    }
  }

  serverName(server: string) {
    return h.map(
      this.servers.find((entry) => entry.id === server),
      (entry) => h.clone(entry.name),
    );
  }

  placeLabel(place: Place) {
    const andThenResult = h.and_then(place.server, (server) => this.serverName(server));
    if (andThenResult != null) {
      const server = andThenResult;
      return `${place.name} · ${server}`;
    } else return place.name;
  }

  wanted(change: any, mine: string[]) {
    let kind;
    if (change?.variant === "Join") {
      kind = "join";
    } else if (change?.variant === "Leave") {
      kind = "leave";
    } else if (change?.variant === "Move") {
      kind = "move";
    }
    if (!kind || !this.host.boolean(kind)) return false;
    const person = Change.withPerson(change);
    const listed = (key: string) => h.any(h.iter(this.list(key)), (entry) => h.equal(entry.id, person));
    if (this.host.string("who") !== "everyone") {
      if (!this.friends.some((friend) => friend.id === person)) return false;
      const only = this.list("only");
      if (!h.is_empty(only) && !h.any(h.iter(only), (entry) => h.equal(entry.id, person))) return false;
    }
    if (listed("never")) return false;
    if (this.host.boolean("ignore_blocked") && h.contains(this.blocked, person)) return false;
    const room = Change.withRoom(change);
    if (!this.host.boolean("same_channel") && h.contains(mine, room)) return false;
    const place = h.get(this.rooms, room);
    const dm = h.is_some_and(place, (nextPlace) => nextPlace.dm) || h.contains(room, ":@me:");
    if (dm) return this.host.boolean("dm_calls");
    const server = h.otherwise(
      h.and_then(place, (nextPlace) => h.clone(nextPlace.server)),
      () => serverOf(room),
    );
    const inLists =
      h.any(h.iter(this.list("channels")), (entry) => h.equal(entry.id, room)) ||
      h.is_some_and(server, (nextServer) =>
        h.any(h.iter(this.list("servers")), (entry) => h.equal(entry.id, nextServer)),
      );
    if (this.host.string("places") === "allow") return inLists;
    return !inLists;
  }

  /** The words for one change; `before` holds the rooms as they were, for one somebody left. */
  withLine(change: any, before: Record<string, Place>) {
    const roomOf = (id: string) => h.otherwise(h.get(this.rooms, id), () => h.get(before, id));
    const place = roomOf(Change.withRoom(change));
    const person = Change.withPerson(change);
    const name = h.otherwise(
      h.otherwise(
        h.filter(
          h.map(
            h.find(
              h.flat_map(
                h.flatten(
                  h.iter([
                    place,
                    roomOf(
                      (() => {
                        if (change?.variant === "Move") {
                          const from = change.from;
                          return from;
                        } else {
                          return Change.withRoom(change);
                        }
                      })(),
                    ),
                  ]),
                ),
                (nextPlace) => h.iter(nextPlace.people),
              ),
              (item) => {
                const id = item[0];
                return h.equal(id, person);
              },
            ),
            (item) => {
              const name = item[1];
              return h.clone(name);
            },
          ),
          (name) => !h.is_empty(name),
        ),
        () =>
          h.map(
            this.friends.find((friend) => friend.id === person),
            (friend) => h.clone(friend.name),
          ),
      ),
      () => "Someone",
    );
    const channel = h.map_or_else(
      place,
      () => "a voice channel",
      (nextPlace) => {
        if (nextPlace.dm) return `a call in ${nextPlace.name}`;
        return h.clone(nextPlace.name);
      },
    );
    const server =
      h.and_then(
        h.and_then(place, (nextPlace) => nextPlace.server),
        (server) => this.serverName(server),
      ) ?? "";
    const result = (() => {
      if (change?.variant === "Join") return ["join_text", "join"];
      if (change?.variant === "Leave") return ["leave_text", "leave"];
      if (change?.variant === "Move") return ["move_text", "move"];
    })();
    if (!result) return;
    const [key, kind] = result;
    let nextFrom;
    if (change?.variant === "Move") {
      const from = change.from;
      nextFrom = h.map(roomOf(from), (nextPlace) => h.clone(nextPlace.name)) ?? "";
    } else {
      nextFrom = "";
    }
    const template = this.host.string(key);
    if (template.trim().length === 0) return;
    let text = fill(template, [
      ["user", name],
      ["channel", channel],
      ["server", server],
      ["from", nextFrom],
    ]);
    if (change?.variant !== "Leave") {
      const others =
        h.map(place, (nextPlace) =>
          h.collect(
            h.map(
              h.filter(h.iter(nextPlace.people), (item) => {
                const id = item[0];
                return !h.equal(id, person);
              }),
              (item) => {
                const nextName = item[1];
                const own = item[2];
                if (own) return "you";
                return h.clone(nextName);
              },
            ),
          ),
        ) ?? [];
      text += company(others, this.host.boolean("members"), this.host.boolean("count"));
    }
    return [text, kind];
  }

  tell(lines: [string, string, string][]) {
    if (lines.length === 0) return;
    const most = Math.trunc(h.clamp(integerSetting(this.host, "most"), 1, 50));
    const entry = [
      this.host.boolean("toast"),
      this.host.boolean("notify"),
      this.host.boolean("notice"),
    ] as const;
    const toast = entry[0];
    const notify = entry[1];
    const notice = entry[2];
    for (const item of h.items(h.iter(lines).take(most))) {
      const [text, room] = item;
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
    if (this.host.boolean("sound")) {
      const kind = lines[0][2];
      post("audio.play", {
        asset: kind,
        volume: h.clamp(integerSetting(this.host, "volume"), 0, 100),
      });
    }
  }

  /** What each list's picker offers, as (label, entry). */
  candidates(key: string) {
    let pool;
    if (key === "only" || key === "never") {
      pool = h.clone(this.friends);
    } else if (key === "servers") {
      pool = h.clone(this.servers);
    } else {
      pool = this.list("seen");
    }
    const taken = this.list(key);
    let out = [];
    for (const item of h.items(
      h.filter(h.iter(pool), (entry) => !h.any(h.iter(taken), (t) => h.equal(t.id, entry.id))),
    )) {
      let label = h.is_empty(item.name.trim()) ? h.clone(item.id) : shown(item.name);
      if (
        h.any(h.iter(out), (nextItem) => {
          const l = nextItem[0];
          return h.equal(l, label);
        })
      ) {
        label = `${label} (${item.id})`;
      }
      out = h.append(out, [label, item]);
      if (h.len(out) >= 100) break;
    }
    return out;
  }

  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [form(["join", "members", "count", "same_channel", "notify"])];
    const block = (nextRows: Row[], key: string) => {
      const nextEntry =
        LISTS.find((item) => {
          const k = item[0];
          return k === key;
        }) ?? LISTS[0];
      const title = nextEntry[1];
      const empty = nextEntry[2];
      const singular = nextEntry[3];
      const entries = this.list(key);
      const people = !!(key === "only" || key === "never");
      const caption = h.is_empty(entries) ? title : `${title} · ${h.len(entries)}`;
      nextRows.push(uiLib.row([uiLib.caption(caption)]));
      if (key === "only") {
        nextRows.push(uiLib.row([uiLib.muted("Friends you want to receive join messages from")]));
      } else if (key === "never") {
        nextRows.push(uiLib.row([uiLib.muted("Friends you don't want to receive join messages from")]));
      }
      if (h.is_empty(entries)) {
        nextRows.push(uiLib.row([uiLib.muted(empty)]));
      }
      for (const item of h.items(h.enumerate(h.iter(entries).take(40)))) {
        const [index, entry] = item;
        nextRows.push(
          uiLib.row([
            uiLib.list_row(this.picture(key, entry.id), shown(entry.name), "", people, [
              uiLib.ghost(`remove.${key}.${index}`, "Remove"),
            ]),
          ]),
        );
      }
      const candidates = this.candidates(key);
      if (h.is_empty(candidates)) {
        nextRows.push(
          uiLib.row([
            uiLib.muted(
              (() => {
                if (key === "channels")
                  return "Voice channels show up here once someone has been in them while the plugin runs.";
                if (key === "servers") return "Reading your servers…";
                return "No more friends to add.";
              })(),
            ),
          ]),
        );
      } else {
        const options = h.collect(
          h.map(h.iter(candidates), (item) => {
            const [label, entry] = item;
            return [h.clone(label), this.picture(key, entry.id)];
          }),
        );
        const labels = h.collect(
          h.map(h.iter(candidates), (item) => {
            const label = item[0];
            return h.as_str(label);
          }),
        );
        const chosen = h.otherwise(
          h.clone(h.filter(h.get(this.choosing, key), (c) => h.contains(labels, h.as_str(c)))),
          () => labels[0],
        );
        nextRows.push(
          uiLib.row([
            uiLib.setting_with(`Add ${singular}`, "", [
              uiLib.picker_with_icons(`pick.${key}`, "", options, chosen),
              uiLib.small(uiLib.secondary(`add.${key}`, "Add")),
            ]),
          ]),
        );
      }
    };
    block(rows, "only");
    block(rows, "never");
    rows.push(form(["ignore_blocked"]));
    rows = h.extended(rows, uiLib.group("Whose joins and where", [form(["who", "places", "dm_calls"])]));
    block(rows, "servers");
    block(rows, "channels");
    rows = h.extended(
      rows,
      uiLib.group("Messages", [form(["join_text", "leave", "leave_text", "move", "move_text"])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("How you're told", [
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

  pageInput(id: string, value: string) {
    if (id === "#opened") {
      this.ask("servers.list", {}, "servers");
      this.drawPage();
      return;
    }
    if (id === "try") {
      const text = fill(this.host.string("join_text"), [
        ["user", "Ada"],
        ["channel", "Lounge"],
        ["server", "Book Club"],
        ["from", ""],
      ]);
      const nextText = `${text}${company(["Bo", "Cy"], this.host.boolean("members"), this.host.boolean("count"))}`;
      uiLib.toast(nextText);
      return;
    }
    if (id === "listen") {
      post("audio.play", {
        asset: "join",
        volume: h.clamp(integerSetting(this.host, "volume"), 0, 100),
      });
      return;
    }
    {
      const key = h.strip_prefix(id, "pick.");
      if (key != null) {
        h.insert(this.choosing, key, value);
        return;
      }
    }
    {
      const key = h.strip_prefix(id, "add.");
      if (key != null) {
        const candidates = this.candidates(key);
        const chosen = h.clone(h.get(this.choosing, key));
        const pick =
          h.find(h.iter(candidates), (item) => {
            const label = item[0];
            return h.equal(label, chosen);
          }) ?? h.first(candidates);
        if (pick != null) {
          const entry = pick[1];
          let list = this.list(key);
          list = h.append(list, h.clone(entry));
          putStored(this.host, key, writeList(list));
          h.remove(this.choosing, key);
        }
        this.drawPage();
        return;
      }
    }
    {
      const rest = h.strip_prefix(id, "remove.");
      let entry;
      let key;
      let index;
      let nextEntry;
      let nextIndex;
      if (rest != null) {
        if (
          ((entry = h.rsplit_once(rest, ".")), entry != null) &&
          ((key = entry[0]), true) &&
          ((index = entry[1]), true) &&
          ((nextEntry = h.parse(index)), nextEntry != null) &&
          ((nextIndex = nextEntry), true)
        ) {
          const list = this.list(key);
          if (nextIndex < h.len(list)) {
            h.remove(list, nextIndex);
            putStored(this.host, key, writeList(list));
          }
          this.drawPage();
        }
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.readPeople();
    this.ask("servers.list", {}, "servers");
    this.startTimer();
    this.withLook();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.settings.some((key) => key === "interval")) {
      this.startTimer();
    }
    if (answers.settings.some((key) => key === "ignore_blocked")) {
      this.readPeople();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleTimer(tag: string) {
    if (tag === "look") {
      this.withLook();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        this.pageInput(id, value);
      }
    }
  }
}

export class Change {
  static withPerson(kind: { variant: string; person: string; room: string }) {
    return kind.person;
  }

  /** The room the message is about: where they are now, or where they left. */
  static withRoom(kind: { variant: string; person: string; room: string }) {
    return kind.room;
  }
}

const plugin = new Messages();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
