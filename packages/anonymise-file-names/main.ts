import { register, type Answer, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_i64 as asInteger,
  clamp,
  clone,
  contains,
  find as findItem,
  get as getField,
  is_control as isControl,
  rem_euclid as modulo,
  wrapping_add as wrappingAdd,
  wrapping_mul as wrappingMul,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, integerSetting, putStored } from "../../kit/host";
import { EXCEPT, ONLY, Picker } from "../../kit/scope";
import * as ui from "../../kit/ui";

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
  const at = lower.lastIndexOf(".tar.");
  if (at >= 0 && /^\w+$/.test(lower.slice(at + 5))) return at;
  const dot = name.lastIndexOf(".");
  if (dot >= 0) return dot;
}

/** The name and its extension (with the dot). */
export function splitName(name: string) {
  const at = extensionAt(name);
  return at == null ? [name, ""] : [name.slice(0, at), name.slice(at)];
}

/** The extensions a setting lists: lowercase, no dot, split on commas, semicolons and spaces. */
export function parseExtensions(text: string) {
  return text
    .toLowerCase()
    .split(/[,;\s]+/u)
    .map((part) => part.replace(/^\.+/, ""))
    .filter(Boolean);
}

/** Whether a file's extension is one the list picks: `mode` is `all`, `only` or `except`. A listed `tar.gz` matches a `.tar.gz`; a listed `gz` matches it too. */
export function extensionWanted(mode: string, list: string[], ext: string) {
  if (mode !== "only" && mode !== "except") return true;
  const full = ext.replace(/^\.+/, "").toLowerCase();
  const listed = !!full && (list.includes(full) || list.includes(full.slice(full.lastIndexOf(".") + 1)));
  return mode === "only" ? listed : !listed;
}

/** The date `ms` as the civil date and time in a zone `offset_minutes` from UTC: (year, month, day, hour, minute, second, millisecond). */
export function civil(ms: number, offsetMinutes: number) {
  const local = Math.trunc(ms) + offsetMinutes * 60_000;
  const [secs, millis] = [Math.floor(local / 1000), modulo(local, 1000)] as const;
  const [days, seconds] = [Math.floor(secs / 86_400), modulo(secs, 86_400)] as const;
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
  const [year, month, day, hour, minute, second, millis] = civil(ms, offsetMinutes);
  const two = (n: number) => String(n).padStart(2, "0");
  const values: Record<string, string> = {
    YYYY: String(year),
    MM: two(month),
    DD: two(day),
    HH: two(hour),
    mm: two(minute),
    ss: two(second),
    SSS: String(millis).padStart(3, "0"),
  };
  return format.replace(/YYYY|MM|DD|HH|mm|ss|SSS/g, (token) => values[token]);
}

/** A name no file system or Discord would mind: the characters a path can't hold become `_`. */
export function clean(name: string) {
  return Array.from(name)
    .map((c) => {
      if (isControl(c) || contains('/\\:*?"<>|', c)) return "_";
      return c;
    })
    .join("")
    .trim();
}

export function applyCase(text: string, caseSensitive: string) {
  if (caseSensitive === "lower") return text.toLowerCase();
  if (caseSensitive === "upper") return text.toUpperCase();
  return text;
}

