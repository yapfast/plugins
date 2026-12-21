import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  contains_key as containsKey,
  equal as deepEqual,
  filter as filterValue,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  is_none_or as missingOrMatches,
  map as mapValue,
  remove,
} from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  redecorate,
  redecorate_members,
} from "../../kit/index";
import { BadgeLook, MemberBadge } from "../../kit/look";
import { PlaceMark, clear } from "../../kit/rail";
import { person_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const FRESH_MS = 120_000;
export const RETRY_MS = 5_000;
export const KEPT = 2_000;

export function read(entry: Json) {
  const identifier = asString(getField(entry, "id"));
  if (identifier == null) return;
  const id = person_id(identifier);
  const seen = Object.create(null);
  for (const platform of Platform.ALL) {
    const status = asString(getField(entry, "platforms")?.[Platform.withKey(platform) ?? ""]);
    if (status != null) {
      insert(seen, platform, Status.parse(status));
    }
  }
  return [id, seen];
}

export class Rules {
  desktop = false;
  mobile = false;
  web = false;
  console = false;
  by_status = false;

  /** Do not disturb's own colour, `#rrggbb`: Discord's red, unless the theme's is wanted. */
  dnd_colour: string | undefined = undefined;

  /** `both`, `words` or `icons`. */
  style = "Both";
  look = new BadgeLook();
  wants(platform: string) {
    if (platform === "Desktop") return this.desktop;
    if (platform === "Mobile") return this.mobile;
    if (platform === "Web") return this.web;
    if (platform === "Console") return this.console;
  }
  tone(status: string) {
    if (this.by_status) return Status.tone(status);
    return "accent";
  }

  /** The colour of do not disturb's badges when it has one of its own. */
  withColour(status: string) {
    return filterValue(this.dnd_colour, (item) => this.by_status && status === "Dnd");
  }

  /** The platforms that show, with their status. */
  withShown(seen: Record<string, string>) {
    return Object.entries(seen).filter(([platform]) => this.wants(platform));
  }
  /** One author-line badge per platform. */
  authorBadges(seen: Record<string, string>) {
    return this.withShown(seen)
      .slice(0, AuthorBadge.MAX)
      .map(([platform, status]) => {
        const tip = `${Platform.long(platform)} (${Status.word(status)})`;
        const tone = this.tone(status);
        const icon = filterValue(Platform.withIcon(platform), (nextItem) => this.style !== "Words");
        const words = icon != null && this.style === "Icons" ? "" : Platform.word(platform);
        let badge = AuthorBadge.create(words, tone).tip(tip).withLook(this.look);
        const colour = this.withColour(status);
        if (colour != null) {
          badge = badge.withColour(colour);
        }
        if (icon != null) {
          return badge.withIcon(icon);
        } else return badge;
      });
  }

  /** The member list's one badge for everything someone is on. */
  memberMark(seen: Record<string, string>) {
    const shown = this.withShown(seen);
    if (!shown.length) return;
    const best = shown.map(([, status]) => status).reduce((a, b) => (a > b ? a : b));
    const tone = this.tone(best);
    const platform = shown[0][0];
    const icon = shown.length === 1 && this.style !== "Words" ? Platform.withIcon(platform) : undefined;
    const text =
      shown.length > 1
        ? shown.map(([key]) => Platform.short(key)).join(" ")
        : icon != null && this.style === "Icons"
          ? ""
          : Platform.word(platform);
    let badge = MemberBadge.create(text, tone).withLook(this.look);
    const colour = this.withColour(best);
    if (colour != null) {
      badge = badge.withColour(colour);
    }
    return icon != null ? badge.withIcon(icon) : badge;
  }
  memberBadge(seen: Record<string, string>) {
    return this.memberMark(seen)?.intoAnswer();
  }

  /** The tooltip of the member list's and friends page's badge: one line per platform. */
  withTooltip(seen: Record<string, string>) {
    return this.withShown(seen)
      .map(([platform, status]) => `${Platform.long(platform)} (${Status.word(status)})`)
      .join("\n");
  }
}
const host = new Host();

/** By person: when it was asked and what Yapfast said. */
let currentSeen: Record<string, [number, Record<string, string>]> = Object.create(null);

/** When each person was last asked, so a draw of a hundred rows asks once each. */
let asked: Record<string, number> = Object.create(null);

/** Friends marked on the friends page. */
let friends: string[] = [];
let started = false;

function readRules() {
  const style = host.string("style");
  return Object.assign(new Rules(), {
    desktop: host.boolean("show_desktop"),
    mobile: host.boolean("show_mobile"),
    web: host.boolean("show_web"),
    console: host.boolean("show_console"),
    by_status: host.boolean("by_status"),
    dnd_colour: !host.boolean("dnd_follow_theme") ? ui.hex_colour(host.string("dnd_colour")) : undefined,
    style: style === "words" ? "Words" : style === "icons" ? "Icons" : "Both",
    look: BadgeLook.parse(host.string("look")) ?? "Tint",
  });
}

/** Asks where `people` are signed in, unless they were asked a moment ago. */
function ask(people: string[], tag: string) {
  const now = appNowMs();
  const wanted = people
    .filter((id) => missingOrMatches(getField(asked, id), (at) => Math.max(0, now - at) >= RETRY_MS))
    .map(asString)
    .slice(0, 200);
  if (wanted.length === 0) return;
  for (const id of wanted) {
    insert(asked, id, now);
  }
  if (Object.keys(asked).length > KEPT * 2) {
    asked = Object.create(null);
  }
  const answer = host.ask(
    "people.platforms",
    {
      people: wanted,
    },
    tag,
  );
  if (answer != null) {
    arrived(answer);
  }
}

/** Keeps an answer; whether anything changed that a surface shows. */
function arrived(answer: Answer) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return false;
  const list = answer.ok;
  const now = appNowMs();
  let changed = false;
  for (const entry of list) {
    const readValue = read(entry);
    if (readValue == null) continue;
    const [id, seen] = readValue;
    if (Object.keys(currentSeen).length >= KEPT) {
      currentSeen = Object.create(null);
    }
    changed =
      missingOrMatches(insert(currentSeen, id, [now, seen]), (nextItem) => {
        const before = nextItem[1];
        return !deepEqual(before, seen);
      }) || changed;
  }
  return changed;
}

