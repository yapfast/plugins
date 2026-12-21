import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const DAY_MS = 86_400_000.0;
export const SETTLE_MS = 1500;
export function order(entries, sort, reverse, favorites_first) {
  let list = h.collect(h.iter(entries));
  let by_name = (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()) || (() => h.cmp(a.id, b.id))();
  h.sort_by(list, (a, b) => {
    let favorites1;
    if (favorites_first) {
      favorites1 = h.cmp(b.favorite, a.favorite);
    } else {
      favorites1 = 0;
    }

    let key2;
    {
      const value3 = sort;
      if (value3 === "name") {
        let order4 = by_name(a, b);
        if (reverse) {
          key2 = -order4;
        } else {
          key2 = order4;
        }
      } else if (value3 === "status") {
        let order5 = h.cmp(a.status, b.status);
        key2 =
          (() => {
            if (reverse) {
              return -order5;
            } else {
              return order5;
            }
          })() || (() => by_name(a, b))();
      } else if (value3 === "since") {
        key2 = unknown_last(a.since, b.since, reverse) || (() => by_name(a, b))();
      } else if (value3 === "mutual_servers") {
        key2 = unknown_last(a.mutual, b.mutual, reverse) || (() => by_name(a, b))();
      } else {
        key2 = 0;
      }
    }
    return favorites1 || key2;
  });
  return h.collect(h.map(h.iter(list), (entry) => h.clone(entry.id)));
}
export function unknown_last(a, b, reverse) {
  const value6 = [a, b];
  if (value6[0] != null && value6[1] != null) {
    let a7 = value6[0];
    let b8 = value6[1];
    {
      let order9 = h.cmp(a7, b8);
      if (reverse) {
        return -order9;
      } else {
        return order9;
      }
    }
  } else if (value6[0] != null && value6[1] == null) {
    return "Less";
  } else if (value6[0] == null && value6[1] != null) {
    return "Greater";
  } else if (value6[0] == null && value6[1] == null) {
    return 0;
  }
}
export function date(ms) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let days = h.integer(Math.trunc(ms / 86_400_000));
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month10;
  if (mp < 10) {
    month10 = mp + 3;
  } else {
    month10 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month10 <= 2);
  return `${day} ${MONTHS[h.integer(month10 - 1)]} ${year}`;
}
export function length(days) {
  let days11 = h.integer(Math.floor(Math.max(days, 0.0)));
  let plural = (n, word) => {
    if (h.equal(n, 1)) {
      return `1 ${word}`;
    } else {
      return `${n} ${word}s`;
    }
  };
  if (days11 < 31) {
    return plural(days11, "day");
  }

  let months = h.integer(Math.floor((days11 + 1) / 30.4375));
  if (months < 12) {
    return plural(months, "month");
  } else {
    return plural(Math.trunc(months / 12), "year");
  }
}
export function bare(person) {
  return textLib.person_id(person);
}
export function status_rank(word) {
  const value12 = word;
  if (value12 === "online") {
    return 0;
  } else if (value12 === "idle") {
    return 1;
  } else if (value12 === "dnd") {
    return 2;
  } else {
    return 3;
  }
}
export class Mutual {
  servers = [];
  friends = 0;
}
export class Entry {
  id = "";
  name = "";
  since = undefined;
  status = 0;
  mutual = undefined;
  favorite = false;
}
export class Friends {
  host = new hostLib.Host();
  started = false;
  clock = new hostLib.Clock();
  names = Object.create(null);
  since = Object.create(null);
  status = Object.create(null);
  servers = Object.create(null);
  mutual = Object.create(null);
  favorites = [];
  hidden = [];
  sent = Object.create(null);
  queue = [];
  asking = undefined;
  resting = false;
  answers_unsaved = 0;
  settling = false;
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.clock.$read();
    this.mutual = hostLib.get(this.host, "mutual") ?? Object.create(null);
    this.favorites = hostLib.get(this.host, "favorites") ?? [];
    this.hidden = hostLib.get(this.host, "hidden") ?? [];
    this.$ask_lists();
    this.$page();
  }
  $ask_lists() {
    for (const item13 of h.items([
      ["people.friends", "friends"],
      ["servers.list", "servers"],
      ["people.members", "members"],
    ])) {
      let method = item13[0];
      let tag = item13[1];
      {
        let answer = this.host.ask(method, {}, tag);
        if (answer != null) {
          this.$reply(tag, answer);
        }
      }
    }
  }
  $entries() {
    return h.collect(
      h.map(h.iter(this.names), (arg15) => {
        let id = arg15[0];
        let name = arg15[1];
        return Object.assign(new Entry(), {
          id: h.clone(id),
          name: h.clone(name),
          since: h.get(this.since, id),
          status: h.get(this.status, id) ?? 3,
          mutual: h.map(h.get(this.mutual, id), (mutual) => h.len(mutual.servers)),
          favorite: h.contains(this.favorites, id) && this.host.boolean("add_favorized_category"),
        });
      }),
    );
  }
  $draw() {
    let sort = this.host.string("sort_by");
    let favorites_first = this.host.boolean("add_favorized_category");
    let entries = this.$entries();
    let ranked = order(entries, sort, this.host.boolean("sort_reverse"), favorites_first);
    let positions = h.dictionary(
      h.map(h.enumerate(h.iter(ranked)), (arg16) => {
        let at = arg16[0];
        let id = arg16[1];
        return [h.as_str(id), h.integer(at)];
      }),
    );
    let ordered_all = !h.equal(sort, "yapfast");
    let now = this.clock.$last();
    let seen = [];
    for (const item17 of h.items(entries)) {
      let entry = item17;
      h.insert(seen, h.clone(entry.id));
      let mark = railLib.PlaceMark.friend(entry.id);
      if (ordered_all || entry.favorite) {
        let at = h.get(positions, h.as_str(entry.id));
        if (at != null) {
          mark = mark.$order(at);
        }
      }

      if (this.host.boolean("add_hidden_category") && h.contains(this.hidden, entry.id)) {
        mark = mark.$hidden(true);
      }

      if (entry.favorite && this.host.boolean("favorite_badge")) {
        mark = mark.$badge(lookLib.MemberBadge.new_("", "warning").$icon("star"));
      }

      let lines = [];
      {
        let value19;
        let since;
        if (
          this.host.boolean("add_relationship_date") &&
          ((value19 = entry.since), value19 != null) &&
          ((since = value19), true)
        ) {
          let days = Math.trunc(h.saturating_sub(now, since) / DAY_MS);
          let text20;
          if (h.equal(this.host.string("date_style"), "length")) {
            text20 = length(days);
          } else {
            text20 = date(since);
          }

          mark = mark.$badge(lookLib.MemberBadge.new_(text20, "muted"));
          lines = h.append(lines, `Friends since ${date(since)} (${length(days)})`);
        }
      }
      {
        let value21;
        let mutual;
        if (
          this.host.boolean("add_mutual_guild") &&
          ((value21 = h.get(this.mutual, entry.id)), value21 != null) &&
          ((mutual = value21), true)
        ) {
          let count = h.len(mutual.servers);
          mark = mark.$badge(
            lookLib.MemberBadge.new_(
              (() => {
                if (h.equal(count, 1)) {
                  return "1 server";
                } else {
                  return `${count} servers`;
                }
              })(),
              "muted",
            ),
          );
          let names = h.collect(
            h.filter_map(h.iter(mutual.servers), (id) => h.map(h.get(this.servers, id), h.as_str)),
          );
          if (!h.is_empty(names)) {
            lines = h.append(lines, `Mutual servers: ${names.join(", ")}`);
          }

          if (mutual.friends > 0) {
            lines = h.append(lines, `${mutual.friends} mutual friends`);
          }
        }
      }
      if (!h.is_empty(lines)) {
        mark = mark.$tooltip(lines.join("\n"));
      }

      let request = mark.$request().payload;
      if (h.equal(h.get(this.sent, entry.id), request)) {
        continue;
      }

      if (h.is_empty(mark)) {
        if (h.remove(this.sent, entry.id) != null) {
          railLib.clear("Friend", entry.id).$done();
        }

        continue;
      }

      mark.$send();
      h.insert(this.sent, h.clone(entry.id), request);
    }
    let gone = h.collect(h.clone(h.filter(h.keys(this.sent), (id) => !h.contains(seen, id))));
    for (const item22 of h.items(gone)) {
      let id = item22;
      railLib.clear("Friend", id).$done();
      h.remove(this.sent, id);
    }
  }
  $wants_mutual() {
    return this.host.boolean("add_mutual_guild");
  }
  $fill_queue() {
    if (!this.$wants_mutual()) {
      this.queue = h.clear(this.queue);
      return;
    }

    let todo = h.collect(
      h.clone(
        h.filter(
          h.keys(this.names),
          (id) =>
            !h.contains_key(this.mutual, id) && !h.contains(this.queue, id) && !h.equal(this.asking, id),
        ),
      ),
    );
    this.queue = h.extended(this.queue, todo);
    this.$pump();
  }
  $pump() {
    if (this.asking != null || this.resting) {
      return;
    }

    let value23 = h.pop_front(this.queue);
    if (!(value23 != null)) {
      return;
    }
    let person = value23;
    this.asking = h.clone(person);
    let tag = `profile:${person}`;
    {
      let answer = this.host.ask("people.profile", { person: person }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      const value25 = tag;
      if (value25 === "friends") {
        let value26;
        let friends;
        if (
          ((value26 = answer), h.has(value26, "ok") && Array.isArray(value26.ok)) &&
          ((friends = value26.ok), true)
        ) {
          this.names = h.clear(this.names);
          for (const item27 of h.items(friends)) {
            let friend = item27;
            let value28 = h.as_str(friend?.["id"]);
            if (!(value28 != null)) {
              continue;
            }
            let id = value28;
            let id29 = bare(id);
            let name = h.as_str(friend?.["display_name"]) ?? h.as_str(friend?.["name"]) ?? id29;
            {
              let value30;
              let since;
              if (((value30 = h.as_u64(friend?.["since"])), value30 != null) && ((since = value30), true)) {
                h.insert(this.since, h.clone(id29), since);
              }
            }
            h.insert(this.names, id29, name);
          }
          this.$draw();
          this.$fill_queue();
          this.$page();
        } else {
          h.log_warn("the friends list didn't come");
        }
      } else if (value25 === "members") {
        let value31;
        let members;
        if (
          ((value31 = answer), h.has(value31, "ok") && Array.isArray(value31.ok)) &&
          ((members = value31.ok), true)
        ) {
          for (const item32 of h.items(members)) {
            let member = item32;
            {
              let value33;
              let person;
              let word;
              if (
                ((value33 = [h.as_str(member?.["person"]), h.as_str(member?.["presence"])]),
                value33[0] != null && value33[1] != null) &&
                ((person = value33[0]), true) &&
                ((word = value33[1]), true)
              ) {
                h.entry(this.status, bare(person)).$or_insert_with(() => status_rank(word));
              }
            }
          }
          this.$draw();
          this.$page();
        }
      } else if (value25 === "servers") {
        let value34;
        let servers;
        if (
          ((value34 = answer), h.has(value34, "ok") && Array.isArray(value34.ok)) &&
          ((servers = value34.ok), true)
        ) {
          this.servers = h.dictionary(
            h.filter_map(h.iter(servers), (server) => {
              try {
                return [
                  bare(h.requireValue(h.as_str(server?.["id"]))),
                  h.requireValue(h.as_str(server?.["name"])),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          this.$draw();
        }
      } else {
        let value35 = h.strip_prefix(tag, "profile:");
        if (!(value35 != null)) {
          return;
        }
        let person = value35;
        if (h.equal(this.asking, person)) {
          this.asking = undefined;
        }

        {
          const value36 = answer;
          if (h.has(value36, "ok")) {
            let profile = value36.ok;
            {
              let servers =
                h.map(h.as_array(profile?.["mutual_servers"]), (list) =>
                  h.collect(h.filter_map(h.iter(list), (server) => h.map(h.as_str(server?.["id"]), bare))),
                ) ?? [];
              h.insert(
                this.mutual,
                person,
                Object.assign(new Mutual(), {
                  servers: servers,
                  friends: h.as_u64(profile?.["mutual_friends"]) ?? 0,
                }),
              );
              {
                let since = h.as_u64(profile?.["friend_since_ms"]);
                if (since != null) {
                  h.entry(this.since, person).$or_insert(since);
                }
              }
              this.answers_unsaved += 1;
              if (this.answers_unsaved >= 10 || h.is_empty(this.queue)) {
                this.answers_unsaved = 0;
                hostLib.put(this.host, "mutual", this.mutual);
              }

              this.$draw();
            }
          } else if (value36 === "unsupported") {
            this.queue = h.clear(this.queue);
            h.log_warn("people.profile is unsupported here; mutual servers need it");
            return;
          } else {
            let other = value36;

            h.log_warn(`couldn't read a profile: ${h.format(other, "?")}`);
          }
        }
        if (!h.is_empty(this.queue)) {
          this.resting = true;
          let gap = h.integer(Math.max(hostLib.number(this.host, "lookup_seconds"), 1.0) * 1000.0);
          h.timers_after(gap, "next");
        }

        this.$page();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $toggle(action, target) {
    let person = bare(target);
    let value38 = h.clone(h.get(this.names, person));
    if (!(value38 != null)) {
      uiLib.toast("They aren't on your friends list.");
      return;
    }
    let name = value38;
    if (h.equal(action, "favorite")) {
      let was = h.contains(this.favorites, person);
      h.retain(this.favorites, (id) => !h.equal(id, person));
      if (!was) {
        this.favorites = h.append(this.favorites, h.clone(person));
        h.retain(this.hidden, (id) => !h.equal(id, person));
      }

      uiLib.toast(
        (() => {
          if (was) {
            return `${name} is not a favorite any more.`;
          } else {
            return `${name} is a favorite now.`;
          }
        })(),
      );
    } else {
      let was = h.contains(this.hidden, person);
      h.retain(this.hidden, (id) => !h.equal(id, person));
      if (!was) {
        this.hidden = h.append(this.hidden, h.clone(person));
        h.retain(this.favorites, (id) => !h.equal(id, person));
      }

      uiLib.toast(
        (() => {
          if (was) {
            return `${name} is back on your friends list.`;
          } else {
            return `${name} is hidden from your friends list. Show them again in the plugin's settings.`;
          }
        })(),
      );
    }

    this.$save();
    this.$draw();
    this.$page();
  }
  $save() {
    hostLib.put(this.host, "favorites", this.favorites);
    hostLib.put(this.host, "hidden", this.hidden);
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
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
    let friends = h.len(this.names);
    let shown_hidden = h.collect(h.filter(h.iter(this.hidden), (id) => h.contains_key(this.names, id)));
    let shown_favorites = h.collect(h.filter(h.iter(this.favorites), (id) => h.contains_key(this.names, id)));
    rows = h.append(rows, uiLib.row([uiLib.caption(`Your friends · ${friends}`)]));
    let online = h
      .filter(h.iter(this.status), (arg39) => {
        let id = arg39[0];
        let status = arg39[1];
        return status < 3 && h.contains_key(this.names, id);
      })
      .count();
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          `${online} around now, ${h.len(shown_favorites)} favorites, ${h.len(shown_hidden)} hidden.`,
        ),
      ]),
    );
    if (this.$wants_mutual()) {
      let done = h.filter(h.keys(this.names), (id) => h.contains_key(this.mutual, id)).count();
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

    if (!h.is_empty(shown_favorites)) {
      let items = h.map(h.iter(shown_favorites), (id) =>
        uiLib.row([
          uiLib.list_row("", this.names[id], "", true, [
            uiLib.small(uiLib.secondary(`unfavorite:${id}`, "Remove")),
          ]),
        ]),
      );
      rows = h.extended(rows, uiLib.group("Favorites", items));
    }

    if (!h.is_empty(shown_hidden)) {
      let items = h.map(h.iter(shown_hidden), (id) =>
        uiLib.row([
          uiLib.list_row("", this.names[id], "", true, [uiLib.small(uiLib.secondary(`show:${id}`, "Show"))]),
        ]),
      );
      rows = h.extended(rows, uiLib.group("Hidden friends", items));
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    this.clock.$read();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.sent = h.clear(this.sent);
      this.$draw();
      this.$fill_queue();
      this.$page();
    }

    for (const item40 of h.items(answers.replies)) {
      let tag = item40[0];
      let answer = item40[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    this.$start();
    {
      const value41 = h.as_str(h.to_string(event.kind));
      if (value41 === "presence") {
        let payload = event.payload;
        let value42 = [h.as_str(payload?.["person"]), h.as_str(payload?.["presence"])];
        if (!(value42[0] != null && value42[1] != null)) {
          return undefined;
        }
        let person = value42[0];
        let word = value42[1];
        let person43 = bare(person);
        let rank = status_rank(word);
        if (
          !h.equal(h.insert(this.status, h.clone(person43), rank), rank) &&
          h.contains_key(this.names, person43) &&
          h.equal(this.host.string("sort_by"), "status") &&
          !this.settling
        ) {
          this.settling = true;
          h.timers_after(SETTLE_MS, "settle");
        }
      } else if (value41 === "relationship_add" || value41 === "relationship_remove") {
        this.$ask_lists();
      } else {
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    this.$start();
    this.clock.$read();
    {
      const value44 = tag;
      if (value44 === "next") {
        this.resting = false;
        this.$pump();
      } else if (value44 === "settle") {
        this.settling = false;
        this.$draw();
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value45 = input;
      if (
        value45?.kind === "menu" &&
        (() => {
          let action = value45.action;
          let target = value45.target;
          return h.equal(action, "favorite") || h.equal(action, "hide");
        })()
      ) {
        let action = value45.action;
        let target = value45.target;
        this.$toggle(action, target);
      } else if (
        value45?.kind === "widget" &&
        (() => {
          let slot = value45.slot;
          let id = value45.id;
          return h.equal(slot, "settings.page");
        })()
      ) {
        let slot = value45.slot;
        let id = value45.id;

        if (h.equal(id, "#opened")) {
          this.$page();
        } else {
          if (h.equal(id, "relookup")) {
            this.mutual = h.clear(this.mutual);
            hostLib.put(this.host, "mutual", this.mutual);
            this.sent = h.clear(this.sent);
            this.$draw();
            this.$fill_queue();
            this.$page();
          } else {
            let person = h.strip_prefix(id, "show:");
            if (person != null) {
              h.retain(this.hidden, (hidden) => !h.equal(hidden, person));
              this.$save();
              this.$draw();
              this.$page();
            } else {
              let person = h.strip_prefix(id, "unfavorite:");
              if (person != null) {
                h.retain(this.favorites, (favorite) => !h.equal(favorite, person));
                this.$save();
                this.$draw();
                this.$page();
              }
            }
          }
        }
      } else {
      }
    }
  }
}
const plugin = new Friends();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
