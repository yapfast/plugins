import { post, register, type Answer, type Batch, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  all as allMatch,
  as_str as asString,
  chars as characters,
  collect,
  contains,
  ends_with as endsWith,
  filter as filterValue,
  find as findItem,
  is_ascii_digit as isAsciiDigit,
  is_whitespace as isWhitespace,
  joinText,
  len_utf8 as lenUtf8,
  lines,
  map as mapValue,
  nth,
  position as findPosition,
  split_once as splitOnce,
  starts_with as startsWith,
  strip_prefix as stripPrefix,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host } from "../../kit/host";
import * as ui from "../../kit/ui";

export const SECTIONS = [
  ["Toolbar buttons", ["first", "second", "third", "button_style"]],
  [
    "Active formats",
    [
      "superscript_format",
      "smallcaps_format",
      "fullwidth_format",
      "upsidedown_format",
      "varied_format",
      "leet_format",
      "thicc_format",
      "firstcaps_format",
      "uppercase_format",
      "lowercase_format",
    ],
  ],
  [
    "Wrapper options",
    [
      "superscript_wrapper",
      "smallcaps_wrapper",
      "fullwidth_wrapper",
      "upsidedown_wrapper",
      "varied_wrapper",
      "leet_wrapper",
      "thicc_wrapper",
      "firstcaps_wrapper",
      "uppercase_wrapper",
      "lowercase_wrapper",
    ],
  ],
  ["Formatting options", ["fullwidth_style", "reorder_upsidedown", "start_caps"]],
  ["Functional options", ["chain_formats", "target", "toggle"]],
];
export const CUSTOM = [
  "superscript",
  "smallcaps",
  "fullwidth",
  "upsidedown",
  "varied",
  "leet",
  "thicc",
  "firstcaps",
  "uppercase",
  "lowercase",
];

/** A format's icon-style glyph and its name (the text style and the tooltip). */
export function label(format: string) {
  if (format === "bold") return ["B", "Bold"];
  if (format === "italic") return ["I", "Italic"];
  if (format === "underline") return ["U", "Underline"];
  if (format === "strike") return ["S", "Strikethrough"];
  if (format === "code") return ["</>", "Inline code"];
  if (format === "spoiler") return ["▒", "Spoiler"];
  if (format === "quote") return ["❝", "Quote"];
  if (format === "codeblock") return ["{ }", "Code block"];
  if (format === "superscript") return ["x²", "Superscript"];
  if (format === "smallcaps") return ["Sᴄ", "Smallcaps"];
  if (format === "fullwidth") return ["Ｆ", "Full width"];
  if (format === "upsidedown") return ["ʇ", "Upsidedown"];
  if (format === "varied") return ["VaR", "Varied caps"];
  if (format === "leet") return ["1337", "Leet (1337)"];
  if (format === "thicc") return ["乇", "Extra thicc"];
  if (format === "firstcaps") return ["Aa", "First caps"];
  if (format === "uppercase") return ["AB", "Uppercase"];
  if (format === "lowercase") return ["ab", "Lowercase"];
  return ["", ""];
}

export function marks(format: string) {
  if (format === "bold") return ["**", "**"];
  if (format === "italic") return ["*", "*"];
  if (format === "underline") return ["__", "__"];
  if (format === "strike") return ["~~", "~~"];
  if (format === "code") return ["`", "`"];
  if (format === "spoiler") return ["||", "||"];
  if (format === "codeblock") return ["```\n", "\n```"];
}

/** `part` with the format on, or off again when `toggle` and it is there. */
export function formatPart(part: string, format: string, toggle: boolean) {
  return formatPartWith(part, format, toggle, undefined);
}

/** [`format_part`], with `wrapper` as the marks of one of BetterFormattingRedux's own formats. */
export function formatPartWith(part: string, format: string, toggle: boolean, wrapper: string | undefined) {
  if (format === "quote") {
    const all = allMatch(lines(part), (line) => line.startsWith("> "));
    return toggle && all && part.length !== 0
      ? collect(mapValue(lines(part), (line) => trimStartMatches(line, "> "))).join("\n")
      : collect(mapValue(lines(part), (line) => `> ${line}`)).join("\n");
  }
  const pair =
    marks(format) ??
    mapValue(
      filterValue(wrapper, (w) => w.length !== 0),
      (w) => [w, w],
    );
  if (pair == null) return part;
  const [open, close] = pair;
  const wrapped = part.length > open.length + close.length && startsWith(part, open) && endsWith(part, close);
  const ambiguous =
    format === "italic" && part.startsWith("**") && part.endsWith("**") && !part.startsWith("***");
  if (toggle && wrapped && !ambiguous) return part.slice(open.length, part.length - close.length);
  return `${open}${part}${close}`;
}