/** Where `id` is signed in, asking again when it is stale. */
function lookup(id: string) {
  const now = appNowMs();
  const stale = missingOrMatches(getField(currentSeen, id), (item) => {
    const at = item[0];
    return Math.max(0, now - at) >= FRESH_MS;
  });
  if (stale) {
    ask([id], "platforms");
  }
  return mapValue(getField(currentSeen, id), (item) => {
    const seen = item[1];
    return seen;
  });
}

/** The friends page's marks: every friend with a client shown gets a badge, the others lose theirs. */
function markFriends() {
  const rules = readRules();
  const on = host.boolean("friends");
  for (const id of friends) {
    const seen = currentSeen[id]?.[1] ?? {};
    const badge = filterValue(rules.memberMark(seen), (nextItem) => on);
    if (badge != null) {
      PlaceMark.friend(id).badge(badge).withTooltip(rules.withTooltip(seen)).send();
    } else {
      clear("Friend", id).done();
    }
  }
}

function loadFriends() {
  if (host.boolean("friends")) {
    host.ask("people.friends", {}, "friends");
  } else {
    markFriends();
  }
}

function redraw() {
  redecorate();
  redecorate_members();
}

function member(request: MemberRequest) {
  if (!host.boolean("list") || (request.bot && !host.boolean("show_bots"))) return;
  const id = person_id(request.member);
  const seen = lookup(id);
  if (seen == null) return;
  return readRules().memberBadge(seen);
}

function decorate(request: DecorateRequest) {
  if (!host.boolean("messages")) return;
  const id = person_id(request.author);
  const seen = lookup(id);
  if (seen == null) return;
  return Decoration.author(readRules().authorBadges(seen)).intoAnswer();
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  if (!started) {
    started = true;
    loadFriends();
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let changed = answers.touched();
  for (const [tag, answer] of answers.replies) {
    const replyTag = asString(tag);
    if (replyTag === "friends") {
      if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
        const list = answer.ok;
        const ids = list
          .map((friend) => asString(getField(friend, "id")))
          .filter((value) => value != null)
          .map((id) => person_id(id))
          .slice(0, 200);
        friends = [...new Set(ids)];
        ask(ids, "platforms");
        changed = true;
      }
    } else {
      changed = arrived(answer) || changed;
    }
  }
  if (answers.settings.some((key) => key === "friends")) {
    loadFriends();
  }
  if (changed) {
    markFriends();
    redraw();
  }
}

function handleEvent(event: Event) {
  if (event.kind !== "presence") return;
  const person = asString(getField(event.payload, "person"));
  if (person != null) {
    const nextPerson = person_id(person);
    if (containsKey(currentSeen, nextPerson) || friends.includes(nextPerson)) {
      remove(asked, nextPerson);
      ask([nextPerson], "platforms");
    }
  }
}

export class Platform {
  static ALL = ["Desktop", "Mobile", "Web", "Console"];
  static withKey(kind: string) {
    if (kind === "Desktop") return "desktop";
    if (kind === "Mobile") return "mobile";
    if (kind === "Web") return "web";
    if (kind === "Console") return "embedded";
  }
  static word(kind: string) {
    if (kind === "Desktop") return "Desktop";
    if (kind === "Mobile") return "Mobile";
    if (kind === "Web") return "Web";
    if (kind === "Console") return "Console";
  }

  /** The short word on a member badge that names several. */
  static short(kind: string) {
    if (kind === "Desktop") return "PC";
    if (kind === "Mobile") return "Mob";
    if (kind === "Web") return "Web";
    if (kind === "Console") return "Con";
  }

  /** The tooltip's name for it, as the original's tooltips say. */
  static long(kind: string) {
    if (kind === "Console") return "Embedded (Console or Game)";
    return Platform.word(kind);
  }

  /** One of Yapfast's icons, where it has one. */
  static withIcon(kind: string) {
    if (kind === "Web") return "globe";
    if (kind === "Console") return "gamepad";
  }
  static setting(kind: string) {
    if (kind === "Desktop") return "show_desktop";
    if (kind === "Mobile") return "show_mobile";
    if (kind === "Web") return "show_web";
    if (kind === "Console") return "show_console";
  }
}

export class Status {
  static parse(word: string) {
    if (word === "idle") return "Idle";
    if (word === "dnd") return "Dnd";
    return "Online";
  }
  static word(kind: string) {
    if (kind === "Online") return "online";
    if (kind === "Idle") return "idle";
    if (kind === "Dnd") return "do not disturb";
  }

  /** A tone a plugin may lend an author badge or a mark: green, yellow and, for do not disturb, the accent (red is Yapfast's own: do not disturb gets its colour setting's red instead, unless the theme's is wanted). */
  static tone(kind: string) {
    if (kind === "Online") return "success";
    if (kind === "Idle") return "warning";
    if (kind === "Dnd") return "accent";
  }
}

register({
  member_decorate(request) {
    return member(hydrate(new MemberRequest(), request));
  },
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
