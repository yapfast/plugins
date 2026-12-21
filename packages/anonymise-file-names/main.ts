import { register, type Answer, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, integerSetting, putStored } from "../../kit/host";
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

export function extensionAt(name: string) {
  const lower = name.toLowerCase();
  const at = h.rfind(lower, ".tar.");
  if (at != null) {
    const tail = lower.slice(at + 5);
    if (tail.length !== 0 && h.all(h.chars(tail), (c) => h.is_ascii_alphanumeric(c) || c === "_")) return at;
  }
  return h.rfind(name, ".");
}

/** The name and its extension (with the dot). */
export function splitName(name: string) {
  const at = extensionAt(name);
  if (at != null) {
    return h.split_at(name, at);
  } else return [name, ""];
}

/** The extensions a setting lists: lowercase, no dot, split on commas, semicolons and spaces. */
export function parseExtensions(text: string) {
  return h.collect(
    h.filter(
      h.map(
        h.split(text, (c: string) => c === "," || c === ";" || h.is_whitespace(c)),
        (part) => h.trim_start_matches(part.trim(), ".").toLowerCase(),
      ),
      (part) => !h.is_empty(part),
    ),
  );
}

/** Whether a file's extension is one the list picks: `mode` is `all`, `only` or `except`. A listed `tar.gz` matches a `.tar.gz`; a listed `gz` matches it too. */
export function extensionWanted(mode: string, list: string[], ext: string) {
  if (mode !== "only" && mode !== "except") return true;
  const full = h.trim_start_matches(ext, ".").toLowerCase();
  const last = h.rsplit(full, ".").next() ?? "";
  const listed = !h.is_empty(full) && list.some((item) => item === full || item === last);
  if (mode === "only") return listed;
  return !listed;
}

/** The date `ms` as the civil date and time in a zone `offset_minutes` from UTC: (year, month, day, hour, minute, second, millisecond). */
export function civil(ms: number, offsetMinutes: number) {
  const local = Math.trunc(ms) + offsetMinutes * 60_000;
  const entry = [h.div_euclid(local, 1000), h.rem_euclid(local, 1000)] as const;
  const [secs, millis] = entry;
  const nextEntry = [h.div_euclid(secs, 86_400), h.rem_euclid(secs, 86_400)] as const;
  const [days, seconds] = nextEntry;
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
  return [
    year,
    month,
    day,
    Math.trunc(seconds / 3600),
    Math.trunc((seconds % 3600) / 60),
    seconds % 60,
    millis,
  ];
}

