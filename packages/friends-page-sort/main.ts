import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Clock, Host, getStored, numericSetting, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";
import { person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const DAY_MS = 86_400_000.0;
export const SETTLE_MS = 1500;

/** The friends' ids in the order the settings ask for; `undefined` leaves Yapfast's own order. A friend the key can't tell apart (no date, no lookup yet) sorts after the rest, whichever way it goes; ties are by name. */
export function order(entries: Entry[], sort: string, reverse: boolean, favoritesFirst: boolean) {
  const list = [...entries];
  const byName = (
    a: {
      name: string;
      id: string;
    },
    b: {
      name: string;
      id: string;
    },
  ) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()) || h.cmp(a.id, b.id);
  h.sort_by(list, (a, b) => {
    const favorites = favoritesFirst ? h.cmp(b.favorite, a.favorite) : 0;
    let key;
    if (sort === "name") {
      const nextOrder = byName(a, b);
      if (reverse) {
        key = -nextOrder;
      } else {
        key = nextOrder;
      }
    } else if (sort === "status") {
      const nextOrder = h.cmp(a.status, b.status);
      key = (reverse ? -nextOrder : nextOrder) || byName(a, b);
    } else if (sort === "since") {
      key = unknownLast(a.since, b.since, reverse) || byName(a, b);
    } else if (sort === "mutual_servers") {
      key = unknownLast(a.mutual, b.mutual, reverse) || byName(a, b);
    } else {
      key = 0;
    }
    return favorites || key;
  });
  return list.map((entry) => h.clone(entry.id));
}

/** Smaller first (earlier friendships, fewer servers), or larger when reversed; a missing value is last either way. */
export function unknownLast(a: number | undefined, b: number | undefined, reverse: boolean) {
  if (a == null) return b == null ? 0 : 1;
  if (b == null) return -1;
  return reverse ? b - a : a - b;
}

