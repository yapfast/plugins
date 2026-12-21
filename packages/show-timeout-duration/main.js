import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export function left(ms, long) {
  if (ms < MINUTE) {
    return (() => {
      if (long) {
        return "less than a minute";
      } else {
        return "<1m";
      }
    })();
  }

  let minutes = h.div_ceil(ms, MINUTE);
  let value1 = [Math.trunc(minutes / (24 * 60)), Math.trunc(minutes / 60) % 24, minutes % 60];
  let days = value1[0];
  let hours = value1[1];
  let minutes2 = value1[2];
  let unit = (n, one, short) => {
    if (long) {
      return `${n} ${one}${(() => {
        if (h.equal(n, 1)) {
          return "";
        } else {
          return "s";
        }
      })()}`;
    } else {
      return `${n}${short}`;
    }
  };
  let parts3;
  if (days > 0) {
    parts3 = h.collect(
      h.map(
        h.filter(
          h.iter([
            [days, "day", "d"],
            [hours, "hour", "h"],
          ]),
          (arg5) => {
            let n = arg5[0];
            return n > 0;
          },
        ),
        (arg4) => {
          let n = arg4[0];
          let one = arg4[1];
          let short = arg4[2];
          return unit(n, one, short);
        },
      ),
    );
  } else {
    if (hours > 0) {
      parts3 = h.collect(
        h.map(
          h.filter(
            h.iter([
              [hours, "hour", "h"],
              [minutes2, "minute", "m"],
            ]),
            (arg7) => {
              let n = arg7[0];
              return n > 0;
            },
          ),
          (arg6) => {
            let n = arg6[0];
            let one = arg6[1];
            let short = arg6[2];
            return unit(n, one, short);
          },
        ),
      );
    } else {
      parts3 = [unit(minutes2, "minute", "m")];
    }
  }

  return parts3.join(" ");
}
export function civil(days) {
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = h.integer(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  let month = h.integer(
    (() => {
      if (mp < 10) {
        return mp + 3;
      } else {
        return mp - 9;
      }
    })(),
  );
  return [yoe + era * 400 + Number(month <= 2), month, day];
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function ends(until, now, offset_minutes) {
  let local = (ms) => h.integer(ms) + offset_minutes * 60_000;
  let value8 = [local(until), local(now)];
  let end = value8[0];
  let today = value8[1];
  let minutes = h.div_euclid(end, 60_000);
  let clock = `${h.format(h.rem_euclid(h.div_euclid(minutes, 60), 24), "02")}:${h.format(h.rem_euclid(minutes, 60), "02")}`;
  let day = h.div_euclid(end, h.integer(DAY));
  if (h.equal(day, h.div_euclid(today, h.integer(DAY)))) {
    return clock;
  }

  let value9 = civil(day);
  let month = value9[1];
  let date = value9[2];
  return `${date} ${MONTHS[h.integer(month - 1)]} ${clock}`;
}
export function tone_of(tone) {
  if (h.equal(tone, "red")) {
    return "danger";
  } else {
    return indexLib.tone_or(tone, "warning");
  }
}
export function author_badge(until, now, shown) {
  if (until <= now) {
    return undefined;
  }

  let rest = until - now;
  let end = ends(until, now, shown.offset_minutes);
  let words10;
  {
    const value11 = h.as_str(shown.format);
    if (value11 === "clock") {
      words10 = `until ${end}`;
    } else if (value11 === "long") {
      words10 = `${left(rest, true)} left`;
    } else {
      let full = `${left(rest, false)} timeout remaining`;
      if (h.chars(full).count() <= 24) {
        words10 = full;
      } else {
        words10 = `${left(rest, false)} left`;
      }
    }
  }
  let tooltip = `Timed out for ${left(rest, true)} more, until ${end}`;
  let text12;
  if (h.equal(shown.style, "tooltip")) {
    text12 = "Timed out";
  } else {
    text12 = words10;
  }

  let badge = indexLib.AuthorBadge.new_(
    text12,
    (() => {
      if (h.equal(shown.tone, "red")) {
        return "accent";
      } else {
        return indexLib.tone_or(shown.tone, "warning");
      }
    })(),
  ).$tip(tooltip);
  let badge13;
  {
    const value14 = [h.equal(shown.tone, "red"), uiLib.hex_colour(shown.red)];
    if (value14[0] === true && value14[1] != null) {
      let red = value14[1];
      {
        const value15 = uiLib.hex_colour(shown.red_text);
        if (value15 != null) {
          let words16 = value15;
          badge13 = badge.$colour(red).$text_colour(words16);
        } else if (value15 == null) {
          badge13 = badge.$colour(red);
        }
      }
    } else {
      badge13 = badge;
    }
  }
  return indexLib.Decoration.author([badge13]).$into_answer();
}
export function member_badge(until, now, shown) {
  if (until <= now) {
    return undefined;
  }

  let tone17;
  {
    const value18 = h.as_str(shown.tone);
    if (value18 === "warning" || value18 === "muted" || value18 === "accent") {
      tone17 = h.as_str(shown.tone);
    } else if (value18 === "red") {
      tone17 = "danger";
    } else {
      tone17 = "warning";
    }
  }
  return { text: uiLib.clip(`until ${ends(until, now, shown.offset_minutes)}`, 16), tone: tone17 };
}
export function bare(id) {
  return (
    h.find(
      h.rsplit(id, (c) => !h.is_ascii_digit(c)),
      (part) => !h.is_empty(part),
    ) ?? id
  );
}
export function timeouts(members) {
  let out = Object.create(null);
  for (const item19 of h.items(h.iter(h.as_array(members)))) {
    let member = item19;
    let value20 = [
      h.as_str(member?.["id"]) ?? h.as_str(member?.["person"]),
      h.as_u64(member?.["timed_out_until"]),
    ];
    if (!(value20[0] != null && value20[1] != null)) {
      continue;
    }
    let id = value20[0];
    let until = value20[1];
    h.insert(out, bare(id), until);
  }
  return out;
}
export const SECTIONS = [
  ["On messages", ["chat", "style", "format"]],
  ["Member list and profiles", ["members", "profile"]],
  ["Badge and countdown", ["tone", "red_colour", "red_text_colour", "every"]],
];
export function draw_page() {
  formLib.show(undefined, SECTIONS);
}
export class Shown {
  style = "";
  format = "";
  tone = "";
  red = "";
  red_text = "";
  offset_minutes = 0;
}
export class Timeouts {
  host = new hostLib.Host();
  until = Object.create(null);
  server = "";
  now = 0;
  offset_minutes = 0;
  shown = undefined;
  $shown() {
    {
      let value21;
      let shown;
      if (((value21 = this.shown), value21 != null) && ((shown = value21), true)) {
        return h.clone(shown);
      }
    }
    let shown = Object.assign(new Shown(), {
      style: this.host.string("style"),
      format: this.host.string("format"),
      tone: this.host.string("tone"),
      red: this.host.string("red_colour"),
      red_text: this.host.string("red_text_colour"),
      offset_minutes: this.offset_minutes,
    });
    this.shown = h.clone(shown);
    return shown;
  }
  $read() {
    this.now = hostLib.now_ms();
    let found22;
    {
      const value23 = this.host.ask("people.members", {}, "members");
      if (value23 != null && h.has(value23, "ok")) {
        let members = value23.ok;
        found22 = timeouts(members);
      } else {
        found22 = Object.create(null);
      }
    }
    let now = this.now;
    let found25 = h.dictionary(
      h.filter(h.iter(found22), (arg24) => {
        let until = arg24[1];
        return until > now;
      }),
    );
    let changed = !h.equal(found25, this.until);
    this.until = found25;
    return changed;
  }
  $locale() {
    let value26;
    let locale;
    let value27;
    let offset;
    if (
      ((value26 = this.host.ask("app.locale", {}, "locale")), value26 != null && h.has(value26, "ok")) &&
      ((locale = value26.ok), true) &&
      ((value27 = h.as_i64(locale?.["utc_offset_minutes"])), value27 != null) &&
      ((offset = value27), true)
    ) {
      this.offset_minutes = offset;
      this.shown = undefined;
    }
  }
  $tick() {
    let had = !h.is_empty(this.until);
    let changed = this.$read();
    if ((changed || had || !h.is_empty(this.until)) && this.host.boolean("chat")) {
      indexLib.redecorate();
    }

    if (changed && this.host.boolean("members")) {
      indexLib.redecorate_members();
    }
  }
  $arm() {
    let seconds = h.integer(h.clamp(hostLib.integer(this.host, "every"), 5, 600));
    hostLib.post("timers.every", { interval_ms: seconds * 1000, tag: "tick" });
  }
  $profile(person) {
    let id = bare(person);
    if (!this.host.boolean("profile")) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }

    this.$read();
    let now = this.now;
    {
      const value28 = h.get(this.until, id);
      if (
        value28 != null &&
        (() => {
          let until = value28;
          return until > now;
        })()
      ) {
        let until = value28;
        {
          let offset = this.$shown().offset_minutes;
          uiLib.set_slot_for(
            "profile.section",
            person,
            uiLib.tree([
              uiLib.row([
                (() => {
                  let tone = this.host.string("tone");
                  return uiLib.badge("Timed out", tone_of(tone));
                })(),
                uiLib.muted(`${left(until - now, true)} more, until ${ends(until, now, offset)}`),
              ]),
            ]),
          );
        }
      } else {
        uiLib.clear_slot_for("profile.section", person);
      }
    }
  }
  $same_server(room) {
    let server =
      h.map(textLib.room_parts(room), (arg29) => {
        let server = arg29[0];
        return server;
      }) ?? "";
    return h.is_empty(this.server) || h.equal(server, this.server);
  }
  $decorate(request) {
    try {
      if (h.is_empty(this.until) || !this.host.boolean("chat") || !this.$same_server(request.room)) {
        return undefined;
      }

      let until = h.requireValue(h.get(this.until, bare(request.author)));
      let shown = this.$shown();
      return author_badge(until, this.now, shown);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $member(request) {
    try {
      if (h.is_empty(this.until) || !this.host.boolean("members")) {
        return undefined;
      }

      let member = bare(request.member);
      let until = h.requireValue(h.get(this.until, member));
      let shown = this.$shown();
      return member_badge(until, this.now, shown);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$locale();
    this.$read();
    this.$arm();
    uiLib.clear_slot("profile.section");
    draw_page();
    return undefined;
  }
  $input(_ctx, input) {
    let value30;
    let slot;
    let id;
    if (
      ((value30 = input), value30?.kind === "widget") &&
      ((slot = value30.slot), true) &&
      ((id = value30.id), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "#opened")
    ) {
      draw_page();
    }
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.shown = undefined;
      if (h.any(h.iter(answers.settings), (key) => h.equal(key, "every"))) {
        this.$arm();
      }

      indexLib.redecorate();
      if (this.host.boolean("members")) {
        indexLib.redecorate_members();
      }
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "tick")) {
      this.$locale();
      this.$tick();
    }

    return undefined;
  }
  $event(_ctx, event) {
    {
      const value31 = h.as_str(h.to_string(event.kind));
      if (value31 === "room_selected") {
        this.server = h.as_str(event.payload?.["server"]) ?? "";
        this.until = h.clear(this.until);
        this.$tick();
      } else if (value31 === "member_join" || value31 === "member_leave") {
        this.$tick();
      } else {
        let opened = indexLib.ProfileOpen.of(event);
        if (opened != null) {
          this.$profile(opened.person);
        }
      }
    }
    return undefined;
  }
}
const plugin = new Timeouts();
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
