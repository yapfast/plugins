import { register, type Answer, type Batch, call } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  clone,
  equal,
  map_or as mapOr,
  get as getField,
  as_str as asString,
  sort_by_key as sortByKey,
  insert,
  is_empty as isEmpty,
  parse as parseInteger,
  is_ok as isOk,
  binary_search as binarySearch,
  is_some_and as matchesValue,
  is_none_or as missingOrMatches,
  front as frontItem,
  retain,
  remove,
  clamp,
  timers_after as after,
  requireValue,
  propagate,
  len as lengthOf,
  http_HttpRequest_get as httpGet,
  call_value as callValue,
  failed,
  http_HttpResponse_is_success as isHttpSuccess,
  http_body as httpBody,
  json_from_slice as jsonFromSlice,
  take,
  as_bool as asBoolean,
  and_then as andThen,
  as_array as asArray,
  truncate,
  items as entriesOf,
  contains_key as hasKey,
  clear as clearValue,
  strip_prefix as stripPrefix,
  hydrate,
} from "../../kit/helpers";
import { Clock, Host, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { EQUICORD_DEVS, VENCORD_DEVS } from "./ids";
import {
  AuthorBadge,
  BadgeImage,
  DecorateRequest,
  Decoration,
  MemberRequest,
  redecorate,
  redecorate_members as redecorateMembers,
} from "../../kit/index";
import { MemberBadge } from "../../kit/look";
import { clear, RowMark } from "../../kit/rows";
import { person_id as personId } from "../../kit/text";

export const KEEP_MS = 30 * 24 * 3600 * 1000;
export const RETRY_MS = 3600 * 1000;
export const LISTS_MS = 6 * 3600 * 1000;
export const KEPT = 800;
export const GAP_MS = 1000;
export const GIVE_UP_MS = 30_000;
export const DMS_ASKED = 20;
export const EQUICORD_FAVICON = "https://equicord.org/assets/favicon.png";
export const VENCORD_CONTRIBUTOR = "https://cdn.discordapp.com/emojis/1092089799109775453.png";

/** Whether a "where" choice (`all`, `chat`, `chat_members` ...) includes a place. */
export function allows(choice: string, place: string) {
  if (choice === "none") return false;
  if (choice === "chat") return place === "Chat";
  if (choice === "members") return place === "Members";
  if (choice === "dms") return place === "Dms";
  if (choice === "chat_members") return place !== "Dms";
  if (choice === "chat_dms") return place !== "Members";
  if (choice === "members_dms") return place !== "Chat";
  return true;
}

export function family(id: string) {
  if (id === "staff") return ["staff", false];
  if (id === "partner") return ["partner", false];
  if (id === "certified_moderator") return ["certified_moderator", false];
  if (id === "hypesquad") return ["hypesquad_events", false];
  if (id === "hypesquad_house_1") return ["hypesquad_bravery", false];
  if (id === "hypesquad_house_2") return ["hypesquad_brilliance", false];
  if (id === "hypesquad_house_3") return ["hypesquad_balance", false];
  if (id === "bug_hunter_level_1" || id === "bug_hunter_level_2") return ["bug_hunter", false];
  if (id === "verified_developer") return ["early_bot_developer", false];
  if (id === "early_supporter") return ["early_supporter", false];
  if (id === "active_developer") return ["active_developer", false];
  if (id === "legacy_username") return ["legacy_username", false];
  if (id === "bot_commands") return ["app_commands", false];
  if (id.startsWith("premium")) {
    return ["nitro", true];
  } else if (id.startsWith("guild_booster")) {
    return ["server_booster", false];
  } else if (id.includes("quest")) {
    return ["quest", false];
  } else {
    return ["other", false];
  }
}
export const FAMILIES = [
  "staff",
  "partner",
  "certified_moderator",
  "hypesquad_events",
  "hypesquad_bravery",
  "hypesquad_brilliance",
  "hypesquad_balance",
  "bug_hunter",
  "early_bot_developer",
  "early_supporter",
  "active_developer",
  "server_booster",
  "quest",
  "legacy_username",
  "app_commands",
  "other",
  "nitro",
];

/** The pictures to show for one person in one place, in the order the layout puts them: by position, ties in the order the kinds are listed. */
export function layout(
  rules: Rules,
  place: string,
  equicord: any[],
  vencord: any[],
  contributor: [boolean, boolean],
  discord: Discord[],
) {
  const groups: [number, number, Item[]][] = [];
  if (!rules.place(place)) return [];
  for (const [slot, kind] of Kind.ALL.entries()) {
    const [shown, position] = rules.kinds[slot];
    if (!shown) continue;
    let items: Item[];
    if (kind === "EquicordDonor") {
      items = equicord.map((d) =>
        Object.assign(new Item(), {
          src: clone(d[1]),
          tip: clone(d[0]),
        }),
      );
    } else if (kind === "VencordDonor") {
      items = vencord.map((d) =>
        Object.assign(new Item(), {
          src: clone(d[1]),
          tip: clone(d[0]),
        }),
      );
    } else if (kind === "EquicordContributor" && contributor[0]) {
      items = [
        Object.assign(new Item(), {
          src: EQUICORD_FAVICON,
          tip: "Equicord Contributor",
        }),
      ];
    } else if (kind === "VencordContributor" && contributor[1]) {
      items = [
        Object.assign(new Item(), {
          src: VENCORD_CONTRIBUTOR,
          tip: "Vencord Contributor",
        }),
      ];
    } else if (kind === "DiscordProfile" || kind === "DiscordNitro") {
      items = discord
        .filter((badge) => {
          const [nextFamily, nitro] = family(badge.id);
          return (
            equal(nitro, kind === "DiscordNitro") &&
            badge.icon.length !== 0 &&
            allows(mapOr(getField(rules.wheres, nextFamily), "all", asString), place)
          );
        })
        .map((badge) =>
          Object.assign(new Item(), {
            src: badge.icon,
            tip: badge.description,
          }),
        );
    } else {
      items = [];
    }
    if (items.length !== 0) {
      groups.push([position, slot, items]);
    }
  }
  sortByKey(groups, ([position, slot]) => [position, slot]);
  return groups.flatMap((item) => item[2]);
}

export class Item {
  src = "";
  tip = "";
}

export class Discord {
  id = "";
  description = "";
  icon = "";
}

export class Cached {
  at = 0;

  /** Whether Discord answered (a person it wouldn't tell is asked again sooner). */
  ok = false;
  badges: Discord[] = [];
}

export class Donor {
  tooltip = "";
  badge = "";
}

export class Rules {
  places: boolean[] = [];

  /** Each kind: shown, position. */
  kinds: [boolean, number][] = [];

  /** Each Discord family's "where". */
  wheres: Record<string, string> = Object.create(null);
  static read(host: Host) {
    const rules = new Rules();
    for (const [slot, place] of ["Chat", "Members", "Dms"].entries()) {
      rules.places[slot] = host.boolean(Place.setting(place) ?? "");
    }
    for (const [slot, kind] of Kind.ALL.entries()) {
      rules.kinds[slot] = [
        host.boolean(`show_${Kind.withKey(kind)}`),
        integerSetting(host, `pos_${Kind.withKey(kind)}`),
      ];
    }
    for (const key of FAMILIES) {
      insert(rules.wheres, key, host.string(`where_${key}`));
    }
    return rules;
  }
  place(place: string) {
    return this.places[place === "Chat" ? 0 : place === "Members" ? 1 : 2];
  }

  /** Whether any Discord badge could show anywhere. */
  wantsDiscord() {
    return (this.kinds[4][0] || this.kinds[5][0]) && this.places.some((on) => on);
  }
}
const currentHost = new Host();
let currentRules = new Rules();
let currentEquicord: Record<string, any[]> = Object.create(null);
let currentVencord: Record<string, any[]> = Object.create(null);
let listsAt = 0;
let currentDiscord: Record<string, Cached> = Object.create(null);
let queue: string[] = [];
let currentQueued: string[] = [];

/** The person being asked for, and when. */
let asking: [string, number] | undefined;

/** When the next person may be asked. */
let nextAt = 0;
let timerSet = false;
let dirty = false;

/** The DM rows marked, room -> the pictures they carry, so only a change is sent again. */
let marked: Record<string, Item[]> = Object.create(null);
const clock = new Clock();

function getNow() {
  return clock.last();
}

function load() {
  currentHost.read_all();
  currentRules = Rules.read(currentHost);
  const kept: Record<string, Cached> | undefined = isEmpty(currentDiscord)
    ? getStored(currentHost, "badges")
    : undefined;
  if (kept != null) {
    const now = getNow();
    currentDiscord = Object.fromEntries(
      Object.entries(kept).filter(([, cached]) => Math.max(0, now - cached.at) < KEEP_MS),
    );
  }
}

function donorsOf(map: Record<string, any[]>, person: string) {
  return clone(getField(map, person)) ?? [];
}

function getItems(person: string, place: string) {
  const id = parseInteger(person) ?? 0;
  const contributor: [boolean, boolean] = [
    isOk(binarySearch(EQUICORD_DEVS, id)),
    isOk(binarySearch(VENCORD_DEVS, id)),
  ];
  const discord = getField(currentDiscord, person)?.badges ?? [];
  return layout(
    currentRules,
    place,
    donorsOf(currentEquicord, person),
    donorsOf(currentVencord, person),
    contributor,
    discord,
  );
}

/** Asks Discord for a person's badges when they aren't kept (or the keeping is over). Someone on screen in chat or the member list (`first`) goes to the front of the queue, ahead of the DM list's people. */
function need(person: string, first: boolean) {
  if (person.length === 0 || !currentRules.wantsDiscord()) return;
  if (
    matchesValue(asking, (item) => {
      const asked = item[0];
      return asked === person;
    })
  )
    return;
  const now = getNow();
  const fresh = matchesValue(
    getField(currentDiscord, person),
    (cached) => Math.max(0, now - cached.at) < (cached.ok ? KEEP_MS : RETRY_MS),
  );
  if (fresh) return;
  if (currentQueued.includes(person)) {
    if (first && missingOrMatches(frontItem(queue), (front) => front !== person)) {
      retain(queue, (queued) => queued !== person);
      queue.unshift(person);
    }
    return;
  }
  insert(currentQueued, person);
  if (first) {
    queue.unshift(person);
  } else {
    queue.push(person);
  }
  pump();
}

function pump() {
  const now = getNow();
  const saved = clone(asking);
  if (saved != null) {
    const [person, at] = saved;
    if (Math.max(0, now - at) >= GIVE_UP_MS) {
      asking = undefined;
      remove(currentQueued, person);
      nextAt = now;
    }
  }
  {
    const person = asking == null && now >= nextAt ? queue.shift() : undefined;
    if (person != null) {
      asking = [person, now];
      const answer = currentHost.ask(
        "people.badges",
        {
          person,
        },
        `b:${person}`,
      );
      if (answer != null) {
        keep(person, answer);
      }
    }
  }
  if ((queue.length !== 0 || asking != null || dirty) && !timerSet) {
    const wait = asking != null ? GAP_MS : clamp(Math.max(0, nextAt - getNow()), 50, GAP_MS);
    if (isOk(after(wait, "pump"))) {
      timerSet = true;
    }
  }
}

function keep(person: string, answer: Answer) {
  try {
    if (
      matchesValue(asking, (item) => {
        const asked = item[0];
        return asked === person;
      })
    ) {
      asking = undefined;
      nextAt = getNow() + GAP_MS;
    }
    remove(currentQueued, person);
    let cached;
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const list = answer.ok;
      cached = Object.assign(new Cached(), {
        at: getNow(),
        ok: true,
        badges: list
          .map((badge) => {
            try {
              return Object.assign(new Discord(), {
                id: requireValue(asString(getField(badge, "id"))),
                description: asString(getField(badge, "description")) ?? "",
                icon: asString(getField(badge, "icon")) ?? "",
              });
            } catch (error) {
              return propagate(error);
            }
          })
          .filter((value) => value != null),
      });
    } else {
      cached = Object.assign(new Cached(), {
        at: getNow(),
        ok: false,
        badges: [],
      });
    }
    insert(currentDiscord, person, cached);
    if (lengthOf(currentDiscord) > KEPT) {
      const byAge = Object.entries(currentDiscord).map(([id, nextCached]) => [nextCached.at, id]);
      byAge.sort();
      for (let i = 0; i < byAge.length - KEPT; i++) {
        delete currentDiscord[byAge[i][1]];
      }
    }
    dirty = true;
  } catch (error) {
    return propagate(error);
  }
}