/** The new name for `original`. */
export function anonymised(naming: Naming, original: string, rng: Rng, now: number, offsetMinutes: number) {
  const [stem, ext] = splitName(original);
  let body;
  const nextMethod = naming.method;
  if (nextMethod === "Pattern") {
    let out = "";
    let rest = naming.pattern;
    while (rest.length !== 0) {
      const open = findItem(rest, "{");
      if (open == null) {
        out += rest;
        break;
      }
      out += rest.slice(0, open);
      rest = rest.slice(open);
      const close = findItem(rest, "}");
      if (close == null) {
        out += rest;
        break;
      }
      const part = rest.slice(1, close);
      if (part === "prefix") {
        out += naming.prefix;
      } else if (part === "suffix") {
        out += naming.suffix;
      } else if (part === "random") {
        out += rng.string(naming.chars, naming.random_length);
      } else if (part === "timestamp") {
        out += stamp(now, rng);
      } else if (part === "date") {
        out += formatDate(naming.pattern_date, now, offsetMinutes);
      } else if (part === "original") {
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
    if (naming.keep_original && !!stem?.length) {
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
  return String(now);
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
    const randomChars = host.string("random_chars");
    if (randomChars === "mixed") {
      pool = MIXED;
    } else if (randomChars === "letters") {
      pool = LETTERS;
    } else if (randomChars === "digits") {
      pool = DIGITS;
    } else if (randomChars === "hex") {
      pool = HEX;
    } else {
      pool = READABLE;
    }
    return Object.assign(new Naming(), {
      method: Method.parse(host.string("method")),
      random_length: Math.trunc(clamp(integerSetting(host, "random_length"), 1, 64)),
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
      now ^ wrappingMul(upload, 0x9e37_79b9_7f4a_7c15) ^ wrappingMul(count, 0xd1b5_4a32_d192_ed03),
    );
  }
  next() {
    this.seed = wrappingAdd(this.seed, 0x9e37_79b9_7f4a_7c15);
    let z = this.seed;
    z = wrappingMul(z ^ (z >> 30), 0xbf58_476d_1ce4_e5b9);
    z = wrappingMul(z ^ (z >> 27), 0x94d0_49bb_1331_11eb);
    return z ^ (z >> 31);
  }
  string(pool: string, length: number) {
    const chars = Array.from(pool);
    let text = "";
    for (let i = 0; i < length; i++) text += chars[(this.next() >>> 0) % chars.length] ?? "";
    return text;
  }
}

const currentHost = new Host();
let picker = Picker.defaults();
let currentRoom = "";
/** The zone's distance from UTC, from `app.locale`, for dates. */
let offset = 0;
/** Uploads seen, to tell two names made in one millisecond apart. */
let currentCount = 0;
/** The last timestamp used and the last time seen, so names stay unique. */
let lastStamp = 0;
let lastNow = 0;

function skipReason(room: string) {
  if (!currentHost.boolean("anonymise")) return "Off";
  if (!picker.scope.covers(room)) return "NotHere";
  return "Yes";
}
/** The new name for a file, or `undefined` if it stays. */
function rename(room: string, name: string, upload: number) {
  let now = appNowMs();
  if (now === 0) {
    now = lastNow;
  } else {
    lastNow = now;
  }
  currentCount = wrappingAdd(currentCount, 1);
  const parts = splitName(name);
  const ext = parts[1];
  const list = parseExtensions(currentHost.string("extensions"));
  const wanted = extensionWanted(currentHost.string("extension_mode"), list, ext);
  let out;
  if (skipReason(room) === "Yes" && wanted) {
    if (now > 0 && now <= lastStamp) {
      now = lastStamp + 1;
    }
    lastStamp = now;
    const rng = Rng.seeded(now, upload, currentCount);
    out = anonymised(Naming.read(currentHost), name, rng, now, offset);
  } else {
    out = name;
  }
  if (currentHost.boolean("spoiler") && !out.toUpperCase().startsWith(SPOILER)) {
    out = `${SPOILER}${out}`;
  }
  return out !== name ? out : undefined;
}

function draw() {
  if (!currentHost.boolean("show_button") || currentRoom.length === 0) {
    ui.clear_slot("composer");
    return;
  }
  const why = skipReason(currentRoom);
  const words = tooltip(why, methodName(Method.parse(currentHost.string("method"))));
  const button = ui.icon_button("toggle", "shield", words);
  if (why !== "Yes") {
    button.tone = "danger";
    button.selected = true;
  }
  ui.set_slot("composer", ui.tree([ui.row([button])]));
}

function say(words: string, icon: string) {
  if (currentHost.boolean("toast")) {
    ui.toast_icon(words, icon);
  }
}

function save() {
  const scope = clone(picker.scope);
  putStored(currentHost, picker.withName(), scope);
}

function labels() {
  return {
    mode: "Anonymise file names",
    except: EXCEPT,
    only: ONLY,
    servers: "Servers",
    channels: "Channels, DMs and people",
    empty_except: "None yet, so file names are anonymised everywhere.",
    empty_only: "None yet, so no file name is anonymised until you add one.",
  };
}
/** A made-up file, named as the settings would name it now. */
function showExample() {
  const now = Math.max(appNowMs(), lastNow);
  currentCount = wrappingAdd(currentCount, 1);
  const rng = Rng.seeded(now, 0, currentCount);
  return anonymised(Naming.read(currentHost), "holiday photo.JPG", rng, now, offset);
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "Yapfast renames each file as it goes up. Only the name changes: the file, and what you write with it, go as they were.",
      ),
    ]),
  ];
  rows.push(...formSections(NAMING));
  rows.push(ui.row([ui.caption("Where")]));
  rows.push(
    ...picker.rows("File names are anonymised everywhere except what you list, or only in what you list."),
  );
  rows.push(
    ui.row([
      ui.setting_with("Start over", "Takes every server, channel and DM off the list.", [
        ui.secondary("reset", "Clear the list"),
      ]),
    ]),
  );
  rows.push(...formSections(AFTER));
  const example = showExample();
  rows.push(ui.row([ui.caption("Try it")]));
  rows.push(
    ui.row([
      ui.setting_with(
        `holiday photo.JPG becomes ${example}`,
        "As the settings above name a file now, ignoring the list and the extensions.",
        [ui.secondary("roll", "Try again")],
      ),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  picker.refresh(currentHost);
  page();
}

function flip(key: string) {
  const value = !currentHost.boolean(key);
  currentHost.set(key, value);
  if (key === "spoiler" && value === true) return "Your files go up as spoilers";
  if (key === "spoiler" && value === false) return "Your files no longer go up as spoilers";
  if (value === true) return "File names are anonymised";
  return "File names stay as they are";
}

function act(key: string) {
  const words = flip(key);
  say(words, key === "spoiler" ? "eye-off" : "shield");
  page();
  draw();
}

function locale(answer: Answer) {
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
  }
}

function handleResults(batch: Batch) {
  const answers = currentHost.absorb(batch);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (tag === "locale") {
      locale(answer);
    } else if (picker.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (answers.touched()) {
    page();
    draw();
  } else if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
    draw();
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

register({
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
    picker = Picker.defaults().withLabels(labels());
    picker.load(currentHost);
    const answer = currentHost.ask("app.locale", {}, "locale");
    if (answer != null) {
      locale(answer);
    }
    refreshPage();
    draw();
  },
  hook(hook: Hook) {
    const file = hook.hook === "attachment_pre_upload" ? hook.subject.attachment : undefined;
    if (file == null) return "unchanged";
    const renamed = rename(file.room, file.name, file.upload ?? 0);
    if (renamed != null) {
      return {
        changed: {
          attachment: Object.assign(clone(file), {
            name: renamed,
          }),
        },
      };
    } else return "unchanged";
  },
  command(command: Command) {
    const [key, on, off] =
      command.name === "spoiler"
        ? ["spoiler", "Spoiler enabled!", "Spoiler disabled!"]
        : ["anonymise", "Anonymising file names enabled!", "Anonymising file names disabled!"];
    const value = command.options.value ?? !currentHost.boolean(key);
    currentHost.set(key, value);
    page();
    draw();
    return {
      notice: {
        text: value ? on : off,
      },
    };
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id, value } = input;
      if (slot === "composer" && id === "toggle") {
        act("anonymise");
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          refreshPage();
        } else if (id === "roll") {
          page();
        } else if (id === "reset") {
          picker.scope.servers = [];
          picker.scope.channels = [];
          save();
          page();
          draw();
        } else if (picker.handleInput(currentHost, id, value)) {
          page();
          draw();
        } else if (picker.takeRedraw()) {
          page();
        }
      }
    } else if (input.kind === "menu") {
      const action = input.action;
      if (action === "toggle") {
        act("anonymise");
      } else if (action === "toggle_spoiler") {
        act("spoiler");
      }
    } else if (input.kind === "keybind") {
      const action = input.action;
      if (action === "toggle") {
        act("anonymise");
      } else if (action === "toggle_spoiler") {
        act("spoiler");
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
