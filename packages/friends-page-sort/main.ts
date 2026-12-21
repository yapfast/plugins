import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  cmp,
  contains,
  entry as mapEntry,
  equal,
  filter as filterValue,
  format,
  get as getField,
  insert,
  integer,
  is_empty as isEmpty,
  items as entriesOf,
  keys as objectKeys,
  len as lengthOf,
  log_warn as logWarn,
  map as mapValue,
  remove,
  retain,
  strip_prefix as stripPrefix,
  timers_after as timersAfter,
} from "../../kit/helpers";
import { Clock, Host, getStored, numericSetting, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { PlaceMark, clear } from "../../kit/rail";
import { person_id as personId } from "../../kit/text";
import * as ui from "../../kit/ui";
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
  ) => cmp(a.name.toLowerCase(), b.name.toLowerCase()) || cmp(a.id, b.id);
  list.sort((a, b) => {
    const favorites = favoritesFirst ? cmp(b.favorite, a.favorite) : 0;
    let key;
    if (sort === "name") {
      const nextOrder = byName(a, b);
      if (reverse) {
        key = -nextOrder;
      } else {
        key = nextOrder;
      }
    } else if (sort === "status") {
      const nextOrder = cmp(a.status, b.status);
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
  return list.map((entry) => entry.id);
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
  const days = Math.trunc(ms / 86_400_000);
  const z = days + 719_468;
  const era = Math.floor(z / 146_097);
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
  const nextDays = Math.floor(Math.max(days, 0.0));
  const plural = (n: number, word: string) => {
    if (n === 1) return `1 ${word}`;
    return `${n} ${word}s`;
  };
  if (nextDays < 31) return plural(nextDays, "day");
  const months = Math.floor((nextDays + 1) / 30.4375);
  if (months < 12) return plural(months, "month");
  return plural(Math.trunc(months / 12), "year");
}

export function bare(person: string) {
  return personId(person);
}

export function statusRank(word: string) {
  if (word === "online") return 0;
  if (word === "idle") return 1;
  if (word === "dnd") return 2;
  return 3;
}

export type Mutual = {
  servers: string[];
  friends: number;
};

export type Entry = {
  id: string;
  name: string;
  since: number | undefined;
  /** 0 online, 1 idle, 2 do not disturb, 3 offline or not heard of yet. */
  status: number;
  mutual: number | undefined;
  favorite: boolean;
};

const host = new Host();
let started = false;
const clock = new Clock();
/** Friends by bare id: name and since when. */
let currentNames: Record<string, string> = Object.create(null);
const currentSince: Record<string, number> = Object.create(null);
const currentStatus: Record<string, number> = Object.create(null);
let currentServers: Record<string, string> = Object.create(null);
let currentMutual: Record<string, Mutual> = Object.create(null);
let currentFavorites: string[] = [];
let currentHidden: string[] = [];
/** The mark last given for each friend, so only what changed is sent. */
let sent: Record<string, Json> = Object.create(null);
let queue: string[] = [];
let asking: string | undefined;
let resting = false;
/** Lookup answers not yet written to storage (written every 10 and when the queue empties). */
let answersUnsaved = 0;
let settling = false;

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  clock.read();
  currentMutual = getStored(host, "mutual") ?? Object.create(null);
  currentFavorites = getStored(host, "favorites") ?? [];
  currentHidden = getStored(host, "hidden") ?? [];
  askLists();
  page();
}

function askLists() {
  for (const [method, tag] of [
    ["people.friends", "friends"],
    ["servers.list", "servers"],
    ["people.members", "members"],
  ]) {
    const answer = host.ask(method, {}, tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}

function onEntries() {
  return Object.entries(currentNames).map(([id, name]) => ({
    id,
    name,
    since: currentSince[id],
    status: currentStatus[id] ?? 3,
    mutual: mapValue(currentMutual[id], (mutual) => lengthOf(mutual.servers)),
    favorite: currentFavorites.includes(id) && host.boolean("add_favorized_category"),
  }));
}
/** Gives every friend's row its mark; a friend whose mark didn't change is not sent again. */
function draw() {
  const sort = host.string("sort_by");
  const favoritesFirst = host.boolean("add_favorized_category");
  const entries = onEntries();
  const ranked = order(entries, sort, host.boolean("sort_reverse"), favoritesFirst);
  const positions = Object.fromEntries([...ranked.entries()].map(([at, id]) => [asString(id), integer(at)]));
  const orderedAll = sort !== "yapfast";
  const now = clock.last();
  const seen: string[] = [];
  for (const entry of entries) {
    insert(seen, entry.id);
    let mark = PlaceMark.friend(entry.id);
    if (orderedAll || entry.favorite) {
      const at = getField(positions, asString(entry.id));
      if (at != null) {
        mark = mark.withOrder(at);
      }
    }
    if (host.boolean("add_hidden_category") && contains(currentHidden, entry.id)) {
      mark = mark.withHidden(true);
    }
    if (entry.favorite && host.boolean("favorite_badge")) {
      mark = mark.badge(MemberBadge.create("", "warning").withIcon("star"));
    }
    const lines = [];
    if (host.boolean("add_relationship_date")) {
      const nextEntry = entry.since;
      if (nextEntry != null) {
        const since = nextEntry;
        const days = Math.trunc(Math.max(0, now - since) / DAY_MS);
        const text = host.string("date_style") === "length" ? length(days) : date(since);
        mark = mark.badge(MemberBadge.create(text, "muted"));
        lines.push(`Friends since ${date(since)} (${length(days)})`);
      }
    }
    if (host.boolean("add_mutual_guild")) {
      const mutualInfo = currentMutual[entry.id];
      if (mutualInfo != null) {
        const mutual = mutualInfo;
        const count = lengthOf(mutual.servers);
        mark = mark.badge(MemberBadge.create(count === 1 ? "1 server" : `${count} servers`, "muted"));
        const names = mutual.servers
          .map((id: string) => currentServers[id])
          .filter((name: unknown) => typeof name === "string");
        if (names.length !== 0) {
          lines.push(`Mutual servers: ${names.join(", ")}`);
        }
        if (mutual.friends > 0) {
          lines.push(`${mutual.friends} mutual friends`);
        }
      }
    }
    if (lines.length !== 0) {
      mark = mark.withTooltip(lines.join("\n"));
    }
    const request = mark.request().payload;
    if (equal(getField(sent, entry.id), request)) continue;
    if (isEmpty(mark)) {
      if (remove(sent, entry.id) != null) {
        clear("Friend", entry.id).done();
      }
      continue;
    }
    mark.send();
    insert(sent, entry.id, request);
  }
  const gone = Object.keys(sent).filter((id) => !seen.includes(id));
  for (const id of gone) {
    clear("Friend", id).done();
    remove(sent, id);
  }
}

function wantsMutual() {
  return host.boolean("add_mutual_guild");
}

function fillQueue() {
  if (!wantsMutual()) {
    queue = [];
    return;
  }
  const todo = Object.keys(currentNames).filter(
    (id) => !Object.hasOwn(currentMutual, id) && !queue.includes(id) && asking !== id,
  );
  queue.push(...todo);
  pump();
}

function pump() {
  if (asking != null || resting) return;
  const person = queue.shift();
  if (person == null) return;
  asking = person;
  const tag = `profile:${person}`;
  const answer = host.ask(
    "people.profile",
    {
      person,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "friends") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const friends = answer.ok;
      currentNames = Object.create(null);
      for (const friend of entriesOf(friends)) {
        const id = asString(friend?.id);
        if (id == null) continue;
        const nextId = bare(id);
        const name = asString(friend?.display_name) ?? asString(friend?.name) ?? nextId;
        const asU64 = asUnsigned(friend?.since);
        if (asU64 != null) {
          const since = asU64;
          insert(currentSince, nextId, since);
        }
        insert(currentNames, nextId, name);
      }
      draw();
      fillQueue();
      page();
    } else {
      logWarn("the friends list didn't come");
    }
  } else if (tag === "members") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const members = answer.ok;
      for (const member of entriesOf(members)) {
        const entry = [asString(member?.person), asString(member?.presence)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [person, word] = entry;
          mapEntry(currentStatus, bare(person)).orInsertWith(() => statusRank(word));
        }
      }
      draw();
      page();
    }
  } else if (tag === "servers") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const servers = answer.ok;
      currentServers = Object.create(null);
      for (const server of servers) {
        const id = asString(getField(server, "id")),
          name = asString(getField(server, "name"));
        if (id != null && name != null) currentServers[bare(id)] = name;
      }
      draw();
    }
  } else {
    const person = stripPrefix(tag, "profile:");
    if (person == null) return;
    if (asking === person) {
      asking = undefined;
    }
    if (answer !== "unsupported" && "ok" in answer) {
      const profile = answer.ok;
      const servers =
        mapValue(asArray(getField(profile, "mutual_servers")), (list) =>
          list.map((server) => mapValue(asString(server?.id), bare)).filter((value) => value != null),
        ) ?? [];
      insert(currentMutual, person, {
        servers,
        friends: asUnsigned(getField(profile, "mutual_friends")) ?? 0,
      });
      const since = asUnsigned(getField(profile, "friend_since_ms"));
      if (since != null) {
        mapEntry(currentSince, person).orInsert(since);
      }
      answersUnsaved += 1;
      if (answersUnsaved >= 10 || queue.length === 0) {
        answersUnsaved = 0;
        putStored(host, "mutual", currentMutual);
      }
      draw();
    } else if (answer === "unsupported") {
      queue = [];
      logWarn("people.profile is unsupported here; mutual servers need it");
      return;
    } else {
      logWarn(`couldn't read a profile: ${format(answer, "?")}`);
    }
    if (queue.length !== 0) {
      resting = true;
      const gap = Math.trunc(Math.max(numericSetting(host, "lookup_seconds"), 1.0) * 1000.0);
      timersAfter(gap, "next");
    }
    page();
  }
}