function fetchLists() {
  const now = getNow();
  if (listsAt !== 0 && Math.max(0, now - listsAt) < LISTS_MS) return;
  listsAt = now;
  for (const [tag, url] of [
    ["list:vencord", "https://badges.vencord.dev/badges.json"],
    ["list:equicord", "https://badge.equicord.org/badges.json"],
  ]) {
    const answer = currentHost.ask("http.fetch", httpGet(url), tag);
    if (answer != null) {
      takeList(tag, answer);
    }
  }
}

function takeList(tag: string, answer: Answer) {
  const response = callValue("http.fetch", answer);
  if (failed(response) || !isHttpSuccess(response)) return;
  const body = httpBody(response);
  if (failed(body)) return;
  const parsed = jsonFromSlice(body);
  if (!parsed || failed(parsed) || typeof parsed !== "object") return;
  const map: Record<string, [string, string][]> = Object.create(null);
  for (const [person, donors] of Object.entries(parsed)) {
    if (!Array.isArray(donors)) continue;
    map[person] = donors
      .filter((donor) => typeof donor?.badge === "string" && donor.badge.startsWith("https://"))
      .map(({ tooltip, badge }) => [tooltip, badge]);
  }
  if (tag === "list:vencord") {
    currentVencord = map;
  } else {
    currentEquicord = map;
  }
  dirty = true;
}