/** The draft with its chosen part formatted; `undefined` for an empty one. */
export function apply(draft: string, format: string, target: string, toggle: boolean) {
  return applyWith(draft, format, target, toggle, undefined);
}

/** [`apply`], with the wrapper of one of BetterFormattingRedux's own formats. */
export function applyWith(
  draft: string,
  format: string,
  target: string,
  toggle: boolean,
  wrapper: string | undefined,
) {
  if (draft.trim().length === 0) return;
  let split = 0;
  if (target === "line") split = draft.lastIndexOf("\n") + 1;
  else if (target === "word") split = draft.trimEnd().search(/\S*$/);
  const head = draft.slice(0, split),
    part = draft.slice(split);
  const core = part.trimEnd(),
    space = part.slice(core.length);
  return `${head}${formatPartWith(core, format, toggle, wrapper)}${space}`;
}
export const REPLACE_LIST =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}";

export const SMALL_CAPS_LIST =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ{|}";
export const SUPERSCRIPT_LIST =
  " !\"#$%&'⁽⁾*⁺,⁻./⁰¹²³⁴⁵⁶⁷⁸⁹:;<⁼>?@ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁνᵂˣʸᶻ[\\]^_`ᵃᵇᶜᵈᵉᶠᵍʰᶦʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ{|}";

export const UPSIDE_DOWN_LIST =
  " ¡\"#$%℘,)(*+'-˙/0Ɩ↊Ɛ߈ϛ9ㄥ86:;>=<¿@∀ᗺƆᗡƎℲꓨHIՐꓘꓶWNOԀꝹꓤSꓕꓵΛMX⅄Z]\\[^‾,ɐqɔpǝɟᵷɥᴉɾʞꞁɯuodbɹsʇnʌʍxʎz}|{";
export const FULLWIDTH_LIST =
  "　！＂＃＄％＆＇（）＊＋，－．／０１２３４５６７８９：；＜＝＞？＠ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ［＼］＾＿｀ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ｛｜｝";

export const LEET_LIST =
  " !\"#$%&'()*+,-./0123456789:;<=>?@48CD3FG#IJK1MN0PQЯ57UVWXY2[\\]^_`48cd3fg#ijk1mn0pqЯ57uvwxy2{|}";
export const THICC_LIST =
  "　!\"#$%&'()*+,-./0123456789:;<=>?@卂乃匚刀乇下厶卄工丁长乚从ん口尸㔿尺丂丅凵リ山乂丫乙[\\]^_`卂乃匚刀乇下厶卄工丁长乚从ん口尸㔿尺丂丅凵リ山乂丫乙{|}";

export function mapped(list: string, c: string) {
  const index = findPosition(characters(REPLACE_LIST), (r) => r === c);
  if (index == null) return;
  return nth(characters(list), index);
}

export function protectedMask(chars: string[]) {
  const mask = Array.from(
    {
      length: chars.length,
    },
    () => false,
  );
  let at = 0;
  while (at < chars.length) {
    let end;
    const nextAt = chars[at];
    if (nextAt === "<") {
      const close = chars.indexOf(">", at);
      if (close >= 0 && !chars.slice(at, close).some(isWhitespace)) end = close + 1;
    } else if (nextAt === "@" && (at === 0 || isWhitespace(chars[at - 1]))) {
      let word = 0;
      while (at + 1 + word < chars.length && !isWhitespace(chars[at + 1 + word])) word++;
      end = word > 0 ? at + 1 + word : undefined;
    } else if (nextAt === ":") {
      let name = 0;
      while (at + 1 + name < chars.length && /^[\p{L}\p{N}_]$/u.test(chars[at + 1 + name])) name++;
      end =
        name >= 2 &&
        chars[at + 1 + name] === ":" &&
        chars.slice(at + 1, at + 1 + name).some((c) => !isAsciiDigit(c))
          ? at + name + 2
          : undefined;
    } else {
      end = undefined;
    }
    const nextEnd = end;
    if (nextEnd != null) {
      mask.fill(true, at, nextEnd);
      at = nextEnd;
    } else {
      at += 1;
    }
  }
  return mask;
}

