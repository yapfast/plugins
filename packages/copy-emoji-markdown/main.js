import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
import NAMES from "./src/names.tsv" with { type: "text" };
export { NAMES };
export function custom_at(text) {
  try {
    let rest = h.requireValue(h.strip_prefix(text, "<"));
    let value3 = (() => {
      const value1 = h.strip_prefix(rest, "a:");
      if (value1 != null) {
        let rest2 = value1;
        return [true, rest2];
      } else if (value1 == null) {
        return [false, h.requireValue(h.strip_prefix(rest, ":"))];
      }
    })();
    let animated = value3[0];
    let rest4 = value3[1];
    let close = h.requireValue(h.find(rest4, ">"));
    let value5 = h.requireValue(h.split_once(rest4.slice(0, close), ":"));
    let name = value5[0];
    let id = value5[1];
    let fits =
      !h.is_empty(name) &&
      h.len(name) <= 32 &&
      h
        .bytes(name)
        .all(
          (b) => h.is_ascii_alphanumeric(b) || h.equal(b, "_".charCodeAt(0)) || h.equal(b, "~".charCodeAt(0)),
        ) &&
      textLib.is_snowflake(id);
    let used = h.len(text) - h.len(rest4) + close + 1;
    return fits
      ? (() => [{ variant: "Custom", ...{ name: plain_name(name), id: id, animated: animated } }, used])()
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function plain_name(name) {
  const value6 = h.rsplit_once(name, "~");
  if (
    value6 != null &&
    (() => {
      let base = value6[0];
      let digits = value6[1];
      return !h.is_empty(base) && !h.is_empty(digits) && h.bytes(digits).all((b) => h.is_ascii_digit(b));
    })()
  ) {
    let base = value6[0];
    let digits = value6[1];
    return base;
  } else {
    return name;
  }
}
export const TONES = ["\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}"];
export function written(emoji, style, names) {
  const value7 = emoji;
  if (value7?.variant === "Custom") {
    let name = value7.name;
    let id = value7.id;
    let animated = value7.animated;
    {
      const value8 = style.format;
      if (value8 === "url") {
        return `${h.discord_emoji_url(id, animated)}?size=${style.size}`;
      } else if (value8 === "id") {
        return h.clone(id);
      } else if (value8 === "name") {
        return `:${name}:`;
      } else {
        return `<${(() => {
          if (animated) {
            return "a";
          } else {
            return "";
          }
        })()}:${name}:${id}>`;
      }
    }
  } else if (value7?.variant === "Standard") {
    let glyph = value7.data;
    {
      let named = () => h.map(names.$name_of(glyph), (name) => `:${name}:`);
      {
        const value9 = style.format;
        if (value9 === "name") {
          return h.otherwise(named(), () => h.clone(glyph));
        } else if (true && (() => style.unicode)()) {
          return h.clone(glyph);
        } else {
          return h.otherwise(named(), () => h.clone(glyph));
        }
      }
    }
  }
}
export function emoji_in(text, standard, names) {
  let out = [];
  let plain = "";
  let rest = text;
  {
    let value10;
    let open;
    while (((value10 = h.find(rest, "<")), value10 != null) && ((open = value10), true)) {
      plain += rest.slice(0, open);
      {
        const value11 = custom_at(rest.slice(open, undefined));
        if (value11 != null) {
          let emoji = value11[0];
          let used = value11[1];

          if (!h.contains(out, emoji)) {
            out = h.append(out, emoji);
          }

          plain = h.append(plain, " ");
          rest = rest.slice(open + used, undefined);
        } else if (value11 == null) {
          plain = h.append(plain, "<");
          rest = rest.slice(open + 1, undefined);
        }
      }
    }
  }
  plain += rest;
  if (standard) {
    for (const item12 of h.items(names.$standard_in(plain))) {
      let glyph = item12;
      let emoji = { variant: "Standard", data: glyph };
      if (!h.contains(out, emoji)) {
        out = h.append(out, emoji);
      }
    }
  }

  return out;
}
export class Names {
  rows = [];
  longest = 0;
  static load() {
    let rows = h.collect(h.lines(NAMES).filter_map((line) => h.split_once(line, "\t")));
    h.sort_unstable(rows);
    let longest =
      h
        .map(h.iter(rows), (arg13) => {
          let glyph = arg13[0];
          return h.chars(glyph).count();
        })
        .max() ?? 1;
    return Object.assign(new Names(), { rows: rows, longest: longest });
  }
  $find(glyph) {
    return h.map(
      h.ok(
        h.binary_search_by_key(this.rows, glyph, (arg14) => {
          let g = arg14[0];
          return g;
        }),
      ),
      (at) => this.rows[at][1],
    );
  }
  $name_of(emoji) {
    try {
      let plain = h.joinText(h.filter(h.chars(emoji), (c) => !h.equal(c, "\u{FE0F}")));
      {
        let name = this.$find(plain);
        if (name != null) {
          return name;
        }
      }
      let tone = h.requireValue(h.chars(plain).find_map((c) => h.iter(TONES).position((t) => h.equal(t, c))));
      let base = h.joinText(h.filter(h.chars(plain), (c) => !h.contains(TONES, c)));
      return h.map(this.$find(base), (name) => `${name}_tone${tone + 1}`);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $standard_in(text) {
    let chars = h.collect(h.filter(h.chars(text), (c) => !h.equal(c, "\u{FE0F}")));
    let out = [];
    let at = 0;
    while (at < h.len(chars)) {
      let matched = 0;
      for (const item16 of h.items(h.range(1, Math.min(this.longest, h.len(chars) - at) + 1).rev())) {
        let length = item16;
        let piece = h.joinText(h.iter(chars.slice(at, at + length)));
        if (this.$find(piece) != null) {
          matched = length;
          break;
        }
      }
      if (h.equal(matched, 0)) {
        at += 1;
        continue;
      }

      let end = at + matched;
      if (h.is_some_and(h.get(chars, end), (c) => h.contains(TONES, c))) {
        end += 1;
      }

      while (h.equal(h.get(chars, end), "\u{200D}") && end + 1 < h.len(chars)) {
        end += 2;
        if (h.is_some_and(h.get(chars, end), (c) => h.contains(TONES, c))) {
          end += 1;
        }
      }

      out = h.append(out, h.joinText(h.iter(chars.slice(at, end))));
      at = end;
    }

    return out;
  }
}
export class Style {
  format = "";
  unicode = false;
  size = 0;
}
export class CopyEmoji {
  host = new hostLib.Host();
  names = undefined;
  room = "";
  offered = [];
  again = undefined;
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Emoji", [form(["copy_unicode", "format", "size"])]);
    rows = h.extended(rows, uiLib.group("Messages", [form(["message_standard", "several", "toast"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $names() {
    return (this.names ??= Names.load());
  }
  $style() {
    return [
      this.host.string("format"),
      this.host.boolean("copy_unicode"),
      h.parse(this.host.string("size")) ?? 48,
    ];
  }
  $text_of(emoji) {
    let value17 = this.$style();
    let format = value17[0];
    let unicode = value17[1];
    let size = value17[2];
    let style = Object.assign(new Style(), { format: format, unicode: unicode, size: size });
    let names = (this.names ??= Names.load());
    return written(emoji, style, names);
  }
  $copy(text, what) {
    const value18 = this.host.ask("clipboard.write", { text: text }, "copy");
    if (value18 != null && h.has(value18, "denied")) {
      this.again = text;
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Ready to copy")]),
          uiLib.row([uiLib.code(uiLib.clip(text, 2000))]),
          uiLib.end_buttons([uiLib.primary("copy.again", "Copy")]),
        ]),
      );
    } else if (value18 != null && h.has(value18, "error")) {
      let message = value18.error?.message ?? value18.denied?.reason;
      uiLib.toast(`Couldn't copy: ${message}`);
    } else {
      if (this.host.boolean("toast")) {
        if (h.equal(what, uiLib.clip(text, 120)) && h.equal(this.host.string("format"), "markdown")) {
          uiLib.toast("Success! Copied emoji markdown.");
        } else {
          uiLib.toast(`Copied ${what}`);
        }
      }
    }
  }
  $copy_emoji(emoji) {
    let text = this.$text_of(emoji);
    let shown = uiLib.clip(text, 120);
    this.$copy(text, shown);
  }
  $reaction(key, emoji) {
    let key19 = key.trim();
    if (h.is_empty(key19)) {
      return;
    }

    let named_a = h.map(
      h.filter(h.rsplit_once(key19, ":"), (arg21) => {
        let name = arg21[0];
        let id = arg21[1];
        return !h.is_empty(name) && !h.contains(name, ":") && textLib.is_snowflake(id);
      }),
      (arg20) => {
        let name = arg20[0];
        let id = arg20[1];
        return Object.assign({}, { name: name, id: id, animated: false, key: key19, url: undefined });
      },
    );
    let parsed = h.filter(
      h.otherwise(h.clone(emoji), () => h.discord_Emoji_parse(key19)),
      (found) => found.id != null || named_a == null,
    );
    {
      const value22 = parsed ?? named_a;
      if (value22 != null) {
        let found = value22;
        {
          const value23 = found.id;
          if (value23 != null) {
            let id = value23;
            this.$copy_emoji({
              variant: "Custom",
              ...{ name: plain_name(found.name), id: id, animated: found.animated },
            });
          } else if (value23 == null) {
            this.$copy_emoji({ variant: "Standard", data: found.key });
          }
        }
      } else if (value22 == null) {
        let what = `${key19}: no ID came with this emoji`;
        let toast = this.host.boolean("toast");
        this.$copy(key19, what);
        if (!toast) {
          uiLib.toast(what);
        }
      }
    }
  }
  $offer(title, emoji, places) {
    let rows = [uiLib.row([uiLib.title(title)])];
    for (const item24 of h.items(h.iter(emoji).enumerate())) {
      let index = item24[0];
      let one = item24[1];
      let text = this.$text_of(one);
      let value26 = (() => {
        const value25 = one;
        if (value25?.variant === "Standard") {
          let glyph = value25.data;
          {
            let names = (this.names ??= Names.load());
            return [
              "",
              h.map_or_else(
                names.$name_of(glyph),
                () => h.clone(glyph),
                (name) => `:${name}:`,
              ),
            ];
          }
        } else if (value25?.variant === "Custom") {
          let name = value25.name;
          let id = value25.id;
          let animated = value25.animated;

          return [`${h.discord_emoji_url(id, animated)}?size=48`, `:${name}:`];
        }
      })();
      let picture = value26[0];
      let shown = value26[1];
      let name =
        h.clone(
          h.filter(
            h.and_then(places, (p) => h.get(p, index)),
            (p) => !h.is_empty(p),
          ),
        ) ?? shown;
      let entry = uiLib.list_row(picture, name, uiLib.clip(text, 200), false, [
        uiLib.ghost(`copy.${index}`, "Copy"),
      ]);
      entry["width"] = 32;
      rows = h.append(rows, uiLib.row([entry]));
    }
    if (h.len(emoji) > 1 && places == null) {
      rows = h.append(rows, uiLib.end_buttons([uiLib.primary("copy.all", "Copy all")]));
    }

    this.offered = emoji;
    uiLib.dialog(uiLib.tree(rows));
  }
  $open_room() {
    return h.clone(this.room);
  }
  $message(message) {
    let room = this.$open_room();
    {
      let answer = this.host.ask("messages.get", { room: room, message: message }, "message");
      if (answer != null) {
        this.$reply("message", answer);
      }
    }
  }
  $listed(message) {
    let body =
      h.filter(h.as_str(message?.["body_raw"]), (raw) => !h.is_empty(raw)) ??
      h.as_str(message?.["body"]) ??
      "";
    let standard = this.host.boolean("message_standard");
    let found = emoji_in(body, standard, this.$names());
    this.$finish_listing(found);
  }
  $finish_listing(found) {
    const value28 = h.len(found);
    if (value28 === 0) {
      uiLib.toast("No emoji in that message's text");
    } else if (value28 === 1) {
      this.$copy_emoji(found[0]);
    } else if (true && (() => h.equal(this.host.string("several"), "all"))()) {
      this.$copy_all(found);
    } else {
      this.$offer("Emoji in this message", found, undefined);
    }
  }
  $copy_all(all) {
    let text = h.collect(h.map(h.iter(all), (one) => this.$text_of(one)));
    let separator29;
    if (h.equal(this.host.string("format"), "url")) {
      separator29 = "\n";
    } else {
      separator29 = " ";
    }

    let joined = text.join(separator29);
    this.$copy(joined, `${h.len(all)} emoji`);
  }
  $reply(tag, answer) {
    if (h.equal(tag, "message")) {
      {
        const value30 = answer;
        if (h.has(value30, "ok")) {
          let message = value30.ok;
          this.$listed(message);
        } else if (h.has(value30, "error") || h.has(value30, "denied")) {
          let message = value30.error?.message ?? value30.denied?.reason;

          uiLib.toast(`Couldn't read that message: ${message}`);
        } else {
        }
      }
      return;
    }

    if (h.equal(tag, "copy")) {
      {
        let value31;
        let reason;
        if (
          ((value31 = answer), h.has(value31, "denied") || h.has(value31, "error")) &&
          ((reason = value31.error?.message ?? value31.denied?.reason), true)
        ) {
          uiLib.toast(`Couldn't copy: ${reason}`);
        }
      }
      return;
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    for (const item32 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item32[0];
      let answer = item32[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value33;
      if (((value33 = event), value33?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(ctx, input) {
    const value34 = input;
    if (
      value34?.kind === "widget" &&
      (() => {
        let slot = value34.slot;
        let id = value34.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value34.slot;
      let id = value34.id;

      if (h.equal(id, "#opened")) {
        this.$page();
      }
    } else if (value34?.kind === "menu") {
      let action = value34.action;
      let target = value34.target;
      {
        const value35 = h.as_str(action);
        if (value35 === "reaction") {
          this.$reaction(target, ctx.emoji);
        } else if (value35 === "message") {
          this.$message(target);
        } else {
        }
      }
    } else if (
      value34?.kind === "widget" &&
      (() => {
        let slot = value34.slot;
        let id = value34.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value34.slot;
      let id = value34.id;
      {
        let offered = h.clone(this.offered);
        if (h.equal(id, "copy.again")) {
          let text = h.take(this.again, (v) => (this.again = undefined));
          if (text != null) {
            this.$copy(text, "it");
          }
        } else {
          if (h.equal(id, "copy.all")) {
            this.$copy_all(offered);
          } else {
            let value37;
            let one;
            if (
              ((value37 = h.and_then(
                h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n))),
                (n) => h.get(offered, n),
              )),
              value37 != null) &&
              ((one = value37), true)
            ) {
              this.$copy_emoji(one);
            }
          }
        }
      }
    } else {
    }
  }
}
const plugin = new CopyEmoji();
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
