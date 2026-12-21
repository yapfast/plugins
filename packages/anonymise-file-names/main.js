import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
export const NAMING = [
  [
    "Anonymising",
    [
      "anonymise",
      "method",
      "random_length",
      "random_chars",
      "consistent_name",
      "date_format",
      "pattern",
      "date_format_pattern",
    ],
  ],
  ["The new name", ["prefix", "suffix", "case", "keep_original", "extension_case"]],
  ["Which files", ["extension_mode", "extensions"]],
];
export const AFTER = [
  ["Spoilers", ["spoiler"]],
  ["The button and the menu", ["show_button", "composer_menu", "toast"]],
];
export const READABLE = "0123456789bdfhjkmnpqrstvwxz";
export const MIXED = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
export const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const DIGITS = "0123456789";
export const HEX = "0123456789abcdef";
export const SPOILER = "SPOILER_";
export function extension_at(name) {
  let lower = name.toLowerCase();
  {
    let at = h.rfind(lower, ".tar.");
    if (at != null) {
      let tail = lower.slice(at + 5, undefined);
      if (!h.is_empty(tail) && h.all(h.chars(tail), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, "_"))) {
        return at;
      }
    }
  }
  return h.rfind(name, ".");
}
export function split_name(name) {
  const value2 = extension_at(name);
  if (value2 != null) {
    let at = value2;
    return h.split_at(name, at);
  } else if (value2 == null) {
    return [name, ""];
  }
}
export function parse_extensions(text) {
  return h.collect(
    h.filter(
      h.map(
        h.split(text, (c) => h.equal(c, ",") || h.equal(c, ";") || h.is_whitespace(c)),
        (part) => h.trim_start_matches(part.trim(), ".").toLowerCase(),
      ),
      (part) => !h.is_empty(part),
    ),
  );
}
export function extension_wanted(mode, list, ext) {
  if (!h.equal(mode, "only") && !h.equal(mode, "except")) {
    return true;
  }

  let full = h.trim_start_matches(ext, ".").toLowerCase();
  let last = h.rsplit(full, ".").next() ?? "";
  let listed = !h.is_empty(full) && h.any(h.iter(list), (item) => h.equal(item, full) || h.equal(item, last));
  if (h.equal(mode, "only")) {
    return listed;
  } else {
    return !listed;
  }
}
export function civil(ms, offset_minutes) {
  let local = h.integer(ms) + offset_minutes * 60_000;
  let value3 = [h.div_euclid(local, 1000), h.rem_euclid(local, 1000)];
  let secs = value3[0];
  let millis = value3[1];
  let value4 = [h.div_euclid(secs, 86_400), h.rem_euclid(secs, 86_400)];
  let days = value4[0];
  let seconds = value4[1];
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month5;
  if (mp < 10) {
    month5 = mp + 3;
  } else {
    month5 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month5 <= 2);
  return [
    year,
    month5,
    day,
    Math.trunc(seconds / 3600),
    Math.trunc((seconds % 3600) / 60),
    seconds % 60,
    millis,
  ];
}
export function format_date(format, ms, offset_minutes) {
  let value6 = civil(ms, offset_minutes);
  let year = value6[0];
  let month = value6[1];
  let day = value6[2];
  let hour = value6[3];
  let minute = value6[4];
  let second = value6[5];
  let millis = value6[6];
  let tokens = [
    ["YYYY", h.to_string(year)],
    ["MM", `${h.format(month, "02")}`],
    ["DD", `${h.format(day, "02")}`],
    ["HH", `${h.format(hour, "02")}`],
    ["mm", `${h.format(minute, "02")}`],
    ["ss", `${h.format(second, "02")}`],
    ["SSS", `${h.format(millis, "03")}`],
  ];
  let out = "";
  let rest = format;
  while (!h.is_empty(rest)) {
    for (const item7 of h.items(tokens)) {
      let token = item7[0];
      let value = item7[1];
      {
        let after = h.strip_prefix(rest, token);
        if (after != null) {
          out += value;
          rest = after;
          continue;
        }
      }
    }
    let chars = h.chars(rest);
    out = h.extended(out, chars.next());
    rest = h.as_str(chars);
  }

  return out;
}
export function clean(name) {
  return h
    .joinText(
      h.map(h.chars(name), (c) => {
        if (h.is_control(c) || h.contains('/\\:*?"<>|', c)) {
          return "_";
        } else {
          return c;
        }
      }),
    )
    .trim();
}
export function apply_case(text, case_) {
  const value9 = case_;
  if (value9 === "lower") {
    return text.toLowerCase();
  } else if (value9 === "upper") {
    return text.toUpperCase();
  } else {
    return text;
  }
}
export function anonymised(naming, original, rng, now, offset_minutes) {
  let value10 = split_name(original);
  let stem = value10[0];
  let ext = value10[1];
  let body11;
  {
    const value12 = naming.method;
    if (value12 === "Pattern") {
      let out = "";
      let rest = h.as_str(naming.pattern);
      while (!h.is_empty(rest)) {
        let value13 = h.find(rest, "{");
        if (!(value13 != null)) {
          out += rest;
          break;
        }
        let open = value13;
        out += rest.slice(0, open);
        rest = rest.slice(open, undefined);
        let value14 = h.find(rest, "}");
        if (!(value14 != null)) {
          out += rest;
          break;
        }
        let close = value14;
        {
          const value15 = rest.slice(1, close);
          if (value15 === "prefix") {
            out += naming.prefix;
          } else if (value15 === "suffix") {
            out += naming.suffix;
          } else if (value15 === "random") {
            out += rng.$string(naming.chars, naming.random_length);
          } else if (value15 === "timestamp") {
            out += stamp(now, rng);
          } else if (value15 === "date") {
            out += format_date(naming.pattern_date, now, offset_minutes);
          } else if (value15 === "original") {
            out += stem;
          } else {
            out += rest.slice(0, close + 1);
          }
        }
        rest = rest.slice(close + 1, undefined);
      }

      body11 = out;
    } else {
      let method = value12;
      {
        let core16;
        {
          const value17 = method;
          if (value17 === "Consistent") {
            core16 = h.clone(naming.consistent);
          } else if (value17 === "Timestamp") {
            core16 = stamp(now, rng);
          } else if (value17 === "Date") {
            core16 = format_date(naming.date_format, now, offset_minutes);
          } else {
            core16 = rng.$string(naming.chars, naming.random_length);
          }
        }
        let out = `${naming.prefix}${core16}${naming.suffix}`;
        if (naming.keep_original && !h.is_empty(stem)) {
          out = h.append(out, "_");
          out += stem;
        }

        body11 = out;
      }
    }
  }
  let body18 = clean(apply_case(body11, naming.case));
  if (h.is_empty(body18)) {
    body18 = stamp(now, rng);
  }

  let ext19;
  if (naming.lower_extension) {
    ext19 = ext.toLowerCase();
  } else {
    ext19 = ext;
  }

  return `${body18}${ext19}`;
}
export function stamp(now, rng) {
  if (h.equal(now, 0)) {
    return rng.$string(DIGITS, 13);
  } else {
    return h.to_string(now);
  }
}
export function tooltip(why, method) {
  const value20 = why;
  if (value20 === "Off") {
    return "File names stay as they are (anonymising is off)";
  } else if (value20 === "NotHere") {
    return "File names stay as they are (not in this place)";
  } else if (value20 === "Yes") {
    return `File names are anonymised (${method})`;
  }
}
export function method_name(method) {
  const value21 = method;
  if (value21 === "Random") {
    return "random characters";
  } else if (value21 === "Consistent") {
    return "one name for every file";
  } else if (value21 === "Timestamp") {
    return "timestamp";
  } else if (value21 === "Date") {
    return "date";
  } else if (value21 === "Pattern") {
    return "your pattern";
  }
}
export class Naming {
  method = "Random";
  random_length = 0;
  chars = "";
  consistent = "";
  date_format = "";
  pattern = "";
  pattern_date = "";
  prefix = "";
  suffix = "";
  case = "";
  keep_original = false;
  lower_extension = false;
  static read(host) {
    let pool22;
    {
      const value23 = h.as_str(host.string("random_chars"));
      if (value23 === "mixed") {
        pool22 = MIXED;
      } else if (value23 === "letters") {
        pool22 = LETTERS;
      } else if (value23 === "digits") {
        pool22 = DIGITS;
      } else if (value23 === "hex") {
        pool22 = HEX;
      } else {
        pool22 = READABLE;
      }
    }
    return Object.assign(new Naming(), {
      method: Method.parse(host.string("method")),
      random_length: h.integer(h.clamp(hostLib.integer(host, "random_length"), 1, 64)),
      chars: pool22,
      consistent: host.string("consistent_name"),
      date_format: host.string("date_format"),
      pattern: host.string("pattern"),
      pattern_date: host.string("date_format_pattern"),
      prefix: host.string("prefix"),
      suffix: host.string("suffix"),
      case: host.string("case"),
      keep_original: host.boolean("keep_original"),
      lower_extension: h.equal(host.string("extension_case"), "lower"),
    });
  }
}
export class Rng {
  constructor(value) {
    this[0] = value;
  }
  static seeded(now, upload, count) {
    return new Rng(
      now ^ h.wrapping_mul(upload, 0x9e37_79b9_7f4a_7c15) ^ h.wrapping_mul(count, 0xd1b5_4a32_d192_ed03),
    );
  }
  $next() {
    this[0] = h.wrapping_add(this[0], 0x9e37_79b9_7f4a_7c15);
    let z = this[0];
    z = h.wrapping_mul(z ^ (z >> 30), 0xbf58_476d_1ce4_e5b9);
    z = h.wrapping_mul(z ^ (z >> 27), 0x94d0_49bb_1331_11eb);
    return z ^ (z >> 31);
  }
  $string(pool, length) {
    let chars = h.collect(h.chars(pool));
    return h.joinText(
      h.map(h.range(0, length), (arg24) => chars[h.integer((this.$next() >>> 0) % h.integer(h.len(chars)))]),
    );
  }
}
export class Anonymise {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  room = "";
  offset = 0;
  count = 0;
  last_stamp = 0;
  last_now = 0;
  $why(room) {
    if (!this.host.boolean("anonymise")) {
      return "Off";
    } else {
      if (!this.picker.scope.$covers(room)) {
        return "NotHere";
      } else {
        return "Yes";
      }
    }
  }
  $rename(room, name, upload) {
    let now = hostLib.now_ms();
    if (h.equal(now, 0)) {
      now = this.last_now;
    } else {
      this.last_now = now;
    }

    this.count = h.wrapping_add(this.count, 1);
    let value25 = split_name(name);
    let ext = value25[1];
    let list = parse_extensions(this.host.string("extensions"));
    let wanted = extension_wanted(this.host.string("extension_mode"), list, ext);
    let out26;
    if (h.equal(this.$why(room), "Yes") && wanted) {
      if (now > 0 && now <= this.last_stamp) {
        now = this.last_stamp + 1;
      }

      this.last_stamp = now;
      let rng = Rng.seeded(now, upload, this.count);
      out26 = anonymised(Naming.read(this.host), name, rng, now, this.offset);
    } else {
      out26 = name;
    }

    if (this.host.boolean("spoiler") && !h.starts_with(out26.toUpperCase(), SPOILER)) {
      out26 = `${SPOILER}${out26}`;
    }

    return !h.equal(out26, name) ? out26 : undefined;
  }
  $draw() {
    if (!this.host.boolean("show_button") || h.is_empty(this.room)) {
      uiLib.clear_slot("composer");
      return;
    }

    let why = this.$why(this.room);
    let words = tooltip(why, method_name(Method.parse(this.host.string("method"))));
    let button = uiLib.icon_button("toggle", "shield", words);
    if (!h.equal(why, "Yes")) {
      button["tone"] = "danger";
      button["selected"] = true;
    }

    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }
  $say(words, icon) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(words, icon);
    }
  }
  $save() {
    let scope = h.clone(this.picker.scope);
    hostLib.put(this.host, this.picker.$name(), scope);
  }
  static labels() {
    return {
      mode: "Anonymise file names",
      except: scopeLib.EXCEPT,
      only: scopeLib.ONLY,
      servers: "Servers",
      channels: "Channels, DMs and people",
      empty_except: "None yet, so file names are anonymised everywhere.",
      empty_only: "None yet, so no file name is anonymised until you add one.",
    };
  }
  $example() {
    let now = Math.max(hostLib.now_ms(), this.last_now);
    this.count = h.wrapping_add(this.count, 1);
    let rng = Rng.seeded(now, 0, this.count);
    return anonymised(Naming.read(this.host), "holiday photo.JPG", rng, now, this.offset);
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast renames each file as it goes up. Only the name changes: the file, and what you write with it, go as they were.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(NAMING));
    rows = h.append(rows, uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.$rows(
        "File names are anonymised everywhere except what you list, or only in what you list.",
      ),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
          uiLib.secondary("reset", "Clear the list"),
        ]),
      ]),
    );
    rows = h.extended(rows, formLib.sections(AFTER));
    let example = this.$example();
    rows = h.append(rows, uiLib.row([uiLib.caption("Try it")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with(
          `holiday photo.JPG becomes ${example}`,
          "As the settings above name a file now, ignoring the list and the extensions.",
          [uiLib.secondary("roll", "Try again")],
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  $flip(key) {
    let value = !this.host.boolean(key);
    this.host.set(key, value);
    {
      const value27 = [key, value];
      if (value27[0] === "spoiler" && value27[1] === true) {
        return "Your files go up as spoilers";
      } else if (value27[0] === "spoiler" && value27[1] === false) {
        return "Your files no longer go up as spoilers";
      } else if (value27[1] === true) {
        return "File names are anonymised";
      } else if (value27[1] === false) {
        return "File names stay as they are";
      }
    }
  }
  $act(key) {
    let words = this.$flip(key);
    this.$say(
      words,
      (() => {
        if (h.equal(key, "spoiler")) {
          return "eye-off";
        } else {
          return "shield";
        }
      })(),
    );
    this.$page();
    this.$draw();
  }
  $locale(answer) {
    let value28;
    let value;
    if (((value28 = answer), h.has(value28, "ok")) && ((value = value28.ok), true)) {
      this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.picker = scopeLib.Picker.default_().$labels(Anonymise.labels());
    this.picker.$load(this.host);
    {
      let answer = this.host.ask("app.locale", {}, "locale");
      if (answer != null) {
        this.$locale(answer);
      }
    }
    this.$refresh_page();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item30 of h.items(answers.replies)) {
      let tag = item30[0];
      let answer = item30[1];
      if (h.equal(tag, "locale")) {
        this.$locale(answer);
      } else {
        if (this.picker.$answered(tag, answer)) {
          redraw = true;
        }
      }
    }
    if (answers.touched()) {
      this.$page();
      this.$draw();
    } else {
      if (redraw) {
        this.$page();
      }
    }
  }
  $event(_ctx, event) {
    {
      let value31;
      if (((value31 = event), value31?.kind === "room_selected")) {
        this.room = event.room ?? "";
        this.$draw();
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value33 = h.filter(hook.subject.attachment, (arg32) => h.equal(hook.hook, "attachment_pre_upload"));
    if (!(value33 != null)) {
      return "unchanged";
    }
    let file = value33;
    {
      const value34 = this.$rename(file.room, file.name, file.upload);
      if (value34 != null) {
        let name = value34;
        return { changed: { attachment: Object.assign(h.clone(file), { name: name }) } };
      } else if (value34 == null) {
        return "unchanged";
      }
    }
  }
  $command(_ctx, command) {
    let value35 = (() => {
      if (h.equal(command.name, "spoiler")) {
        return ["spoiler", "Spoiler enabled!", "Spoiler disabled!"];
      } else {
        return ["anonymise", "Anonymising file names enabled!", "Anonymising file names disabled!"];
      }
    })();
    let key = value35[0];
    let on = value35[1];
    let off = value35[2];
    let value = command.options["value"] ?? !this.host.boolean(key);
    this.host.set(key, value);
    this.$page();
    this.$draw();
    return {
      notice: {
        text: (() => {
          if (value) {
            return on;
          } else {
            return off;
          }
        })(),
      },
    };
  }
  $input(_ctx, input) {
    const value36 = input;
    if (value36?.kind === "widget") {
      let slot = value36.slot;
      let id = value36.id;
      let value = value36.value;
      {
        const value37 = h.as_str(slot);
        if (value37 === "composer" && (() => h.equal(id, "toggle"))()) {
          this.$act("anonymise");
        } else if (value37 === "settings.page") {
          if (h.equal(id, "#opened")) {
            this.$refresh_page();
          } else {
            if (h.equal(id, "roll")) {
              this.$page();
            } else {
              if (h.equal(id, "reset")) {
                this.picker.scope.servers = h.clear(this.picker.scope.servers);
                this.picker.scope.channels = h.clear(this.picker.scope.channels);
                this.$save();
                this.$page();
                this.$draw();
              } else {
                if (this.picker.$input(this.host, id, value)) {
                  this.$page();
                  this.$draw();
                } else {
                  if (this.picker.$take_redraw()) {
                    this.$page();
                  }
                }
              }
            }
          }
        } else {
        }
      }
    } else if (value36?.kind === "menu") {
      let action = value36.action;
      {
        const value38 = h.as_str(action);
        if (value38 === "toggle") {
          this.$act("anonymise");
        } else if (value38 === "toggle_spoiler") {
          this.$act("spoiler");
        } else {
        }
      }
    } else if (value36?.kind === "keybind") {
      let action = value36.action;
      {
        const value39 = h.as_str(action);
        if (value39 === "toggle") {
          this.$act("anonymise");
        } else if (value39 === "toggle_spoiler") {
          this.$act("spoiler");
        } else {
        }
      }
    } else {
    }
  }
}
export class Method {
  static parse(text) {
    const value40 = text;
    if (value40 === "consistent") {
      return "Consistent";
    } else if (value40 === "timestamp") {
      return "Timestamp";
    } else if (value40 === "date") {
      return "Date";
    } else if (value40 === "pattern") {
      return "Pattern";
    } else {
      return "Random";
    }
  }
}
const plugin = new Anonymise();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