/** One format applied to `middle`, as the original's `doFormat` does it, except that what the host wires after the send is left as written. */
export function transform(format: string, middle: string, nextConvert: Convert) {
  const chars = Array.from(middle);
  const keep = protectedMask(chars);
  let table;
  if (format === "superscript") {
    table = SUPERSCRIPT_LIST;
  } else if (format === "smallcaps") {
    table = SMALL_CAPS_LIST;
  } else if (format === "upsidedown") {
    table = UPSIDE_DOWN_LIST;
  } else if (format === "leet") {
    table = LEET_LIST;
  } else if (format === "thicc") {
    table = THICC_LIST;
  } else if (format === "fullwidth" && nextConvert.fullwidth_wide) {
    table = FULLWIDTH_LIST;
  } else {
    table = undefined;
  }
  let out: [string, boolean][] = [];
  let letter = 0;
  for (const [at, c] of chars.entries()) {
    if (keep[at]) {
      out.push([c, true]);
      continue;
    }
    letter += 1;
    const known = contains(REPLACE_LIST, c);
    const nextTable = table;
    if (nextTable != null) {
      out.push([mapped(nextTable, c) ?? c, false]);
      continue;
    }
    const put = (text: string | string[]) => {
      if (typeof text === "string") out.push([text, false]);
      else for (const c of text) out.push([c, false]);
    };
    if (format === "fullwidth") {
      put(known ? joinText(c.toUpperCase()) : [c]);
      if (known && at + 1 !== chars.length) {
        put([" "]);
      }
    } else if (format === "varied") {
      const cased = c.toLowerCase() !== c.toUpperCase();
      if (!cased) {
        letter -= 1;
      }
      if (!known) {
        put([c]);
      } else if (letter % 2 === Number(nextConvert.start_caps)) {
        put(Array.from(c.toUpperCase()));
      } else {
        put(Array.from(c.toLowerCase()));
      }
    } else if (format === "firstcaps" && (at === 0 || chars[at - 1] === " ")) {
      put(Array.from(c.toUpperCase()));
    } else if (format === "uppercase") {
      put(Array.from(c.toUpperCase()));
    } else if (format === "lowercase") {
      put(Array.from(c.toLowerCase()));
    } else {
      put([c]);
    }
  }
  if (format === "upsidedown" && nextConvert.reorder_upsidedown) {
    const runs: [string, boolean][][] = [];
    for (const nextItem of out) {
      const run = runs.at(-1);
      if (run != null && run[0][1] === nextItem[1]) {
        run.push(nextItem);
      } else {
        runs.push([nextItem]);
      }
    }
    out = runs.reverse().flatMap((run) => (run[0][1] ? run : run.reverse()));
  }
  return out.map((item) => item[0]).join("");
}

export function convert(text: string, nextConvert: Convert) {
  let out = "";
  let rest = text;
  const wrappers = nextConvert.wrappers.filter(([, mark]) => mark && text.includes(mark));
  if (!wrappers.length) return text;
  nextChar: while (rest.length) {
    const c = String.fromCodePoint(rest.codePointAt(0)!);
    if (c === "`") {
      const fence = rest.startsWith("```") ? "```" : "`";
      const close = findItem(rest.slice(fence.length), fence);
      if (close != null) {
        const end = fence.length + close + fence.length;
        out += rest.slice(0, end);
        rest = rest.slice(end);
        continue;
      }
    }
    {
      const close = c === "<" ? rest.indexOf(">") : -1;
      if (close >= 0 && !/\s/u.test(rest.slice(0, close))) {
        out += rest.slice(0, close + 1);
        rest = rest.slice(close + 1);
        continue;
      }
    }
    if (c === "\\") {
      const next = rest.codePointAt(1)! > 65535 ? 2 : 1;
      out += rest.slice(0, 1 + next);
      rest = rest.slice(1 + next);
      continue;
    }
    for (const [format, wrapper] of wrappers) {
      if (wrapper.length === 0 || !rest.startsWith(wrapper)) continue;
      const close = findItem(rest.slice(wrapper.length), wrapper);
      if (close == null) continue;
      const middle = rest.slice(wrapper.length, wrapper.length + close);
      if (middle.length === 0) continue;
      const done = nextConvert.chain_outer
        ? transform(format, convert(middle, nextConvert), nextConvert)
        : convert(transform(format, middle, nextConvert), nextConvert);
      out += done;
      rest = rest.slice(wrapper.length + close + wrapper.length);
      continue nextChar;
    }
    out += c;
    rest = rest.slice(lenUtf8(c));
  }
  return out;
}

