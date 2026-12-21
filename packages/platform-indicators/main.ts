import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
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
import * as railLib from "../../kit/rail";
import { person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const FRESH_MS = 120_000;
export const RETRY_MS = 5_000;
export const KEPT = 2_000;

export function read(entry: Json) {
  try {
    const id = person_id(h.requireValue(h.as_str(h.get(entry, "id"))));
    const seen = Object.create(null);
    for (const platform of Platform.ALL) {
      const status = h.as_str(h.get(entry, "platforms")?.[Platform.withKey(platform) ?? ""]);
      if (status != null) {
        h.insert(seen, platform, Status.parse(status));
      }
    }
    return [id, seen];
  } catch (error) {
    return h.propagate(error);
  }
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
    return h.filter(this.dnd_colour, (item) => this.by_status && status === "Dnd");
  }

  /** The platforms that show, with their status. */
  withShown(seen: any) {
    return h.collect(
      h.map(
        h.filter(h.iter(seen), (item) => {
          const platform = item[0];
          return this.wants(platform);
        }),
        (item) => {
          const [p, s] = item;
          return [p, s];
        },
      ),
    );
  }

  /** One author-line badge per platform. */
  authorBadges(seen: any) {
    return h.collect(
      h.map(h.iter(this.withShown(seen)).take(AuthorBadge.MAX), (item) => {
        const [platform, status] = item;
        const tip = `${Platform.long(platform)} (${Status.word(status)})`;
        const tone = this.tone(status);
        const icon = h.filter(Platform.withIcon(platform), (nextItem) => this.style !== "Words");
        const words = icon != null && this.style === "Icons" ? "" : Platform.word(platform);
        let badge = AuthorBadge.create(words, tone).tip(tip).withLook(this.look);
        const colour = this.withColour(status);
        if (colour != null) {
          badge = badge.withColour(colour);
        }
        if (icon != null) {
          return badge.withIcon(icon);
        } else return badge;
      }),
    );
  }

  /** The member list's one badge for everything someone is on. */
  memberMark(seen: any) {
    try {
      const shown = this.withShown(seen);
      const best = h.requireValue(h.max(h.map(h.iter(shown), (item) => item[1])));
      const tone = this.tone(best);
      const result = (() => {
        if (shown.length === 1) {
          const platform = shown[0][0];
          const icon = h.filter(Platform.withIcon(platform), (item) => this.style !== "Words");
          const words = icon != null && this.style === "Icons" ? "" : Platform.word(platform);
          return [words, icon];
        } else {
          return [
            shown
              .map((item) => {
                const platform = item[0];
                return Platform.short(platform);
              })
              .join(" "),
            undefined,
          ];
        }
      })();
      const [text, icon] = result;
      let badge = MemberBadge.create(text, tone).withLook(this.look);
      const colour = this.withColour(best);
      if (colour != null) {
        badge = badge.withColour(colour);
      }
      return (() => {
        if (icon != null) {
          return badge.withIcon(icon);
        } else return badge;
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }

  memberBadge(seen: any) {
    try {
      return h.requireValue(this.memberMark(seen)).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The tooltip of the member list's and friends page's badge: one line per platform. */
  withTooltip(seen: any) {
    return this.withShown(seen)
      .map((item) => {
        const [platform, status] = item;
        return `${Platform.long(platform)} (${Status.word(status)})`;
      })
      .join("\n");
  }
}

export class Indicators {
  host = new Host();

  /** By person: when it was asked and what Yapfast said. */
  seen: Record<string, [number, any]> = Object.create(null);

  /** When each person was last asked, so a draw of a hundred rows asks once each. */
  asked: Record<string, number> = Object.create(null);

  /** Friends marked on the friends page. */
  friends: string[] = [];
  started = false;

  rules() {
    return Object.assign(new Rules(), {
      desktop: this.host.boolean("show_desktop"),
      mobile: this.host.boolean("show_mobile"),
      web: this.host.boolean("show_web"),
      console: this.host.boolean("show_console"),
      by_status: this.host.boolean("by_status"),
      dnd_colour: !this.host.boolean("dnd_follow_theme")
        ? uiLib.hex_colour(this.host.string("dnd_colour"))
        : undefined,
      style: (() => {
        const asStrResult = this.host.string("style");
        if (asStrResult === "words") return "Words";
        if (asStrResult === "icons") return "Icons";
        return "Both";
      })(),
      look: BadgeLook.parse(this.host.string("look")) ?? "Tint",
    });
  }

  /** Asks where `people` are signed in, unless they were asked a moment ago. */
  ask(people: string[], tag: string) {
    const now = appNowMs();
    const wanted = h.collect(
      h
        .map(
          h.filter(h.iter(people), (id) =>
            h.is_none_or(h.get(this.asked, id), (at) => h.saturating_sub(now, at) >= RETRY_MS),
          ),
          h.as_str,
        )
        .take(200),
    );
    if (wanted.length === 0) return;
    for (const item of wanted) {
      const id = item;
      h.insert(this.asked, id, now);
    }
    if (h.len(this.asked) > KEPT * 2) {
      this.asked = h.clear(this.asked);
    }
    const answer = this.host.ask(
      "people.platforms",
      {
        people: wanted,
      },
      tag,
    );
    if (answer != null) {
      this.arrived(answer);
    }
  }

  /** Keeps an answer; whether anything changed that a surface shows. */
  arrived(answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return false;
    const list = answer.ok;
    const now = appNowMs();
    let changed = false;
    for (const entry of list) {
      const readResult = read(entry);
      if (readResult == null) continue;
      const [id, seen] = readResult;
      if (h.len(this.seen) >= KEPT) {
        this.seen = h.clear(this.seen);
      }
      changed =
        h.is_none_or(h.insert(this.seen, id, [now, h.clone(seen)]), (nextItem) => {
          const before = nextItem[1];
          return !h.equal(before, seen);
        }) || changed;
    }
    return changed;
  }

  /** Where `id` is signed in, asking again when it is stale. */
  lookup(id: string) {
    const now = appNowMs();
    const stale = h.is_none_or(h.get(this.seen, id), (item) => {
      const at = item[0];
      return h.saturating_sub(now, at) >= FRESH_MS;
    });
    if (stale) {
      this.ask([id], "platforms");
    }
    return h.map(h.get(this.seen, id), (item) => {
      const seen = item[1];
      return h.clone(seen);
    });
  }

  /** The friends page's marks: every friend with a client shown gets a badge, the others lose theirs. */
  markFriends() {
    const rules = this.rules();
    const on = this.host.boolean("friends");
    for (const id of h.items(h.clone(this.friends))) {
      const seen =
        h.map(h.get(this.seen, id), (nextItem) => {
          const seen = nextItem[1];
          return h.clone(seen);
        }) ?? "";
      const filterResult = h.filter(rules.memberMark(seen), (nextItem) => on);
      if (filterResult != null) {
        const badge = filterResult;
        railLib.PlaceMark.friend(id).badge(badge).withTooltip(rules.withTooltip(seen)).send();
      } else {
        railLib.clear("Friend", id).done();
      }
    }
  }

  loadFriends() {
    if (this.host.boolean("friends")) {
      this.host.ask("people.friends", {}, "friends");
    } else {
      this.markFriends();
    }
  }

  redraw() {
    redecorate();
    redecorate_members();
  }

  member(request: MemberRequest) {
    try {
      if (!this.host.boolean("list") || (request.bot && !this.host.boolean("show_bots"))) return;
      const id = person_id(request.member);
      const seen = h.requireValue(this.lookup(id));
      return this.rules().memberBadge(seen);
    } catch (error) {
      return h.propagate(error);
    }
  }

  decorate(request: DecorateRequest) {
    try {
      if (!this.host.boolean("messages")) return;
      const id = person_id(request.author);
      const seen = h.requireValue(this.lookup(id));
      return Decoration.author(this.rules().authorBadges(seen)).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    if (!this.started) {
      this.started = true;
      this.loadFriends();
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "friends") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const list = answer.ok;
          const ids = h.collect(
            h
              .map(
                h.filter_map(h.iter(list), (friend) => h.as_str(h.get(friend, "id"))),
                (id) => person_id(id),
              )
              .take(200),
          );
          this.friends = h.unique(h.clone(h.iter(ids)));
          this.ask(ids, "platforms");
          changed = true;
        }
      } else {
        changed = this.arrived(answer) || changed;
      }
    }
    if (answers.settings.some((key) => key === "friends")) {
      this.loadFriends();
    }
    if (changed) {
      this.markFriends();
      this.redraw();
    }
  }

  handleEvent(event: Event) {
    let entry;
    let person;
    if (
      event.kind === "presence" &&
      ((entry = h.as_str(h.get(event.payload, "person"))), entry != null) &&
      ((person = entry), true)
    ) {
      const nextPerson = person_id(person);
      if (h.contains_key(this.seen, nextPerson) || h.contains(this.friends, nextPerson)) {
        h.remove(this.asked, nextPerson);
        this.ask([nextPerson], "platforms");
      }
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

const plugin = new Indicators();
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
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