/** `format` with YYYY, MM, DD, HH, mm, ss and SSS replaced (Equicord's Date method), everything else as written. */
export function formatDate(format: string, ms: number, offsetMinutes: number) {
  const civilResult = civil(ms, offsetMinutes);
  const year = civilResult[0];
  const month = civilResult[1];
  const day = civilResult[2];
  const hour = civilResult[3];
  const minute = civilResult[4];
  const second = civilResult[5];
  const millis = civilResult[6];
  const tokens = [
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
  while (rest.length !== 0) {
    for (const item of tokens) {
      const [token, value] = item;
      const after = h.strip_prefix(rest, token);
      if (after != null) {
        out += value;
        rest = after;
        continue;
      }
    }
    const chars = h.chars(rest);
    out = h.extended(out, chars.next());
    rest = h.as_str(chars);
  }
  return out;
}

/** A name no file system or Discord would mind: the characters a path can't hold become `_`. */
export function clean(name: string) {
  return h
    .joinText(
      h.map(h.chars(name), (c) => {
        if (h.is_control(c) || h.contains('/\\:*?"<>|', c)) return "_";
        return c;
      }),
    )
    .trim();
}

export function applyCase(text: string, case_: any) {
  if (case_ === "lower") return text.toLowerCase();
  if (case_ === "upper") return text.toUpperCase();
  return text;
}

/** The new name for `original`. */
export function anonymised(naming: Naming, original: string, rng: Rng, now: number, offsetMinutes: number) {
  const splitNameResult = splitName(original);
  const [stem, ext] = splitNameResult;
  let body;
  const nextMethod = naming.method;
  if (nextMethod === "Pattern") {
    let out = "";
    let rest = naming.pattern;
    while (!h.is_empty(rest)) {
      const findResult = h.find(rest, "{");
      if (findResult == null) {
        out += rest;
        break;
      }
      const open = findResult;
      out += rest.slice(0, open);
      rest = rest.slice(open);
      const nextFindResult = h.find(rest, "}");
      if (nextFindResult == null) {
        out += rest;
        break;
      }
      const close = nextFindResult;
      const sliceResult = rest.slice(1, close);
      if (sliceResult === "prefix") {
        out += naming.prefix;
      } else if (sliceResult === "suffix") {
        out += naming.suffix;
      } else if (sliceResult === "random") {
        out += rng.string(naming.chars, naming.random_length);
      } else if (sliceResult === "timestamp") {
        out += stamp(now, rng);
      } else if (sliceResult === "date") {
        out += formatDate(naming.pattern_date, now, offsetMinutes);
      } else if (sliceResult === "original") {
        out += stem;
      } else {
        out += rest.slice(0, close + 1);
      }
      rest = rest.slice(close + 1);
    }
    body = out;
  } else {
    let core;
    if (nextMethod === "Consistent") {
      core = naming.consistent;
    } else if (nextMethod === "Timestamp") {
      core = stamp(now, rng);
    } else if (nextMethod === "Date") {
      core = formatDate(naming.date_format, now, offsetMinutes);
    } else {
      core = rng.string(naming.chars, naming.random_length);
    }
    let out = `${naming.prefix}${core}${naming.suffix}`;
    if (naming.keep_original && !h.is_empty(stem)) {
      out += "_";
      out += stem;
    }
    body = out;
  }
  let nextBody = clean(applyCase(body, naming.case));
  if (nextBody.length === 0) {
    nextBody = stamp(now, rng);
  }
  const nextExt = naming.lower_extension ? ext.toLowerCase() : ext;
  return `${nextBody}${nextExt}`;
}

/** The Unix time in milliseconds, or 13 digits if the clock didn't answer. */
export function stamp(now: number, rng: Rng) {
  if (now === 0) return rng.string(DIGITS, 13);
  return h.to_string(now);
}

export function tooltip(why: string, method: string) {
  if (why === "Off") return "File names stay as they are (anonymising is off)";
  if (why === "NotHere") return "File names stay as they are (not in this place)";
  if (why === "Yes") return `File names are anonymised (${method})`;
}

export function methodName(method: string) {
  if (method === "Random") return "random characters";
  if (method === "Consistent") return "one name for every file";
  if (method === "Timestamp") return "timestamp";
  if (method === "Date") return "date";
  return "your pattern";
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

  /** `keep`, `lower` or `upper`. */
  case = "";
  keep_original = false;
  lower_extension = false;

  static read(host: Host) {
    let pool;
    const asStrResult = host.string("random_chars");
    if (asStrResult === "mixed") {
      pool = MIXED;
    } else if (asStrResult === "letters") {
      pool = LETTERS;
    } else if (asStrResult === "digits") {
      pool = DIGITS;
    } else if (asStrResult === "hex") {
      pool = HEX;
    } else {
      pool = READABLE;
    }
    return Object.assign(new Naming(), {
      method: Method.parse(host.string("method")),
      random_length: Math.trunc(h.clamp(integerSetting(host, "random_length"), 1, 64)),
      chars: pool,
      consistent: host.string("consistent_name"),
      date_format: host.string("date_format"),
      pattern: host.string("pattern"),
      pattern_date: host.string("date_format_pattern"),
      prefix: host.string("prefix"),
      suffix: host.string("suffix"),
      case: host.string("case"),
      keep_original: host.boolean("keep_original"),
      lower_extension: host.string("extension_case") === "lower",
    });
  }
}

export class Rng {
  constructor(private seed: number) {}
  static seeded(now: number, upload: number, count: number) {
    return new Rng(
      now ^ h.wrapping_mul(upload, 0x9e37_79b9_7f4a_7c15) ^ h.wrapping_mul(count, 0xd1b5_4a32_d192_ed03),
    );
  }

  next() {
    this.seed = h.wrapping_add(this.seed, 0x9e37_79b9_7f4a_7c15);
    let z = this.seed;
    z = h.wrapping_mul(z ^ (z >> 30), 0xbf58_476d_1ce4_e5b9);
    z = h.wrapping_mul(z ^ (z >> 27), 0x94d0_49bb_1331_11eb);
    return z ^ (z >> 31);
  }

  string(pool: string, length: number) {
    const chars = h.collect(h.chars(pool));
    return h.joinText(
      h.map(h.range(0, length), (item) => chars[Math.trunc((this.next() >>> 0) % h.integer(chars.length))]),
    );
  }
}

export class Anonymise {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  room = "";

  /** The zone's distance from UTC, from `app.locale`, for dates. */
  offset = 0;

  /** Uploads seen, to tell two names made in one millisecond apart. */
  count = 0;

  /** The last timestamp used and the last time seen, so names stay unique. */
  last_stamp = 0;
  last_now = 0;

  why(room: string) {
    if (!this.host.boolean("anonymise")) return "Off";
    if (!this.picker.scope.covers(room)) return "NotHere";
    return "Yes";
  }

  /** The new name for a file, or `undefined` if it stays. */
  rename(room: string, name: string, upload: number) {
    let now = appNowMs();
    if (now === 0) {
      now = this.last_now;
    } else {
      this.last_now = now;
    }
    this.count = h.wrapping_add(this.count, 1);
    const splitNameResult = splitName(name);
    const ext = splitNameResult[1];
    const list = parseExtensions(this.host.string("extensions"));
    const wanted = extensionWanted(this.host.string("extension_mode"), list, ext);
    let out;
    if (this.why(room) === "Yes" && wanted) {
      if (now > 0 && now <= this.last_stamp) {
        now = this.last_stamp + 1;
      }
      this.last_stamp = now;
      const rng = Rng.seeded(now, upload, this.count);
      out = anonymised(Naming.read(this.host), name, rng, now, this.offset);
    } else {
      out = name;
    }
    if (this.host.boolean("spoiler") && !h.starts_with(out.toUpperCase(), SPOILER)) {
      out = `${SPOILER}${out}`;
    }
    return out !== name ? out : undefined;
  }

  draw() {
    if (!this.host.boolean("show_button") || this.room.length === 0) {
      uiLib.clear_slot("composer");
      return;
    }
    const why = this.why(this.room);
    const words = tooltip(why, methodName(Method.parse(this.host.string("method"))));
    const button = uiLib.icon_button("toggle", "shield", words);
    if (why !== "Yes") {
      button.tone = "danger";
      button.selected = true;
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }

  say(words: string, icon: string) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(words, icon);
    }
  }

  save() {
    const scope = h.clone(this.picker.scope);
    putStored(this.host, this.picker.withName(), scope);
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

  /** A made-up file, named as the settings would name it now. */
  example() {
    const now = Math.max(appNowMs(), this.last_now);
    this.count = h.wrapping_add(this.count, 1);
    const rng = Rng.seeded(now, 0, this.count);
    return anonymised(Naming.read(this.host), "holiday photo.JPG", rng, now, this.offset);
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast renames each file as it goes up. Only the name changes: the file, and what you write with it, go as they were.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(NAMING));
    rows.push(uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.rows(
        "File names are anonymised everywhere except what you list, or only in what you list.",
      ),
    );
    rows.push(
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
          uiLib.secondary("reset", "Clear the list"),
        ]),
      ]),
    );
    rows = h.extended(rows, formSections(AFTER));
    const example = this.example();
    rows.push(uiLib.row([uiLib.caption("Try it")]));
    rows.push(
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

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  flip(key: string) {
    const value = !this.host.boolean(key);
    this.host.set(key, value);
    const entry = [key, value] as const;
    if (entry[0] === "spoiler" && entry[1] === true) return "Your files go up as spoilers";
    if (entry[0] === "spoiler" && entry[1] === false) return "Your files no longer go up as spoilers";
    if (entry[1] === true) return "File names are anonymised";
    return "File names stay as they are";
  }

  act(key: string) {
    const words = this.flip(key);
    this.say(words, key === "spoiler" ? "eye-off" : "shield");
    this.page();
    this.draw();
  }

  locale(answer: Answer) {
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.picker = scopeLib.Picker.defaults().withLabels(Anonymise.labels());
    this.picker.load(this.host);
    const answer = this.host.ask("app.locale", {}, "locale");
    if (answer != null) {
      this.locale(answer);
    }
    this.refreshPage();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "locale") {
        this.locale(answer);
      } else if (this.picker.handleResults(tag, answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.page();
      this.draw();
    } else if (redraw) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      this.draw();
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "attachment_pre_upload" ? hook.subject.attachment : undefined;
    if (filterResult == null) return "unchanged";
    const file = filterResult;
    const renameResult = this.rename(file.room, file.name, file.upload ?? 0);
    if (renameResult != null) {
      const name = renameResult;
      return {
        changed: {
          attachment: Object.assign(h.clone(file), {
            name,
          }),
        },
      };
    } else return "unchanged";
  }

  handleCommand(command: Command) {
    const entry =
      command.name === "spoiler"
        ? ["spoiler", "Spoiler enabled!", "Spoiler disabled!"]
        : ["anonymise", "Anonymising file names enabled!", "Anonymising file names disabled!"];
    const key = entry[0];
    const on = entry[1];
    const off = entry[2];
    const value = command.options.value ?? !this.host.boolean(key);
    this.host.set(key, value);
    this.page();
    this.draw();
    return {
      notice: {
        text: value ? on : off,
      },
    };
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "composer" && id === "toggle") {
        this.act("anonymise");
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          this.refreshPage();
        } else if (id === "roll") {
          this.page();
        } else if (id === "reset") {
          this.picker.scope.servers = h.clear(this.picker.scope.servers);
          this.picker.scope.channels = h.clear(this.picker.scope.channels);
          this.save();
          this.page();
          this.draw();
        } else if (this.picker.handleInput(this.host, id, value)) {
          this.page();
          this.draw();
        } else if (this.picker.takeRedraw()) {
          this.page();
        }
      }
    } else if (input.kind === "menu") {
      const action = input.action;
      if (action === "toggle") {
        this.act("anonymise");
      } else if (action === "toggle_spoiler") {
        this.act("spoiler");
      }
    } else if (input.kind === "keybind") {
      const action = input.action;
      if (action === "toggle") {
        this.act("anonymise");
      } else if (action === "toggle_spoiler") {
        this.act("spoiler");
      }
    }
  }
}

export class Method {
  static parse(text: string) {
    if (text === "consistent") return "Consistent";
    if (text === "timestamp") return "Timestamp";
    if (text === "date") return "Date";
    if (text === "pattern") return "Pattern";
    return "Random";
  }
}

const plugin = new Anonymise();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
