import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [["What to clean", ["emoji", "bars", "small_caps", "categories", "direct"]]];
export const SMALL_CAPS = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
export function plain(c) {
  let n = h.integer(c);
  {
    let value1;
    let at;
    if (
      ((value1 = h.position(h.chars(SMALL_CAPS), (small) => h.equal(small, c))), value1 != null) &&
      ((at = value1), true)
    ) {
      return String.fromCodePoint("a".charCodeAt(0) + h.integer(at));
    }
  }
  {
    const value2 = n;
    if (value2 >= 0xff01 && value2 <= 0xff5e) {
      return h.from_u32(n - 0xff01 + 0x21);
    } else if (value2 >= 0x1d400 && value2 <= 0x1d6a3) {
      let at = (n - 0x1d400) % 52;
      return (() => {
        if (at < 26) {
          return String.fromCodePoint("A".charCodeAt(0) + h.integer(at));
        } else {
          return String.fromCodePoint("a".charCodeAt(0) + h.integer(at - 26));
        }
      })();
    } else if (value2 >= 0x1d7ce && value2 <= 0x1d7ff) {
      return String.fromCodePoint("0".charCodeAt(0) + h.integer((n - 0x1d7ce) % 10));
    } else if (value2 >= 0x24b6 && value2 <= 0x24cf) {
      return String.fromCodePoint("A".charCodeAt(0) + h.integer(n - 0x24b6));
    } else if (value2 >= 0x24d0 && value2 <= 0x24e9) {
      return String.fromCodePoint("a".charCodeAt(0) + h.integer(n - 0x24d0));
    } else {
      return undefined;
    }
  }
}
export function pictographic(c) {
  return (() => {
    const value3 = h.integer(c);
    if (
      value3 === 0xa9 ||
      value3 === 0xae ||
      value3 === 0x203c ||
      value3 === 0x2049 ||
      value3 === 0x2122 ||
      value3 === 0x2139 ||
      (value3 >= 0x2194 && value3 <= 0x21aa) ||
      (value3 >= 0x231a && value3 <= 0x23ff) ||
      value3 === 0x24c2 ||
      (value3 >= 0x25a0 && value3 <= 0x27bf) ||
      (value3 >= 0x2900 && value3 <= 0x2bff) ||
      value3 === 0x3030 ||
      value3 === 0x303d ||
      value3 === 0x3297 ||
      value3 === 0x3299 ||
      (value3 >= 0x1f000 && value3 <= 0x1faff)
    ) {
      return true;
    } else {
      return false;
    }
  })();
}
export function ascii_printable(c) {
  return c >= " " && c <= "~";
}
export function clean(name, voice, rules) {
  let separator4;
  if (voice) {
    separator4 = " ";
  } else {
    separator4 = "-";
  }

  let chars = h.collect(
    h.map(h.chars(name), (c) => {
      if (rules.small_caps) {
        return plain(c) ?? c;
      } else {
        return c;
      }
    }),
  );
  if (rules.emoji) {
    let kept = [];
    let at = 0;
    while (at < h.len(chars)) {
      let value5 = [chars[at], h.last(kept)];
      let c = value5[0];
      let previous = value5[1];
      if (pictographic(c)) {
        if (h.is_some_and(previous, (p) => !ascii_printable(p) && !h.is_alphanumeric(p))) {
          kept.pop();
        }

        at += 1;
        if (
          h.is_some_and(
            h.get(chars, at),
            (n) => !ascii_printable(n) && !h.is_alphanumeric(n) && !pictographic(n),
          )
        ) {
          at += 1;
        }

        continue;
      }

      kept = h.append(kept, c);
      at += 1;
    }

    chars = kept;
  }

  let out = "";
  let at = 0;
  while (at < h.len(chars)) {
    let c = chars[at];
    let mark =
      rules.bars &&
      (h.equal(c, "|") || (!h.is_alphabetic(c) && !ascii_printable(c) && !h.is_alphanumeric(c)));
    if (mark) {
      if (h.ends_with(out, "-")) {
        out = out.slice(0, -1);
      }

      out = h.append(out, separator4);
      if (h.equal(h.get(chars, at + 1), "-")) {
        at += 1;
      }
    } else {
      out = h.append(out, c);
    }

    at += 1;
  }

  let collapsed = "";
  for (const item6 of h.items(h.chars(out))) {
    let c = item6;
    if (h.equal(c, "-") && h.ends_with(collapsed, "-")) {
      continue;
    }

    collapsed = h.append(collapsed, c);
  }
  let cleaned = h.trim_matches(collapsed, "-").trim();
  if (h.is_empty(cleaned)) {
    return name;
  } else {
    return cleaned;
  }
}
export class Rules {
  emoji = false;
  bars = false;
  small_caps = false;
}
export class Clean {
  host = new hostLib.Host();
  scope = scopeLib.Picker.default_();
  marked = [];
  static default_() {
    return Object.assign(new Clean(), {
      host: new hostLib.Host(),
      scope: scopeLib.Picker.default_().$labels(
        Object.assign(scopeLib.Labels.default_(), {
          mode: "Where names are cleaned",
          except: "Everywhere except these",
          only: "Only in these",
        }),
      ),
      marked: [],
    });
  }
  $rules() {
    return Object.assign(new Rules(), {
      emoji: this.host.boolean("emoji"),
      bars: this.host.boolean("bars"),
      small_caps: this.host.boolean("small_caps"),
    });
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
    rows = h.extended(
      rows,
      this.scope.$rows(
        "A channel on the second list keeps its name as it is. Right-click a channel and choose Keep original name to add it.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $apply() {
    let value7 = requestLib.Request.new_("rooms.list", {}).$call();
    if (!(h.has(value7, "ok") && Array.isArray(value7.ok))) {
      return;
    }
    let list = value7.ok;
    let rules = this.$rules();
    let value8 = [this.host.boolean("categories"), this.host.boolean("direct")];
    let categories = value8[0];
    let direct = value8[1];
    let wanted = [];
    for (const item9 of h.items(list)) {
      let room = item9;
      let value10 = [h.as_str(room?.["id"]), h.as_str(room?.["name"])];
      if (!(value10[0] != null && value10[1] != null)) {
        continue;
      }
      let id = value10[0];
      let name = value10[1];
      let one_to_one = (h.as_bool(room?.["dm"]) ?? false) && !(h.as_bool(room?.["group"]) ?? false);
      if (one_to_one || ((h.as_bool(room?.["dm"]) ?? false) && !direct) || !this.scope.scope.$covers(id)) {
        continue;
      }

      let cleaned = clean(name, h.as_bool(room?.["voice"]) ?? false, rules);
      if (!h.equal(cleaned, name)) {
        wanted = h.append(wanted, [id, cleaned]);
      }

      {
        let value11;
        let category;
        let label;
        if (
          categories &&
          ((value11 = [h.as_str(room?.["category_id"]), h.as_str(room?.["category_name"])]),
          value11[0] != null && value11[1] != null) &&
          ((category = value11[0]), true) &&
          ((label = value11[1]), true)
        ) {
          let cleaned12 = clean(label, false, rules);
          if (
            !h.equal(cleaned12, label) &&
            !h.any(h.iter(wanted), (arg13) => {
              let id14 = arg13[0];
              return h.equal(id14, category);
            })
          ) {
            wanted = h.append(wanted, [category, cleaned12]);
          }
        }
      }
    }
    let keep = h.unique(
      h.map(h.iter(wanted), (arg15) => {
        let id = arg15[0];
        return h.as_str(id);
      }),
    );
    for (const item16 of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      let id = item16;
      if (!h.contains(keep, h.as_str(id))) {
        rowsLib.clear(id).$done();
      }
    }
    for (const item17 of h.items(wanted)) {
      let id = item17[0];
      let name = item17[1];
      rowsLib.RowMark.room(id).$name(name).$send();
      h.insert(this.marked, h.clone(id));
    }
  }
  $toggle(room) {
    let cleaned = this.scope.scope.$covers(room);
    let allow = this.scope.scope.allow;
    let channels = this.scope.scope.channels;
    let listed = h.any(h.iter(channels), (channel) => h.equal(channel.id, room));
    if (h.equal(cleaned, allow)) {
      h.retain(channels, (channel) => !h.equal(channel.id, room));
    } else {
      if (!listed) {
        channels = h.append(
          channels,
          Object.assign(new scopeLib.Named(), {
            id: room,
            name: h.rsplit(room, ":").next() ?? room,
            icon: "",
          }),
        );
      }
    }

    hostLib.put(this.host, this.scope.$name(), this.scope.scope);
    uiLib.toast(
      (() => {
        if (cleaned) {
          return "Keeping this channel's name as it is";
        } else {
          return "Cleaning this channel's name again";
        }
      })(),
    );
    this.$apply();
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.scope.$load(this.host);
    this.$apply();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item18 of h.items(answers.replies)) {
      let tag = item18[0];
      let answer = item18[1];
      redraw |= this.scope.$answered(tag, answer);
    }
    if (redraw) {
      this.$apply();
      this.$page();
    }
  }
  $event(_ctx, _event) {
    this.$apply();
    return undefined;
  }
  $input(_ctx, input) {
    const value19 = input;
    if (
      value19?.kind === "menu" &&
      (() => {
        let action = value19.action;
        let target = value19.target;
        return h.equal(action, "keep");
      })()
    ) {
      let action = value19.action;
      let target = value19.target;
      this.$toggle(target);
    } else if (
      value19?.kind === "widget" &&
      (() => {
        let slot = value19.slot;
        let id = value19.id;
        let value = value19.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value19.slot;
      let id = value19.id;
      let value = value19.value;

      if (h.equal(id, "#opened")) {
        this.scope.$refresh(this.host);
        return this.$page();
      }

      if (this.scope.$input(this.host, id, value) | this.scope.$take_redraw()) {
        this.$apply();
        this.$page();
      }
    } else {
    }
  }
}
const plugin = Clean.default_();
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