function toggle(action: string, target: string) {
  const person = bare(target);
  const name = currentNames[person];
  if (name == null) {
    ui.toast("They aren't on your friends list.");
    return;
  }
  if (action === "favorite") {
    const was = currentFavorites.includes(person);
    retain(currentFavorites, (id) => id !== person);
    if (!was) {
      currentFavorites.push(person);
      retain(currentHidden, (id) => id !== person);
    }
    ui.toast(was ? `${name} is not a favorite any more.` : `${name} is a favorite now.`);
  } else {
    const was = currentHidden.includes(person);
    retain(currentHidden, (id) => id !== person);
    if (!was) {
      currentHidden.push(person);
      retain(currentFavorites, (id) => id !== person);
    }
    ui.toast(
      was
        ? `${name} is back on your friends list.`
        : `${name} is hidden from your friends list. Show them again in the plugin's settings.`,
    );
  }
  save();
  draw();
  page();
}

function save() {
  putStored(host, "favorites", currentFavorites);
  putStored(host, "hidden", currentHidden);
}

function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = [
    ui.row([
      ui.muted(
        "Orders the friends page and adds to each friend's row. Online, All, Pending and the search are Yapfast's own.",
      ),
    ]),
    ui.row([ui.caption("Sorting")]),
    form(["sort_by", "sort_reverse", "add_favorized_category", "favorite_badge", "add_hidden_category"]),
    ui.row([ui.caption("On each friend")]),
    form(["add_relationship_date", "date_style", "add_mutual_guild", "lookup_seconds"]),
  ];
  const friends = Object.keys(currentNames).length;
  const shownHidden = currentHidden.filter((id) => Object.hasOwn(currentNames, id));
  const shownFavorites = currentFavorites.filter((id) => Object.hasOwn(currentNames, id));
  rows.push(ui.row([ui.caption(`Your friends · ${friends}`)]));
  const online = Object.entries(currentStatus).filter(
    ([id, status]) => status < 3 && Object.hasOwn(currentNames, id),
  ).length;
  rows.push(
    ui.row([
      ui.muted(`${online} around now, ${shownFavorites.length} favorites, ${shownHidden.length} hidden.`),
    ]),
  );
  if (wantsMutual()) {
    const done = filterValue(objectKeys(currentNames), (id) => Object.hasOwn(currentMutual, id)).count();
    rows.push(
      ui.row([
        ui.setting(
          `Mutual servers: ${done} of ${friends} friends looked up`,
          "Asked one friend at a time and kept. Look up again to read every friend's servers anew.",
          ui.small(ui.secondary("relookup", "Look up again")),
        ),
      ]),
    );
  }
  if (shownFavorites.length !== 0) {
    const items = shownFavorites.map((id) =>
      ui.row([
        ui.list_row("", currentNames[id], "", true, [ui.small(ui.secondary(`unfavorite:${id}`, "Remove"))]),
      ]),
    );
    rows.push(...ui.group("Favorites", items));
  }
  if (shownHidden.length !== 0) {
    const items = shownHidden.map((id) =>
      ui.row([ui.list_row("", currentNames[id], "", true, [ui.small(ui.secondary(`show:${id}`, "Show"))])]),
    );
    rows.push(...ui.group("Hidden friends", items));
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function handleResults(ctx: Batch) {
  start();
  clock.read();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    sent = Object.create(null);
    draw();
    fillQueue();
    page();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  start();
  const kind = event.kind;
  if (kind === "presence") {
    const payload = event.payload;
    const entry = [asString(getField(payload, "person")), asString(getField(payload, "presence"))] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const [person, word] = entry;
    const nextPerson = bare(person);
    const rank = statusRank(word);
    if (
      !equal(insert(currentStatus, nextPerson, rank), rank) &&
      Object.hasOwn(currentNames, nextPerson) &&
      host.string("sort_by") === "status" &&
      !settling
    ) {
      settling = true;
      timersAfter(SETTLE_MS, "settle");
    }
  } else if (kind === "relationship_add" || kind === "relationship_remove") {
    askLists();
  }
}

function handleTimer(tag: string) {
  start();
  clock.read();
  if (tag === "next") {
    resting = false;
    pump();
  } else if (tag === "settle") {
    settling = false;
    draw();
  }
}

register({
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "menu" && (input.action === "favorite" || input.action === "hide")) {
      const action = input.action;
      const target = input.target;
      toggle(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        page();
      } else if (id === "relookup") {
        currentMutual = Object.create(null);
        putStored(host, "mutual", currentMutual);
        sent = Object.create(null);
        draw();
        fillQueue();
        page();
      } else {
        const person = stripPrefix(id, "show:");
        if (person != null) {
          retain(currentHidden, (hidden) => hidden !== person);
          save();
          draw();
          page();
        } else {
          const person = stripPrefix(id, "unfavorite:");
          if (person != null) {
            retain(currentFavorites, (favorite) => favorite !== person);
            save();
            draw();
            page();
          }
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
