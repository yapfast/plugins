import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const FRESH_MS = 120_000;
export const RETRY_MS = 5_000;
export const KEPT = 2_000;
export function read(entry) {
  try {
    let id = textLib.person_id(h.requireValue(h.as_str(entry?.["id"])));
    let seen = Object.create(null);
    for (const item1 of h.items(Platform.ALL)) {
      let platform = item1;
      {
        let status = h.as_str(entry?.["platforms"]?.[Platform.prototype.$key.call(platform)]);
        if (status != null) {
          h.insert(seen, platform, Status.parse(status));
        }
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
  dnd_colour = undefined;
  style = "Both";
  look = new lookLib.BadgeLook();
  $wants(platform) {
    const value3 = platform;
    if (value3 === "Desktop") {
      return this.desktop;
    } else if (value3 === "Mobile") {
      return this.mobile;
    } else if (value3 === "Web") {
      return this.web;
    } else if (value3 === "Console") {
      return this.console;
    }
  }
  $tone(status) {
    if (this.by_status) {
      return Status.prototype.$tone.call(status);
    } else {
      return "accent";
    }
  }
  $colour(status) {
    return h.filter(this.dnd_colour, (arg4) => this.by_status && h.equal(status, "Dnd"));
  }
  $shown(seen) {
    return h.collect(
      h.map(
        h.filter(h.iter(seen), (arg6) => {
          let platform = arg6[0];
          return this.$wants(platform);
        }),
        (arg5) => {
          let p = arg5[0];
          let s = arg5[1];
          return [p, s];
        },
      ),
    );
  }
  $author_badges(seen) {
    return h.collect(
      h.map(h.iter(this.$shown(seen)).take(indexLib.AuthorBadge.MAX), (arg7) => {
        let platform = arg7[0];
        let status = arg7[1];
        let tip = `${Platform.prototype.$long.call(platform)} (${Status.prototype.$word.call(status)})`;
        let tone = this.$tone(status);
        let icon = h.filter(Platform.prototype.$icon.call(platform), (arg8) => !h.equal(this.style, "Words"));
        let words9;
        if (icon != null && h.equal(this.style, "Icons")) {
          words9 = "";
        } else {
          words9 = Platform.prototype.$word.call(platform);
        }

        let badge = indexLib.AuthorBadge.new_(words9, tone).$tip(tip).$look(this.look);
        {
          let value10;
          let colour;
          if (((value10 = this.$colour(status)), value10 != null) && ((colour = value10), true)) {
            badge = badge.$colour(colour);
          }
        }
        {
          const value11 = icon;
          if (value11 != null) {
            let icon12 = value11;
            return badge.$icon(icon12);
          } else if (value11 == null) {
            return badge;
          }
        }
      }),
    );
  }
  $member_mark(seen) {
    try {
      let shown = this.$shown(seen);
      let best = h.requireValue(
        h.max(
          h.map(h.iter(shown), (arg13) => {
            let status = arg13[1];
            return status;
          }),
        ),
      );
      let tone = this.$tone(best);
      let value18 = (() => {
        let value14;
        let platform;
        if (((value14 = shown), value14.length === 1) && ((platform = value14[0][0]), true)) {
          let icon = h.filter(
            Platform.prototype.$icon.call(platform),
            (arg15) => !h.equal(this.style, "Words"),
          );
          let words16;
          if (icon != null && h.equal(this.style, "Icons")) {
            words16 = "";
          } else {
            words16 = Platform.prototype.$word.call(platform);
          }

          return [words16, icon];
        } else {
          return [
            h
              .collect(
                h.map(h.iter(shown), (arg17) => {
                  let platform = arg17[0];
                  return Platform.prototype.$short.call(platform);
                }),
              )
              .join(" "),
            undefined,
          ];
        }
      })();
      let text = value18[0];
      let icon = value18[1];
      let badge = lookLib.MemberBadge.new_(text, tone).$look(this.look);
      {
        let value19;
        let colour;
        if (((value19 = this.$colour(best)), value19 != null) && ((colour = value19), true)) {
          badge = badge.$colour(colour);
        }
      }
      return (() => {
        const value20 = icon;
        if (value20 != null) {
          let icon21 = value20;
          return badge.$icon(icon21);
        } else if (value20 == null) {
          return badge;
        }
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $member_badge(seen) {
    try {
      return h.requireValue(this.$member_mark(seen)).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $tooltip(seen) {
    return h
      .collect(
        h.map(h.iter(this.$shown(seen)), (arg22) => {
          let platform = arg22[0];
          let status = arg22[1];
          return `${Platform.prototype.$long.call(platform)} (${Status.prototype.$word.call(status)})`;
        }),
      )
      .join("\n");
  }
}
export class Indicators {
  host = new hostLib.Host();
  seen = Object.create(null);
  asked = Object.create(null);
  friends = [];
  started = false;
  $rules() {
    return Object.assign(new Rules(), {
      desktop: this.host.boolean("show_desktop"),
      mobile: this.host.boolean("show_mobile"),
      web: this.host.boolean("show_web"),
      console: this.host.boolean("show_console"),
      by_status: this.host.boolean("by_status"),
      dnd_colour: !this.host.boolean("dnd_follow_theme")
        ? (() => uiLib.hex_colour(this.host.string("dnd_colour")))()
        : undefined,
      style: (() => {
        const value23 = h.as_str(this.host.string("style"));
        if (value23 === "words") {
          return "Words";
        } else if (value23 === "icons") {
          return "Icons";
        } else {
          return "Both";
        }
      })(),
      look: lookLib.BadgeLook.parse(this.host.string("look")) ?? "Tint",
    });
  }
  $ask(people, tag) {
    let now = hostLib.now_ms();
    let wanted = h.collect(
      h
        .map(
          h.filter(h.iter(people), (id) =>
            h.is_none_or(h.get(this.asked, id), (at) => h.saturating_sub(now, at) >= RETRY_MS),
          ),
          h.as_str,
        )
        .take(200),
    );
    if (h.is_empty(wanted)) {
      return;
    }

    for (const item24 of h.items(wanted)) {
      let id = item24;
      h.insert(this.asked, id, now);
    }
    if (h.len(this.asked) > KEPT * 2) {
      this.asked = h.clear(this.asked);
    }

    {
      let answer = this.host.ask("people.platforms", { people: wanted }, tag);
      if (answer != null) {
        this.$arrived(answer);
      }
    }
  }
  $arrived(answer) {
    let value26 = answer;
    if (!(h.has(value26, "ok") && Array.isArray(value26.ok))) {
      return false;
    }
    let list = value26.ok;
    let now = hostLib.now_ms();
    let changed = false;
    for (const item27 of h.items(list)) {
      let entry = item27;
      let value28 = read(entry);
      if (!(value28 != null)) {
        continue;
      }
      let id = value28[0];
      let seen = value28[1];
      if (h.len(this.seen) >= KEPT) {
        this.seen = h.clear(this.seen);
      }

      changed |= h.is_none_or(h.insert(this.seen, id, [now, h.clone(seen)]), (arg29) => {
        let before = arg29[1];
        return !h.equal(before, seen);
      });
    }
    return changed;
  }
  $lookup(id) {
    let now = hostLib.now_ms();
    let stale = h.is_none_or(h.get(this.seen, id), (arg30) => {
      let at = arg30[0];
      return h.saturating_sub(now, at) >= FRESH_MS;
    });
    if (stale) {
      this.$ask([id], "platforms");
    }

    return h.map(h.get(this.seen, id), (arg31) => {
      let seen = arg31[1];
      return h.clone(seen);
    });
  }
  $mark_friends() {
    let rules = this.$rules();
    let on = this.host.boolean("friends");
    for (const item32 of h.items(h.clone(this.friends))) {
      let id = item32;
      let seen =
        h.map(h.get(this.seen, id), (arg33) => {
          let seen = arg33[1];
          return h.clone(seen);
        }) ?? "";
      {
        const value34 = h.filter(rules.$member_mark(seen), (arg35) => on);
        if (value34 != null) {
          let badge = value34;

          railLib.PlaceMark.friend(id).$badge(badge).$tooltip(rules.$tooltip(seen)).$send();
        } else if (value34 == null) {
          railLib.clear("Friend", id).$done();
        }
      }
    }
  }
  $load_friends() {
    if (this.host.boolean("friends")) {
      this.host.ask("people.friends", {}, "friends");
    } else {
      this.$mark_friends();
    }
  }
  $redraw() {
    indexLib.redecorate();
    indexLib.redecorate_members();
  }
  $member(request) {
    try {
      if (!this.host.boolean("list") || (request.bot && !this.host.boolean("show_bots"))) {
        return undefined;
      }

      let id = textLib.person_id(request.member);
      let seen = h.requireValue(this.$lookup(id));
      return this.$rules().$member_badge(seen);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $decorate(request) {
    try {
      if (!this.host.boolean("messages")) {
        return undefined;
      }

      let id = textLib.person_id(request.author);
      let seen = h.requireValue(this.$lookup(id));
      return indexLib.Decoration.author(this.$rules().$author_badges(seen)).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    if (!this.started) {
      this.started = true;
      this.$load_friends();
    }

    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item36 of h.items(answers.replies)) {
      let tag = item36[0];
      let answer = item36[1];
      {
        const value37 = h.as_str(tag);
        if (value37 === "friends") {
          let value38;
          let list;
          if (
            ((value38 = answer), h.has(value38, "ok") && Array.isArray(value38.ok)) &&
            ((list = value38.ok), true)
          ) {
            let ids = h.collect(
              h
                .map(
                  h.filter_map(h.iter(list), (friend) => h.as_str(friend?.["id"])),
                  (id) => textLib.person_id(id),
                )
                .take(200),
            );
            this.friends = h.unique(h.clone(h.iter(ids)));
            this.$ask(ids, "platforms");
            changed = true;
          }
        } else {
          changed |= this.$arrived(answer);
        }
      }
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "friends"))) {
      this.$load_friends();
    }

    if (changed) {
      this.$mark_friends();
      this.$redraw();
    }
  }
  $event(_ctx, event) {
    {
      let value39;
      let person;
      if (
        h.equal(h.to_string(event.kind), "presence") &&
        ((value39 = h.as_str(event.payload?.["person"])), value39 != null) &&
        ((person = value39), true)
      ) {
        let person40 = textLib.person_id(person);
        if (h.contains_key(this.seen, person40) || h.contains(this.friends, person40)) {
          h.remove(this.asked, person40);
          this.$ask([person40], "platforms");
        }
      }
    }
    return undefined;
  }
}
export class Platform {
  static ALL = ["Desktop", "Mobile", "Web", "Console"];
  $key() {
    const value41 = this;
    if (value41 === "Desktop") {
      return "desktop";
    } else if (value41 === "Mobile") {
      return "mobile";
    } else if (value41 === "Web") {
      return "web";
    } else if (value41 === "Console") {
      return "embedded";
    }
  }
  $word() {
    const value42 = this;
    if (value42 === "Desktop") {
      return "Desktop";
    } else if (value42 === "Mobile") {
      return "Mobile";
    } else if (value42 === "Web") {
      return "Web";
    } else if (value42 === "Console") {
      return "Console";
    }
  }
  $short() {
    const value43 = this;
    if (value43 === "Desktop") {
      return "PC";
    } else if (value43 === "Mobile") {
      return "Mob";
    } else if (value43 === "Web") {
      return "Web";
    } else if (value43 === "Console") {
      return "Con";
    }
  }
  $long() {
    const value44 = this;
    if (value44 === "Console") {
      return "Embedded (Console or Game)";
    } else {
      let other = value44;
      return Platform.prototype.$word.call(other);
    }
  }
  $icon() {
    const value45 = this;
    if (value45 === "Web") {
      return "globe";
    } else if (value45 === "Console") {
      return "gamepad";
    } else {
      return undefined;
    }
  }
  $setting() {
    const value46 = this;
    if (value46 === "Desktop") {
      return "show_desktop";
    } else if (value46 === "Mobile") {
      return "show_mobile";
    } else if (value46 === "Web") {
      return "show_web";
    } else if (value46 === "Console") {
      return "show_console";
    }
  }
}
export class Status {
  static parse(word) {
    const value47 = word;
    if (value47 === "idle") {
      return "Idle";
    } else if (value47 === "dnd") {
      return "Dnd";
    } else {
      return "Online";
    }
  }
  $word() {
    const value48 = this;
    if (value48 === "Online") {
      return "online";
    } else if (value48 === "Idle") {
      return "idle";
    } else if (value48 === "Dnd") {
      return "do not disturb";
    }
  }
  $tone() {
    const value49 = this;
    if (value49 === "Online") {
      return "success";
    } else if (value49 === "Idle") {
      return "warning";
    } else if (value49 === "Dnd") {
      return "accent";
    }
  }
}
const plugin = new Indicators();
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
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
