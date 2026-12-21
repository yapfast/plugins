import { register, type Answer, type Batch, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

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
  return (() => {
    if (format === "bold") return ["**", "**"];
    if (format === "italic") return ["*", "*"];
    if (format === "underline") return ["__", "__"];
    if (format === "strike") return ["~~", "~~"];
    if (format === "code") return ["`", "`"];
    if (format === "spoiler") return ["||", "||"];
    if (format === "codeblock") return ["```\n", "\n```"];
  })();
}

/** `part` with the format on, or off again when `toggle` and it is there. */
export function formatPart(part: string, format: string, toggle: boolean) {
  return formatPartWith(part, format, toggle, undefined);
}

/** [`format_part`], with `wrapper` as the marks of one of BetterFormattingRedux's own formats. */
export function formatPartWith(part: string, format: string, toggle: boolean, wrapper: string | undefined) {
  if (format === "quote") {
    const all = h.all(h.lines(part), (line) => h.starts_with(line, "> "));
    return toggle && all && part.length !== 0
      ? h.collect(h.map(h.lines(part), (line) => h.trim_start_matches(line, "> "))).join("\n")
      : h.collect(h.map(h.lines(part), (line) => `> ${line}`)).join("\n");
  }
  const otherwiseResult = h.otherwise(marks(format), () =>
    h.map(
      h.filter(wrapper, (w) => w.length !== 0),
      (w) => [w, w],
    ),
  );
  if (otherwiseResult == null) return part;
  const [open, close] = otherwiseResult;
  const wrapped =
    part.length > h.len(open) + h.len(close) && h.starts_with(part, open) && h.ends_with(part, close);
  const ambiguous =
    format === "italic" && part.startsWith("**") && part.endsWith("**") && !part.startsWith("***");
  if (toggle && wrapped && !ambiguous) return part.slice(h.len(open), part.length - h.len(close));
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
  const split =
    (() => {
      if (target === "line") return h.map(h.rfind(draft, "\n"), (i) => i + 1);
      if (target === "word")
        return h.map(
          h.rfind(draft.trimEnd(), h.is_whitespace),
          (i) => i + h.map_or(h.chars(draft.slice(i)).next(), 1, h.len_utf8),
        );
    })() ?? 0;
  const splitAtResult = h.split_at(draft, split);
  const [head, part] = splitAtResult;
  const trailing = h.len(part) - h.len(part.trimEnd());
  const nextSplitAtResult = h.split_at(part, h.len(part) - trailing);
  const [core, space] = nextSplitAtResult;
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
  try {
    const index = h.requireValue(h.position(h.chars(REPLACE_LIST), (r) => h.equal(r, c)));
    return h.nth(h.chars(list), index);
  } catch (error) {
    return h.propagate(error);
  }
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
      end = h.map(
        h.filter(
          h.position(h.iter(chars.slice(at)), (c) => c === ">"),
          (close) => !chars.slice(at, at + close).some((c) => h.is_whitespace(c)),
        ),
        (close) => at + close + 1,
      );
    } else if (nextAt === "@" && (at === 0 || h.is_whitespace(chars[at - 1]))) {
      const word = h.take_while(h.iter(chars.slice(at + 1)), (c) => !h.is_whitespace(c)).count();
      end = word > 0 ? at + 1 + word : undefined;
    } else if (nextAt === ":") {
      const name = h
        .take_while(h.iter(chars.slice(at + 1)), (c) => h.is_alphanumeric(c) || c === "_")
        .count();
      end =
        name >= 2 &&
        h.get(chars, at + 1 + name) === ":" &&
        chars.slice(at + 1, at + 1 + name).some((c) => !h.is_ascii_digit(c))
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
  const chars = h.collect(h.chars(middle));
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
  for (const item of h.items(h.enumerate(h.iter(chars)))) {
    const [at, c] = item;
    if (keep[at]) {
      out.push([c, true]);
      continue;
    }
    letter += 1;
    const known = h.contains(REPLACE_LIST, c);
    const nextTable = table;
    if (nextTable != null) {
      out.push([mapped(nextTable, c) ?? c, false]);
      continue;
    }
    const put = (text: string | string[]) =>
      (out = h.extended(
        out,
        h.map(h.iter(text), (c17) => [c17, false]),
      ));
    if (format === "fullwidth") {
      put(known ? h.joinText(c.toUpperCase()) : [c]);
      if (known && !h.equal(at + 1, chars.length)) {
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
        put(h.collect(c.toUpperCase()));
      } else {
        put(h.collect(c.toLowerCase()));
      }
    } else if (format === "firstcaps" && (at === 0 || chars[at - 1] === " ")) {
      put(h.collect(c.toUpperCase()));
    } else if (format === "uppercase") {
      put(h.collect(c.toUpperCase()));
    } else if (format === "lowercase") {
      put(h.collect(c.toLowerCase()));
    } else {
      put([c]);
    }
  }
  if (format === "upsidedown" && nextConvert.reorder_upsidedown) {
    let runs = [];
    for (const nextItem of out) {
      const lastMutResult = h.last_mut(runs);
      if (lastMutResult != null && h.equal(lastMutResult[0][1], nextItem[1])) {
        let run = lastMutResult;
        run = h.append(run, nextItem);
      } else {
        runs.push([nextItem]);
      }
    }
    out = h.collect(
      h.flat_map(h.rev(h.iter(runs)), (run) => {
        if (run[0][1]) return run;
        return h.collect(h.rev(h.iter(run)));
      }),
    );
  }
  return h.joinText(h.map(h.iter(out), (item) => item[0]));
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
      const close = h.find(rest.slice(fence.length, undefined), fence);
      if (close != null) {
        const end = fence.length + close + fence.length;
        out += rest.slice(0, end);
        rest = rest.slice(end);
        continue;
      }
    }
    {
      let entry;
      let close;
      if (
        c === "<" &&
        ((entry = h.find(rest, ">")), entry != null) &&
        ((close = entry), true) &&
        !h.contains(rest.slice(0, close), h.is_whitespace)
      ) {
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
    for (const item of wrappers) {
      const [format, wrapper] = item;
      if (wrapper.length === 0 || !h.starts_with(rest, wrapper)) continue;
      const findResult = h.find(rest.slice(wrapper.length, undefined), wrapper);
      if (findResult == null) continue;
      const close = findResult;
      const middle = rest.slice(wrapper.length, wrapper.length + close);
      if (middle.length === 0) continue;
      const done = nextConvert.chain_outer
        ? transform(format, convert(middle, nextConvert), nextConvert)
        : convert(transform(format, middle, nextConvert), nextConvert);
      out += done;
      rest = rest.slice(wrapper.length + close + wrapper.length, undefined);
      continue nextChar;
    }
    out += c;
    rest = rest.slice(h.len_utf8(c), undefined);
  }
  return out;
}

