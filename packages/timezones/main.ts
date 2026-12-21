import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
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
  return h.discord_snowflake_ms(message);
}

export function readDatabase(body: string) {
  try {
    const entries = h.requireValue(
      h.map_err(h.json(body), (error: unknown) => `its list made no sense: ${error}`),
    );
    return h.dictionary(
      h.filter_map(h.iter(entries), (item) => {
        try {
          const [id, entry] = item;
          return [
            h.requireValue(/^\d+$/.test(id) ? id : undefined),
            h.integer(h.requireValue(tzLib.find(h.requireValue(entry.timezone)))),
          ];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** The database as the plugin stores it: `id:zone,id:zone`. */
export function pack(database: Record<string, number>) {
  let out = "";
  for (const item of h.items(database)) {
    const [id, zone] = item;
    if (out.length !== 0) {
      out += ",";
    }
    out += `${id}:${zone}`;
  }
  return out;
}

export function unpack(text: string) {
  try {
    return h.dictionary(
      h.filter_map(h.split(text, ","), (pair) => {
        try {
          const requireValueResult = h.requireValue(h.split_once(pair, ":"));
          const [id, zone] = requireValueResult;
          const nextZone = h.requireValue(h.ok(h.parse(zone)));
          h.requireValue(Number(nextZone) < ZONES.length ? true : undefined);
          return [h.requireValue(/^\d+$/.test(id) ? id : undefined), nextZone];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** `14:03 CET`, `14:03`, or `local` for someone in this computer's zone, and the tooltip's `Tuesday 3 March 2026, 14:03 (Europe/Berlin)`. */
export function describe(zone: number, atMs: number, look: Look, system: string | undefined) {
  const utc = Math.trunc(Math.trunc(atMs / 1000));
  const local = tzLib.at(zone, utc);
  const shifted = utc + Number(local.offset);
  const time = tzLib.clock(shifted, look.style);
  const name = tzLib.name(zone);
  const isLocal = look.info && !look.name_local && h.equal(system, name);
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
  const minutes = Math.trunc(h.saturating_sub(now, then) / 60_000);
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

export class Timezones {
  host = new Host();
  started = false;
  saved: Record<string, Saved> = Object.create(null);
  database: Record<string, number> = Object.create(null);
  database_at = 0;
  database_state = "";
  me = "";
  system_zone: string | undefined = undefined;

  /** In a DM, the other person, as their messages showed them. */
  dm_other: Record<string, string> = Object.create(null);

  /** The people whose profiles opened lately (the section is drawn for each, the newest last) and how many ticks are left. */
  shown: [string, string][] = [];
  ticks = 0;
  picker: Picker | undefined = undefined;
  regions: any[] = [];
  friends: [string, string][] = [];

  /** Friends' avatars by id, from the same list. */
  avatars: Record<string, string> = Object.create(null);
  page_friend = "";

  /** The page's Refresh Database Timezones was pressed: its answer says how it went. */
  refresh_asked = false;
  names: Record<string, string> = Object.create(null);

  withLook() {
    return Object.assign(new Look(), {
      style: {
        twenty_four: this.host.boolean("twenty_four"),
        seconds: this.host.boolean("seconds"),
      },
      info: this.host.boolean("show_info"),
      name_local: this.host.boolean("show_local_name"),
    });
  }

  /** A person's zone: the database's or the one saved here, as the settings prefer. */
  zoneOf(person: string) {
    try {
      const nextPerson = bare(person);
      const saved = h.and_then(h.get(this.saved, nextPerson), (saved) => tzLib.find(saved.zone));
      const fromDatabase = () => {
        try {
          if (!this.host.boolean("use_database")) return;
          return h.map(h.get(this.database, nextPerson), (zone) => Number(zone));
        } catch (error) {
          return h.propagate(error);
        }
      };
      if (this.host.boolean("prefer_database")) return fromDatabase() ?? saved;
      return h.otherwise(saved, fromDatabase);
    } catch (error) {
      return h.propagate(error);
    }
  }

  nameOf(person: string) {
    const nextPerson = bare(person);
    {
      const name = h.get(this.names, nextPerson);
      if (name != null) return h.clone(name);
    }
    const filterResult = h.filter(h.get(this.saved, nextPerson), (saved) => !h.is_empty(saved.name));
    if (filterResult != null) {
      const saved = filterResult;
      return h.clone(saved.name);
    }
    const findResult = this.friends.find((item) => {
      const id = item[0];
      return bare(id) === nextPerson;
    });
    if (findResult != null) {
      const name = findResult[1];
      return h.clone(name);
    }
    return "this person";
  }

  /** Learns a person's name from Yapfast, when it knows them. */
  learnName(person: string) {
    const key = bare(person);
    if (h.contains_key(this.names, key)) return;
    const askResult = this.host.ask(
      "people.get",
      {
        person,
      },
      "name",
    );
    let entry;
    let name;
    if (askResult != null && h.has(askResult, "ok")) {
      const found = askResult.ok;
      if (
        ((entry = h.as_str(h.get(found, "display_name")) ?? h.as_str(h.get(found, "name"))), entry != null) &&
        ((name = entry), true)
      ) {
        h.insert(this.names, key, name);
      }
    }
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.saved = getStored(this.host, "zones") ?? Object.create(null);
    const askResult = this.host.ask("account.me", {}, "me");
    if (askResult != null && h.has(askResult, "ok")) {
      const me = askResult.ok;
      this.me = bare(h.as_str(h.get(me, "id")) ?? "");
    }
    this.moveOldOwnZone();
    const nextAskResult = this.host.ask("app.locale", {}, "locale");
    if (nextAskResult != null && h.has(nextAskResult, "ok")) {
      const locale = nextAskResult.ok;
      this.system_zone = h.filter(h.as_str(h.get(locale, "time_zone")), (zone) => tzLib.find(zone) != null);
    }
    this.regions = tzLib.regions();
    this.loadDatabase();
    this.drawSection();
    this.drawPage();
  }

  /** A zone saved for yourself before the host sent the account's real id sits under "Discord": moved once to your id (one already saved there wins). */
  moveOldOwnZone() {
    if (this.me.length === 0 || this.me === OLD_ACCOUNT_KEY || !h.discord_is_snowflake(this.me)) return;
    const removeResult = h.remove(this.saved, OLD_ACCOUNT_KEY);
    if (removeResult == null) return;
    const old = removeResult;
    h.entry(this.saved, this.me).orInsert(old);
    putStored(this.host, "zones", this.saved);
  }

  loadDatabase() {
    if (!this.host.boolean("use_database")) {
      this.database_state = "Off.";
      return;
    }
    const kept = getStored(this.host, "database");
    if (kept != null) {
      if (h.equal(h.as_u64(kept?.table), h.integer(ZONES.length))) {
        this.database = unpack(h.as_str(kept?.data) ?? "");
        this.database_at = h.as_u64(kept?.at) ?? 0;
      }
    }
    const hours = Math.trunc(Math.max(integerSetting(this.host, "database_hours"), 1));
    const now = appNowMs();
    if (h.is_empty(this.database) || h.saturating_sub(now, this.database_at) > hours * 3_600_000) {
      this.fetchDatabase();
    } else {
      this.database_state = `${peopleS(h.len(this.database))} time zones, read ${ago(now, this.database_at)}.`;
    }
  }

  fetchDatabase() {
    this.database_state = "Reading the list…";
    const chosen = this.host.string("database_url");
    const base = h.trim_end_matches(chosen.trim(), "/");
    let url;
    if (!h.starts_with(base, "https://")) {
      url = DATABASE;
    } else if (h.ends_with(base, "/list")) {
      url = base;
    } else {
      url = `${base}/list`;
    }
    const request = h.http_HttpRequest_get(url).withHeader("Accept", "application/json");
    const answer = this.host.ask("http.fetch", request, "database");
    if (answer != null) {
      this.handleReply("database", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "database") {
        let outcome;
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          if (!h.failed(value) && h.http_HttpResponse_is_success(value)) {
            const response = value;
            const bytes = h.http_body(response);
            if (!h.failed(bytes)) {
              outcome = readDatabase(h.from_utf8_lossy(bytes));
            } else if (h.failed(bytes)) {
              const error = bytes.failure;
              outcome = h.error(`its answer couldn't be read: ${error}`);
            }
          } else if (!h.failed(value)) {
            const response = value;
            outcome = h.error(`it answered ${h.get(response, "status")}`);
          } else if (h.failed(value)) {
            const error = value.failure;
            outcome = h.error(`the answer made no sense: ${error}`);
          }
        } else if (h.has(answer, "error")) {
          const message = h.reason(answer);
          outcome = h.error(message);
        } else if (h.has(answer, "denied")) {
          const reason = h.reason(answer);
          outcome = h.error(reason);
        } else {
          outcome = h.error("Yapfast gave an answer this plugin didn't expect");
        }
        const entry = outcome;
        if (!h.failed(entry)) {
          const database = entry;
          this.database = database;
          this.database_at = appNowMs();
          const kept = {
            table: ZONES.length,
            at: this.database_at,
            data: pack(this.database),
          };
          putStored(this.host, "database", kept);
          this.database_state = `${peopleS(h.len(this.database))} time zones, read just now.`;
          redecorate();
          this.drawSection();
          if (h.take(this.refresh_asked, (next) => (this.refresh_asked = next))) {
            uiLib.toast("Timezones refreshed successfully!");
          }
        } else if (h.failed(entry)) {
          const why = entry.failure;
          this.database_state = `Couldn't read the list: ${why}.`;
          if (h.take(this.refresh_asked, (next) => (this.refresh_asked = next))) {
            uiLib.toast("Timezones Failed to refresh!");
          }
        }
        this.drawPage();
      } else if (tag === "friends") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const friends = answer.ok;
          this.avatars = h.dictionary(
            h.filter_map(h.iter(friends), (friend) => {
              try {
                return [
                  h.requireValue(h.as_str(h.get(friend, "id"))),
                  h.requireValue(h.as_str(h.get(friend, "avatar"))),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          this.friends = h.collect(
            h.filter_map(h.iter(friends), (friend) => {
              try {
                return [
                  h.requireValue(h.as_str(h.get(friend, "id"))),
                  h.requireValue(h.as_str(h.get(friend, "name"))),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          h.sort_by_key(this.friends, (item) => {
            const name = item[1];
            return name.toLowerCase();
          });
          h.truncate(this.friends, 64);
          this.drawPage();
        } else {
          h.log_warn(`the friends list didn't come: ${h.format(answer, "?")}`);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** One person's time, as the original's on their profile: the time, its zone's short name, the long time on hover; nothing when no zone is known or it's yours and Show Own Timezone is off. */
  sectionFor(person: string) {
    try {
      if (bare(person) === this.me && !this.host.boolean("show_own")) return;
      const zone = h.requireValue(this.zoneOf(person));
      const describeResult = describe(zone, appNowMs(), this.withLook(), this.system_zone);
      const [short, tip] = describeResult;
      const shown = short === "local" ? "*local*" : short;
      return uiLib.tree([uiLib.row([uiLib.tip(uiLib.muted(shown), tip)])]);
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The section of each profile that opened lately, drawn for that person alone (`profile_open`); none for everyone. */
  drawSection() {
    if (!this.host.boolean("profile_time")) {
      uiLib.clear_slot("profile.section");
      return;
    }
    for (const item of this.shown) {
      const person = item[0];
      const tree = this.sectionFor(person);
      if (tree != null) {
        uiLib.set_slot_for("profile.section", person, tree);
      } else {
        uiLib.clear_slot_for("profile.section", person);
      }
    }
  }

  /** A profile of `person` opened (or their time was asked for): their section is drawn and ticks each minute for an hour. */
  show(person: string) {
    this.learnName(person);
    const name = this.nameOf(person);
    h.retain(this.shown, (item) => {
      const shown = item[0];
      return bare(shown) !== bare(person);
    });
    this.shown.push([person, name]);
    if (this.shown.length > 4) {
      h.remove(this.shown, 0);
    }
    if (this.ticks === 0) {
      post("timers.every", {
        interval_ms: 60_000,
        tag: "clock",
      });
    }
    this.ticks = TICKS;
    this.drawSection();
  }

  openPicker(person: string) {
    this.learnName(person);
    const chosen = h.otherwise(this.zoneOf(person), () => h.and_then(this.system_zone, tzLib.find));
    const region =
      h.and_then(chosen, (zone) =>
        h.position(h.iter(this.regions), (region) => h.contains(region.zones, zone)),
      ) ?? 0;
    this.picker = Object.assign(new Picker(), {
      person,
      name: this.nameOf(person),
      region,
      chosen,
      search: "",
    });
    this.drawPicker();
  }

  drawPicker() {
    const nextPicker = this.picker;
    if (nextPicker == null) return;
    const now = appNowMs();
    const option = (zone: number) =>
      `${tzLib.name(zone)} (${tzLib.at(zone, Math.trunc(Math.trunc(now / 1000))).short})`;
    const zones =
      nextPicker.search.trim().length === 0
        ? (h.map(h.get(this.regions, nextPicker.region), (region) => h.clone(region.zones)) ?? "")
        : tzLib.search(nextPicker.search, OPTIONS);
    const nextChosen = nextPicker.chosen;
    if (nextChosen != null) {
      if (!h.contains(zones, nextChosen)) {
        h.insert(zones, 0, nextChosen);
      }
    }
    h.truncate(zones, OPTIONS);
    const options = h.collect(h.map(h.iter(zones), (zone) => option(zone)));
    const nextOptions = h.collect(h.map(h.iter(options), h.as_str));
    const chosen = h.map(nextPicker.chosen, option) ?? "";
    let rows = [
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

  pickerInput(id: string, value: string) {
    const nextPicker = this.picker;
    if (nextPicker == null) return;
    if (id === "search") {
      nextPicker.search = value;
    } else if (id === "zone") {
      const name = h.split(value, " (").next() ?? value;
      const zone = tzLib.find(name);
      if (zone != null) {
        nextPicker.chosen = zone;
        const index = h.position(h.iter(this.regions), (region) => h.contains(region.zones, zone));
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
      h.insert(
        this.saved,
        bare(person),
        Object.assign(new Saved(), {
          zone: tzLib.name(zone),
          name,
        }),
      );
      this.afterChange(person, undefined);
      return;
    } else if (id === "remove") {
      const person = nextPicker.person;
      h.remove(this.saved, bare(person));
      this.afterChange(person, undefined);
      return;
    } else {
      return;
    }
    this.drawPicker();
  }

  afterChange(person: string, said: string | undefined) {
    putStored(this.host, "zones", this.saved);
    this.picker = undefined;
    uiLib.clear_slot("dialog");
    if (said != null) {
      uiLib.toast(said);
    }
    redecorate();
    if (
      this.shown.some((item) => {
        const shown = item[0];
        return bare(shown) === bare(person);
      })
    ) {
      this.drawSection();
    }
    this.drawPage();
  }

  /** The plugin's page: the original's settings in its order, what it says about the database, then what this port adds. */
  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Time", [
      form(["show_own", "twenty_four", "show_info", "message_time", "recipient_in_dms", "profile_time"]),
    ]);
    rows = h.extended(
      rows,
      uiLib.group("Database", [
        form(["use_database", "database_url", "prefer_database", "database_hours"]),
        uiLib.row([
          uiLib.setting(
            "Refresh Database Timezones",
            this.database_state,
            uiLib.small(uiLib.secondary("refresh", "Refresh")),
          ),
        ]),
        uiLib.row([
          uiLib.muted("To put your own timezone on the shared database, set it on timezone.creations.works."),
        ]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("More", [form(["show_local_name", "seconds"])]));
    const now = appNowMs();
    const look = this.withLook();
    const caption = h.is_empty(this.saved)
      ? "Local timezones"
      : `Local timezones · ${Math.min(h.len(this.saved), 60)}`;
    rows.push(uiLib.row([uiLib.caption(caption)]));
    if (h.is_empty(this.saved)) {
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
      for (const item of h.items(h.enumerate(h.iter(this.saved).take(60)))) {
        const index = item[0];
        const person = item[1][0];
        const saved = item[1][1];
        const short =
          h.map(tzLib.find(saved.zone), (zone) => describe(zone, now, look, this.system_zone)[0]) ?? "";
        const name = h.is_empty(saved.name) ? h.as_str(person) : h.as_str(saved.name);
        const sub = h.is_empty(short) ? h.clone(saved.zone) : `${saved.zone} · ${short}`;
        const avatar =
          h.clone(
            h.and_then(
              this.friends.find((nextItem) => {
                const id = nextItem[0];
                return bare(id) === person;
              }),
              (nextItem) => {
                const id = nextItem[0];
                return h.get(this.avatars, id);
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
    if (this.friends.length === 0) {
      rows.push(uiLib.row([uiLib.muted("Your friends appear here to pick from once Yapfast lists them.")]));
    } else {
      const options = this.friends.map((item) => {
        const [id, name] = item;
        return [name, h.clone(h.get(this.avatars, id)) ?? ""];
      });
      const chosen = this.friends.some((item) => {
        const name = item[1];
        return name === this.page_friend;
      })
        ? this.page_friend
        : h.as_str(options[0][0]);
      rows.push(
        uiLib.row([
          uiLib.setting_with("Set a friend's timezone", "", [
            uiLib.picker_with_icons("friend", "", options, chosen),
            uiLib.small(uiLib.secondary("add", "Set")),
          ]),
        ]),
      );
    }
    if (this.me.length !== 0) {
      let mine;
      const zoneOfResult = this.zoneOf(this.me);
      if (zoneOfResult != null) {
        const zone = zoneOfResult;
        mine = tzLib.name(zone);
      } else {
        const system_zone = this.system_zone;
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

  pageInput(id: string, value: string) {
    if (id === "#opened") {
      const answer = this.host.ask("people.friends", {}, "friends");
      if (answer != null) {
        this.handleReply("friends", answer);
      }
      this.drawPage();
    } else if (id === "friend") {
      this.page_friend = value;
      this.drawPage();
    } else if (id === "add") {
      const person = h.map(
        this.friends.find((item) => {
          const name = item[1];
          return name === this.page_friend;
        }) ?? h.first(this.friends),
        (item) => {
          const [nextId, name] = item;
          return [h.clone(nextId), h.clone(name)];
        },
      );
      if (person != null) {
        const [nextPerson, name] = person;
        h.insert(this.names, bare(nextPerson), name);
        this.openPicker(nextPerson);
      }
    } else if (id === "own") {
      const me = this.me;
      h.entry(this.names, h.clone(me)).orInsertWith(() => "you");
      this.openPicker(me);
    } else if (id === "refresh") {
      this.refresh_asked = true;
      this.fetchDatabase();
      this.drawPage();
    } else {
      const saved = (prefix: string) =>
        h.and_then(
          h.and_then(h.strip_prefix(id, prefix), (index) => h.ok(h.parse(index))),
          (index) => h.clone(h.nth(h.keys(this.saved), index)),
        );
      const person = saved("change.");
      if (person != null) {
        this.openPicker(person);
      } else {
        const person = saved("forget.");
        if (person != null) {
          const name = this.nameOf(person);
          h.remove(this.saved, person);
          this.afterChange(person, `Deleted the timezone set for ${name}`);
        }
      }
    }
  }

  decorate(request: DecorateRequest) {
    try {
      this.start();
      const author = bare(request.author);
      const dm = is_dm(request.room);
      if (dm && !request.own && author.length !== 0) {
        const known = h.insert(this.dm_other, request.room, author);
        if (known == null && this.host.boolean("recipient_in_dms")) {
          redecorate();
        }
      }
      if (!this.host.boolean("message_time")) return;
      let person;
      if (request.own || (this.me.length !== 0 && author === this.me)) {
        const other = h.get(this.dm_other, request.room);
        if (other != null && dm && this.host.boolean("recipient_in_dms")) {
          person = h.clone(other);
        } else if (this.host.boolean("show_own")) {
          person = author;
        } else {
          return;
        }
      } else {
        person = author;
      }
      const zone = h.requireValue(this.zoneOf(person));
      const at = h.otherwise(sentAt(request.message), appNowMs);
      const describeResult = describe(zone, at, this.withLook(), this.system_zone);
      const [short, tip] = describeResult;
      return Decoration.author([AuthorBadge.create(short, "muted").tip(tip)]).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      if (
        answers.settings.some((key) => key === "use_database") &&
        this.host.boolean("use_database") &&
        h.is_empty(this.database)
      ) {
        this.loadDatabase();
      }
      redecorate();
      this.drawSection();
      this.drawPage();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleTimer(tag: string) {
    this.start();
    if (tag === "clock") {
      this.ticks = h.saturating_sub(this.ticks, 1);
      if (this.ticks === 0) {
        post("timers.cancel", {
          tag: "clock",
        });
      }
      this.drawSection();
    }
  }

  handleEvent(event: Event) {
    this.start();
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      if (this.host.boolean("profile_time")) {
        this.show(opened.person);
      }
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && input.action === "set") {
      const target = input.target;
      this.openPicker(target);
    } else if (input.kind === "menu" && input.action === "time") {
      const target = input.target;
      this.show(target);
      const name = this.nameOf(target);
      const zone = this.zoneOf(target);
      if (zone != null) {
        const describeResult = describe(zone, appNowMs(), this.withLook(), this.system_zone);
        const [short, tip] = describeResult;
        uiLib.toast(`${name}: ${short} · ${tip}`);
      } else {
        uiLib.toast(`No timezone is known for ${name}: choose Set local timezone in their menu`);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      this.pickerInput(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.picker = undefined;
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    }
  }
}

const plugin = new Timezones();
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
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