/** What changed shows: chat asks again, the member list too, and the DM rows are marked. */
function redraw() {
  if (take(dirty, (next) => (dirty = next))) {
    save();
  }
  redecorate();
  redecorateMembers();
  markDms();
}

function save() {
  putStored(currentHost, "badges", currentDiscord);
}

/** The DM list: one-to-one DMs get their person's badges. */
function markDms() {
  const want = currentRules.place("Dms");
  const now = Object.create(null);
  const listOrder = [];
  const reply = want ? call("rooms.list", {}) : undefined;
  if (reply && reply !== "unsupported" && "ok" in reply && Array.isArray(reply.ok)) {
    for (const room of reply.ok) {
      if (!(asBoolean(room?.dm) ?? false) || (asBoolean(room?.group) ?? false)) continue;
      const nextEntry = [asString(room?.id), andThen(asArray(room?.members)?.[0], asString)] as const;
      if (!(nextEntry[0] != null && nextEntry[1] != null)) continue;
      const [id, person] = nextEntry;
      insert(now, id, personId(person));
      listOrder.push(id);
    }
  }
  const asked = listOrder.map((room) => getField(now, room)).filter((value) => value != null);
  truncate(asked, DMS_ASKED);
  for (const person of asked.slice()) {
    need(person, false);
  }
  const shown = Object.create(null);
  for (const [room, person] of entriesOf(now)) {
    const items = getItems(person, "Dms");
    if (items.length === 0) {
      if (hasKey(marked, room)) {
        clear(room).done();
      }
      continue;
    }
    if (!equal(getField(marked, room), items)) {
      const images = items.map((item) => BadgeImage.create(item.src, item.tip));
      RowMark.room(room).badge(MemberBadge.pictures(images)).send();
    }
    insert(shown, room, items);
  }
  for (const room of Object.keys(marked)) {
    if (!hasKey(now, room)) {
      clear(room).done();
    }
  }
  marked = shown;
}

