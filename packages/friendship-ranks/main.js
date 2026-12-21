import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const DAY_MS = 86_400_000.0;
export const SPACING_MS = 1500;
export function ranks(rows) {
  try {
    let ranks1 = h.collect(
      h.filter_map(h.iter(rows), (row) => {
        try {
          let name = hostLib.field(row, "name").trim();
          if (h.is_empty(name)) {
            return undefined;
          }

          let days = Math.max(
            h.and_then(h.get(row, "days"), (days) => {
              try {
                return h.otherwise(h.as_f64(days), () => {
                  try {
                    return h.ok(h.parse(h.requireValue(h.as_str(days)).trim()));
                  } catch (error) {
                    return h.propagate(error);
                  }
                });
              } catch (error) {
                return h.propagate(error);
              }
            }) ?? 0.0,
            0.0,
          );
          return Object.assign(new Rank(), {
            name: name,
            days: days,
            description: hostLib.field(row, "description"),
            mark: hostLib.field(row, "mark").trim(),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    h.sort_by(ranks1, (a, b) => h.total_cmp(a.days, b.days));
    return ranks1;
  } catch (error) {
    return h.propagate(error);
  }
}
export function rank_of(ranks2, days) {
  return h.find(h.rev(h.iter(ranks2)), (rank) => days >= rank.days);
}
export function length(days) {
  let days3 = h.integer(Math.floor(Math.max(days, 0.0)));
  let plural = (n, word) => {
    if (h.equal(n, 1)) {
      return `1 ${word}`;
    } else {
      return `${n} ${word}s`;
    }
  };
  if (days3 < 31) {
    return plural(days3, "day");
  }

  let months = h.integer(Math.floor((days3 + 1) / 30.4375));
  if (months < 12) {
    return plural(months, "month");
  }

  let value4 = [Math.trunc(months / 12), months % 12];
  let years = value4[0];
  let months5 = value4[1];
  if (h.equal(months5, 0)) {
    return plural(years, "year");
  } else {
    return `${plural(years, "year")} and ${plural(months5, "month")}`;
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
  let month6;
  if (mp < 10) {
    month6 = mp + 3;
  } else {
    month6 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month6 <= 2);
  return `${day} ${MONTHS[h.integer(month6 - 1)]} ${year}`;
}
export function picture(rank) {
  let name = rank.name.trim().toLowerCase();
  return h.contains(["sprout", "blooming", "burning", "fighter", "star", "royal", "besties"], h.as_str(name))
    ? (() => `asset:assets/ranks/${name}.png`)()
    : undefined;
}
export function rank_dialog(rank, tip) {
  let value8 = (() => {
    const value7 = picture(rank);
    if (value7 != null) {
      let src = value7;
      return [h.clone(rank.name), src];
    } else if (value7 == null) {
      return [label(rank, "mark_name"), undefined];
    }
  })();
  let title = value8[0];
  let picture9 = value8[1];
  let words10;
  if (h.is_empty(rank.description)) {
    words10 = tip;
  } else {
    words10 = h.as_str(rank.description);
  }

  let body = [];
  {
    let src = picture9;
    if (src != null) {
      let icon = uiLib.image(src, "rank icon");
      icon["width"] = 22;
      icon["height"] = 22;
      body = h.append(body, icon);
    }
  }
  body = h.append(body, uiLib.text(words10));
  return [uiLib.row([uiLib.title(title)]), uiLib.row(body)];
}
export function label(rank, style) {
  const value12 = style;
  if (value12 === "mark" && (() => !h.is_empty(rank.mark))()) {
    return h.clone(rank.mark);
  } else if (value12 === "name") {
    return h.clone(rank.name);
  } else if (true && (() => h.is_empty(rank.mark))()) {
    return h.clone(rank.name);
  } else {
    return `${rank.mark} ${rank.name}`;
  }
}
export function bare(person) {
  return textLib.person_id(person);
}
export class Rank {
  name = "";
  days = 0;
  description = "";
  mark = "";
}
export class Ranks {
  host = new hostLib.Host();
  started = false;
  friends = Object.create(null);
  friends_at = 0;
  clock = new hostLib.Clock();
  since = Object.create(null);
  queue = [];
  asking = undefined;
  resting = false;
  shown = [];
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.clock.$read();
    h.timers_every(60_000, "clock");
    this.since = hostLib.get(this.host, "since") ?? Object.create(null);
    this.$refresh_friends();
    uiLib.clear_slot("profile.badges");
    this.$draw_page();
  }
  $ranks() {
    return ranks(hostLib.rows(this.host, "ranks"));
  }
  $refresh_friends() {
    this.friends_at = this.clock.$last();
    {
      let answer = this.host.ask("people.friends", {}, "friends");
      if (answer != null) {
        this.$reply("friends", answer);
      }
    }
  }
  $standing(person) {
    try {
      let since = h.requireValue(h.get(this.since, person));
      let days = Math.trunc(h.saturating_sub(this.clock.$last(), since) / DAY_MS);
      let ranks14 = this.$ranks();
      return [days, h.clone(h.requireValue(rank_of(ranks14, days))), since];
    } catch (error) {
      return h.propagate(error);
    }
  }
  $words(person) {
    try {
      let value15 = h.requireValue(this.$standing(person));
      let days = value15[0];
      let rank = value15[1];
      let since = value15[2];
      let tip = `${rank.name}: friends for ${length(days)} (since ${date(since)})`;
      if (!h.is_empty(rank.description)) {
        tip += `. ${rank.description}`;
      }

      return [rank, tip];
    } catch (error) {
      return h.propagate(error);
    }
  }
  $want(person) {
    if (
      h.contains_key(this.since, person) ||
      h.equal(this.asking, person) ||
      h.any(h.iter(this.queue), (queued) => h.equal(queued, person))
    ) {
      return;
    }

    h.push_back(this.queue, person);
    this.$pump();
  }
  $pump() {
    if (this.asking != null || this.resting) {
      return;
    }

    let value16 = h.pop_front(this.queue);
    if (!(value16 != null)) {
      return;
    }
    let person = value16;
    this.asking = h.clone(person);
    let tag = `since:${person}`;
    {
      let answer = this.host.ask("people.profile", { person: person }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      if (h.equal(tag, "friends")) {
        {
          const value18 = answer;
          if (h.has(value18, "ok") && Array.isArray(value18.ok)) {
            let friends = value18.ok;
            {
              this.friends = h.dictionary(
                h.filter_map(h.iter(friends), (friend) => {
                  try {
                    return [bare(h.requireValue(h.as_str(friend?.["id"]))), h.as_str(friend?.["name"]) ?? ""];
                  } catch (error) {
                    return h.propagate(error);
                  }
                }),
              );
              let learned = false;
              for (const item19 of h.items(friends)) {
                let friend = item19;
                {
                  let value20;
                  let id;
                  let since;
                  if (
                    ((value20 = [h.as_str(friend?.["id"]), h.as_u64(friend?.["since"])]),
                    value20[0] != null && value20[1] != null) &&
                    ((id = value20[0]), true) &&
                    ((since = value20[1]), true) &&
                    !h.equal(h.insert(this.since, bare(id), since), since)
                  ) {
                    learned = true;
                  }
                }
              }
              if (learned) {
                hostLib.put(this.host, "since", this.since);
              }

              let before = h.len(this.since);
              h.retain(this.since, (person, arg21) => h.contains_key(this.friends, person));
              if (!h.equal(h.len(this.since), before)) {
                hostLib.put(this.host, "since", this.since);
              }

              if (this.host.boolean("lookup_all")) {
                let all = h.collect(h.clone(h.keys(this.friends)));
                all.sort();
                for (const item22 of h.items(all)) {
                  let person = item22;
                  this.$want(person);
                }
              }

              indexLib.redecorate();
            }
          } else {
            let other = value18;
            h.log_warn(`the friends list didn't come: ${h.format(other, "?")}`);
          }
        }
        this.$draw_page();
        return;
      }

      let value23 = h.strip_prefix(tag, "since:");
      if (!(value23 != null)) {
        return;
      }
      let person = value23;
      if (h.equal(this.asking, person)) {
        this.asking = undefined;
      }

      {
        const value24 = answer;
        if (h.has(value24, "ok")) {
          let profile = value24.ok;

          let since = h.as_u64(profile?.["friend_since_ms"]);
          if (since != null) {
            h.insert(this.since, person, since);
            hostLib.put(this.host, "since", this.since);
            indexLib.redecorate();
            if (
              h.any(h.iter(this.shown), (arg26) => {
                let shown = arg26[0];
                return h.equal(shown, person);
              })
            ) {
              this.$draw_badges();
            }
          }
        } else if (value24 === "unsupported") {
          this.queue = h.clear(this.queue);
          h.log_warn("people.profile is unsupported here; ranks need it");
          return;
        } else {
          let other = value24;
          h.log_warn(`couldn't read when a friendship began: ${h.format(other, "?")}`);
        }
      }
      if (!h.is_empty(this.queue)) {
        this.resting = true;
        hostLib.post("timers.after", { interval_ms: SPACING_MS, tag: "next" });
      }

      this.$draw_page();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw_badges() {
    if (!this.host.boolean("profile")) {
      uiLib.clear_slot("profile.badges");
      return;
    }

    for (const item27 of h.items(this.shown)) {
      let person = item27[0];
      let named = item27[1];
      if (!h.contains_key(this.friends, person)) {
        uiLib.clear_slot_for("profile.badges", named);
        continue;
      }

      let name = h.otherwise(
        h.clone(h.filter(h.get(this.friends, person), (name) => !h.is_empty(name))),
        () => "them",
      );
      let row28;
      {
        const value29 = this.$words(person);
        if (value29 != null) {
          let rank = value29[0];
          {
            const value30 = picture(rank);
            if (value30 != null) {
              let src = value30;
              {
                let icon = uiLib.tip(uiLib.image(src, rank.name), rank.name);
                icon["id"] = "rank";
                icon["width"] = 22;
                icon["height"] = 22;
                icon["round"] = true;
                row28 = uiLib.row([icon]);
              }
            } else if (value30 == null) {
              row28 = uiLib.row([uiLib.tip(uiLib.badge(label(rank, "mark_name"), "accent"), rank.name)]);
            }
          }
        } else if (value29 == null) {
          row28 = uiLib.row([uiLib.spinner(`Asking when you and ${name} became friends`)]);
        }
      }
      uiLib.set_slot_for("profile.badges", named, uiLib.tree([row28]));
    }
  }
  $profile_opened(named) {
    let person = bare(named);
    h.retain(this.shown, (arg31) => {
      let shown = arg31[0];
      return !h.equal(shown, person);
    });
    this.shown = h.append(this.shown, [h.clone(person), named]);
    if (h.len(this.shown) > 4) {
      h.remove(this.shown, 0);
    }

    if (this.$known_friend(person)) {
      this.$want(person);
    }

    this.$draw_badges();
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let ranks32 = this.$ranks();
    let counts = Array.from({ length: h.len(ranks32) }, () => 0);
    let now = this.clock.$read();
    for (const item33 of h.items(h.values(this.since))) {
      let since = item33;
      let days = Math.trunc(h.saturating_sub(now, since) / DAY_MS);
      {
        let value34;
        let index;
        if (
          ((value34 = h.rposition(h.iter(ranks32), (rank) => days >= rank.days)), value34 != null) &&
          ((index = value34), true)
        ) {
          counts[index] += 1;
        }
      }
    }
    let unknown = h.filter(h.keys(this.friends), (person) => !h.contains_key(this.since, person)).count();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "A badge on your friends for how long you've been friends: after their name on messages, in the member list and on their profile.",
        ),
      ]),
      uiLib.row([uiLib.caption("Where it shows")]),
      form(["chat", "members", "members_style", "profile", "style"]),
      form(["ranks"]),
      uiLib.row([uiLib.caption(`Your friends · ${h.len(this.friends)}`)]),
      uiLib.row([
        uiLib.muted(`${h.len(this.friends)} friends, ${h.len(this.friends) - unknown} of them with a date.`),
      ]),
    ];
    for (const item35 of h.items(h.zip(h.iter(ranks32), counts))) {
      let rank = item35[0];
      let count = item35[1];
      let from36;
      if (rank.days <= 0.0) {
        from36 = "From the first day";
      } else {
        from36 = `From ${length(rank.days)}`;
      }

      let friends37;
      if (h.equal(count, 1)) {
        friends37 = "1 friend";
      } else {
        friends37 = `${count} friends`;
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", label(rank, "mark_name"), from36, false, [uiLib.badge(friends37, "muted")]),
        ]),
      );
    }
    if (unknown > 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            `${unknown} friends with no date`,
            `The friends list gives most dates. A friend it has none for is looked up when they first show on screen, one every ${h.format(SPACING_MS / 1000.0, ".1")} seconds, and kept.`,
            uiLib.small(uiLib.secondary("all", "Look up now")),
          ),
        ]),
      );
    }

    rows = h.extended(rows, uiLib.group("Looking up", [form(["lookup_all"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $known_friend(person) {
    if (h.contains_key(this.friends, person)) {
      return true;
    }

    if (h.saturating_sub(this.clock.$last(), this.friends_at) > 600_000) {
      this.$refresh_friends();
    }

    return h.contains_key(this.friends, person);
  }
  $decorate(request) {
    this.$start();
    let chat = this.host.string("chat");
    if (h.equal(chat, "off") || request.own) {
      return undefined;
    }

    let person = bare(request.author);
    if (!this.$known_friend(person)) {
      return undefined;
    }

    if (h.equal(chat, "friend")) {
      return indexLib.Decoration.author([
        indexLib.AuthorBadge.new_("Friend", "success").$tip("Friend"),
      ]).$into_answer();
    }

    {
      const value38 = this.$words(person);
      if (value38 != null) {
        let rank = value38[0];
        let tip = value38[1];
        return indexLib.Decoration.author([
          indexLib.AuthorBadge.new_(label(rank, this.host.string("style")), "accent").$tip(tip),
        ]).$into_answer();
      } else if (value38 == null) {
        this.$want(person);
        return undefined;
      }
    }
  }
  $member(request) {
    this.$start();
    if (!this.host.boolean("members") || request.own) {
      return undefined;
    }

    let person = bare(request.member);
    if (!this.$known_friend(person)) {
      return undefined;
    }

    {
      const value39 = this.$words(person);
      if (value39 != null) {
        let rank = value39[0];
        return { text: uiLib.clip(label(rank, this.host.string("members_style")), 16), tone: "accent" };
      } else if (value39 == null) {
        this.$want(person);
        return undefined;
      }
    }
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
      indexLib.redecorate();
      this.$draw_badges();
      this.$draw_page();
      if (
        h.any(h.iter(answers.settings), (key) => h.equal(key, "lookup_all")) &&
        this.host.boolean("lookup_all")
      ) {
        this.$refresh_friends();
      }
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
      let opened = indexLib.ProfileOpen.of(event);
      if (opened != null) {
        this.$profile_opened(opened.person);
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    this.$start();
    this.clock.$read();
    if (h.equal(tag, "next")) {
      this.resting = false;
      this.$pump();
    }

    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value42 = input;
      if (
        value42?.kind === "menu" &&
        (() => {
          let action = value42.action;
          let target = value42.target;
          return h.equal(action, "rank");
        })()
      ) {
        let action = value42.action;
        let target = value42.target;
        {
          let person = bare(target);
          let name = h.otherwise(
            h.clone(h.filter(h.get(this.friends, person), (name) => !h.is_empty(name))),
            () => "They",
          );
          let rows43;
          {
            const value44 = this.$words(person);
            if (value44 != null) {
              let rank = value44[0];
              let tip = value44[1];
              rows43 = rank_dialog(rank, tip);
            } else if (value44 == null && (() => !this.$known_friend(person))()) {
              rows43 = [
                uiLib.row([uiLib.title("Friendship rank")]),
                uiLib.row([
                  uiLib.empty_state(
                    "users",
                    (() => {
                      if (h.equal(name, "They")) {
                        return "They aren't on your friends list";
                      } else {
                        return `${name} isn't on your friends list`;
                      }
                    })(),
                    "Ranks show for your friends only.",
                  ),
                ]),
              ];
            } else if (value44 == null) {
              this.$want(person);
              rows43 = [
                uiLib.row([uiLib.title("Friendship rank")]),
                uiLib.row([
                  uiLib.spinner("Asking Discord when your friendship began. Try again in a moment."),
                ]),
              ];
            }
          }
          uiLib.dialog_about(target, uiLib.tree(rows43));
        }
      } else if (
        value42?.kind === "widget" &&
        (() => {
          let slot = value42.slot;
          let id = value42.id;
          let subject = value42.subject;
          return h.equal(slot, "profile.badges") && h.equal(id, "rank");
        })()
      ) {
        let slot = value42.slot;
        let id = value42.id;
        let subject = value42.subject;

        let value45;
        let rank;
        let tip;
        if (
          ((value45 = this.$words(bare(subject))), value45 != null) &&
          ((rank = value45[0]), true) &&
          ((tip = value45[1]), true)
        ) {
          uiLib.dialog_about(subject, uiLib.tree(rank_dialog(rank, tip)));
        }
      } else if (
        value42?.kind === "widget" &&
        (() => {
          let slot = value42.slot;
          let id = value42.id;
          return h.equal(slot, "settings.page");
        })()
      ) {
        let slot = value42.slot;
        let id = value42.id;
        {
          const value46 = h.as_str(id);
          if (value46 === "#opened") {
            this.$draw_page();
          } else if (value46 === "all") {
            let all = h.collect(h.clone(h.keys(this.friends)));
            all.sort();
            for (const item47 of h.items(all)) {
              let person = item47;
              this.$want(person);
            }
            this.$draw_page();
          } else {
          }
        }
      } else {
      }
    }
  }
}
const plugin = new Ranks();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  member_decorate(request) {
    return plugin.$member(h.hydrate(new indexLib.MemberRequest(), request));
  },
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
