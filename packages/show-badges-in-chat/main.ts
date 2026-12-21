import { register, type Answer, type Batch } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Clock, Host, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { EQUICORD_DEVS, VENCORD_DEVS } from "./ids";
import {
  AuthorBadge,
  BadgeImage,
  DecorateRequest,
  Decoration,
  MemberRequest,
  redecorate,
  redecorate_members,
} from "../../kit/index";
import { MemberBadge } from "../../kit/look";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import { person_id } from "../../kit/text";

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
  } else if (h.contains(id, "quest")) {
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
  let groups = [];
  if (!rules.place(place)) return [];
  for (const item of h.items(h.enumerate(h.iter(Kind.ALL)))) {
    const [slot, kind] = item;
    const nextSlot = rules.kinds[slot];
    const [shown, position] = nextSlot;
    if (!shown) continue;
    let items;
    if (kind === "EquicordDonor") {
      items = equicord.map((d) =>
        Object.assign(new Item(), {
          src: h.clone(d[1]),
          tip: h.clone(d[0]),
        }),
      );
    } else if (kind === "VencordDonor") {
      items = vencord.map((d) =>
        Object.assign(new Item(), {
          src: h.clone(d[1]),
          tip: h.clone(d[0]),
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
      items = h.collect(
        h.map(
          h.filter(h.iter(discord), (badge) => {
            const familyResult = family(badge.id);
            const [nextFamily, nitro] = familyResult;
            return (
              h.equal(nitro, kind === "DiscordNitro") &&
              badge.icon.length !== 0 &&
              allows(h.map_or(h.get(rules.wheres, nextFamily), "all", h.as_str), place)
            );
          }),
          (badge) =>
            Object.assign(new Item(), {
              src: badge.icon,
              tip: badge.description,
            }),
        ),
      );
    } else {
      items = [];
    }
    if (items.length !== 0) {
      groups.push([position, slot, items]);
    }
  }
  h.sort_by_key(groups, (item) => {
    const [position, slot] = item;
    return [position, slot];
  });
  return h.collect(h.flat_map(h.iter(groups), (item) => item[2]));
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
    for (const item of h.items(h.enumerate(h.iter(["Chat", "Members", "Dms"])))) {
      const [slot, place] = item;
      rules.places[slot] = host.boolean(Place.setting(place) ?? "");
    }
    for (const item of h.items(h.enumerate(h.iter(Kind.ALL)))) {
      const [slot, kind] = item;
      rules.kinds[slot] = [
        host.boolean(`show_${Kind.withKey(kind)}`),
        integerSetting(host, `pos_${Kind.withKey(kind)}`),
      ];
    }
    for (const key of FAMILIES) {
      h.insert(rules.wheres, key, host.string(`where_${key}`));
    }
    return rules;
  }

  place(place: string) {
    return this.places[
      (() => {
        if (place === "Chat") return 0;
        if (place === "Members") return 1;
        return 2;
      })()
    ];
  }

  /** Whether any Discord badge could show anywhere. */
  wantsDiscord() {
    return (this.kinds[4][0] || this.kinds[5][0]) && this.places.some((on) => on);
  }
}

export class ShowBadges {
  host = new Host();
  rules = new Rules();
  equicord: Record<string, any[]> = Object.create(null);
  vencord: Record<string, any[]> = Object.create(null);
  lists_at = 0;
  discord: Record<string, Cached> = Object.create(null);
  queue: string[] = [];
  queued: string[] = [];

  /** The person being asked for, and when. */
  asking: [string, number] | undefined = undefined;

  /** When the next person may be asked. */
  next_at = 0;
  timer_set = false;
  dirty = false;

  /** The DM rows marked, room -> the pictures they carry, so only a change is sent again. */
  marked: Record<string, Item[]> = Object.create(null);
  clock = new Clock();

  now() {
    return this.clock.last();
  }

  load() {
    this.host.read_all();
    this.rules = Rules.read(this.host);
    let entry;
    let kept;
    if (
      h.is_empty(this.discord) &&
      ((entry = getStored(this.host, "badges")), entry != null) &&
      ((kept = entry), true)
    ) {
      const now = this.now();
      this.discord = h.dictionary(
        h.filter(h.iter(kept), (item) => {
          const cached = item[1];
          return h.saturating_sub(now, cached.at) < KEEP_MS;
        }),
      );
    }
  }

  static donors_of(map: Record<string, any[]>, person: string) {
    return h.clone(h.get(map, person)) ?? [];
  }

  items(person: string, place: string) {
    const id = h.parse(person) ?? 0;
    const contributor: [boolean, boolean] = [
      h.is_ok(h.binary_search(EQUICORD_DEVS, id)),
      h.is_ok(h.binary_search(VENCORD_DEVS, id)),
    ];
    const discord = h.map(h.get(this.discord, person), (cached) => cached.badges) ?? [];
    return layout(
      this.rules,
      place,
      ShowBadges.donors_of(this.equicord, person),
      ShowBadges.donors_of(this.vencord, person),
      contributor,
      discord,
    );
  }

  /** Asks Discord for a person's badges when they aren't kept (or the keeping is over). Someone on screen in chat or the member list (`first`) goes to the front of the queue, ahead of the DM list's people. */
  need(person: string, first: boolean) {
    if (person.length === 0 || !this.rules.wantsDiscord()) return;
    if (
      h.is_some_and(this.asking, (item) => {
        const asked = item[0];
        return asked === person;
      })
    )
      return;
    const now = this.now();
    const fresh = h.is_some_and(
      h.get(this.discord, person),
      (cached) => h.saturating_sub(now, cached.at) < (cached.ok ? KEEP_MS : RETRY_MS),
    );
    if (fresh) return;
    if (h.contains(this.queued, person)) {
      if (first && h.is_none_or(h.front(this.queue), (front) => !h.equal(front, person))) {
        h.retain(this.queue, (queued) => queued !== person);
        h.push_front(this.queue, person);
      }
      return;
    }
    h.insert(this.queued, person);
    if (first) {
      h.push_front(this.queue, person);
    } else {
      h.push_back(this.queue, person);
    }
    this.pump();
  }

  pump() {
    const now = this.now();
    const cloneResult = h.clone(this.asking);
    if (cloneResult != null) {
      const [person, at] = cloneResult;
      if (h.saturating_sub(now, at) >= GIVE_UP_MS) {
        this.asking = undefined;
        h.remove(this.queued, person);
        this.next_at = now;
      }
    }
    {
      let entry;
      let person;
      if (
        this.asking == null &&
        now >= this.next_at &&
        ((entry = h.pop_front(this.queue)), entry != null) &&
        ((person = entry), true)
      ) {
        this.asking = [h.clone(person), now];
        const answer = this.host.ask(
          "people.badges",
          {
            person,
          },
          `b:${person}`,
        );
        if (answer != null) {
          this.keep(person, answer);
        }
      }
    }
    if ((this.queue.length !== 0 || this.asking != null || this.dirty) && !this.timer_set) {
      const wait =
        this.asking != null ? GAP_MS : h.clamp(h.saturating_sub(this.next_at, this.now()), 50, GAP_MS);
      if (h.is_ok(h.timers_after(wait, "pump"))) {
        this.timer_set = true;
      }
    }
  }

  keep(person: string, answer: Answer) {
    try {
      if (
        h.is_some_and(this.asking, (item) => {
          const asked = item[0];
          return asked === person;
        })
      ) {
        this.asking = undefined;
        this.next_at = this.now() + GAP_MS;
      }
      h.remove(this.queued, person);
      let cached;
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const list = answer.ok;
        cached = Object.assign(new Cached(), {
          at: this.now(),
          ok: true,
          badges: h.collect(
            h.filter_map(h.iter(list), (badge) => {
              try {
                return Object.assign(new Discord(), {
                  id: h.requireValue(h.as_str(h.get(badge, "id"))),
                  description: h.as_str(h.get(badge, "description")) ?? "",
                  icon: h.as_str(h.get(badge, "icon")) ?? "",
                });
              } catch (error) {
                return h.propagate(error);
              }
            }),
          ),
        });
      } else {
        cached = Object.assign(new Cached(), {
          at: this.now(),
          ok: false,
          badges: [],
        });
      }
      h.insert(this.discord, person, cached);
      if (h.len(this.discord) > KEPT) {
        const byAge = h.collect(
          h.map(h.iter(this.discord), (item) => {
            const [id, nextCached] = item;
            return [nextCached.at, id];
          }),
        );
        byAge.sort();
        for (const item of h.items(h.iter(byAge).take(h.len(this.discord) - KEPT))) {
          const id = item[1];
          h.remove(this.discord, id);
        }
      }
      this.dirty = true;
    } catch (error) {
      return h.propagate(error);
    }
  }

  fetchLists() {
    const now = this.now();
    if (this.lists_at !== 0 && h.saturating_sub(now, this.lists_at) < LISTS_MS) return;
    this.lists_at = now;
    for (const item of [
      ["list:vencord", "https://badges.vencord.dev/badges.json"],
      ["list:equicord", "https://badge.equicord.org/badges.json"],
    ]) {
      const [tag, url] = item;
      const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), tag);
      if (answer != null) {
        this.takeList(tag, answer);
      }
    }
  }

  takeList(tag: string, answer: Answer) {
    const callValueResult = h.call_value("http.fetch", answer);
    if (h.failed(callValueResult)) return;
    const value = callValueResult;
    if (h.failed(value)) return;
    const response = value;
    if (!h.http_HttpResponse_is_success(response)) return;
    const httpBodyResult = h.http_body(response);
    if (h.failed(httpBodyResult)) return;
    const body = httpBodyResult;
    const jsonFromSliceResult = h.json_from_slice(body);
    if (h.failed(jsonFromSliceResult)) return;
    const parsed = jsonFromSliceResult;
    const map = h.dictionary(
      h.map(h.iter(parsed), (item) => {
        const [person, list] = item;
        return [
          person,
          h.collect(
            h.map(
              h.filter(h.iter(list), (donor) => h.starts_with(donor.badge, "https://")),
              (donor) => [donor.tooltip, donor.badge],
            ),
          ),
        ];
      }),
    );
    if (tag === "list:vencord") {
      this.vencord = map;
    } else {
      this.equicord = map;
    }
    this.dirty = true;
  }

  /** What changed shows: chat asks again, the member list too, and the DM rows are marked. */
  redraw() {
    if (h.take(this.dirty, (next) => (this.dirty = next))) {
      this.save();
    }
    redecorate();
    redecorate_members();
    this.markDms();
  }

  save() {
    putStored(this.host, "badges", this.discord);
  }

  /** The DM list: one-to-one DMs get their person's badges. */
  markDms() {
    const want = this.rules.place("Dms");
    const now = Object.create(null);
    let listOrder = [];
    let entry;
    let list;
    if (
      want &&
      ((entry = Request.create("rooms.list", {}).call()), h.has(entry, "ok") && Array.isArray(entry.ok)) &&
      ((list = entry.ok), true)
    ) {
      for (const item of h.items(list)) {
        const room = item;
        if (!(h.as_bool(room?.dm) ?? false) || (h.as_bool(room?.group) ?? false)) continue;
        const nextEntry = [
          h.as_str(room?.id),
          h.and_then(
            h.and_then(h.as_array(room?.members), (members) => h.first(members)),
            h.as_str,
          ),
        ] as const;
        if (!(nextEntry[0] != null && nextEntry[1] != null)) continue;
        const [id, person] = nextEntry;
        h.insert(now, id, person_id(person));
        listOrder.push(id);
      }
    }
    const asked = h.collect(h.filter_map(h.iter(listOrder), (room) => h.get(now, room)));
    h.truncate(asked, DMS_ASKED);
    for (const item of h.collect(h.clone(h.iter(asked)))) {
      const person = item;
      this.need(person, false);
    }
    const shown = Object.create(null);
    for (const nextItem of h.items(now)) {
      const [room, person] = nextItem;
      const items = this.items(person, "Dms");
      if (items.length === 0) {
        if (h.contains_key(this.marked, room)) {
          rowsLib.clear(room).done();
        }
        continue;
      }
      if (!h.equal(h.get(this.marked, room), items)) {
        const images = items.map((item) => BadgeImage.create(item.src, item.tip));
        rowsLib.RowMark.room(room).badge(MemberBadge.pictures(images)).send();
      }
      h.insert(shown, h.clone(room), items);
    }
    for (const item of h.items(h.keys(this.marked))) {
      const room = item;
      if (!h.contains_key(now, room)) {
        rowsLib.clear(room).done();
      }
    }
    this.marked = shown;
  }

  member(request: MemberRequest) {
    if (!this.rules.place("Members")) return;
    const person = person_id(request.member);
    this.need(person, true);
    const images = this.items(person, "Members").map((item) => BadgeImage.create(item.src, item.tip));
    if (images.length === 0) return;
    return MemberBadge.pictures(images).intoAnswer();
  }

  decorate(request: DecorateRequest) {
    if (!this.rules.place("Chat")) return;
    const author = person_id(request.author);
    this.need(author, true);
    const images = this.items(author, "Chat").map((item) => BadgeImage.create(item.src, item.tip));
    if (images.length === 0) return;
    return Decoration.author([AuthorBadge.pictures(images)]).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.clock.read();
    this.load();
    this.fetchLists();
    this.markDms();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    this.clock.read();
    let changed = false;
    if (answers.touched()) {
      this.rules = Rules.read(this.host);
      if (answers.settings.some((key) => key === "reset_cache") && this.host.boolean("reset_cache")) {
        this.discord = h.clear(this.discord);
        this.queue = h.clear(this.queue);
        this.queued = h.clear(this.queued);
        this.asking = undefined;
        removeStored(this.host, "badges");
        this.host.set("reset_cache", false);
      }
      changed = true;
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const person = h.strip_prefix(tag, "b:");
      if (person != null) {
        this.keep(person, answer);
        changed = true;
      } else if (h.starts_with(tag, "list:")) {
        this.takeList(tag, answer);
        changed = true;
      }
    }
    if (changed || this.dirty) {
      this.redraw();
    }
    this.pump();
  }

  handleTimer(tag: string) {
    if (tag === "pump") {
      this.clock.read();
      this.timer_set = false;
      this.pump();
      if (this.dirty) {
        this.redraw();
      }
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

const plugin = new ShowBadges();
register({
  member_decorate(request) {
    return plugin.member(h.hydrate(new MemberRequest(), request));
  },

  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