function member(request: MemberRequest) {
  if (!currentRules.place("Members")) return;
  const person = personId(request.member);
  need(person, true);
  const images = getItems(person, "Members").map((item) => BadgeImage.create(item.src, item.tip));
  if (images.length === 0) return;
  return MemberBadge.pictures(images).intoAnswer();
}

function decorate(request: DecorateRequest) {
  if (!currentRules.place("Chat")) return;
  const author = personId(request.author);
  need(author, true);
  const images = getItems(author, "Chat").map((item) => BadgeImage.create(item.src, item.tip));
  if (images.length === 0) return;
  return Decoration.author([AuthorBadge.pictures(images)]).intoAnswer();
}

function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  clock.read();
  let changed = false;
  if (answers.touched()) {
    currentRules = Rules.read(currentHost);
    if (answers.settings.some((key) => key === "reset_cache") && currentHost.boolean("reset_cache")) {
      currentDiscord = clearValue(currentDiscord);
      queue = [];
      currentQueued = [];
      asking = undefined;
      removeStored(currentHost, "badges");
      currentHost.set("reset_cache", false);
    }
    changed = true;
  }
  for (const [tag, answer] of answers.replies) {
    const person = stripPrefix(tag, "b:");
    if (person != null) {
      keep(person, answer);
      changed = true;
    } else if (tag.startsWith("list:")) {
      takeList(tag, answer);
      changed = true;
    }
  }
  if (changed || dirty) {
    redraw();
  }
  pump();
}

function handleTimer(tag: string) {
  if (tag === "pump") {
    clock.read();
    timerSet = false;
    pump();
    if (dirty) {
      redraw();
    }
  }
}

export class Kind {
  static ALL = [
    "EquicordDonor",
    "EquicordContributor",
    "VencordDonor",
    "VencordContributor",
    "DiscordProfile",
    "DiscordNitro",
  ];
  static withKey(kind: string) {
    if (kind === "EquicordDonor") return "equicord_donor";
    if (kind === "EquicordContributor") return "equicord_contributor";
    if (kind === "VencordDonor") return "vencord_donor";
    if (kind === "VencordContributor") return "vencord_contributor";
    if (kind === "DiscordProfile") return "discord_profile";
    if (kind === "DiscordNitro") return "discord_nitro";
  }
}

export class Place {
  static setting(kind: string) {
    if (kind === "Chat") return "in_chat";
    if (kind === "Members") return "in_members";
    if (kind === "Dms") return "in_dms";
  }
}

register({
  member_decorate(request) {
    return member(hydrate(new MemberRequest(), request));
  },
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    currentHost.load(manifest);
    clock.read();
    load();
    fetchLists();
    markDms();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
