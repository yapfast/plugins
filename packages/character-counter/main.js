import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Limit", ["plan", "custom_limit", "count_spaces"]],
  ["Counter", ["where", "format", "show_after", "show_empty", "show_selected"]],
  ["Colours", ["colour_effects", "warn_at", "danger_at"]],
];
export function length(text, spaces) {
  if (spaces) {
    return h.encode_utf16(text).count();
  } else {
    return h.sum(
      h.map(
        h.filter(h.chars(text), (c) => !h.is_whitespace(c)),
        h.len_utf16,
      ),
    );
  }
}
export function selected(body, selection, spaces) {
  if (!selection) return 0;
  const bytes = h.as_bytes(body);
  const lo = Math.min(...selection),
    hi = Math.max(...selection);
  if (lo < 0 || hi > bytes.length) return 0;
  const part = h.from_utf8(bytes.subarray(lo, hi));
  return typeof part === "string" ? length(part, spaces) : 0;
}
export function tone(percent, look) {
  if (!look.effects) {
    return "normal";
  } else {
    if (percent >= look.danger_at) {
      return "danger";
    } else {
      if (percent >= look.warn_at) {
        return "warning";
      } else {
        return "muted";
      }
    }
  }
}
export function view(count, look) {
  if (h.equal(count.length, 0) && !look.show_empty) {
    return undefined;
  }

  let limit = Math.max(look.limit, 1);
  let percent = (count.length * 100.0) / limit;
  if (percent < look.show_after && !h.equal(count.length, 0)) {
    return undefined;
  }

  let shown2;
  {
    const value3 = h.as_str(look.format);
    if (value3 === "left") {
      let left = h.integer(limit) - h.integer(count.length);
      if (left >= 0) {
        shown2 = `${left} left`;
      } else {
        shown2 = `${-left} over`;
      }
    } else if (value3 === "used") {
      shown2 = h.to_string(count.length);
    } else if (value3 === "percent") {
      shown2 = `${h.integer(Math.floor(percent))}%`;
    } else {
      shown2 = `${count.length}/${limit}`;
    }
  }
  let words4;
  if (look.show_selected && count.selected > 0) {
    words4 = `${count.selected}/${shown2}`;
  } else {
    words4 = shown2;
  }

  let detail = `${count.length} of ${limit} characters (${h.integer(Math.floor(percent))}%)`;
  if (count.length > limit) {
    detail += `, ${count.length - limit} over: it needs ${h.div_ceil(count.length, limit)} messages`;
  } else {
    detail += `, ${limit - count.length} left`;
  }

  if (count.selected > 0) {
    detail += `; ${count.selected} selected`;
  }

  return Object.assign(new View(), { words: words4, tone: tone(percent, look), detail: detail });
}
export function composer_tree(view5) {
  let cells = [];
  if (
    (() => {
      const value6 = view5.tone;
      if (value6 === "warning" || value6 === "danger") {
        return true;
      } else {
        return false;
      }
    })()
  ) {
    let glyph = uiLib.icon_button("level", "text-case", view5.detail);
    glyph["tone"] = view5.tone;
    glyph["selected"] = true;
    cells = h.append(cells, glyph);
  }

  cells = h.append(cells, uiLib.tip(uiLib.button("count", view5.words), view5.detail));
  return uiLib.tree([uiLib.row(cells)]);
}
export function banner_tree(view7) {
  return uiLib.tree([
    uiLib.row([
      uiLib.with_icon(uiLib.toned(uiLib.text(view7.words), view7.tone), "text-case"),
      uiLib.muted(view7.detail),
    ]),
  ]);
}
export class Look {
  limit = 0;
  format = "";
  show_after = 0;
  show_empty = false;
  show_selected = false;
  effects = false;
  warn_at = 0;
  danger_at = 0;
}
export class Counted {
  length = 0;
  selected = 0;
}
export class View {
  words = "";
  tone = "";
  detail = "";
}
export class Counter {
  host = new hostLib.Host();
  room = "";
  counts = Object.create(null);
  drawn = undefined;
  $look() {
    let limit8;
    {
      const value9 = h.as_str(this.host.string("plan"));
      if (value9 === "nitro") {
        limit8 = 4000;
      } else if (value9 === "custom") {
        limit8 = h.integer(h.clamp(hostLib.integer(this.host, "custom_limit"), 1, 100_000));
      } else {
        limit8 = 2000;
      }
    }
    return Object.assign(new Look(), {
      limit: limit8,
      format: this.host.string("format"),
      show_after: h.clamp(hostLib.number(this.host, "show_after"), 0.0, 100.0),
      show_empty: this.host.boolean("show_empty"),
      show_selected: this.host.boolean("show_selected"),
      effects: this.host.boolean("colour_effects"),
      warn_at: hostLib.number(this.host, "warn_at"),
      danger_at: hostLib.number(this.host, "danger_at"),
    });
  }
  $clear() {
    let slot = h.take(this.drawn, (v) => (this.drawn = undefined));
    if (slot != null) {
      uiLib.clear_slot(slot);
    }
  }
  $draw() {
    let look = this.$look();
    let count = h.get(this.counts, this.room) ?? "";
    let value11 = view(count, look);
    if (!(value11 != null)) {
      this.$clear();
      return;
    }
    let view12 = value11;
    let value13 = (() => {
      if (h.equal(this.host.string("where"), "banner")) {
        return ["banner", banner_tree(view12)];
      } else {
        return ["composer", composer_tree(view12)];
      }
    })();
    let slot = value13[0];
    let tree = value13[1];
    if (h.is_some_and(this.drawn, (old) => !h.equal(old, slot))) {
      this.$clear();
    }

    uiLib.set_slot(slot, tree);
    this.drawn = slot;
  }
  $ask_draft(room) {
    if (h.is_empty(room)) {
      return;
    }

    let tag = `draft:${room}`;
    {
      let answer = this.host.ask("composer.get_draft", { room: room, detail: true }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      let value15 = h.strip_prefix(tag, "draft:");
      if (!(value15 != null)) {
        return;
      }
      let room = value15;
      let value16 = answer;
      if (!h.has(value16, "ok")) {
        return;
      }
      let draft = value16.ok;
      let spaces = this.host.boolean("count_spaces");
      let value18 = (() => {
        const value17 = draft;
        if (typeof value17 === "string") {
          let body = value17;
          return [h.clone(body), undefined];
        } else {
          let other = value17;
          return [
            h.as_str(other?.["body"]) ?? "",
            h.and_then(h.as_array(other?.["selection"]), (pair) => {
              try {
                return [
                  h.integer(h.requireValue(h.as_u64(h.requireValue(h.first(pair))))),
                  h.integer(h.requireValue(h.as_u64(h.requireValue(h.get(pair, 1))))),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          ];
        }
      })();
      let body = value18[0];
      let selection = value18[1];
      let count = Object.assign(new Counted(), {
        length: length(body, spaces),
        selected: selected(body, selection, spaces),
      });
      h.insert(this.counts, room, count);
      if (h.equal(room, this.room)) {
        this.$draw();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    formLib.show(
      "Counts what you type in the message box against Discord's limit, and warns you before a message gets too long.",
      SECTIONS,
    );
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item19 of h.items(answers.replies)) {
      let tag = item19[0];
      let answer = item19[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$clear();
      this.$draw();
      let room = h.clone(this.room);
      if (!h.is_empty(room)) {
        this.$ask_draft(room);
      }
    }
  }
  $event(_ctx, event) {
    {
      const value20 = h.as_str(h.to_string(event.kind));
      if (value20 === "room_selected") {
        this.room = event.room ?? "";
        let room = h.clone(this.room);
        this.$draw();
        this.$ask_draft(room);
      } else if (value20 === "composer_change") {
        let room = h.as_str(event.payload?.["room"]) ?? event.room ?? "";
        let text = h.as_str(event.payload?.["text"]) ?? "";
        let spaces = this.host.boolean("count_spaces");
        h.insert(
          this.counts,
          h.clone(room),
          Object.assign(new Counted(), { length: length(text, spaces), selected: 0 }),
        );
        if (h.is_empty(this.room)) {
          this.room = h.clone(room);
        }

        if (h.equal(room, this.room)) {
          this.$draw();
          if (this.host.boolean("show_selected")) {
            this.$ask_draft(room);
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value21 = input;
    if (!(value21?.kind === "widget")) {
      return;
    }
    let slot = value21.slot;
    let id = value21.id;
    if (h.equal(slot, "composer") && (h.equal(id, "count") || h.equal(id, "level"))) {
      let room = h.clone(this.room);
      this.$ask_draft(room);
      let look = this.$look();
      let count = h.get(this.counts, room) ?? "";
      let shown = Object.assign(look, { show_after: 0.0, show_empty: true });
      {
        let view23 = view(count, shown);
        if (view23 != null) {
          uiLib.toast(view23.detail);
        }
      }
    }
  }
}
const plugin = new Counter();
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
