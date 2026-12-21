import { post, register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  as_u64 as asUnsigned,
  equal,
  format,
  get as getField,
  hydrate,
  insert,
  is_empty as isEmpty,
  items,
  len as lengthOf,
  log_warn as logWarn,
  parse as parseInteger,
  push_back as pushBack,
  remove,
  retain,
  strip_prefix as stripPrefix,
  timers_every as timersEvery,
} from "../../kit/helpers";
import { Clock, Host, getStored, putStored, settingField, settingRows } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  ProfileOpen,
  redecorate,
} from "../../kit/index";
import { person_id as personId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const DAY_MS = 86_400_000.0;
export const SPACING_MS = 1500;

/** The ranks a list setting's rows name, lowest first; a row without a name is left out. */
export function ranks(rows: Record<string, unknown>[]) {
  const result: Rank[] = [];
  for (const row of rows) {
    const name = settingField(row, "name").trim();
    if (!name) continue;
    const days = typeof row.days === "number" ? row.days : parseInteger(settingField(row, "days").trim());
    result.push({
      name,
      days: Math.max(days ?? 0, 0),
      description: settingField(row, "description"),
      mark: settingField(row, "mark").trim(),
    });
  }
  return result.sort((a, b) => a.days - b.days);
}

/** The rank of a friendship `days` long: the highest whose days it reached. */
export function rankOf(nextRanks: Rank[], days: number) {
  for (let i = nextRanks.length - 1; i >= 0; i--) if (nextRanks[i].days <= days) return nextRanks[i];
}

/** `12 days`, `3 months`, `1 year and 2 months`. */
export function length(days: number) {
  const nextDays = Math.floor(Math.max(days, 0.0));
  const plural = (n: number, word: string) => {
    if (n === 1) return `1 ${word}`;
    return `${n} ${word}s`;
  };
  if (nextDays < 31) return plural(nextDays, "day");
  const months = Math.floor((nextDays + 1) / 30.4375);
  if (months < 12) return plural(months, "month");
  const [years, nextMonths] = [Math.trunc(months / 12), months % 12];
  if (nextMonths === 0) return plural(years, "year");
  return `${plural(years, "year")} and ${plural(nextMonths, "month")}`;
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

/** The original's picture of a rank with one of its names, packed with the plugin (`assets/ranks`). */
export function picture(rank: Rank) {
  const name = rank.name.trim().toLowerCase();
  return ["sprout", "blooming", "burning", "fighter", "star", "royal", "besties"].includes(name)
    ? `asset:assets/ranks/${name}.png`
    : undefined;
}

/** The original's rank dialog: the rank's picture and name, then its words. */
export function rankDialog(rank: Rank, tip: string) {
  const nextPicture = picture(rank);
  const title = nextPicture ? rank.name : label(rank, "mark_name");
  const words = rank.description.length === 0 ? tip : rank.description;
  const body = [];
  {
    if (nextPicture != null) {
      const icon = ui.image(nextPicture, "rank icon");
      icon.width = 22;
      icon.height = 22;
      body.push(icon);
    }
  }
  body.push(ui.text(words));
  return [ui.row([ui.title(title)]), ui.row(body)];
}

/** A rank as a badge says it: the mark, the name, or both. */
export function label(rank: Rank, style: string) {
  if (style === "mark" && rank.mark.length !== 0) return rank.mark;
  if (style === "name") return rank.name;
  if (rank.mark.length === 0) return rank.name;
  return `${rank.mark} ${rank.name}`;
}

export function bare(person: string) {
  return personId(person);
}

export type Rank = {
  name: string;
  days: number;
  description: string;
  mark: string;
};

const host = new Host();
let started = false;
/** Friends, by bare id, and their names. */
let currentFriends: Record<string, string> = Object.create(null);
let friendsAt = 0;
/** The time, read outside the 16 ms calls (decorations, member badges). */
const clock = new Clock();
/** When each friendship began, by bare id. */
let currentSince: Record<string, number> = Object.create(null);
let queue: string[] = [];
let asking: string | undefined;
let resting = false;
/** The people whose profiles opened lately (a badge is drawn for each): the bare id, and the person as the event named them. */
const currentShown: [string, string][] = [];

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  clock.read();
  timersEvery(60_000, "clock");
  currentSince = getStored(host, "since") ?? Object.create(null);
  refreshFriends();
  ui.clear_slot("profile.badges");
  drawPage();
}

function configuredRanks() {
  return ranks(settingRows(host, "ranks"));
}

function refreshFriends() {
  friendsAt = clock.last();
  const answer = host.ask("people.friends", {}, "friends");
  if (answer != null) {
    handleReply("friends", answer);
  }
}
/** The friendship's days and rank, when it's known. */
function standing(person: string) {
  const since = currentSince[person];
  if (since == null) return;
  const days = Math.trunc(Math.max(0, clock.last() - since) / DAY_MS);
  const rank = rankOf(configuredRanks(), days);
  if (rank) return [days, rank, since] as const;
}

function rankDetails(person: string) {
  const details = standing(person);
  if (details == null) return;
  const days = details[0];
  const rank = details[1];
  const since = details[2];
  let tip = `${rank.name}: friends for ${length(days)} (since ${date(since)})`;
  if (!isEmpty(rank.description)) {
    tip += `. ${rank.description}`;
  }
  return [rank, tip] as const;
}
/** Asks when a friendship began, unless it's known or already asked. */
function want(person: string) {
  if (Object.hasOwn(currentSince, person) || asking === person || queue.some((queued) => queued === person))
    return;
  pushBack(queue, person);
  pump();
}

function pump() {
  if (asking != null || resting) return;
  const person = queue.shift();
  if (person == null) return;
  asking = person;
  const tag = `since:${person}`;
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
      currentFriends = Object.create(null);
      for (const friend of friends) {
        const id = asString(getField(friend, "id"));
        if (id != null) currentFriends[bare(id)] = asString(getField(friend, "name")) ?? "";
      }
      let learned = false;
      for (const friend of items(friends)) {
        const entry = [asString(friend?.id), asUnsigned(friend?.since)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, since] = entry;
          if (!equal(insert(currentSince, bare(id), since), since)) {
            learned = true;
          }
        }
      }
      if (learned) {
        putStored(host, "since", currentSince);
      }
      const before = Object.keys(currentSince).length;
      retain(currentSince, (person, item) => Object.hasOwn(currentFriends, person));
      if (Object.keys(currentSince).length !== before) {
        putStored(host, "since", currentSince);
      }
      if (host.boolean("lookup_all")) {
        const all = Object.keys(currentFriends);
        all.sort();
        for (const person of all) {
          want(person);
        }
      }
      redecorate();
    } else {
      logWarn(`the friends list didn't come: ${format(answer, "?")}`);
    }
    drawPage();
    return;
  }
  const person = stripPrefix(tag, "since:");
  if (person == null) return;
  if (asking === person) {
    asking = undefined;
  }
  if (answer !== "unsupported" && "ok" in answer) {
    const profile = answer.ok;
    const since = asUnsigned(getField(profile, "friend_since_ms"));
    if (since != null) {
      insert(currentSince, person, since);
      putStored(host, "since", currentSince);
      redecorate();
      if (
        currentShown.some((item) => {
          const shown = item[0];
          return shown === person;
        })
      ) {
        drawBadges();
      }
    }
  } else if (answer === "unsupported") {
    queue = [];
    logWarn("people.profile is unsupported here; ranks need it");
    return;
  } else {
    logWarn(`couldn't read when a friendship began: ${format(answer, "?")}`);
  }
  if (queue.length !== 0) {
    resting = true;
    post("timers.after", {
      interval_ms: SPACING_MS,
      tag: "next",
    });
  }
  drawPage();
}
/** The badge of each profile that opened lately, drawn for that person alone: their rank and how long you've been friends; nothing for anyone who isn't a friend. */
function drawBadges() {
  if (!host.boolean("profile")) {
    ui.clear_slot("profile.badges");
    return;
  }
  for (const [person, named] of currentShown) {
    if (!Object.hasOwn(currentFriends, person)) {
      ui.clear_slot_for("profile.badges", named);
      continue;
    }
    const name = (currentFriends[person] || undefined) ?? "them";
    let row;
    const description = rankDetails(person);
    if (description != null) {
      const rank = description[0];
      const src = picture(rank);
      if (src != null) {
        const icon = ui.tip(ui.image(src, rank.name), rank.name);
        icon.id = "rank";
        icon.width = 22;
        icon.height = 22;
        icon.round = true;
        row = ui.row([icon]);
      } else {
        row = ui.row([ui.tip(ui.badge(label(rank, "mark_name"), "accent"), rank.name)]);
      }
    } else {
      row = ui.row([ui.spinner(`Asking when you and ${name} became friends`)]);
    }
    ui.set_slot_for("profile.badges", named, ui.tree([row]));
  }
}
/** A profile opened: its badge is drawn for that person, and when the friendship began is looked up if the friends list didn't say. */
function profileOpened(named: string) {
  const person = bare(named);
  retain(currentShown, (item) => {
    const shown = item[0];
    return shown !== person;
  });
  currentShown.push([person, named]);
  if (currentShown.length > 4) {
    remove(currentShown, 0);
  }
  if (knownFriend(person)) {
    want(person);
  }
  drawBadges();
}

