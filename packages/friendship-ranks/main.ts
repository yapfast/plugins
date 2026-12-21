import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Clock, Host, getStored, post, putStored, settingField, settingRows } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  ProfileOpen,
  redecorate,
} from "../../kit/index";
import { person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const DAY_MS = 86_400_000.0;
export const SPACING_MS = 1500;

/** The ranks a list setting's rows name, lowest first; a row without a name is left out. */
export function ranks(rows: any[]) {
  try {
    const nextRanks = h.collect(
      h.filter_map(h.iter(rows), (row) => {
        try {
          const name = settingField(row, "name").trim();
          if (name.length === 0) return;
          const days = Math.max(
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
            name,
            days,
            description: settingField(row, "description"),
            mark: settingField(row, "mark").trim(),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    h.sort_by(nextRanks, (a, b) => h.total_cmp(a.days, b.days));
    return nextRanks;
  } catch (error) {
    return h.propagate(error);
  }
}

/** The rank of a friendship `days` long: the highest whose days it reached. */
export function rankOf(nextRanks: Rank[], days: number) {
  return h.find(h.rev(h.iter(nextRanks)), (rank) => days >= rank.days);
}

/** `12 days`, `3 months`, `1 year and 2 months`. */
export function length(days: number) {
  const nextDays = Math.trunc(Math.floor(Math.max(days, 0.0)));
  const plural = (n: number, word: string) => {
    if (n === 1) return `1 ${word}`;
    return `${n} ${word}s`;
  };
  if (nextDays < 31) return plural(nextDays, "day");
  const months = Math.trunc(Math.floor((nextDays + 1) / 30.4375));
  if (months < 12) return plural(months, "month");
  const entry = [Math.trunc(months / 12), months % 12] as const;
  const [years, nextMonths] = entry;
  if (nextMonths === 0) return plural(years, "year");
  return `${plural(years, "year")} and ${plural(nextMonths, "month")}`;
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

/** The original's picture of a rank with one of its names, packed with the plugin (`assets/ranks`). */
export function picture(rank: Rank) {
  const name = rank.name.trim().toLowerCase();
  return h.contains(["sprout", "blooming", "burning", "fighter", "star", "royal", "besties"], name)
    ? `asset:assets/ranks/${name}.png`
    : undefined;
}

/** The original's rank dialog: the rank's picture and name, then its words. */
export function rankDialog(rank: Rank, tip: string) {
  const result = (() => {
    const src = picture(rank);
    if (src != null) {
      return [rank.name, src];
    } else return [label(rank, "mark_name"), undefined];
  })();
  const [title, nextPicture] = result;
  const words = rank.description.length === 0 ? tip : rank.description;
  let body = [];
  {
    if (nextPicture != null) {
      const icon = uiLib.image(nextPicture, "rank icon");
      icon.width = 22;
      icon.height = 22;
      body.push(icon);
    }
  }
  body.push(uiLib.text(words));
  return [uiLib.row([uiLib.title(title)]), uiLib.row(body)];
}

/** A rank as a badge says it: the mark, the name, or both. */
export function label(rank: Rank, style: string) {
  if (style === "mark" && rank.mark.length !== 0) return rank.mark;
  if (style === "name") return rank.name;
  if (rank.mark.length === 0) return rank.name;
  return `${rank.mark} ${rank.name}`;
}

export function bare(person: string) {
  return person_id(person);
}

export class Rank {
  name = "";
  days = 0;
  description = "";
  mark = "";
}

export class Ranks {
  host = new Host();
  started = false;

  /** Friends, by bare id, and their names. */
  friends: Record<string, string> = Object.create(null);
  friends_at = 0;

  /** The time, read outside the 16 ms calls (decorations, member badges). */
  clock = new Clock();

  /** When each friendship began, by bare id. */
  since: Record<string, number> = Object.create(null);
  queue: string[] = [];
  asking: string | undefined = undefined;
  resting = false;

  /** The people whose profiles opened lately (a badge is drawn for each): the bare id, and the person as the event named them. */
  shown: [string, string][] = [];

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.clock.read();
    h.timers_every(60_000, "clock");
    this.since = getStored(this.host, "since") ?? Object.create(null);
    this.refreshFriends();
    uiLib.clear_slot("profile.badges");
    this.drawPage();
  }

  ranks() {
    return ranks(settingRows(this.host, "ranks"));
  }

  refreshFriends() {
    this.friends_at = this.clock.last();
    const answer = this.host.ask("people.friends", {}, "friends");
    if (answer != null) {
      this.handleReply("friends", answer);
    }
  }

  /** The friendship's days and rank, when it's known. */
  standing(person: string) {
    try {
      const since = h.requireValue(h.get(this.since, person));
      const days = Math.trunc(h.saturating_sub(this.clock.last(), since) / DAY_MS);
      const nextRanks = this.ranks();
      return [days, h.clone(h.requireValue(rankOf(nextRanks, days))), since];
    } catch (error) {
      return h.propagate(error);
    }
  }

  words(person: string) {
    try {
      const requireValueResult = h.requireValue(this.standing(person));
      const days = requireValueResult[0];
      const rank = requireValueResult[1];
      const since = requireValueResult[2];
      let tip = `${rank.name}: friends for ${length(days)} (since ${date(since)})`;
      if (!h.is_empty(rank.description)) {
        tip += `. ${rank.description}`;
      }
      return [rank, tip];
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Asks when a friendship began, unless it's known or already asked. */
  want(person: string) {
    if (
      h.contains_key(this.since, person) ||
      h.equal(this.asking, person) ||
      this.queue.some((queued) => queued === person)
    )
      return;
    h.push_back(this.queue, person);
    this.pump();
  }

  pump() {
    if (this.asking != null || this.resting) return;
    const popFrontResult = h.pop_front(this.queue);
    if (popFrontResult == null) return;
    const person = popFrontResult;
    this.asking = h.clone(person);
    const tag = `since:${person}`;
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
          this.friends = h.dictionary(
            h.filter_map(h.iter(friends), (friend) => {
              try {
                return [
                  bare(h.requireValue(h.as_str(h.get(friend, "id")))),
                  h.as_str(h.get(friend, "name")) ?? "",
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          let learned = false;
          for (const item of h.items(friends)) {
            const friend = item;
            const entry = [h.as_str(friend?.id), h.as_u64(friend?.since)] as const;
            if (entry[0] != null && entry[1] != null) {
              const [id, since] = entry;
              if (!h.equal(h.insert(this.since, bare(id), since), since)) {
                learned = true;
              }
            }
          }
          if (learned) {
            putStored(this.host, "since", this.since);
          }
          const before = h.len(this.since);
          h.retain(this.since, (person, item) => h.contains_key(this.friends, person));
          if (!h.equal(h.len(this.since), before)) {
            putStored(this.host, "since", this.since);
          }
          if (this.host.boolean("lookup_all")) {
            const all = h.collect(h.clone(h.keys(this.friends)));
            all.sort();
            for (const item of h.items(all)) {
              const person = item;
              this.want(person);
            }
          }
          redecorate();
        } else {
          h.log_warn(`the friends list didn't come: ${h.format(answer, "?")}`);
        }
        this.drawPage();
        return;
      }
      const stripPrefixResult = h.strip_prefix(tag, "since:");
      if (stripPrefixResult == null) return;
      const person = stripPrefixResult;
      if (h.equal(this.asking, person)) {
        this.asking = undefined;
      }
      if (h.has(answer, "ok")) {
        const profile = answer.ok;
        const since = h.as_u64(h.get(profile, "friend_since_ms"));
        if (since != null) {
          h.insert(this.since, person, since);
          putStored(this.host, "since", this.since);
          redecorate();
          if (
            this.shown.some((item) => {
              const shown = item[0];
              return shown === person;
            })
          ) {
            this.drawBadges();
          }
        }
      } else if (answer === "unsupported") {
        this.queue = h.clear(this.queue);
        h.log_warn("people.profile is unsupported here; ranks need it");
        return;
      } else {
        h.log_warn(`couldn't read when a friendship began: ${h.format(answer, "?")}`);
      }
      if (this.queue.length !== 0) {
        this.resting = true;
        post("timers.after", {
          interval_ms: SPACING_MS,
          tag: "next",
        });
      }
      this.drawPage();
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The badge of each profile that opened lately, drawn for that person alone: their rank and how long you've been friends; nothing for anyone who isn't a friend. */
  drawBadges() {
    if (!this.host.boolean("profile")) {
      uiLib.clear_slot("profile.badges");
      return;
    }
    for (const item of h.items(this.shown)) {
      const [person, named] = item;
      if (!h.contains_key(this.friends, person)) {
        uiLib.clear_slot_for("profile.badges", named);
        continue;
      }
      const name = h.otherwise(
        h.clone(h.filter(h.get(this.friends, person), (name) => !h.is_empty(name))),
        () => "them",
      );
      let row;
      const wordsResult = this.words(person);
      if (wordsResult != null) {
        const rank = wordsResult[0];
        const src = picture(rank);
        if (src != null) {
          const icon = uiLib.tip(uiLib.image(src, rank.name), rank.name);
          icon.id = "rank";
          icon.width = 22;
          icon.height = 22;
          icon.round = true;
          row = uiLib.row([icon]);
        } else {
          row = uiLib.row([uiLib.tip(uiLib.badge(label(rank, "mark_name"), "accent"), rank.name)]);
        }
      } else {
        row = uiLib.row([uiLib.spinner(`Asking when you and ${name} became friends`)]);
      }
      uiLib.set_slot_for("profile.badges", named, uiLib.tree([row]));
    }
  }

  /** A profile opened: its badge is drawn for that person, and when the friendship began is looked up if the friends list didn't say. */
  profileOpened(named: string) {
    const person = bare(named);
    h.retain(this.shown, (item) => {
      const shown = item[0];
      return shown !== person;
    });
    this.shown = h.append(this.shown, [person, named]);
    if (this.shown.length > 4) {
      h.remove(this.shown, 0);
    }
    if (this.knownFriend(person)) {
      this.want(person);
    }
    this.drawBadges();
  }

  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    const nextRanks = this.ranks();
    const counts = Array.from(
      {
        length: h.len(nextRanks),
      },
      () => 0,
    );
    const now = this.clock.read();
    for (const item of h.items(h.values(this.since))) {
      const since = item;
      const days = Math.trunc(h.saturating_sub(now, since) / DAY_MS);
      const index = h.rposition(h.iter(nextRanks), (rank) => days >= rank.days);
      if (index != null) {
        counts[index] += 1;
      }
    }
    const unknown = h.filter(h.keys(this.friends), (person) => !h.contains_key(this.since, person)).count();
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
    for (const item of h.items(h.zip(h.iter(nextRanks), counts))) {
      const [rank, count] = item;
      const from = rank.days <= 0.0 ? "From the first day" : `From ${length(rank.days)}`;
      const friends = count === 1 ? "1 friend" : `${count} friends`;
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", label(rank, "mark_name"), from, false, [uiLib.badge(friends, "muted")]),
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

  knownFriend(person: string) {
    if (h.contains_key(this.friends, person)) return true;
    if (h.saturating_sub(this.clock.last(), this.friends_at) > 600_000) {
      this.refreshFriends();
    }
    return h.contains_key(this.friends, person);
  }

  decorate(request: DecorateRequest) {
    this.start();
    const chat = this.host.string("chat");
    if (chat === "off" || request.own) return;
    const person = bare(request.author);
    if (!this.knownFriend(person)) return;
    if (chat === "friend")
      return Decoration.author([AuthorBadge.create("Friend", "success").tip("Friend")]).intoAnswer();
    const wordsResult = this.words(person);
    if (wordsResult != null) {
      const [rank, tip] = wordsResult;
      return Decoration.author([
        AuthorBadge.create(label(rank, this.host.string("style")), "accent").tip(tip),
      ]).intoAnswer();
    } else {
      this.want(person);
      return;
    }
  }

  member(request: MemberRequest) {
    this.start();
    if (!this.host.boolean("members") || request.own) return;
    const person = bare(request.member);
    if (!this.knownFriend(person)) return;
    const wordsResult = this.words(person);
    if (wordsResult != null) {
      const rank = wordsResult[0];
      return {
        text: uiLib.clip(label(rank, this.host.string("members_style")), 16),
        tone: "accent",
      };
    } else {
      this.want(person);
      return;
    }
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    this.clock.read();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
      this.drawBadges();
      this.drawPage();
      if (answers.settings.some((key) => key === "lookup_all") && this.host.boolean("lookup_all")) {
        this.refreshFriends();
      }
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    this.start();
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      this.profileOpened(opened.person);
    }
  }

  handleTimer(tag: string) {
    this.start();
    this.clock.read();
    if (tag === "next") {
      this.resting = false;
      this.pump();
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && input.action === "rank") {
      const target = input.target;
      const person = bare(target);
      const name = h.otherwise(
        h.clone(h.filter(h.get(this.friends, person), (name) => !h.is_empty(name))),
        () => "They",
      );
      let rows;
      const wordsResult = this.words(person);
      if (wordsResult != null) {
        const [rank, tip] = wordsResult;
        rows = rankDialog(rank, tip);
      } else if (wordsResult == null && !this.knownFriend(person)) {
        rows = [
          uiLib.row([uiLib.title("Friendship rank")]),
          uiLib.row([
            uiLib.empty_state(
              "users",
              name === "They" ? "They aren't on your friends list" : `${name} isn't on your friends list`,
              "Ranks show for your friends only.",
            ),
          ]),
        ];
      } else if (wordsResult == null) {
        this.want(person);
        rows = [
          uiLib.row([uiLib.title("Friendship rank")]),
          uiLib.row([uiLib.spinner("Asking Discord when your friendship began. Try again in a moment.")]),
        ];
      }
      uiLib.dialog_about(target, uiLib.tree(rows));
    } else if (input.kind === "widget" && input.slot === "profile.badges" && input.id === "rank") {
      const subject = input.subject;
      const wordsResult = this.words(bare(subject));
      if (wordsResult != null) {
        const [rank, tip] = wordsResult;
        uiLib.dialog_about(subject, uiLib.tree(rankDialog(rank, tip)));
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.drawPage();
      } else if (id === "all") {
        const all = h.collect(h.clone(h.keys(this.friends)));
        all.sort();
        for (const item of h.items(all)) {
          const person = item;
          this.want(person);
        }
        this.drawPage();
      }
    }
  }
}

const plugin = new Ranks();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  member_decorate(request) {
    return plugin.member(h.hydrate(new MemberRequest(), request));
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
