import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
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
export function label(format) {
  const value1 = format;
  if (value1 === "bold") {
    return ["B", "Bold"];
  } else if (value1 === "italic") {
    return ["I", "Italic"];
  } else if (value1 === "underline") {
    return ["U", "Underline"];
  } else if (value1 === "strike") {
    return ["S", "Strikethrough"];
  } else if (value1 === "code") {
    return ["</>", "Inline code"];
  } else if (value1 === "spoiler") {
    return ["▒", "Spoiler"];
  } else if (value1 === "quote") {
    return ["❝", "Quote"];
  } else if (value1 === "codeblock") {
    return ["{ }", "Code block"];
  } else if (value1 === "superscript") {
    return ["x²", "Superscript"];
  } else if (value1 === "smallcaps") {
    return ["Sᴄ", "Smallcaps"];
  } else if (value1 === "fullwidth") {
    return ["Ｆ", "Full width"];
  } else if (value1 === "upsidedown") {
    return ["ʇ", "Upsidedown"];
  } else if (value1 === "varied") {
    return ["VaR", "Varied caps"];
  } else if (value1 === "leet") {
    return ["1337", "Leet (1337)"];
  } else if (value1 === "thicc") {
    return ["乇", "Extra thicc"];
  } else if (value1 === "firstcaps") {
    return ["Aa", "First caps"];
  } else if (value1 === "uppercase") {
    return ["AB", "Uppercase"];
  } else if (value1 === "lowercase") {
    return ["ab", "Lowercase"];
  } else {
    return ["", ""];
  }
}
export function marks(format) {
  return (() => {
    const value2 = format;
    if (value2 === "bold") {
      return ["**", "**"];
    } else if (value2 === "italic") {
      return ["*", "*"];
    } else if (value2 === "underline") {
      return ["__", "__"];
    } else if (value2 === "strike") {
      return ["~~", "~~"];
    } else if (value2 === "code") {
      return ["`", "`"];
    } else if (value2 === "spoiler") {
      return ["||", "||"];
    } else if (value2 === "codeblock") {
      return ["```\n", "\n```"];
    } else {
      return undefined;
    }
  })();
}
export function format_part(part, format, toggle) {
  return format_part_with(part, format, toggle, undefined);
}
export function format_part_with(part, format, toggle, wrapper) {
  if (h.equal(format, "quote")) {
    let all = h.lines(part).all((line) => h.starts_with(line, "> "));
    return (() => {
      if (toggle && all && !h.is_empty(part)) {
        return h.collect(h.map(h.lines(part), (line) => h.trim_start_matches(line, "> "))).join("\n");
      } else {
        return h.collect(h.map(h.lines(part), (line) => `> ${line}`)).join("\n");
      }
    })();
  }

  let value3 = h.otherwise(marks(format), () =>
    h.map(
      h.filter(wrapper, (w) => !h.is_empty(w)),
      (w) => [w, w],
    ),
  );
  if (!(value3 != null)) {
    return part;
  }
  let open = value3[0];
  let close = value3[1];
  let wrapped =
    h.len(part) > h.len(open) + h.len(close) && h.starts_with(part, open) && h.ends_with(part, close);
  let ambiguous =
    h.equal(format, "italic") &&
    h.starts_with(part, "**") &&
    h.ends_with(part, "**") &&
    !h.starts_with(part, "***");
  if (toggle && wrapped && !ambiguous) {
    return part.slice(h.len(open), h.len(part) - h.len(close));
  }

  return `${open}${part}${close}`;
}
export function apply(draft, format, target, toggle) {
  return apply_with(draft, format, target, toggle, undefined);
}
export function apply_with(draft, format, target, toggle, wrapper) {
  if (h.is_empty(draft.trim())) {
    return undefined;
  }

  let split =
    (() => {
      const value4 = target;
      if (value4 === "line") {
        return h.map(h.rfind(draft, "\n"), (i) => i + 1);
      } else if (value4 === "word") {
        return h.map(
          h.rfind(draft.trimEnd(), h.is_whitespace),
          (i) => i + h.map_or(h.chars(draft.slice(i, undefined)).next(), 1, h.len_utf8),
        );
      } else {
        return undefined;
      }
    })() ?? 0;
  let value5 = h.split_at(draft, split);
  let head = value5[0];
  let part = value5[1];
  let trailing = h.len(part) - h.len(part.trimEnd());
  let value6 = h.split_at(part, h.len(part) - trailing);
  let core = value6[0];
  let space = value6[1];
  return `${head}${format_part_with(core, format, toggle, wrapper)}${space}`;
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
export function mapped(list, c) {
  try {
    let index = h.requireValue(h.chars(REPLACE_LIST).position((r) => h.equal(r, c)));
    return h.chars(list).nth(index);
  } catch (error) {
    return h.propagate(error);
  }
}
export function protected_mask(chars) {
  let mask = Array.from({ length: h.len(chars) }, () => false);
  let at = 0;
  while (at < h.len(chars)) {
    let end7;
    {
      const value8 = chars[at];
      if (value8 === "<") {
        end7 = h.map(
          h.filter(
            h.iter(chars.slice(at, undefined)).position((c) => h.equal(c, ">")),
            (close) => !h.iter(chars.slice(at, at + close)).any((c) => h.is_whitespace(c)),
          ),
          (close) => at + close + 1,
        );
      } else if (value8 === "@" && (() => h.equal(at, 0) || h.is_whitespace(chars[at - 1]))()) {
        let word = h
          .iter(chars.slice(at + 1, undefined))
          .take_while((c) => !h.is_whitespace(c))
          .count();
        end7 = word > 0 ? at + 1 + word : undefined;
      } else if (value8 === ":") {
        let name = h
          .iter(chars.slice(at + 1, undefined))
          .take_while((c) => h.is_alphanumeric(c) || h.equal(c, "_"))
          .count();
        end7 =
          name >= 2 &&
          h.equal(h.get(chars, at + 1 + name), ":") &&
          h.iter(chars.slice(at + 1, at + 1 + name)).any((c) => !h.is_ascii_digit(c))
            ? at + name + 2
            : undefined;
      } else {
        end7 = undefined;
      }
    }
    {
      const value9 = end7;
      if (value9 != null) {
        let end10 = value9;

        mask.fill(true, at, end10);
        at = end10;
      } else if (value9 == null) {
        at += 1;
      }
    }
  }

  return mask;
}
export function transform(format, middle, convert11) {
  let chars = h.collect(h.chars(middle));
  let keep = protected_mask(chars);
  let table12;
  {
    const value13 = format;
    if (value13 === "superscript") {
      table12 = SUPERSCRIPT_LIST;
    } else if (value13 === "smallcaps") {
      table12 = SMALL_CAPS_LIST;
    } else if (value13 === "upsidedown") {
      table12 = UPSIDE_DOWN_LIST;
    } else if (value13 === "leet") {
      table12 = LEET_LIST;
    } else if (value13 === "thicc") {
      table12 = THICC_LIST;
    } else if (value13 === "fullwidth" && (() => convert11.fullwidth_wide)()) {
      table12 = FULLWIDTH_LIST;
    } else {
      table12 = undefined;
    }
  }
  let out = [];
  let letter = 0;
  for (const item14 of h.items(h.iter(chars).enumerate())) {
    let at = item14[0];
    let c = item14[1];
    if (keep[at]) {
      out = h.append(out, [c, true]);
      continue;
    }

    letter += 1;
    let known = h.contains(REPLACE_LIST, c);
    {
      let table16 = table12;
      if (table16 != null) {
        out = h.append(out, [mapped(table16, c) ?? c, false]);
        continue;
      }
    }
    let put = (text) => {
      return (out = h.extended(
        out,
        h.map(h.iter(text), (c17) => [c17, false]),
      ));
    };
    {
      const value18 = format;
      if (value18 === "fullwidth") {
        put(
          (() => {
            if (known) {
              return h.joinText(c.toUpperCase());
            } else {
              return [c];
            }
          })(),
        );
        if (known && !h.equal(at + 1, h.len(chars))) {
          put([" "]);
        }
      } else if (value18 === "varied") {
        let cased = c.toLowerCase() !== c.toUpperCase();
        if (!cased) {
          letter -= 1;
        }

        if (!known) {
          put([c]);
        } else {
          if (h.equal(letter % 2, Number(convert11.start_caps))) {
            put(h.collect(c.toUpperCase()));
          } else {
            put(h.collect(c.toLowerCase()));
          }
        }
      } else if (value18 === "firstcaps" && (() => h.equal(at, 0) || h.equal(chars[at - 1], " "))()) {
        put(h.collect(c.toUpperCase()));
      } else if (value18 === "uppercase") {
        put(h.collect(c.toUpperCase()));
      } else if (value18 === "lowercase") {
        put(h.collect(c.toLowerCase()));
      } else {
        put([c]);
      }
    }
  }
  if (h.equal(format, "upsidedown") && convert11.reorder_upsidedown) {
    let runs = [];
    for (const item19 of h.items(out)) {
      let item = item19;
      {
        const value20 = h.last_mut(runs);
        if (
          value20 != null &&
          (() => {
            let run = value20;
            return h.equal(run[0][1], item[1]);
          })()
        ) {
          let run = value20;
          run = h.append(run, item);
        } else {
          runs = h.append(runs, [item]);
        }
      }
    }
    out = h.collect(
      h
        .iter(runs)
        .rev()
        .flat_map((run) => {
          if (run[0][1]) {
            return run;
          } else {
            return h.collect(h.iter(run).rev());
          }
        }),
    );
  }

  return h.joinText(
    h.map(h.iter(out), (arg21) => {
      let c = arg21[0];
      return c;
    }),
  );
}
export function convert(text, convert22) {
  let out = "";
  let rest = text;
  {
    const wrappers = convert22.wrappers.filter(([, mark]) => mark && text.includes(mark));
    if (!wrappers.length) return text;
    nextChar: while (rest.length) {
      const c = String.fromCodePoint(rest.codePointAt(0));
      if (h.equal(c, "`")) {
        let fence24;
        if (h.starts_with(rest, "```")) {
          fence24 = "```";
        } else {
          fence24 = "`";
        }

        {
          let close = h.find(rest.slice(h.len(fence24), undefined), fence24);
          if (close != null) {
            let end = h.len(fence24) + close + h.len(fence24);
            out += rest.slice(0, end);
            rest = rest.slice(end, undefined);
            continue;
          }
        }
      }

      {
        let value26;
        let close;
        if (
          h.equal(c, "<") &&
          ((value26 = h.find(rest, ">")), value26 != null) &&
          ((close = value26), true) &&
          !h.contains(rest.slice(0, close), h.is_whitespace)
        ) {
          out += rest.slice(0, close + 1);
          rest = rest.slice(close + 1, undefined);
          continue;
        }
      }
      if (h.equal(c, "\\")) {
        let next = rest.codePointAt(1) > 65535 ? 2 : 1;
        out += rest.slice(0, 1 + next);
        rest = rest.slice(1 + next, undefined);
        continue;
      }

      for (const item27 of wrappers) {
        let format = item27[0];
        let wrapper = item27[1];
        if (h.is_empty(wrapper) || !h.starts_with(rest, h.as_str(wrapper))) {
          continue;
        }

        let value28 = h.find(rest.slice(h.len(wrapper), undefined), h.as_str(wrapper));
        if (!(value28 != null)) {
          continue;
        }
        let close = value28;
        let middle = rest.slice(h.len(wrapper), h.len(wrapper) + close);
        if (h.is_empty(middle)) {
          continue;
        }

        let done29;
        if (convert22.chain_outer) {
          done29 = transform(format, convert(middle, convert22), convert22);
        } else {
          done29 = convert(transform(format, middle, convert22), convert22);
        }

        out += done29;
        rest = rest.slice(h.len(wrapper) + close + h.len(wrapper), undefined);
        continue nextChar;
      }
      out = h.append(out, c);
      rest = rest.slice(h.len_utf8(c), undefined);
    }
  }
  return out;
}
export class Formatting {
  host = new hostLib.Host();
  room = "";
  $draw() {
    let cells = h.collect(
      h.map(
        h.filter(
          h.map(h.iter(["first", "second", "third"]), (key) => this.host.string(key)),
          (format) => !h.is_empty(label(format)[0]),
        ),
        (format) => {
          let value30 = label(format);
          let glyph = value30[0];
          let name = value30[1];
          let icon31;
          {
            const value32 = h.as_str(format);
            if (value32 === "bold") {
              icon31 = "bold";
            } else if (value32 === "italic") {
              icon31 = "italic";
            } else if (value32 === "strike") {
              icon31 = "strikethrough";
            } else if (value32 === "code") {
              icon31 = "code";
            } else {
              icon31 = "";
            }
          }
          let id = `fmt-${format}`;
          let text_style = h.equal(this.host.string("button_style"), "text");
          let button33;
          if (!text_style && !h.is_empty(icon31)) {
            button33 = uiLib.icon_button(id, icon31, name);
          } else {
            button33 = uiLib.button(
              id,
              (() => {
                if (text_style) {
                  return name;
                } else {
                  return glyph;
                }
              })(),
            );
          }

          return uiLib.tip(button33, name);
        },
      ),
    );
    if (h.is_empty(cells)) {
      uiLib.clear_slot("composer");
    } else {
      uiLib.set_slot("composer", uiLib.tree([uiLib.row(cells)]));
    }
  }
  $run(format, room) {
    let room34;
    if (h.is_empty(room)) {
      room34 = h.clone(this.room);
    } else {
      room34 = room;
    }

    let room35 = h.as_str(room34);
    let answer = this.host.ask("composer.get_draft", { room: room35 }, `${format}:${room35}`);
    {
      let answer37 = answer;
      if (answer37 != null) {
        this.$finish(format, room35, answer37);
      }
    }
  }
  $finish(format, room, answer) {
    let value38 = answer;
    if (!(h.has(value38, "ok") && typeof value38.ok === "string")) {
      return;
    }
    let draft = value38.ok;
    let wrapper = h.contains(CUSTOM, format) ? (() => this.host.string(`${format}_wrapper`))() : undefined;
    {
      const value39 = apply_with(
        draft,
        format,
        this.host.string("target"),
        this.host.boolean("toggle"),
        wrapper,
      );
      if (value39 != null) {
        let body = value39;
        hostLib.post("composer.set_draft", { room: room, body: body });
      } else if (value39 == null) {
        uiLib.toast("Write something first");
      }
    }
  }
  $convert_settings() {
    return Object.assign(new Convert(), {
      wrappers: h.collect(
        h.map(
          h.filter(h.iter(CUSTOM), (format) => this.host.boolean(`${format}_format`)),
          (format) => [format, this.host.string(`${format}_wrapper`)],
        ),
      ),
      fullwidth_wide: !h.equal(this.host.string("fullwidth_style"), "spaced"),
      reorder_upsidedown: this.host.boolean("reorder_upsidedown"),
      start_caps: this.host.boolean("start_caps"),
      chain_outer: !h.equal(this.host.string("chain_formats"), "inner"),
    });
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(
      "The composer takes three plugin buttons; each wraps your draft (or its last line or word) in its format. Every format also has a key binding in Settings > Keybinds.",
      SECTIONS,
    );
    this.host.read_all();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }

    for (const item40 of h.items(answers.replies)) {
      let tag = item40[0];
      let answer = item40[1];
      {
        let value41;
        let format;
        let room;
        if (
          ((value41 = h.split_once(tag, ":")), value41 != null) &&
          ((format = value41[0]), true) &&
          ((room = value41[1]), true)
        ) {
          this.$finish(format, room, answer);
        }
      }
    }
  }
  $event(_ctx, event) {
    {
      let value42;
      if (((value42 = event), value42?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    return this.$hook_send(hook);
  }
  $input(_ctx, input) {
    const value43 = input;
    if (value43?.kind === "widget") {
      let id = value43.id;
      let subject = value43.subject;

      let format = h.strip_prefix(id, "fmt-");
      if (format != null) {
        let room45;
        if (h.is_empty(subject)) {
          room45 = h.clone(this.room);
        } else {
          room45 = subject;
        }

        this.$run(format, room45);
      }
    } else if (value43?.kind === "keybind") {
      let action = value43.action;
      {
        let room = h.clone(this.room);
        this.$run(action, room);
      }
    } else {
    }
  }
  $hook_send(hook) {
    let value48 = h.filter(hook.subject.draft, (arg46) =>
      (() => {
        const value47 = hook.hook;
        if (value47 === "message_pre_send") {
          return true;
        } else {
          return false;
        }
      })(),
    );
    if (!(value48 != null)) {
      return "unchanged";
    }
    let draft = value48;
    let settings = this.$convert_settings();
    if (h.is_empty(settings.wrappers)) {
      return "unchanged";
    }

    let body = convert(draft.body, settings);
    if (h.equal(body, draft.body)) {
      return "unchanged";
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
  }
}
export class Convert {
  wrappers = [];
  fullwidth_wide = false;
  reorder_upsidedown = false;
  start_caps = false;
  chain_outer = false;
}
const plugin = new Formatting();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
