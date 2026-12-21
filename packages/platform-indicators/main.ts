import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { asString, equal as deepEqual, getField, hasField, hydrate, setField } from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  redecorate,
  redecorateMembers,
} from "../../kit/index";
import { BadgeLook, MemberBadge } from "../../kit/look";
import { PlaceMark, clear } from "../../kit/rail";
import { personId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const FRESH_MS = 120_000;
export const RETRY_MS = 5_000;
export const KEPT = 2_000;
export function read(entry: Json) {
  const identifier = asString(getField(entry, "id"));
  if (identifier == null) return;
  const id = personId(identifier);
  const seen = Object.create(null);
  for (const platform of Platform.ALL) {
    const status = asString(getField(entry, "platforms")?.[Platform.withKey(platform) ?? ""]);
    if (status != null) {
      setField(seen, platform, Status.parse(status));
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
  look = "Tint";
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
    return this.dnd_colour != null && this.by_status && status === "Dnd" ? this.dnd_colour : undefined;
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
        const matchedNextItem = Platform.withIcon(platform);
        const icon = matchedNextItem != null && this.style !== "Words" ? matchedNextItem : undefined;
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
    return this.memberMark(seen)?.toAnswer();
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
    dnd_colour: !host.boolean("dnd_follow_theme") ? ui.hexColour(host.string("dnd_colour")) : undefined,
    style: style === "words" ? "Words" : style === "icons" ? "Icons" : "Both",
    look: BadgeLook.parse(host.string("look")) ?? "Tint",
  });
}

/** Asks where `people` are signed in, unless they were asked a moment ago. */
function ask(people: string[], tag: string) {
  const now = appNowMs();
  const wanted = people
    .filter((id) => {
      const matchedAt = getField(asked, id);
      return matchedAt == null || Math.max(0, now - matchedAt) >= RETRY_MS;
    })
    .map(asString)
    .slice(0, 200);
  if (wanted.length === 0) return;
  for (const id of wanted) {
    setField(asked, id, now);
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
    const matchedNextItem2 = setField(currentSeen, id, [now, seen]);
    changed = matchedNextItem2 == null || !deepEqual(matchedNextItem2[1], seen) || changed;
  }
  return changed;
}

/** Where `id` is signed in, asking again when it is stale. */
function lookup(id: string) {
  const now = appNowMs();
  const matchedValue = getField(currentSeen, id);
  const stale = matchedValue == null || Math.max(0, now - matchedValue[0]) >= FRESH_MS;
  if (stale) {
    ask([id], "platforms");
  }
  return getField(currentSeen, id)?.[1];
}

/** The friends page's marks: every friend with a client shown gets a badge, the others lose theirs. */
function markFriends() {
  const rules = readRules();
  const on = host.boolean("friends");
  for (const id of friends) {
    const seen = currentSeen[id]?.[1] ?? {};
    const matchedNextItem3 = rules.memberMark(seen);
    const badge = matchedNextItem3 != null && on ? matchedNextItem3 : undefined;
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
  redecorateMembers();
}
function member(request: MemberRequest) {
  if (!host.boolean("list") || (request.bot && !host.boolean("show_bots"))) return;
  const id = personId(request.member);
  const seen = lookup(id);
  if (seen == null) return;
  return readRules().memberBadge(seen);
}
function decorate(request: DecorateRequest) {
  if (!host.boolean("messages")) return;
  const id = personId(request.author);
  const seen = lookup(id);
  if (seen == null) return;
  return Decoration.author(readRules().authorBadges(seen)).toAnswer();
}
function activate(): undefined {
  host.load(manifest);
  host.readAll();
  if (!started) {
    started = true;
    loadFriends();
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let changed = answers.touched();
  for (const [tag, answer] of answers.replies) {
    const replyTag = tag;
    if (replyTag === "friends") {
      if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
        const list = answer.ok;
        const ids = list
          .map((friend) => asString(getField(friend, "id")))
          .filter((value) => value != null)
          .map((id) => personId(id))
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
    const nextPerson = personId(person);
    if (Object.hasOwn(currentSeen, nextPerson) || friends.includes(nextPerson)) {
      delete asked[nextPerson];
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
    return kind;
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
    return "accent";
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