/** `3 Mar 2024`. */
export function date(ms: number) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const days = Math.trunc(Math.trunc(ms / 86_400_000));
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${day} ${MONTHS[Math.trunc(month - 1)]} ${year}`;
}

/** `5 days`, `3 months`, `2 years`: the biggest whole unit. */
export function length(days: number) {
  const nextDays = Math.trunc(Math.floor(Math.max(days, 0.0)));
  const plural = (n: number, word: string) => {
    if (n === 1) return `1 ${word}`;
    return `${n} ${word}s`;
  };
  if (nextDays < 31) return plural(nextDays, "day");
  const months = Math.trunc(Math.floor((nextDays + 1) / 30.4375));
  if (months < 12) return plural(months, "month");
  return plural(Math.trunc(months / 12), "year");
}

export function bare(person: string) {
  return person_id(person);
}

export function statusRank(word: string) {
  if (word === "online") return 0;
  if (word === "idle") return 1;
  if (word === "dnd") return 2;
  return 3;
}

export class Mutual {
  servers: string[] = [];
  friends = 0;
}

export class Entry {
  id = "";
  name = "";
  since: number | undefined = undefined;

  /** 0 online, 1 idle, 2 do not disturb, 3 offline or not heard of yet. */
  status = 0;
  mutual: number | undefined = undefined;
  favorite = false;
}

export class Friends {
  host = new Host();
  started = false;
  clock = new Clock();

  /** Friends by bare id: name and since when. */
  names: Record<string, string> = Object.create(null);
  since: Record<string, number> = Object.create(null);
  status: Record<string, number> = Object.create(null);
  servers: Record<string, string> = Object.create(null);
  mutual: Record<string, Mutual> = Object.create(null);
  favorites: string[] = [];
  hidden: string[] = [];

  /** The mark last given for each friend, so only what changed is sent. */
  sent: Record<string, Json> = Object.create(null);
  queue: string[] = [];
  asking: string | undefined = undefined;
  resting = false;

  /** Lookup answers not yet written to storage (written every 10 and when the queue empties). */
  answers_unsaved = 0;
  settling = false;

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.clock.read();
    this.mutual = getStored(this.host, "mutual") ?? Object.create(null);
    this.favorites = getStored(this.host, "favorites") ?? [];
    this.hidden = getStored(this.host, "hidden") ?? [];
    this.askLists();
    this.page();
  }

  askLists() {
    for (const item of h.items([
      ["people.friends", "friends"],
      ["servers.list", "servers"],
      ["people.members", "members"],
    ])) {
      const [method, tag] = item;
      const answer = this.host.ask(method, {}, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  entries() {
    return h.collect(
      h.map(h.iter(this.names), (item) => {
        const [id, name] = item;
        return Object.assign(new Entry(), {
          id,
          name,
          since: h.get(this.since, id),
          status: h.get(this.status, id) ?? 3,
          mutual: h.map(h.get(this.mutual, id), (mutual) => h.len(mutual.servers)),
          favorite: h.contains(this.favorites, id) && this.host.boolean("add_favorized_category"),
        });
      }),
    );
  }

  /** Gives every friend's row its mark; a friend whose mark didn't change is not sent again. */
  draw() {
    const sort = this.host.string("sort_by");
    const favoritesFirst = this.host.boolean("add_favorized_category");
    const entries = this.entries();
    const ranked = order(entries, sort, this.host.boolean("sort_reverse"), favoritesFirst);
    const positions = h.dictionary(
      h.map(h.enumerate(h.iter(ranked)), (item) => {
        const [at, id] = item;
        return [h.as_str(id), h.integer(at)];
      }),
    );
    const orderedAll = sort !== "yapfast";
    const now = this.clock.last();
    const seen: string[] = [];
    for (const entry of h.items(entries)) {
      h.insert(seen, h.clone(entry.id));
      let mark = railLib.PlaceMark.friend(entry.id);
      if (orderedAll || entry.favorite) {
        const at = h.get(positions, h.as_str(entry.id));
        if (at != null) {
          mark = mark.withOrder(at);
        }
      }
      if (this.host.boolean("add_hidden_category") && h.contains(this.hidden, entry.id)) {
        mark = mark.withHidden(true);
      }
      if (entry.favorite && this.host.boolean("favorite_badge")) {
        mark = mark.badge(MemberBadge.create("", "warning").withIcon("star"));
      }
      let lines = [];
      let nextEntry;
      let since;
      if (
        this.host.boolean("add_relationship_date") &&
        ((nextEntry = entry.since), nextEntry != null) &&
        ((since = nextEntry), true)
      ) {
        const days = Math.trunc(h.saturating_sub(now, since) / DAY_MS);
        const text = this.host.string("date_style") === "length" ? length(days) : date(since);
        mark = mark.badge(MemberBadge.create(text, "muted"));
        lines.push(`Friends since ${date(since)} (${length(days)})`);
      }
      let value21;
      let mutual;
      if (
        this.host.boolean("add_mutual_guild") &&
        ((value21 = h.get(this.mutual, entry.id)), value21 != null) &&
        ((mutual = value21), true)
      ) {
        const count = h.len(mutual.servers);
        mark = mark.badge(MemberBadge.create(count === 1 ? "1 server" : `${count} servers`, "muted"));
        const names = h.collect(
          h.filter_map(h.iter(mutual.servers), (id) => h.map(h.get(this.servers, id), h.as_str)),
        );
        if (names.length !== 0) {
          lines.push(`Mutual servers: ${names.join(", ")}`);
        }
        if (mutual.friends > 0) {
          lines.push(`${mutual.friends} mutual friends`);
        }
      }
      if (lines.length !== 0) {
        mark = mark.withTooltip(lines.join("\n"));
      }
      const request = mark.request().payload;
      if (h.equal(h.get(this.sent, entry.id), request)) continue;
      if (h.is_empty(mark)) {
        if (h.remove(this.sent, entry.id) != null) {
          railLib.clear("Friend", entry.id).done();
        }
        continue;
      }
      mark.send();
      h.insert(this.sent, h.clone(entry.id), request);
    }
    const gone = h.collect(h.clone(h.filter(h.keys(this.sent), (id) => !h.contains(seen, id))));
    for (const item of h.items(gone)) {
      const id = item;
      railLib.clear("Friend", id).done();
      h.remove(this.sent, id);
    }
  }

  wantsMutual() {
    return this.host.boolean("add_mutual_guild");
  }

  fillQueue() {
    if (!this.wantsMutual()) {
      this.queue = h.clear(this.queue);
      return;
    }
    const todo = h.collect(
      h.clone(
        h.filter(
          h.keys(this.names),
          (id) =>
            !h.contains_key(this.mutual, id) && !h.contains(this.queue, id) && !h.equal(this.asking, id),
        ),
      ),
    );
    this.queue = h.extended(this.queue, todo);
    this.pump();
  }

  pump() {
    if (this.asking != null || this.resting) return;
    const popFrontResult = h.pop_front(this.queue);
    if (popFrontResult == null) return;
    const person = popFrontResult;
    this.asking = h.clone(person);
    const tag = `profile:${person}`;
    const answer = this.host.ask(
      "people.profile",
      {
        person,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "friends") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const friends = answer.ok;
          this.names = h.clear(this.names);
          for (const friend of h.items(friends)) {
            const asStrResult = h.as_str(friend?.id);
            if (asStrResult == null) continue;
            const id = asStrResult;
            const nextId = bare(id);
            const name = h.as_str(friend?.display_name) ?? h.as_str(friend?.name) ?? nextId;
            const asU64Result = h.as_u64(friend?.since);
            if (asU64Result != null) {
              const since = asU64Result;
              h.insert(this.since, nextId, since);
            }
            h.insert(this.names, nextId, name);
          }
          this.draw();
          this.fillQueue();
          this.page();
        } else {
          h.log_warn("the friends list didn't come");
        }
      } else if (tag === "members") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const members = answer.ok;
          for (const member of h.items(members)) {
            const entry = [h.as_str(member?.person), h.as_str(member?.presence)] as const;
            if (entry[0] != null && entry[1] != null) {
              const [person, word] = entry;
              h.entry(this.status, bare(person)).orInsertWith(() => statusRank(word));
            }
          }
          this.draw();
          this.page();
        }
      } else if (tag === "servers") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const servers = answer.ok;
          this.servers = h.dictionary(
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
          this.draw();
        }
      } else {
        const stripPrefixResult = h.strip_prefix(tag, "profile:");
        if (stripPrefixResult == null) return;
        const person = stripPrefixResult;
        if (h.equal(this.asking, person)) {
          this.asking = undefined;
        }
        if (h.has(answer, "ok")) {
          const profile = answer.ok;
          const servers =
            h.map(h.as_array(h.get(profile, "mutual_servers")), (list) =>
              h.collect(h.filter_map(h.iter(list), (server) => h.map(h.as_str(server?.id), bare))),
            ) ?? [];
          h.insert(
            this.mutual,
            person,
            Object.assign(new Mutual(), {
              servers,
              friends: h.as_u64(h.get(profile, "mutual_friends")) ?? 0,
            }),
          );
          const since = h.as_u64(h.get(profile, "friend_since_ms"));
          if (since != null) {
            h.entry(this.since, person).orInsert(since);
          }
          this.answers_unsaved += 1;
          if (this.answers_unsaved >= 10 || this.queue.length === 0) {
            this.answers_unsaved = 0;
            putStored(this.host, "mutual", this.mutual);
          }
          this.draw();
        } else if (answer === "unsupported") {
          this.queue = h.clear(this.queue);
          h.log_warn("people.profile is unsupported here; mutual servers need it");
          return;
        } else {
          h.log_warn(`couldn't read a profile: ${h.format(answer, "?")}`);
        }
        if (this.queue.length !== 0) {
          this.resting = true;
          const gap = Math.trunc(Math.max(numericSetting(this.host, "lookup_seconds"), 1.0) * 1000.0);
          h.timers_after(gap, "next");
        }
        this.page();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  toggle(action: string, target: string) {
    const person = bare(target);
    const cloneResult = h.clone(h.get(this.names, person));
    if (cloneResult == null) {
      uiLib.toast("They aren't on your friends list.");
      return;
    }
    const name = cloneResult;
    if (action === "favorite") {
      const was = h.contains(this.favorites, person);
      h.retain(this.favorites, (id) => id !== person);
      if (!was) {
        this.favorites = h.append(this.favorites, person);
        h.retain(this.hidden, (id) => id !== person);
      }
      uiLib.toast(was ? `${name} is not a favorite any more.` : `${name} is a favorite now.`);
    } else {
      const was = h.contains(this.hidden, person);
      h.retain(this.hidden, (id) => id !== person);
      if (!was) {
        this.hidden = h.append(this.hidden, person);
        h.retain(this.favorites, (id) => id !== person);
      }
      uiLib.toast(
        was
          ? `${name} is back on your friends list.`
          : `${name} is hidden from your friends list. Show them again in the plugin's settings.`,
      );
    }
    this.save();
    this.draw();
    this.page();
  }

  save() {
    putStored(this.host, "favorites", this.favorites);
    putStored(this.host, "hidden", this.hidden);
  }

  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Orders the friends page and adds to each friend's row. Online, All, Pending and the search are Yapfast's own.",
        ),
      ]),
      uiLib.row([uiLib.caption("Sorting")]),
      form(["sort_by", "sort_reverse", "add_favorized_category", "favorite_badge", "add_hidden_category"]),
      uiLib.row([uiLib.caption("On each friend")]),
      form(["add_relationship_date", "date_style", "add_mutual_guild", "lookup_seconds"]),
    ];
    const friends = h.len(this.names);
    const shownHidden = this.hidden.filter((id) => h.contains_key(this.names, id));
    const shownFavorites = this.favorites.filter((id) => h.contains_key(this.names, id));
    rows = h.append(rows, uiLib.row([uiLib.caption(`Your friends · ${friends}`)]));
    const online = h
      .filter(h.iter(this.status), (item) => {
        const [id, status] = item;
        return status < 3 && h.contains_key(this.names, id);
      })
      .count();
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          `${online} around now, ${shownFavorites.length} favorites, ${shownHidden.length} hidden.`,
        ),
      ]),
    );
    if (this.wantsMutual()) {
      const done = h.filter(h.keys(this.names), (id) => h.contains_key(this.mutual, id)).count();
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            `Mutual servers: ${done} of ${friends} friends looked up`,
            "Asked one friend at a time and kept. Look up again to read every friend's servers anew.",
            uiLib.small(uiLib.secondary("relookup", "Look up again")),
          ),
        ]),
      );
    }
    if (shownFavorites.length !== 0) {
      const items = h.map(h.iter(shownFavorites), (id) =>
        uiLib.row([
          uiLib.list_row("", this.names[id], "", true, [
            uiLib.small(uiLib.secondary(`unfavorite:${id}`, "Remove")),
          ]),
        ]),
      );
      rows = h.extended(rows, uiLib.group("Favorites", items));
    }
    if (shownHidden.length !== 0) {
      const items = h.map(h.iter(shownHidden), (id) =>
        uiLib.row([
          uiLib.list_row("", this.names[id], "", true, [uiLib.small(uiLib.secondary(`show:${id}`, "Show"))]),
        ]),
      );
      rows = h.extended(rows, uiLib.group("Hidden friends", items));
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    this.clock.read();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.sent = h.clear(this.sent);
      this.draw();
      this.fillQueue();
      this.page();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    this.start();
    const kind = event.kind;
    if (kind === "presence") {
      const payload = event.payload;
      const entry = [h.as_str(h.get(payload, "person")), h.as_str(h.get(payload, "presence"))] as const;
      if (!(entry[0] != null && entry[1] != null)) return;
      const [person, word] = entry;
      const nextPerson = bare(person);
      const rank = statusRank(word);
      if (
        !h.equal(h.insert(this.status, nextPerson, rank), rank) &&
        h.contains_key(this.names, nextPerson) &&
        this.host.string("sort_by") === "status" &&
        !this.settling
      ) {
        this.settling = true;
        h.timers_after(SETTLE_MS, "settle");
      }
    } else if (kind === "relationship_add" || kind === "relationship_remove") {
      this.askLists();
    }
  }

  handleTimer(tag: string) {
    this.start();
    this.clock.read();
    if (tag === "next") {
      this.resting = false;
      this.pump();
    } else if (tag === "settle") {
      this.settling = false;
      this.draw();
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && (input.action === "favorite" || input.action === "hide")) {
      const action = input.action;
      const target = input.target;
      this.toggle(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      } else if (id === "relookup") {
        this.mutual = h.clear(this.mutual);
        putStored(this.host, "mutual", this.mutual);
        this.sent = h.clear(this.sent);
        this.draw();
        this.fillQueue();
        this.page();
      } else {
        const person = h.strip_prefix(id, "show:");
        if (person != null) {
          h.retain(this.hidden, (hidden) => hidden !== person);
          this.save();
          this.draw();
          this.page();
        } else {
          const person = h.strip_prefix(id, "unfavorite:");
          if (person != null) {
            h.retain(this.favorites, (favorite) => favorite !== person);
            this.save();
            this.draw();
            this.page();
          }
        }
      }
    }
  }
}

const plugin = new Friends();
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
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