const host = new Host();
let currentRoom = "";

function draw() {
  const cells = ["first", "second", "third"]
    .map((key) => host.string(key))
    .filter((format) => label(format)[0].length !== 0)
    .map((format) => {
      const [glyph, name] = label(format);
      let icon;
      if (format === "bold") {
        icon = "bold";
      } else if (format === "italic") {
        icon = "italic";
      } else if (format === "strike") {
        icon = "strikethrough";
      } else if (format === "code") {
        icon = "code";
      } else {
        icon = "";
      }
      const id = `fmt-${format}`;
      const textStyle = host.string("button_style") === "text";
      const button =
        !textStyle && icon.length !== 0
          ? ui.icon_button(id, icon, name)
          : ui.button(id, textStyle ? name : glyph);
      return ui.tip(button, name);
    });
  if (cells.length === 0) {
    ui.clear_slot("composer");
  } else {
    ui.set_slot("composer", ui.tree([ui.row(cells)]));
  }
}

function onRun(format: string, room: string) {
  const nextRoom = room.length === 0 ? currentRoom : room;
  const roomId = asString(nextRoom);
  const answer = host.ask(
    "composer.get_draft",
    {
      room: roomId,
    },
    `${format}:${roomId}`,
  );
  if (answer != null) {
    finish(format, roomId, answer);
  }
}

function finish(format: string, room: string, answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && typeof answer.ok === "string")) return;
  const draft = answer.ok;
  const wrapper = CUSTOM.includes(format) ? host.string(`${format}_wrapper`) : undefined;
  const body = applyWith(draft, format, host.string("target"), host.boolean("toggle"), wrapper);
  if (body != null) {
    post("composer.set_draft", {
      room,
      body,
    });
  } else {
    ui.toast("Write something first");
  }
}

function convertSettings(): Convert {
  return {
    wrappers: CUSTOM.filter((format) => host.boolean(`${format}_format`)).map((format) => [
      format,
      host.string(`${format}_wrapper`),
    ]),
    fullwidth_wide: host.string("fullwidth_style") !== "spaced",
    reorder_upsidedown: host.boolean("reorder_upsidedown"),
    start_caps: host.boolean("start_caps"),
    chain_outer: host.string("chain_formats") !== "inner",
  };
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  if (answers.touched()) {
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    const parts = splitOnce(tag, ":");
    if (parts != null) {
      const [format, room] = parts;
      finish(format, room, answer);
    }
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

function hookSend(hook: Hook) {
  const match = filterValue(
    "draft" in hook.subject ? hook.subject.draft : undefined,
    (item) => hook.hook === "message_pre_send",
  );
  if (match == null) return "unchanged";
  const draft = match;
  const settings = convertSettings();
  if (settings.wrappers.length === 0) return "unchanged";
  const body = convert(draft.body, settings);
  if (body === draft.body) return "unchanged";
  return {
    changed: {
      draft: {
        ...draft,
        body,
      },
    },
  };
}

export type Convert = {
  /** The enabled formats with their wrappers, in the original's order. */ wrappers: [
    string,
    string,
  ][] /** `ｔｈｉｓ` when true, `T H I S` when false. */;
  fullwidth_wide: boolean;
  reorder_upsidedown: boolean;
  start_caps: boolean /** Outer: inner wrappers convert first, then the outer one over them. */;
  chain_outer: boolean;
};

register({
  activate() {
    host.load(manifest);
    showForm(
      "The composer takes three plugin buttons; each wraps your draft (or its last line or word) in its format. Every format also has a key binding in Settings > Keybinds.",
      SECTIONS,
    );
    host.read_all();
    draw();
  },
  hook(hook: Hook) {
    return hookSend(hook);
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { id, subject } = input;
      const format = stripPrefix(id, "fmt-");
      if (format != null) {
        const room = subject.length === 0 ? currentRoom : subject;
        onRun(format, room);
      }
    } else if (input.kind === "keybind") {
      const action = input.action;
      const room = currentRoom;
      onRun(action, room);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