function drawPage() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const nextRanks = configuredRanks();
  const counts = Array.from(
    {
      length: lengthOf(nextRanks),
    },
    () => 0,
  );
  const now = clock.read();
  for (const since of Object.values(currentSince)) {
    const days = Math.trunc(Math.max(0, now - since) / DAY_MS);
    for (let index = nextRanks.length - 1; index >= 0; index--) {
      if (days < nextRanks[index].days) continue;
      counts[index]++;
      break;
    }
  }
  const unknown = Object.keys(currentFriends).filter((person) => !Object.hasOwn(currentSince, person)).length;
  const rows = [
    ui.row([
      ui.muted(
        "A badge on your friends for how long you've been friends: after their name on messages, in the member list and on their profile.",
      ),
    ]),
    ui.row([ui.caption("Where it shows")]),
    form(["chat", "members", "members_style", "profile", "style"]),
    form(["ranks"]),
    ui.row([ui.caption(`Your friends · ${Object.keys(currentFriends).length}`)]),
    ui.row([
      ui.muted(
        `${Object.keys(currentFriends).length} friends, ${Object.keys(currentFriends).length - unknown} of them with a date.`,
      ),
    ]),
  ];
  for (const [index, rank] of nextRanks.entries()) {
    const count = counts[index];
    const from = rank.days <= 0.0 ? "From the first day" : `From ${length(rank.days)}`;
    const friends = count === 1 ? "1 friend" : `${count} friends`;
    rows.push(ui.row([ui.list_row("", label(rank, "mark_name"), from, false, [ui.badge(friends, "muted")])]));
  }
  if (unknown > 0) {
    rows.push(
      ui.row([
        ui.setting(
          `${unknown} friends with no date`,
          `The friends list gives most dates. A friend it has none for is looked up when they first show on screen, one every ${format(SPACING_MS / 1000.0, ".1")} seconds, and kept.`,
          ui.small(ui.secondary("all", "Look up now")),
        ),
      ]),
    );
  }
  rows.push(...ui.group("Looking up", [form(["lookup_all"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function knownFriend(person: string) {
  if (Object.hasOwn(currentFriends, person)) return true;
  if (Math.max(0, clock.last() - friendsAt) > 600_000) {
    refreshFriends();
  }
  return Object.hasOwn(currentFriends, person);
}

function decorate(request: DecorateRequest) {
  start();
  const chat = host.string("chat");
  if (chat === "off" || request.own) return;
  const person = bare(request.author);
  if (!knownFriend(person)) return;
  if (chat === "friend")
    return Decoration.author([AuthorBadge.create("Friend", "success").tip("Friend")]).intoAnswer();
  const description = rankDetails(person);
  if (description != null) {
    const [rank, tip] = description;
    return Decoration.author([
      AuthorBadge.create(label(rank, host.string("style")), "accent").tip(tip),
    ]).intoAnswer();
  } else {
    want(person);
    return;
  }
}

function member(request: MemberRequest) {
  start();
  if (!host.boolean("members") || request.own) return;
  const person = bare(request.member);
  if (!knownFriend(person)) return;
  const description = rankDetails(person);
  if (description != null) {
    const rank = description[0];
    return {
      text: ui.clip(label(rank, host.string("members_style")), 16),
      tone: "accent",
    };
  } else {
    want(person);
    return;
  }
}

function handleResults(ctx: Batch) {
  start();
  clock.read();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    redecorate();
    drawBadges();
    drawPage();
    if (answers.settings.some((key) => key === "lookup_all") && host.boolean("lookup_all")) {
      refreshFriends();
    }
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  start();
  const opened = ProfileOpen.of(event);
  if (opened != null) {
    profileOpened(opened.person);
  }
}

function handleTimer(tag: string) {
  start();
  clock.read();
  if (tag === "next") {
    resting = false;
    pump();
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  member_decorate(request) {
    return member(hydrate(new MemberRequest(), request));
  },
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "menu" && input.action === "rank") {
      const target = input.target;
      const person = bare(target);
      const name = (currentFriends[person] || undefined) ?? "They";
      let rows;
      const description = rankDetails(person);
      if (description != null) {
        const [rank, tip] = description;
        rows = rankDialog(rank, tip);
      } else if (description == null && !knownFriend(person)) {
        rows = [
          ui.row([ui.title("Friendship rank")]),
          ui.row([
            ui.empty_state(
              "users",
              name === "They" ? "They aren't on your friends list" : `${name} isn't on your friends list`,
              "Ranks show for your friends only.",
            ),
          ]),
        ];
      } else if (description == null) {
        want(person);
        rows = [
          ui.row([ui.title("Friendship rank")]),
          ui.row([ui.spinner("Asking Discord when your friendship began. Try again in a moment.")]),
        ];
      }
      if (rows) ui.dialog_about(target, ui.tree(rows));
    } else if (input.kind === "widget" && input.slot === "profile.badges" && input.id === "rank") {
      const subject = input.subject;
      const description = rankDetails(bare(subject));
      if (description != null) {
        const [rank, tip] = description;
        ui.dialog_about(subject, ui.tree(rankDialog(rank, tip)));
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        drawPage();
      } else if (id === "all") {
        const all = Object.keys(currentFriends);
        all.sort();
        for (const person of all) {
          want(person);
        }
        drawPage();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
