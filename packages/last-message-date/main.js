import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEPT = 200;
export function bare(id) {
  return h.otherwise(textLib.discord_id(id), () => h.rsplit(id, ":").next() ?? id);
}
export function civil(ms, offset_minutes) {
  let seconds = Math.trunc(h.integer(ms) / 1000) + offset_minutes * 60;
  let days = h.div_euclid(seconds, 86_400);
  let rest = h.rem_euclid(seconds, 86_400);
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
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
  return Object.assign(new Civil(), {
    year: yoe + era * 400 + Number(month <= 2),
    month: month,
    day: day,
    weekday: h.integer(h.rem_euclid(days + 4, 7)),
    hour: h.integer(Math.trunc(rest / 3600)),
    minute: h.integer(Math.trunc((rest % 3600) / 60)),
  });
}
export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function date_text(at, style) {
  let c = civil(at, style.offset_minutes);
  let month = MONTHS[h.integer(c.month - 1)];
  let text1;
  {
    const value2 = h.as_str(style.date);
    if (value2 === "dmy_mon") {
      text1 = `${c.day} ${month.slice(0, 3)} ${c.year}`;
    } else if (value2 === "dmy_long") {
      text1 = `${c.day} ${month} ${c.year}`;
    } else if (value2 === "mdy_long") {
      text1 = `${month} ${c.day}, ${c.year}`;
    } else if (value2 === "dmy_dot") {
      text1 = `${h.format(c.day, "02")}.${h.format(c.month, "02")}.${c.year}`;
    } else if (value2 === "dmy_slash") {
      text1 = `${h.format(c.day, "02")}/${h.format(c.month, "02")}/${c.year}`;
    } else if (value2 === "mdy_slash") {
      text1 = `${h.format(c.month, "02")}/${h.format(c.day, "02")}/${c.year}`;
    } else if (value2 === "iso") {
      text1 = `${c.year}-${h.format(c.month, "02")}-${h.format(c.day, "02")}`;
    } else {
      text1 = `${month.slice(0, 3)} ${c.day}, ${c.year}`;
    }
  }
  if (style.weekday) {
    text1 = `${DAYS[h.integer(c.weekday)].slice(0, 3)}, ${text1}`;
  }

  {
    const value3 = h.as_str(style.time);
    if (value3 === "h24") {
      text1 += `, ${h.format(c.hour, "02")}:${h.format(c.minute, "02")}`;
    } else if (value3 === "h12") {
      let hour4;
      if (h.equal(c.hour % 12, 0)) {
        hour4 = 12;
      } else {
        hour4 = c.hour % 12;
      }

      text1 += `, ${hour4}:${h.format(c.minute, "02")} ${(() => {
        if (c.hour < 12) {
          return "AM";
        } else {
          return "PM";
        }
      })()}`;
    } else {
    }
  }
  return text1;
}
export function exact_text(at, offset_minutes) {
  let c = civil(at, offset_minutes);
  return `${DAYS[h.integer(c.weekday)]}, ${c.day} ${MONTHS[h.integer(c.month - 1)]} ${c.year}, ${h.format(c.hour, "02")}:${h.format(c.minute, "02")}`;
}
export function ago(at, now) {
  let seconds = Math.trunc(h.saturating_sub(now, at) / 1000);
  let value6 = (() => {
    const value5 = seconds;
    if (value5 >= 0 && value5 <= 59) {
      return "just now";
    } else if (value5 >= 60 && value5 <= 3599) {
      return [Math.trunc(seconds / 60), "minute"];
    } else if (value5 >= 3600 && value5 <= 86_399) {
      return [Math.trunc(seconds / 3600), "hour"];
    } else if (value5 >= 86_400 && value5 <= 2_591_999) {
      return [Math.trunc(seconds / 86_400), "day"];
    } else if (value5 >= 2_592_000 && value5 <= 31_535_999) {
      return [Math.trunc(seconds / 2_592_000), "month"];
    } else {
      return [Math.trunc(seconds / 31_536_000), "year"];
    }
  })();
  let count = value6[0];
  let unit = value6[1];
  return `${count} ${unit}${(() => {
    if (h.equal(count, 1)) {
      return "";
    } else {
      return "s";
    }
  })()} ago`;
}
export function line_text(at, now, style) {
  const value7 = h.as_str(style.relative);
  if (value7 === "only" && (() => now > 0)()) {
    return ago(at, now);
  } else if (value7 === "after" && (() => now > 0)()) {
    return `${date_text(at, style)} (${ago(at, now)})`;
  } else {
    return date_text(at, style);
  }
}
export function found_rows(found, options, now, room_name) {
  let rows = [uiLib.row([uiLib.heading(options.title)])];
  {
    const value8 = found;
    if (value8 === "Nothing") {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.tip(
            uiLib.icon_muted("calendar", "---"),
            "They have no message here that Discord's search found",
          ),
        ]),
      );
    } else if (value8?.variant === "Message") {
      let last = value8.data;
      {
        let place = room_name ?? "";
        let tip9;
        if (h.is_empty(place)) {
          tip9 = exact_text(last.at, options.style.offset_minutes);
        } else {
          tip9 = `${place}, ${exact_text(last.at, options.style.offset_minutes)}`;
        }

        rows = h.append(
          rows,
          uiLib.row([
            uiLib.glyph("calendar", "normal"),
            uiLib.tip(
              uiLib.link("open", line_text(last.at, now, options.style)),
              `${tip9}. Press to show the message`,
            ),
            uiLib.at_end(
              uiLib.small(
                uiLib.tip(uiLib.icon_button("refresh", "refresh", "Look up again"), "Ask Discord again"),
              ),
            ),
          ]),
        );
        if (options.channel && !h.is_empty(place)) {
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.icon_muted(
                (() => {
                  if (h.starts_with(place, "#")) {
                    return "hash";
                  } else {
                    return "message";
                  }
                })(),
                h.trim_start_matches(place, "#"),
              ),
            ]),
          );
        }

        if (options.snippet && !h.is_empty(last.body.trim())) {
          let one_line = h.collect(h.split_whitespace(last.body)).join(" ");
          rows = h.append(
            rows,
            uiLib.row([uiLib.muted(uiLib.clip(one_line, Math.max(options.snippet_length, 1)))]),
          );
        }
      }
    }
  }
  return rows;
}
export function newest(page, person) {
  try {
    return h.map(
      h.find(h.iter(h.requireValue(h.as_array(page?.["hits"]))), (hit) =>
        h.is_none_or(h.as_str(hit?.["author"]), (author) => h.equal(bare(author), bare(person))),
      ),
      (hit) =>
        Object.assign(new Last(), {
          room: h.as_str(hit?.["room"]) ?? "",
          message: h.as_str(hit?.["message"]) ?? "",
          at: h.as_u64(hit?.["at"]) ?? 0,
          body: h.as_str(hit?.["body"]) ?? "",
        }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function readable(text) {
  let out = "";
  let rest = text;
  {
    let value10;
    let open;
    while (((value10 = h.find(rest, "<")), value10 != null) && ((open = value10), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value11 = h.filter(h.find(after, ">"), (close) => close <= 64);
      if (!(value11 != null)) {
        out = h.append(out, "<");
        rest = after;
        continue;
      }
      let close = value11;
      let inside = after.slice(0, close);
      let digits = (s) => !h.is_empty(s) && h.bytes(s).all((b) => h.is_ascii_digit(b));
      let replaced12;
      if (h.is_some_and(h.strip_prefix(inside, "@&"), digits)) {
        replaced12 = "@role";
      } else {
        if (
          h.is_some_and(
            h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
            digits,
          )
        ) {
          replaced12 = "@user";
        } else {
          if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
            replaced12 = "#channel";
          } else {
            let value13;
            let emoji;
            if (
              ((value13 = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"))),
              value13 != null) &&
              ((emoji = value13), true)
            ) {
              replaced12 = h.map(
                h.filter(h.split_once(emoji, ":"), (arg15) => {
                  let name = arg15[0];
                  let id = arg15[1];
                  return !h.is_empty(name) && digits(id);
                }),
                (arg14) => {
                  let name = arg14[0];
                  return `:${name}:`;
                },
              );
            } else {
              if (
                h.is_some_and(
                  h.and_then(h.strip_prefix(inside, "t:"), (s) => h.split(s, ":").next()),
                  digits,
                )
              ) {
                replaced12 = "a time";
              } else {
                replaced12 = undefined;
              }
            }
          }
        }
      }

      {
        const value16 = replaced12;
        if (value16 != null) {
          let words = value16;
          out += words;
        } else if (value16 == null) {
          out = h.append(out, "<");
          out += inside;
          out = h.append(out, ">");
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export function key(place, person) {
  return `${place}|${bare(person)}`;
}
export class Civil {
  year = 0;
  month = 0;
  day = 0;
  weekday = 0;
  hour = 0;
  minute = 0;
}
export class Style {
  date = "";
  weekday = false;
  time = "";
  relative = "";
  offset_minutes = 0;
  static default_() {
    return Object.assign(new Style(), {
      date: "mdy_mon",
      weekday: false,
      time: "off",
      relative: "off",
      offset_minutes: 0,
    });
  }
}
export class Last {
  room = "";
  message = "";
  at = 0;
  body = "";
}
export class Look {
  place = "";
  shown = "Idle";
}
export class Kept {
  checked = 0;
  found = "Message";
}
export class Options {
  title = "";
  style = Style.default_();
  channel = false;
  snippet = false;
  snippet_length = 0;
}
export class LastMessageDate {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  started = false;
  offset_minutes = 0;
  kept = Object.create(null);
  order = [];
  looks = Object.create(null);
  look_order = [];
  queue = [];
  asking = undefined;
  room_names = Object.create(null);
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    {
      let value17;
      let locale;
      if (
        ((value17 = this.host.ask("app.locale", {}, "locale")), value17 != null && h.has(value17, "ok")) &&
        ((locale = value17.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.picker.$refresh(this.host);
    this.$page();
  }
  $options() {
    let title = this.host.string("title");
    return Object.assign(new Options(), {
      title: (() => {
        if (h.is_empty(title.trim())) {
          return "Last sent Message";
        } else {
          return title;
        }
      })(),
      style: Object.assign(new Style(), {
        date: this.host.string("date_format"),
        weekday: this.host.boolean("weekday"),
        time: this.host.string("time"),
        relative: this.host.string("relative"),
        offset_minutes: this.offset_minutes,
      }),
      channel: this.host.boolean("channel"),
      snippet: this.host.boolean("snippet"),
      snippet_length: h.integer(h.clamp(this.host.integer("snippet_length"), 10, 300)),
    });
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Asks Discord's message search for the newest message of the person whose profile opens, in that server or in the DM. Discord limits how often an account may search, so a lookup is made when you open a full profile, kept, and asked one at a time. Messages in age-restricted channels may not be found.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      formLib.sections([
        ["Where it shows", ["full", "card"]],
        ["The date", ["title", "date_format", "weekday", "time", "relative"]],
        ["Under the date", ["channel", "snippet", "snippet_length"]],
        ["Lookups", ["keep", "live"]],
      ]),
    );
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers and DMs")]));
    rows = h.extended(
      rows,
      this.picker.$rows("Where a profile may be looked up. A server counts for all its channels."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $keep_ms() {
    const value18 = h.parse(this.host.string("keep")) ?? 30;
    if (value18 === 0) {
      return undefined;
    } else {
      let minutes = value18;
      return minutes * 60_000;
    }
  }
  $fresh(key19) {
    try {
      let kept = h.requireValue(h.get(this.kept, key19));
      let now = hostLib.now_ms();
      {
        const value20 = this.$keep_ms();
        if (
          value20 != null &&
          (() => {
            let span = value20;
            return now > 0 && h.saturating_sub(now, kept.checked) > span;
          })()
        ) {
          let span = value20;
          return undefined;
        } else {
          return kept.found;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $remember(key21, found) {
    h.insert(this.kept, key21, Object.assign(new Kept(), { checked: hostLib.now_ms(), found: found }));
    h.retain(this.order, (old) => !h.equal(old, key21));
    h.push_back(this.order, key21);
    while (h.len(this.order) > KEPT) {
      let old = h.pop_front(this.order);
      if (old != null) {
        h.remove(this.kept, old);
      }
    }
  }
  $place_for(server) {
    try {
      {
        let server24 = server;
        if (server24 != null) {
          return textLib.server_id(server24);
        }
      }
      {
        const value25 = h.requireValue(this.host.ask("rooms.selected", {}, "selected"));
        if (
          h.has(value25, "ok") &&
          (() => {
            let room = value25.ok;
            return h.as_bool(room?.["dm"]) ?? false;
          })()
        ) {
          let room = value25.ok;
          return h.map(h.as_str(room?.["id"]), h.to_owned);
        } else {
          return undefined;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $covered(place) {
    let room26;
    if (textLib.room_parts(place) != null) {
      room26 = place;
    } else {
      room26 = `discord:${bare(place)}:0`;
    }

    return this.picker.scope.$covers(room26);
  }
  $opened(opened) {
    let large = opened.large || opened.beside_dm;
    let mode27;
    if (large) {
      if (this.host.boolean("full")) {
        mode27 = "auto";
      } else {
        mode27 = "off";
      }
    } else {
      const value28 = h.as_str(this.host.string("card"));
      if (value28 === "off") {
        mode27 = "off";
      } else if (value28 === "auto") {
        mode27 = "auto";
      } else {
        mode27 = "button";
      }
    }

    let person = h.clone(opened.person);
    let place29;
    if (h.equal(mode27, "off")) {
      place29 = undefined;
    } else {
      place29 = this.$place_for(opened.server);
    }

    let value31 = h.filter(place29, (place30) => this.$covered(place30));
    if (!(value31 != null)) {
      h.remove(this.looks, person);
      h.retain(this.look_order, (old) => !h.equal(old, person));
      uiLib.clear_slot_for("profile.section", person);
      return;
    }
    let place32 = value31;
    let key33 = key(place32, person);
    let shown34;
    {
      const value35 = this.$fresh(key33);
      if (value35 != null) {
        let found = value35;
        shown34 = { variant: "Done", data: h.clone(found) };
      } else if (value35 == null && (() => h.equal(mode27, "auto"))()) {
        shown34 = "Loading";
      } else if (value35 == null) {
        shown34 = "Idle";
      }
    }
    let wants = h.equal(shown34, "Loading");
    h.insert(this.looks, h.clone(person), Object.assign(new Look(), { place: place32, shown: shown34 }));
    h.retain(this.look_order, (old) => !h.equal(old, person));
    h.push_back(this.look_order, h.clone(person));
    while (h.len(this.look_order) > KEPT) {
      let old = h.pop_front(this.look_order);
      if (old != null) {
        h.remove(this.looks, old);
        uiLib.clear_slot_for("profile.section", old);
      }
    }

    this.$draw(person);
    if (wants) {
      this.$enqueue(person);
    }
  }
  $enqueue(person) {
    {
      let look = h.get_mut(this.looks, person);
      if (look != null) {
        look.shown = "Loading";
      }
    }
    if (!h.equal(this.asking, person) && !h.iter(this.queue).any((queued) => h.equal(queued, person))) {
      h.push_back(this.queue, person);
    }

    this.$draw(person);
    this.$next();
  }
  $next() {
    while (this.asking == null) {
      let value38 = h.pop_front(this.queue);
      if (!(value38 != null)) {
        return;
      }
      let person = value38;
      let value39 = h.clone(h.get(this.looks, person));
      if (!(value39 != null)) {
        continue;
      }
      let look = value39;
      this.asking = h.clone(person);
      let tag = `search:${person}`;
      let payload = { place: look.place, query: `from:${bare(person)}`, offset: 0 };
      {
        let answer = this.host.ask("messages.search", payload, tag);
        if (answer != null) {
          this.$reply(tag, answer);
        }
      }
    }
  }
  $reply(tag, answer) {
    {
      let value41;
      let room;
      if (((value41 = h.strip_prefix(tag, "room:")), value41 != null) && ((room = value41), true)) {
        {
          let value42;
          let found;
          let value43;
          let name;
          if (
            ((value42 = answer), h.has(value42, "ok")) &&
            ((found = value42.ok), true) &&
            ((value43 = h.as_str(found?.["name"])), value43 != null) &&
            ((name = value43), true)
          ) {
            let named44;
            if (h.as_bool(found?.["dm"]) ?? false) {
              named44 = "Direct Messages";
            } else {
              named44 = `#${name}`;
            }

            h.insert(this.room_names, room, named44);
            let people = h.collect(
              h.map(
                h.filter(h.iter(this.looks), (arg46) => {
                  let look = arg46[1];
                  return (() => {
                    const value47 = look.shown;
                    if (
                      value47?.variant === "Done" &&
                      value47.data?.variant === "Message" &&
                      (() => {
                        let last = value47.data.data;
                        return h.equal(last.room, room);
                      })()
                    ) {
                      let last = value47.data.data;
                      return true;
                    } else {
                      return false;
                    }
                  })();
                }),
                (arg45) => {
                  let person = arg45[0];
                  return h.clone(person);
                },
              ),
            );
            for (const item48 of h.items(people)) {
              let person = item48;
              this.$draw(person);
            }
          }
        }
        return;
      }
    }
    if (h.equal(tag, scopeLib.SERVERS_TAG)) {
      if (this.picker.$servers_answered(answer)) {
        this.$page();
      }

      return;
    }

    let value49 = h.strip_prefix(tag, "search:");
    if (!(value49 != null)) {
      return;
    }
    let person = value49;
    let person50 = person;
    if (h.equal(this.asking, h.as_str(person50))) {
      this.asking = undefined;
    }

    let place = h.map(h.get(this.looks, person50), (look) => h.clone(look.place));
    let shown51;
    {
      const value52 = answer;
      if (h.has(value52, "ok")) {
        let page = value52.ok;
        {
          const value53 = newest(page, person50);
          if (value53 != null) {
            let last = value53;
            shown51 = { variant: "Done", data: { variant: "Message", data: last } };
          } else if (value53 == null && (() => h.as_bool(page?.["indexing"]) ?? false)()) {
            shown51 = "Indexing";
          } else if (value53 == null) {
            shown51 = { variant: "Done", data: "Nothing" };
          }
        }
      } else if (value52 === "unsupported") {
        shown51 = { variant: "Failed", data: "This Yapfast can't search messages for plugins." };
      } else if (h.has(value52, "denied")) {
        let reason = value52.error?.message ?? value52.denied?.reason;
        shown51 = { variant: "Failed", data: reason };
      } else if (h.has(value52, "error")) {
        let message = value52.error?.message ?? value52.denied?.reason;
        shown51 = { variant: "Failed", data: message };
      } else {
        let other = value52;
        shown51 = { variant: "Failed", data: `${h.format(other, "?")}` };
      }
    }
    {
      let value54;
      let place55;
      let found;
      if (
        ((value54 = [place, shown51]), value54[0] != null && value54[1]?.variant === "Done") &&
        ((place55 = value54[0]), true) &&
        ((found = value54[1].data), true)
      ) {
        this.$remember(key(place55, person50), h.clone(found));
        {
          let value56;
          let last;
          let value57;
          let answer58;
          if (
            ((value56 = found), value56?.variant === "Message") &&
            ((last = value56.data), true) &&
            !h.contains_key(this.room_names, last.room) &&
            ((value57 = this.host.ask("rooms.get", { room: last.room }, `room:${last.room}`)),
            value57 != null) &&
            ((answer58 = value57), true)
          ) {
            this.$reply(`room:${last.room}`, answer58);
          }
        }
      }
    }
    {
      let look = h.get_mut(this.looks, person50);
      if (look != null) {
        look.shown = shown51;
      }
    }
    this.$draw(person50);
    this.$next();
  }
  $draw(person) {
    let value60 = h.get(this.looks, person);
    if (!(value60 != null)) {
      return;
    }
    let look = value60;
    let options = this.$options();
    let head = uiLib.row([uiLib.heading(options.title)]);
    let tree61;
    {
      const value62 = look.shown;
      if (value62 === "Idle") {
        tree61 = uiLib.tree([
          head,
          uiLib.row([
            uiLib.tip(
              uiLib.small(uiLib.secondary("look", "Look up")),
              "Asks Discord's search for their newest message here. Discord limits how often an account may search",
            ),
          ]),
        ]);
      } else if (value62 === "Loading") {
        tree61 = uiLib.tree([head, uiLib.row([uiLib.spinner("Looking up their last message")])]);
      } else if (value62 === "Indexing") {
        tree61 = uiLib.tree([
          head,
          uiLib.row([
            uiLib.muted("Discord is still indexing this place"),
            uiLib.at_end(uiLib.small(uiLib.secondary("look", "Try again"))),
          ]),
        ]);
      } else if (value62?.variant === "Failed") {
        let why = value62.data;
        tree61 = uiLib.tree([
          head,
          uiLib.row([
            uiLib.tip(uiLib.muted("Couldn't be looked up"), why),
            uiLib.at_end(uiLib.small(uiLib.secondary("look", "Try again"))),
          ]),
        ]);
      } else if (value62?.variant === "Done") {
        let found = value62.data;
        {
          let name63;
          {
            const value64 = found;
            if (value64?.variant === "Message") {
              let last = value64.data;
              name63 = h.map(h.get(this.room_names, last.room), h.as_str);
            } else if (value64 === "Nothing") {
              name63 = undefined;
            }
          }
          tree61 = uiLib.tree(found_rows(found, options, hostLib.now_ms(), name63));
        }
      }
    }
    uiLib.set_slot_for("profile.section", person, tree61);
  }
  $redraw_all() {
    for (const item65 of h.items(h.keys(this.looks))) {
      let person = item65;
      this.$draw(person);
    }
  }
  $follow(event) {
    if (h.is_empty(this.kept) || !this.host.boolean("live")) {
      return;
    }

    {
      const value66 = event;
      if (value66?.kind === "message_create") {
        let value67 = h.message(event);
        if (!(value67 != null)) {
          return;
        }
        let message = value67;
        this.$arrived(message);
      } else if (value66?.kind === "message_delete") {
        let id = h.as_str(event.payload?.["id"]) ?? "";
        let gone = h.collect(
          h.map(
            h.filter(h.iter(this.kept), (arg70) => {
              let kept = arg70[1];
              return (() => {
                const value71 = kept.found;
                if (
                  value71?.variant === "Message" &&
                  (() => {
                    let last = value71.data;
                    return h.equal(last.message, id);
                  })()
                ) {
                  let last = value71.data;
                  return true;
                } else {
                  return false;
                }
              })();
            }),
            (arg68) => {
              let key69 = arg68[0];
              return h.clone(key69);
            },
          ),
        );
        for (const item72 of h.items(gone)) {
          let key73 = item72;
          h.remove(this.kept, key73);
          h.retain(this.order, (old) => !h.equal(old, key73));
          let people = h.collect(
            h.map(
              h.filter(h.iter(this.looks), (arg75) => {
                let person = arg75[0];
                let look = arg75[1];
                return h.equal(key(look.place, person), key73);
              }),
              (arg74) => {
                let person = arg74[0];
                return h.clone(person);
              },
            ),
          );
          for (const item76 of h.items(people)) {
            let person = item76;
            {
              let look = h.get_mut(this.looks, person);
              if (look != null) {
                look.shown = "Idle";
              }
            }
            this.$draw(person);
          }
        }
      } else {
      }
    }
  }
  $arrived(message) {
    let author = bare(message.author.id);
    let server = h.map(textLib.room_parts(message.room), (arg78) => {
      let server = arg78[0];
      return server;
    });
    let places = h.collect(
      h.map(
        h.filter(
          h.keys(this.kept).filter_map((key82) => h.rsplit_once(key82, "|")),
          (arg80) => {
            let place = arg80[0];
            let person = arg80[1];
            return (
              h.equal(person, author) &&
              (h.equal(place, message.room) ||
                h.is_some_and(
                  server,
                  (server81) => !h.equal(server81, "@me") && h.equal(bare(place), server81),
                ))
            );
          },
        ),
        (arg79) => {
          let place = arg79[0];
          return place;
        },
      ),
    );
    for (const item83 of h.items(places)) {
      let place = item83;
      let last = Object.assign(new Last(), {
        room: h.clone(message.room),
        message: h.clone(message.id),
        at: message.at,
        body: readable(message.body),
      });
      this.$remember(key(place, author), { variant: "Message", data: h.clone(last) });
      let people = h.collect(
        h.map(
          h.filter(h.iter(this.looks), (arg85) => {
            let person = arg85[0];
            let look = arg85[1];
            return h.equal(look.place, place) && h.equal(bare(person), author);
          }),
          (arg84) => {
            let person = arg84[0];
            return h.clone(person);
          },
        ),
      );
      for (const item86 of h.items(people)) {
        let person = item86;
        {
          let look = h.get_mut(this.looks, person);
          if (look != null) {
            look.shown = { variant: "Done", data: { variant: "Message", data: h.clone(last) } };
          }
        }
        this.$draw(person);
      }
    }
  }
  $open(person) {
    let value88;
    let last;
    if (
      ((value88 = h.get(this.looks, person)),
      value88 != null && value88.shown?.variant === "Done" && value88.shown.data?.variant === "Message") &&
      ((last = value88.shown.data.data), true)
    ) {
      const value89 = h.call_send("messages.jump_to", { room: last.room, message: last.message });
      if (!h.failed(value89) && (h.has(value89, "denied") || h.has(value89, "error"))) {
        let reason = value89.error?.message ?? value89.denied?.reason;
        uiLib.toast(`Couldn't open the message: ${reason}`);
      } else {
      }
    }
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$page();
      this.$redraw_all();
    }

    for (const item90 of h.items(answers.replies)) {
      let tag = item90[0];
      let answer = item90[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    this.$start();
    {
      let opened = indexLib.ProfileOpen.of(event);
      if (opened != null) {
        this.$opened(opened);
      } else {
        this.$follow(event);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value92 = input;
      if (
        value92?.kind === "widget" &&
        (() => {
          let slot = value92.slot;
          let id = value92.id;
          let subject = value92.subject;
          let value = value92.value;
          return h.equal(slot, "profile.section");
        })()
      ) {
        let slot = value92.slot;
        let id = value92.id;
        let subject = value92.subject;
        let value = value92.value;
        {
          const value93 = h.as_str(id);
          if (value93 === "look" || value93 === "refresh") {
            if (h.contains_key(this.looks, subject)) {
              this.$enqueue(subject);
            }
          } else if (value93 === "open") {
            this.$open(subject);
          } else {
            value;
          }
        }
      } else if (
        value92?.kind === "widget" &&
        (() => {
          let slot = value92.slot;
          let id = value92.id;
          let value = value92.value;
          return h.equal(slot, "settings.page");
        })()
      ) {
        let slot = value92.slot;
        let id = value92.id;
        let value = value92.value;

        if (h.equal(id, "#opened")) {
          this.picker.$refresh(this.host);
          this.$page();
        } else {
          if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw()) {
            this.$page();
          }
        }
      } else {
      }
    }
  }
}
const plugin = new LastMessageDate();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