export class Formatting {
  host = new Host();
  room = "";

  draw() {
    const cells = h.collect(
      h.map(
        h.filter(
          h.map(h.iter(["first", "second", "third"]), (key) => this.host.string(key)),
          (format) => label(format)[0].length !== 0,
        ),
        (format) => {
          const labelResult = label(format);
          const [glyph, name] = labelResult;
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
          const textStyle = this.host.string("button_style") === "text";
          const button =
            !textStyle && icon.length !== 0
              ? uiLib.icon_button(id, icon, name)
              : uiLib.button(id, textStyle ? name : glyph);
          return uiLib.tip(button, name);
        },
      ),
    );
    if (cells.length === 0) {
      uiLib.clear_slot("composer");
    } else {
      uiLib.set_slot("composer", uiLib.tree([uiLib.row(cells)]));
    }
  }

  run(format: string, room: string) {
    const nextRoom = room.length === 0 ? this.room : room;
    const room35 = h.as_str(nextRoom);
    const answer = this.host.ask(
      "composer.get_draft",
      {
        room: room35,
      },
      `${format}:${room35}`,
    );
    if (answer != null) {
      this.finish(format, room35, answer);
    }
  }

  finish(format: string, room: string, answer: Answer) {
    if (!(h.has(answer, "ok") && typeof answer.ok === "string")) return;
    const draft = answer.ok;
    const wrapper = h.contains(CUSTOM, format) ? this.host.string(`${format}_wrapper`) : undefined;
    const applyWithResult = applyWith(
      draft,
      format,
      this.host.string("target"),
      this.host.boolean("toggle"),
      wrapper,
    );
    if (applyWithResult != null) {
      const body = applyWithResult;
      post("composer.set_draft", {
        room,
        body,
      });
    } else {
      uiLib.toast("Write something first");
    }
  }

  convertSettings() {
    return Object.assign(new Convert(), {
      wrappers: h.collect(
        h.map(
          h.filter(h.iter(CUSTOM), (format) => this.host.boolean(`${format}_format`)),
          (format) => [format, this.host.string(`${format}_wrapper`)],
        ),
      ),
      fullwidth_wide: this.host.string("fullwidth_style") !== "spaced",
      reorder_upsidedown: this.host.boolean("reorder_upsidedown"),
      start_caps: this.host.boolean("start_caps"),
      chain_outer: this.host.string("chain_formats") !== "inner",
    });
  }

  activate() {
    this.host.load(manifest);
    showForm(
      "The composer takes three plugin buttons; each wraps your draft (or its last line or word) in its format. Every format also has a key binding in Settings > Keybinds.",
      SECTIONS,
    );
    this.host.read_all();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const splitOnceResult = h.split_once(tag, ":");
      if (splitOnceResult != null) {
        const [format, room] = splitOnceResult;
        this.finish(format, room, answer);
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleHook(hook: Hook) {
    return this.hookSend(hook);
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      const format = h.strip_prefix(id, "fmt-");
      if (format != null) {
        const room = subject.length === 0 ? this.room : subject;
        this.run(format, room);
      }
    } else if (input.kind === "keybind") {
      const action = input.action;
      const room = this.room;
      this.run(action, room);
    }
  }

  hookSend(hook: Hook) {
    const filterResult = h.filter(
      "draft" in hook.subject ? hook.subject.draft : undefined,
      (item) => hook.hook === "message_pre_send",
    );
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const settings = this.convertSettings();
    if (h.is_empty(settings.wrappers)) return "unchanged";
    const body = convert(draft.body, settings);
    if (body === draft.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body,
        }),
      },
    };
  }
}

export class Convert {
  /** The enabled formats with their wrappers, in the original's order. */
  wrappers: [string, string][] = [];

  /** `ｔｈｉｓ` when true, `T H I S` when false. */
  fullwidth_wide = false;
  reorder_upsidedown = false;
  start_caps = false;

  /** Outer: inner wrappers convert first, then the outer one over them. */
  chain_outer = false;
}

const plugin = new Formatting();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
