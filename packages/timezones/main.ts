import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  as_u64 as asUnsigned,
  clone,
  collect,
  contains,
  discord_is_snowflake as discordIsSnowflake,
  discord_snowflake_ms as discordSnowflakeMs,
  ends_with as endsWith,
  entry as kitEntry,
  error as failure,
  failed,
  filter as filterValue,
  format,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  http_body as httpBody,
  hydrate,
  insert,
  integer,
  is_empty as isEmpty,
  iter as sequence,
  json,
  keys as kitKeys,
  log_warn as logWarn,
  map as mapValue,
  nth,
  ok as success,
  otherwise,
  parse as parseInteger,
  position,
  reason as answerReason,
  remove,
  retain,
  sort_by_key as sortByKey,
  split as splitText,
  starts_with as startsWith,
  strip_prefix as stripPrefix,
  trim_end_matches as trimEndMatches,
  truncate,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, post, putStored } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, ProfileOpen, redecorate } from "../../kit/index";
import { is_dm, person_id } from "../../kit/text";
import * as tzLib from "./tz";
import * as uiLib from "../../kit/ui";
import { ZONES } from "./zones";
export const DATABASE = "https://timezone.creations.works/list";
export const TICKS = 60;

/** The bare Discord id of a person, whatever Yapfast wrapped it in. */
export function bare(person: string) {
  return person_id(person);
}
export const OLD_ACCOUNT_KEY = "Discord";

/** When a Discord message was sent, from its id, in Unix milliseconds. */
export function sentAt(message: string) {
  return discordSnowflakeMs(message);
}
function readDatabase(body: string) {
  const entries = json(body);
  if (failed(entries)) return failure("its list made no sense: " + entries.failure);
  if (!entries || typeof entries !== "object") return failure("Missing timezone data");
  const database: Record<string, number> = Object.create(null);
  for (const [id, entry] of Object.entries(entries)) {
    if (!/^\d+$/.test(id) || !entry || typeof entry !== "object" || !("timezone" in entry)) continue;
    if (typeof entry.timezone !== "string") continue;
    const zone = tzLib.find(entry.timezone);
    if (zone !== undefined) database[id] = zone;
  }
  return database;
}

// A saved database uses comma-separated id:zone pairs, with indexes into ZONES.
function pack(database: Record<string, number>) {
  return Object.entries(database)
    .map(([id, zone]) => id + ":" + zone)
    .join(",");
}
function unpack(text: string) {
  const database: Record<string, number> = Object.create(null);
  for (const pair of text.split(",")) {
    const match = /^(\d+):(\d+)$/.exec(pair);
    if (!match) continue;
    const zone = Number(match[2]);
    if (zone < ZONES.length) database[match[1]] = zone;
  }
  return database;
}

/** `14:03 CET`, `14:03`, or `local` for someone in this computer's zone, and the tooltip's `Tuesday 3 March 2026, 14:03 (Europe/Berlin)`. */
export function describe(zone: number, atMs: number, look: Look, system: string | undefined) {
  const utc = Math.trunc(atMs / 1000);
  const local = tzLib.at(zone, utc);
  const shifted = utc + Number(local.offset);
  const time = tzLib.clock(shifted, look.style);
  const name = tzLib.name(zone);
  const isLocal = look.info && !look.name_local && system === name;
  let short;
  if (!look.info) {
    short = time;
  } else if (isLocal) {
    short = "local";
  } else {
    short = `${time} ${local.short}`;
  }
  const long = tzLib.long(shifted, look.style);
  const tip = isLocal ? `${long} (Your local timezone)` : long;
  return [short, tip];
}
export const OPTIONS = 64;

/** `3 h ago`, `12 min ago`. "1 person's", "3 people's". */
export function peopleS(count: number) {
  if (count === 1) return "1 person's";
  return `${count} people's`;
}
export function ago(now: number, then: number) {
  const minutes = Math.trunc(Math.max(0, now - then) / 60_000);
  if (minutes === 0) return "just now";
  if (minutes >= 1 && minutes <= 59) return `${minutes} min ago`;
  return `${Math.trunc(minutes / 60)} h ago`;
}
export class Saved {
  zone = "";
  name = "";
}
export class Look {
  style = new tzLib.Style();

