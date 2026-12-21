import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as idsLib from "./ids";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as textLib from "../../kit/text";
export const KEEP_MS = 30 * 24 * 3600 * 1000;
export const RETRY_MS = 3600 * 1000;
export const LISTS_MS = 6 * 3600 * 1000;
export const KEPT = 800;
export const GAP_MS = 1000;
export const GIVE_UP_MS = 30_000;
export const DMS_ASKED = 20;
export const EQUICORD_FAVICON = "https://equicord.org/assets/favicon.png";
export const VENCORD_CONTRIBUTOR = "https://cdn.discordapp.com/emojis/1092089799109775453.png";
export function allows(choice, place) {
  const value1 = choice;
  if (value1 === "none") {
    return false;
  } else if (value1 === "chat") {
    return h.equal(place, "Chat");
  } else if (value1 === "members") {
    return h.equal(place, "Members");
  } else if (value1 === "dms") {
    return h.equal(place, "Dms");
  } else if (value1 === "chat_members") {
    return !h.equal(place, "Dms");
  } else if (value1 === "chat_dms") {
    return !h.equal(place, "Members");
  } else if (value1 === "members_dms") {
    return !h.equal(place, "Chat");
  } else {
    return true;
  }
}
export function family(id) {
  const value2 = id;
  if (value2 === "staff") {
    return ["staff", false];
  } else if (value2 === "partner") {
    return ["partner", false];
  } else if (value2 === "certified_moderator") {
    return ["certified_moderator", false];
  } else if (value2 === "hypesquad") {
    return ["hypesquad_events", false];
  } else if (value2 === "hypesquad_house_1") {
    return ["hypesquad_bravery", false];
  } else if (value2 === "hypesquad_house_2") {
    return ["hypesquad_brilliance", false];
  } else if (value2 === "hypesquad_house_3") {
    return ["hypesquad_balance", false];
  } else if (value2 === "bug_hunter_level_1" || value2 === "bug_hunter_level_2") {
    return ["bug_hunter", false];
  } else if (value2 === "verified_developer") {
    return ["early_bot_developer", false];
  } else if (value2 === "early_supporter") {
    return ["early_supporter", false];
  } else if (value2 === "active_developer") {
    return ["active_developer", false];
  } else if (value2 === "legacy_username") {
    return ["legacy_username", false];
  } else if (value2 === "bot_commands") {
    return ["app_commands", false];
  } else if (
    true &&
    (() => {
      let id3 = value2;
      return h.starts_with(id3, "premium");
    })()
  ) {
    let id3 = value2;
    return ["nitro", true];
  } else if (
    true &&
    (() => {
      let id4 = value2;
      return h.starts_with(id4, "guild_booster");
    })()
  ) {
    let id4 = value2;
    return ["server_booster", false];
  } else if (
    true &&
    (() => {
      let id5 = value2;
      return h.contains(id5, "quest");
    })()
  ) {
    let id5 = value2;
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
export function layout(rules, place, equicord, vencord, contributor, discord) {
  let groups = [];
  if (!rules.$place(place)) {
    return [];
  }

  for (const item6 of h.items(h.enumerate(h.iter(Kind.ALL)))) {
    let slot = item6[0];
    let kind = item6[1];
    let value7 = rules.kinds[slot];
    let shown = value7[0];
    let position = value7[1];
    if (!shown) {
      continue;
    }

    let items8;
    {
      const value9 = kind;
      if (value9 === "EquicordDonor") {
        items8 = h.collect(
          h.map(h.iter(equicord), (d) =>
            Object.assign(new Item(), { src: h.clone(d[1]), tip: h.clone(d[0]) }),
          ),
        );
      } else if (value9 === "VencordDonor") {
        items8 = h.collect(
          h.map(h.iter(vencord), (d) =>
            Object.assign(new Item(), { src: h.clone(d[1]), tip: h.clone(d[0]) }),
          ),
        );
      } else if (value9 === "EquicordContributor" && (() => contributor[0])()) {
        items8 = [Object.assign(new Item(), { src: EQUICORD_FAVICON, tip: "Equicord Contributor" })];
      } else if (value9 === "VencordContributor" && (() => contributor[1])()) {
        items8 = [Object.assign(new Item(), { src: VENCORD_CONTRIBUTOR, tip: "Vencord Contributor" })];
      } else if (value9 === "DiscordProfile" || value9 === "DiscordNitro") {
        items8 = h.collect(
          h.map(
            h.filter(h.iter(discord), (badge) => {
              let value10 = family(badge.id);
              let family11 = value10[0];
              let nitro = value10[1];
              return (
                h.equal(nitro, h.equal(kind, "DiscordNitro")) &&
                !h.is_empty(badge.icon) &&
                allows(h.map_or(h.get(rules.wheres, family11), "all", h.as_str), place)
              );
            }),
            (badge) =>
              Object.assign(new Item(), { src: h.clone(badge.icon), tip: h.clone(badge.description) }),
          ),
        );
      } else {
        items8 = [];
      }
    }
    if (!h.is_empty(items8)) {
      groups = h.append(groups, [position, slot, items8]);
    }
  }
  h.sort_by_key(groups, (arg12) => {
    let position = arg12[0];
    let slot = arg12[1];
    return [position, slot];
  });
  return h.collect(
    h.flat_map(h.iter(groups), (arg13) => {
      let items = arg13[2];
      return items;
    }),
  );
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
  ok = false;
  badges = [];
}
export class Donor {
  tooltip = "";
  badge = "";
}
export class Rules {
  places = [];
  kinds = [];
  wheres = Object.create(null);
  static read(host) {
    let rules = new Rules();
    for (const item14 of h.items(h.enumerate(h.iter(["Chat", "Members", "Dms"])))) {
      let slot = item14[0];
      let place = item14[1];
      rules.places[slot] = host.boolean(Place.prototype.$setting.call(place));
    }
    for (const item15 of h.items(h.enumerate(h.iter(Kind.ALL)))) {
      let slot = item15[0];
      let kind = item15[1];
      rules.kinds[slot] = [
        host.boolean(`show_${Kind.prototype.$key.call(kind)}`),
        hostLib.integer(host, `pos_${Kind.prototype.$key.call(kind)}`),
      ];
    }
    for (const item16 of h.items(FAMILIES)) {
      let key = item16;
      h.insert(rules.wheres, key, host.string(`where_${key}`));
    }
    return rules;
  }
  $place(place) {
    return this.places[
      (() => {
        const value17 = place;
        if (value17 === "Chat") {
          return 0;
        } else if (value17 === "Members") {
          return 1;
        } else if (value17 === "Dms") {
          return 2;
        }
      })()
    ];
  }
  $wants_discord() {
    return (this.kinds[4][0] || this.kinds[5][0]) && h.any(h.iter(this.places), (on) => on);
  }
}
export class ShowBadges {
  host = new hostLib.Host();
  rules = new Rules();
  equicord = Object.create(null);
  vencord = Object.create(null);
  lists_at = 0;
  discord = Object.create(null);
  queue = [];
  queued = [];
  asking = undefined;
  next_at = 0;
  timer_set = false;
  dirty = false;
  marked = Object.create(null);
  clock = new hostLib.Clock();
  $now() {
    return this.clock.$last();
  }
  $load() {
    this.host.read_all();
    this.rules = Rules.read(this.host);
    {
      let value18;
      let kept;
      if (
        h.is_empty(this.discord) &&
        ((value18 = hostLib.get(this.host, "badges")), value18 != null) &&
        ((kept = value18), true)
      ) {
        let now = this.$now();
        this.discord = h.dictionary(
          h.filter(h.iter(kept), (arg19) => {
            let cached = arg19[1];
            return h.saturating_sub(now, cached.at) < KEEP_MS;
          }),
        );
      }
    }
  }
  static donors_of(map, person) {
    return h.clone(h.get(map, person)) ?? [];
  }
  $items(person, place) {
    let id = h.parse(person) ?? 0;
    let contributor = [
      h.is_ok(h.binary_search(idsLib.EQUICORD_DEVS, id)),
      h.is_ok(h.binary_search(idsLib.VENCORD_DEVS, id)),
    ];
    let discord = h.map(h.get(this.discord, person), (cached) => cached.badges) ?? [];
    return layout(
      this.rules,
      place,
      ShowBadges.donors_of(this.equicord, person),
      ShowBadges.donors_of(this.vencord, person),
      contributor,
      discord,
    );
  }
  $need(person, first) {
    if (h.is_empty(person) || !this.rules.$wants_discord()) {
      return;
    }

    if (
      h.is_some_and(this.asking, (arg20) => {
        let asked = arg20[0];
        return h.equal(asked, person);
      })
    ) {
      return;
    }

    let now = this.$now();
    let fresh = h.is_some_and(
      h.get(this.discord, person),
      (cached) =>
        h.saturating_sub(now, cached.at) <
        (() => {
          if (cached.ok) {
            return KEEP_MS;
          } else {
            return RETRY_MS;
          }
        })(),
    );
    if (fresh) {
      return;
    }

    if (h.contains(this.queued, person)) {
      if (first && h.is_none_or(h.front(this.queue), (front) => !h.equal(front, person))) {
        h.retain(this.queue, (queued) => !h.equal(queued, person));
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

    this.$pump();
  }
  $pump() {
    let now = this.$now();
    {
      let value21;
      let person;
      let at;
      if (
        ((value21 = h.clone(this.asking)), value21 != null) &&
        ((person = value21[0]), true) &&
        ((at = value21[1]), true) &&
        h.saturating_sub(now, at) >= GIVE_UP_MS
      ) {
        this.asking = undefined;
        h.remove(this.queued, person);
        this.next_at = now;
      }
    }
    {
      let value22;
      let person;
      if (
        this.asking == null &&
        now >= this.next_at &&
        ((value22 = h.pop_front(this.queue)), value22 != null) &&
        ((person = value22), true)
      ) {
        this.asking = [h.clone(person), now];
        {
          let answer = this.host.ask("people.badges", { person: person }, `b:${person}`);
          if (answer != null) {
            this.$keep(person, answer);
          }
        }
      }
    }
    if ((!h.is_empty(this.queue) || this.asking != null || this.dirty) && !this.timer_set) {
      let wait24;
      if (this.asking != null) {
        wait24 = GAP_MS;
      } else {
        wait24 = h.clamp(h.saturating_sub(this.next_at, this.$now()), 50, GAP_MS);
      }

      if (h.is_ok(h.timers_after(wait24, "pump"))) {
        this.timer_set = true;
      }
    }
  }
  $keep(person, answer) {
    try {
      if (
        h.is_some_and(this.asking, (arg25) => {
          let asked = arg25[0];
          return h.equal(asked, person);
        })
      ) {
        this.asking = undefined;
        this.next_at = this.$now() + GAP_MS;
      }

      h.remove(this.queued, person);
      let cached26;
      {
        const value27 = answer;
        if (h.has(value27, "ok") && Array.isArray(value27.ok)) {
          let list = value27.ok;
          cached26 = Object.assign(new Cached(), {
            at: this.$now(),
            ok: true,
            badges: h.collect(
              h.filter_map(h.iter(list), (badge) => {
                try {
                  return Object.assign(new Discord(), {
                    id: h.requireValue(h.as_str(badge?.["id"])),
                    description: h.as_str(badge?.["description"]) ?? "",
                    icon: h.as_str(badge?.["icon"]) ?? "",
                  });
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            ),
          });
        } else {
          cached26 = Object.assign(new Cached(), { at: this.$now(), ok: false, badges: [] });
        }
      }
      h.insert(this.discord, person, cached26);
      if (h.len(this.discord) > KEPT) {
        let by_age = h.collect(
          h.map(h.iter(this.discord), (arg28) => {
            let id = arg28[0];
            let cached29 = arg28[1];
            return [cached29.at, h.clone(id)];
          }),
        );
        by_age.sort();
        for (const item30 of h.items(h.iter(by_age).take(h.len(this.discord) - KEPT))) {
          let id = item30[1];
          h.remove(this.discord, id);
        }
      }

      this.dirty = true;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $fetch_lists() {
    let now = this.$now();
    if (!h.equal(this.lists_at, 0) && h.saturating_sub(now, this.lists_at) < LISTS_MS) {
      return;
    }

    this.lists_at = now;
    for (const item31 of h.items([
      ["list:vencord", "https://badges.vencord.dev/badges.json"],
      ["list:equicord", "https://badge.equicord.org/badges.json"],
    ])) {
      let tag = item31[0];
      let url = item31[1];
      {
        let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), tag);
        if (answer != null) {
          this.$take_list(tag, answer);
        }
      }
    }
  }
  $take_list(tag, answer) {
    let value33 = h.call_value("http.fetch", answer);
    if (!!h.failed(value33)) {
      return;
    }
    let value = value33;
    let value34 = value;
    if (!!h.failed(value34)) {
      return;
    }
    let response = value34;
    if (!h.http_HttpResponse_is_success(response)) {
      return;
    }

    let value35 = h.http_body(response);
    if (!!h.failed(value35)) {
      return;
    }
    let body = value35;
    let value36 = h.json_from_slice(body);
    if (!!h.failed(value36)) {
      return;
    }
    let parsed = value36;
    let map = h.dictionary(
      h.map(h.iter(parsed), (arg37) => {
        let person = arg37[0];
        let list = arg37[1];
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
    if (h.equal(tag, "list:vencord")) {
      this.vencord = map;
    } else {
      this.equicord = map;
    }

    this.dirty = true;
  }
  $redraw() {
    if (h.take(this.dirty, (next) => (this.dirty = next))) {
      this.$save();
    }

    indexLib.redecorate();
    indexLib.redecorate_members();
    this.$mark_dms();
  }
  $save() {
    hostLib.put(this.host, "badges", this.discord);
  }
  $mark_dms() {
    let want = this.rules.$place("Dms");
    let now = Object.create(null);
    let list_order = [];
    {
      let value38;
      let list;
      if (
        want &&
        ((value38 = requestLib.Request.new_("rooms.list", {}).$call()),
        h.has(value38, "ok") && Array.isArray(value38.ok)) &&
        ((list = value38.ok), true)
      ) {
        for (const item39 of h.items(list)) {
          let room = item39;
          if (!(h.as_bool(room?.["dm"]) ?? false) || (h.as_bool(room?.["group"]) ?? false)) {
            continue;
          }

          let value40 = [
            h.as_str(room?.["id"]),
            h.and_then(
              h.and_then(h.as_array(room?.["members"]), (members) => h.first(members)),
              h.as_str,
            ),
          ];
          if (!(value40[0] != null && value40[1] != null)) {
            continue;
          }
          let id = value40[0];
          let person = value40[1];
          h.insert(now, id, textLib.person_id(person));
          list_order = h.append(list_order, id);
        }
      }
    }
    let asked = h.collect(h.filter_map(h.iter(list_order), (room) => h.get(now, room)));
    h.truncate(asked, DMS_ASKED);
    for (const item41 of h.items(h.collect(h.clone(h.iter(asked))))) {
      let person = item41;
      this.$need(person, false);
    }
    let shown = Object.create(null);
    for (const item42 of h.items(now)) {
      let room = item42[0];
      let person = item42[1];
      let items = this.$items(person, "Dms");
      if (h.is_empty(items)) {
        if (h.contains_key(this.marked, room)) {
          rowsLib.clear(room).$done();
        }

        continue;
      }

      if (!h.equal(h.get(this.marked, room), items)) {
        let images = h.collect(h.map(h.iter(items), (item) => indexLib.BadgeImage.new_(item.src, item.tip)));
        rowsLib.RowMark.room(room).$badge(lookLib.MemberBadge.pictures(images)).$send();
      }

      h.insert(shown, h.clone(room), items);
    }
    for (const item43 of h.items(h.keys(this.marked))) {
      let room = item43;
      if (!h.contains_key(now, room)) {
        rowsLib.clear(room).$done();
      }
    }
    this.marked = shown;
  }
  $member(request) {
    if (!this.rules.$place("Members")) {
      return undefined;
    }

    let person = textLib.person_id(request.member);
    this.$need(person, true);
    let images = h.collect(
      h.map(h.iter(this.$items(person, "Members")), (item) => indexLib.BadgeImage.new_(item.src, item.tip)),
    );
    if (h.is_empty(images)) {
      return undefined;
    }

    return lookLib.MemberBadge.pictures(images).$into_answer();
  }
  $decorate(request) {
    if (!this.rules.$place("Chat")) {
      return undefined;
    }

    let author = textLib.person_id(request.author);
    this.$need(author, true);
    let images = h.collect(
      h.map(h.iter(this.$items(author, "Chat")), (item) => indexLib.BadgeImage.new_(item.src, item.tip)),
    );
    if (h.is_empty(images)) {
      return undefined;
    }

    return indexLib.Decoration.author([indexLib.AuthorBadge.pictures(images)]).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.clock.$read();
    this.$load();
    this.$fetch_lists();
    this.$mark_dms();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    this.clock.$read();
    let changed = false;
    if (answers.touched()) {
      this.rules = Rules.read(this.host);
      if (
        h.any(h.iter(answers.settings), (key) => h.equal(key, "reset_cache")) &&
        this.host.boolean("reset_cache")
      ) {
        this.discord = h.clear(this.discord);
        this.queue = h.clear(this.queue);
        this.queued = h.clear(this.queued);
        this.asking = undefined;
        hostLib.remove(this.host, "badges");
        this.host.set("reset_cache", false);
      }

      changed = true;
    }

    for (const item44 of h.items(answers.replies)) {
      let tag = item44[0];
      let answer = item44[1];
      {
        let person = h.strip_prefix(tag, "b:");
        if (person != null) {
          this.$keep(person, answer);
          changed = true;
        } else {
          if (h.starts_with(tag, "list:")) {
            this.$take_list(tag, answer);
            changed = true;
          }
        }
      }
    }
    if (changed || this.dirty) {
      this.$redraw();
    }

    this.$pump();
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "pump")) {
      this.clock.$read();
      this.timer_set = false;
      this.$pump();
      if (this.dirty) {
        this.$redraw();
      }
    }

    return undefined;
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
  $key() {
    const value46 = this;
    if (value46 === "EquicordDonor") {
      return "equicord_donor";
    } else if (value46 === "EquicordContributor") {
      return "equicord_contributor";
    } else if (value46 === "VencordDonor") {
      return "vencord_donor";
    } else if (value46 === "VencordContributor") {
      return "vencord_contributor";
    } else if (value46 === "DiscordProfile") {
      return "discord_profile";
    } else if (value46 === "DiscordNitro") {
      return "discord_nitro";
    }
  }
}
export class Place {
  $setting() {
    const value47 = this;
    if (value47 === "Chat") {
      return "in_chat";
    } else if (value47 === "Members") {
      return "in_members";
    } else if (value47 === "Dms") {
      return "in_dms";
    }
  }
}
const plugin = new ShowBadges();
register({
  member_decorate(request) {
    return plugin.$member(h.hydrate(new indexLib.MemberRequest(), request));
  },
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