  /** Show the zone's short name beside the time. */
  info = false;

  /** Name the zone even when it is this computer's own. */
  name_local = false;
}
export class Picker {
  person = "";
  name = "";
  region = 0;
  chosen: number | undefined = undefined;
  search = "";
}
const host = new Host();
let started = false;
let currentSaved: Record<string, Saved> = Object.create(null);
let currentDatabase: Record<string, number> = Object.create(null);
let databaseAt = 0;
let databaseState = "";
let currentMe = "";
let systemZone: string | undefined = undefined;
/** In a DM, the other person, as their messages showed them. */
const dmOther: Record<string, string> = Object.create(null);
/** The people whose profiles opened lately (the section is drawn for each, the newest last) and how many ticks are left. */
const visible: [string, string][] = [];
let ticks = 0;
let picker: Picker | undefined = undefined;
let regions: any[] = [];
let knownFriends: [string, string][] = [];
/** Friends' avatars by id, from the same list. */
let avatars: Record<string, string> = Object.create(null);
let pageFriend = "";
/** The page's Refresh Database Timezones was pressed: its answer says how it went. */
let refreshAsked = false;
const names: Record<string, string> = Object.create(null);
function withLook() {
  return Object.assign(new Look(), {
    style: {
      twenty_four: host.boolean("twenty_four"),
      seconds: host.boolean("seconds"),
    },
    info: host.boolean("show_info"),
    name_local: host.boolean("show_local_name"),
  });
}
/** A person's zone: the database's or the one saved here, as the settings prefer. */
function zoneOf(person: string) {
  const nextPerson = bare(person);
  const saved = andThen(getField(currentSaved, nextPerson), (saved) => tzLib.find(saved.zone));
  const fromDatabase = () => {
    if (!host.boolean("use_database")) return;
    return mapValue(getField(currentDatabase, nextPerson), (zone) => Number(zone));
  };
  if (host.boolean("prefer_database")) return fromDatabase() ?? saved;
  return otherwise(saved, fromDatabase);
}
function nameOf(person: string) {
  const nextPerson = bare(person);
  {
    const name = getField(names, nextPerson);
    if (name != null) return clone(name);
  }
  const saved = filterValue(getField(currentSaved, nextPerson), (saved) => !isEmpty(saved.name));
  if (saved != null) {
    return clone(saved.name);
  }
  const findResult = knownFriends.find((item) => {
    const id = item[0];
    return bare(id) === nextPerson;
  });
  if (findResult != null) {
    return findResult[1];
  }
  return "this person";
}
/** Learns a person's name from Yapfast, when it knows them. */
function learnName(person: string) {
  const key = bare(person);
  if (Object.hasOwn(names, key)) return;
  const reply = host.ask(
    "people.get",
    {
      person,
    },
    "name",
  );
  if (reply != null && hasField(reply, "ok")) {
    const found = reply.ok;
    const name = asString(getField(found, "display_name")) ?? asString(getField(found, "name"));
    if (name != null) {
      insert(names, key, name);
    }
  }
}
function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  currentSaved = getStored(host, "zones") ?? Object.create(null);
  const askResult = host.ask("account.me", {}, "me");
  if (askResult != null && hasField(askResult, "ok")) {
    const me = askResult.ok;
    currentMe = bare(asString(getField(me, "id")) ?? "");
  }
  moveOldOwnZone();
  const nextAskResult = host.ask("app.locale", {}, "locale");
  if (nextAskResult != null && hasField(nextAskResult, "ok")) {
    const locale = nextAskResult.ok;
    systemZone = filterValue(asString(getField(locale, "time_zone")), (zone) => tzLib.find(zone) != null);
  }
  regions = tzLib.regions();
  loadDatabase();
  drawSection();
  drawPage();
}
/** A zone saved for yourself before the host sent the account's real id sits under "Discord": moved once to your id (one already saved there wins). */
function moveOldOwnZone() {
  if (currentMe.length === 0 || currentMe === OLD_ACCOUNT_KEY || !discordIsSnowflake(currentMe)) return;
  const removed = remove(currentSaved, OLD_ACCOUNT_KEY);
  if (removed == null) return;
  kitEntry(currentSaved, currentMe).orInsert(removed);
  putStored(host, "zones", currentSaved);
}
function loadDatabase() {
  if (!host.boolean("use_database")) {
    databaseState = "Off.";
    return;
  }
  const kept = getStored(host, "database");
  if (kept != null) {
    if (asUnsigned(kept?.table) === integer(ZONES.length)) {
      currentDatabase = unpack(asString(kept?.data) ?? "");
      databaseAt = asUnsigned(kept?.at) ?? 0;
    }
  }
  const hours = Math.trunc(Math.max(integerSetting(host, "database_hours"), 1));
  const now = appNowMs();
  if (Object.keys(currentDatabase).length === 0 || Math.max(0, now - databaseAt) > hours * 3_600_000) {
    fetchDatabase();
  } else {
    databaseState = `${peopleS(Object.keys(currentDatabase).length)} time zones, read ${ago(now, databaseAt)}.`;
  }
}
function fetchDatabase() {
  databaseState = "Reading the list…";
  const chosen = host.string("database_url");
  const base = trimEndMatches(chosen.trim(), "/");
  let url;
  if (!startsWith(base, "https://")) {
    url = DATABASE;
  } else if (endsWith(base, "/list")) {
    url = base;
  } else {
    url = `${base}/list`;
  }
  const request = httpGet(url).withHeader("Accept", "application/json");
  const answer = host.ask("http.fetch", request, "database");
  if (answer != null) {
    handleReply("database", answer);
  }
}
function databaseReply(answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer)) {
    return failure(answerReason(answer) ?? "Yapfast gave an answer this plugin didn't expect");
  }
  const response = answer.ok;
  if (
    !response ||
    typeof response !== "object" ||
    !("status" in response) ||
    typeof response.status !== "number"
  ) {
    return failure("invalid response");
  }
  if (response.status < 200 || response.status >= 300) return failure("it answered " + response.status);
  const bytes = httpBody(response);
  if (failed(bytes)) return failure("its answer couldn't be read: " + bytes.failure);
  return readDatabase(fromUtf8Lossy(bytes));
}
function handleReply(tag: string, answer: Answer) {
  if (tag === "database") {
    const entry = databaseReply(answer);
    const requested = refreshAsked;
    refreshAsked = false;
    if (failed(entry)) {
      databaseState = "Couldn't read the list: " + entry.failure + ".";
      if (requested) uiLib.toast("Timezones Failed to refresh!");
    } else {
      currentDatabase = entry;
      databaseAt = appNowMs();
      putStored(host, "database", {
        table: ZONES.length,
        at: databaseAt,
        data: pack(entry),
      });
      databaseState = peopleS(Object.keys(entry).length) + " time zones, read just now.";
      redecorate();
      drawSection();
      if (requested) uiLib.toast("Timezones refreshed successfully!");
    }
    drawPage();
  } else if (tag === "friends") {
    if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
      const friends = answer.ok;
      avatars = Object.fromEntries(
        friends
          .map((friend) => {
            const id = asString(getField(friend, "id"));
            if (id == null) return;
            const avatar = asString(getField(friend, "avatar"));
            if (avatar == null) return;
            return [id, avatar];
          })
          .filter((item) => item != null),
      );
      knownFriends = friends
        .map((friend): [string, string] | undefined => {
          const id = asString(getField(friend, "id"));
          if (id == null) return;
          const name = asString(getField(friend, "name"));
          if (name == null) return;
          return [id, name];
        })
        .filter((item) => item != null);
      sortByKey(knownFriends, (item) => {
        const name = item[1];
        return name.toLowerCase();
      });
      truncate(knownFriends, 64);
      drawPage();
    } else {
      logWarn(`the friends list didn't come: ${format(answer, "?")}`);
    }
  }
}
/** One person's time, as the original's on their profile: the time, its zone's short name, the long time on hover; nothing when no zone is known or it's yours and Show Own Timezone is off. */
function sectionFor(person: string) {
  if (bare(person) === currentMe && !host.boolean("show_own")) return;
  const zone = zoneOf(person);
  if (zone == null) return;
  const [short, tip] = describe(zone, appNowMs(), withLook(), systemZone);
  const shown = short === "local" ? "*local*" : short;
  return uiLib.tree([uiLib.row([uiLib.tip(uiLib.muted(shown), tip)])]);
}
/** The section of each profile that opened lately, drawn for that person alone (`profile_open`); none for everyone. */
function drawSection() {
  if (!host.boolean("profile_time")) {
    uiLib.clear_slot("profile.section");
    return;
  }
  for (const item of visible) {
    const person = item[0];
    const tree = sectionFor(person);
    if (tree != null) {
      uiLib.set_slot_for("profile.section", person, tree);
    } else {
      uiLib.clear_slot_for("profile.section", person);
    }
  }
}
/** A profile of `person` opened (or their time was asked for): their section is drawn and ticks each minute for an hour. */
function show(person: string) {
  learnName(person);
  const name = nameOf(person);
  retain(visible, (item) => {
    const shown = item[0];
    return bare(shown) !== bare(person);
  });
  visible.push([person, name]);
  if (visible.length > 4) {
    remove(visible, 0);
  }
  if (ticks === 0) {
    post("timers.every", {
      interval_ms: 60_000,
      tag: "clock",
    });
  }
  ticks = TICKS;
  drawSection();
}
function openPicker(person: string) {
  learnName(person);
  const chosen = otherwise(zoneOf(person), () => andThen(systemZone, tzLib.find));
  const region =
    andThen(chosen, (zone) => position(sequence(regions), (region) => contains(region.zones, zone))) ?? 0;
  picker = Object.assign(new Picker(), {
    person,
    name: nameOf(person),
    region,
    chosen,
    search: "",
  });
  drawPicker();
}
function drawPicker() {
  const nextPicker = picker;
  if (nextPicker == null) return;
  const now = appNowMs();
  const option = (zone: number) =>
    `${tzLib.name(zone)} (${tzLib.at(zone, Math.trunc(Math.trunc(now / 1000))).short})`;
  const zones =
    nextPicker.search.trim().length === 0
      ? (mapValue(regions[nextPicker.region], (region) => clone(region.zones)) ?? "")
      : tzLib.search(nextPicker.search, OPTIONS);
  const nextChosen = nextPicker.chosen;
  if (nextChosen != null) {
    if (!contains(zones, nextChosen)) {
      insert(zones, 0, nextChosen);
    }
  }
  truncate(zones, OPTIONS);
  const options = collect(mapValue(sequence(zones), (zone) => option(zone)));
  const nextOptions = options.map((item) => asString(item));
  const chosen = mapValue(nextPicker.chosen, option) ?? "";
  const rows = [
    uiLib.row([uiLib.title("Timezones")]),
    uiLib.row([uiLib.heading("Select Timezone")]),
    uiLib.row([uiLib.input("search", "Search", nextPicker.search)]),
  ];
  if (nextOptions.length === 0) {
    rows.push(uiLib.row([uiLib.muted("No results found")]));
  } else {
    rows.push(uiLib.row([uiLib.fill(uiLib.dropdown("zone", "Select a Timezone", nextOptions, chosen))]));
  }
  rows.push(
    uiLib.row([
      uiLib.at_end(uiLib.danger("remove", "Delete timezone")),
      uiLib.at_end(uiLib.enabled(uiLib.primary("save", "Save"), nextPicker.chosen != null)),
    ]),
  );
  uiLib.dialog_about(nextPicker.person, uiLib.tree(rows));
}
function pickerInput(id: string, value: string) {
  const nextPicker = picker;
  if (nextPicker == null) return;
  if (id === "search") {
    nextPicker.search = value;
  } else if (id === "zone") {
    const name = splitText(value, " (").next() ?? value;
    const zone = tzLib.find(name);
    if (zone != null) {
      nextPicker.chosen = zone;
      const index = position(sequence(regions), (region) => contains(region.zones, zone));
      if (index != null) {
        nextPicker.region = index;
      }
    }
  } else if (id === "save") {
    const entry = [nextPicker.chosen, nextPicker.person, nextPicker.name] as const;
    if (entry[0] == null) return;
    const zone = entry[0];
    const person = entry[1];
    const name = entry[2];
    insert(
      currentSaved,
      bare(person),
      Object.assign(new Saved(), {
        zone: tzLib.name(zone),
        name,
      }),
    );
    afterChange(person, undefined);
    return;
  } else if (id === "remove") {
    const person = nextPicker.person;
    delete currentSaved[bare(person)];
    afterChange(person, undefined);
    return;
  } else {
    return;
  }
  drawPicker();
}
function afterChange(person: string, said: string | undefined) {
  putStored(host, "zones", currentSaved);
  picker = undefined;
  uiLib.clear_slot("dialog");
  if (said != null) {
    uiLib.toast(said);
  }
  redecorate();
  if (
    visible.some((item) => {
      const shown = item[0];
      return bare(shown) === bare(person);
    })
  ) {
    drawSection();
  }
  drawPage();
}
/** The plugin's page: the original's settings in its order, what it says about the database, then what this port adds. */
function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Time", [
    form(["show_own", "twenty_four", "show_info", "message_time", "recipient_in_dms", "profile_time"]),
  ]);
  rows.push(
    ...uiLib.group("Database", [
      form(["use_database", "database_url", "prefer_database", "database_hours"]),
      uiLib.row([
        uiLib.setting(
          "Refresh Database Timezones",
          databaseState,
          uiLib.small(uiLib.secondary("refresh", "Refresh")),
        ),
      ]),
      uiLib.row([
        uiLib.muted("To put your own timezone on the shared database, set it on timezone.creations.works."),
      ]),
    ]),
  );
  rows.push(...uiLib.group("More", [form(["show_local_name", "seconds"])]));
  const now = appNowMs();
  const look = withLook();
  const caption =
    Object.keys(currentSaved).length === 0
      ? "Local timezones"
      : `Local timezones · ${Math.min(Object.keys(currentSaved).length, 60)}`;
  rows.push(uiLib.row([uiLib.caption(caption)]));
  if (Object.keys(currentSaved).length === 0) {
    rows.push(
      uiLib.row([
        uiLib.empty_state(
          "clock",
          "No timezones set yet",
          "Right-click someone and choose Set local timezone, or pick a friend below.",
        ),
      ]),
    );
  } else {
    for (const item of Object.entries(currentSaved).slice(0, 60).entries()) {
      const index = item[0];
      const person = item[1][0];
      const saved = item[1][1];
      const short =
        mapValue(tzLib.find(saved.zone), (zone) => describe(zone, now, look, systemZone)[0]) ?? "";
      const name = saved.name.length === 0 ? person : saved.name;
      const sub = short.length === 0 ? saved.zone : `${saved.zone} · ${short}`;
      const avatar =
        clone(
          andThen(
            knownFriends.find((nextItem) => {
              const id = nextItem[0];
              return bare(id) === person;
            }),
            (nextItem) => {
              const id = nextItem[0];
              return getField(avatars, id);
            },
          ),
        ) ?? "";
      rows.push(
        uiLib.row([
          uiLib.list_row(avatar, name, sub, true, [
            uiLib.ghost(`change.${index}`, "Change"),
            uiLib.ghost(`forget.${index}`, "Delete"),
          ]),
        ]),
      );
    }
  }
  if (knownFriends.length === 0) {
    rows.push(uiLib.row([uiLib.muted("Your friends appear here to pick from once Yapfast lists them.")]));
  } else {
    const options = knownFriends.map((item) => {
      const [id, name] = item;
      return [name, clone(getField(avatars, id)) ?? ""];
    });
    const chosen = knownFriends.some((item) => {
      const name = item[1];
      return name === pageFriend;
    })
      ? pageFriend
      : asString(options[0][0]);
    rows.push(
      uiLib.row([
        uiLib.setting_with("Set a friend's timezone", "", [
          uiLib.picker_with_icons("friend", "", options, chosen),
          uiLib.small(uiLib.secondary("add", "Set")),
        ]),
      ]),
    );
  }
  if (currentMe.length !== 0) {
    let mine;
    const zone = zoneOf(currentMe);
    if (zone != null) {
      mine = tzLib.name(zone);
    } else {
      const system_zone = systemZone;
      if (system_zone != null) {
        mine = `Not set. This computer says ${system_zone}.`;
      } else {
        mine = "Not set.";
      }
    }
    rows.push(
      uiLib.row([uiLib.setting("Your timezone", mine, uiLib.small(uiLib.secondary("own", "Set yours")))]),
    );
  }
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
function pageInput(id: string, value: string) {
  if (id === "#opened") {
    const answer = host.ask("people.friends", {}, "friends");
    if (answer != null) {
      handleReply("friends", answer);
    }
    drawPage();
  } else if (id === "friend") {
    pageFriend = value;
    drawPage();
  } else if (id === "add") {
    const person = mapValue(
      knownFriends.find((item) => {
        const name = item[1];
        return name === pageFriend;
      }) ?? knownFriends[0],
      (item) => {
        const [nextId, name] = item;
        return [nextId, name];
      },
    );
    if (person != null) {
      const [nextPerson, name] = person;
      names[bare(nextPerson)] = name;
      openPicker(nextPerson);
    }
  } else if (id === "own") {
    const me = currentMe;
    kitEntry(names, me).orInsertWith(() => "you");
    openPicker(me);
  } else if (id === "refresh") {
    refreshAsked = true;
    fetchDatabase();
    drawPage();
  } else {
    const saved = (prefix: string) =>
      andThen(
        andThen(stripPrefix(id, prefix), (index) => success(parseInteger(index))),
        (index) => clone(nth(kitKeys(currentSaved), index)),
      );
    const person = saved("change.");
    if (person != null) {
      openPicker(person);
    } else {
      const person = saved("forget.");
      if (person != null) {
        const name = nameOf(person);
        delete currentSaved[person];
        afterChange(person, `Deleted the timezone set for ${name}`);
      }
    }
  }
}
function decorate(request: DecorateRequest) {
  start();
  const author = bare(request.author);
  const dm = is_dm(request.room);
  if (dm && !request.own && author.length !== 0) {
    const known = insert(dmOther, request.room, author);
    if (known == null && host.boolean("recipient_in_dms")) {
      redecorate();
    }
  }
  if (!host.boolean("message_time")) return;
  let person;
  if (request.own || (currentMe.length !== 0 && author === currentMe)) {
    const other = getField(dmOther, request.room);
    if (other != null && dm && host.boolean("recipient_in_dms")) {
      person = clone(other);
    } else if (host.boolean("show_own")) {
      person = author;
    } else {
      return;
    }
  } else {
    person = author;
  }
  const zone = zoneOf(person);
  if (zone == null) return;
  const at = otherwise(sentAt(request.message), appNowMs);
  const [short, tip] = describe(zone, at, withLook(), systemZone);
  return Decoration.author([AuthorBadge.create(short, "muted").tip(tip)]).intoAnswer();
}
function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    if (
      answers.settings.some((key) => key === "use_database") &&
      host.boolean("use_database") &&
      Object.keys(currentDatabase).length === 0
    ) {
      loadDatabase();
    }
    redecorate();
    drawSection();
    drawPage();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
function handleTimer(tag: string) {
  start();
  if (tag === "clock") {
    ticks = Math.max(0, ticks - 1);
    if (ticks === 0) {
      post("timers.cancel", {
        tag: "clock",
      });
    }
    drawSection();
  }
}
function handleEvent(event: Event) {
  start();
  const opened = ProfileOpen.of(event);
  if (opened != null) {
    if (host.boolean("profile_time")) {
      show(opened.person);
    }
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "menu" && input.action === "set") {
      const target = input.target;
      openPicker(target);
    } else if (input.kind === "menu" && input.action === "time") {
      const target = input.target;
      show(target);
      const name = nameOf(target);
      const zone = zoneOf(target);
      if (zone != null) {
        const [short, tip] = describe(zone, appNowMs(), withLook(), systemZone);
        uiLib.toast(`${name}: ${short} · ${tip}`);
      } else {
        uiLib.toast(`No timezone is known for ${name}: choose Set local timezone in their menu`);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      pickerInput(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      picker = undefined;
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      pageInput(id, value);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
