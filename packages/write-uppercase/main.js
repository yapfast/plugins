import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Where", ["quick_toggle", "normal", "edits"]],
  ["Text", ["blocked", "lines", "skip_code"]],
];
export function code_ranges(text) {
  let out = [];
  let at = 0;
  {
    let value1;
    let open;
    while (((value1 = h.find(text.slice(at, undefined), "`")), value1 != null) && ((open = value1), true)) {
      let start = at + open;
      let ticks = h
        .chars(text.slice(start, undefined))
        .take_while((c) => h.equal(c, "`"))
        .count();
      let fence = h.repeat("`", ticks);
      let after = start + ticks;
      {
        const value2 = h.find(text.slice(after, undefined), fence);
        if (value2 != null) {
          let close = value2;
          {
            let end = after + close + ticks;
            out = h.append(out, [start, end]);
            at = end;
          }
        } else if (value2 == null) {
          out = h.append(out, [start, h.len(text)]);
          break;
        }
      }
    }
  }
  return out;
}
export function in_ranges(ranges, at) {
  return h.iter(ranges).any((arg3) => {
    let start = arg3[0];
    let end = arg3[1];
    return at >= start && at < end;
  });
}
export function starts(text, lines) {
  let chars = h.collect(h.char_indices(text));
  let out = [0];
  let i = 0;
  while (i < h.len(chars)) {
    if (
      (() => {
        const value4 = chars[i][1];
        if (value4 === "." || value4 === "!" || value4 === "?") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      let j = i;
      while (
        j < h.len(chars) &&
        (() => {
          const value5 = chars[j][1];
          if (value5 === "." || value5 === "!" || value5 === "?") {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        j += 1;
      }

      while (
        j < h.len(chars) &&
        (() => {
          const value6 = chars[j][1];
          if (value6 === "'" || value6 === '"' || value6 === ")" || value6 === "]") {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        j += 1;
      }

      let space = j;
      while (j < h.len(chars) && h.is_whitespace(chars[j][1])) {
        j += 1;
      }

      if (j > space && j < h.len(chars)) {
        out = h.append(out, chars[j][0]);
      }

      i = Math.max(j, i + 1);
    } else {
      if (lines && h.equal(chars[i][1], "\n")) {
        let j = i + 1;
        while (j < h.len(chars) && h.is_whitespace(chars[j][1])) {
          j += 1;
        }

        if (j < h.len(chars)) {
          out = h.append(out, chars[j][0]);
        }

        i = Math.max(j, i + 1);
      } else {
        i += 1;
      }
    }
  }

  return out;
}
export function capitalise(text, options) {
  let ranges7;
  if (options.skip_code) {
    ranges7 = code_ranges(text);
  } else {
    ranges7 = [];
  }

  let out = "";
  let last = 0;
  for (const item8 of h.items(starts(text, options.lines))) {
    let start = item8;
    if (start < last || in_ranges(ranges7, start)) {
      continue;
    }

    let rest = text.slice(start, undefined);
    let value9 = h.chars(rest).next();
    if (!(value9 != null)) {
      continue;
    }
    let first = value9;
    let lower = rest.toLowerCase();
    if (h.iter(options.blocked).any((word) => !h.is_empty(word) && h.starts_with(lower, h.as_str(word)))) {
      continue;
    }

    if (!h.is_lowercase(first)) {
      continue;
    }

    out += text.slice(last, start);
    out = h.extended(out, first.toUpperCase());
    last = start + h.len_utf8(first);
  }
  out += text.slice(last, undefined);
  return out;
}
export class WriteUppercase {
  host = new hostLib.Host();
  room = "";
  off = [];
  $options() {
    return Object.assign(new Options(), {
      blocked: h.collect(
        h.filter(
          h.map(h.split(this.host.string("blocked"), ","), (word) => word.trim().toLowerCase()),
          (word) => !h.is_empty(word),
        ),
      ),
      lines: this.host.boolean("lines"),
      skip_code: this.host.boolean("skip_code"),
    });
  }
  $draw() {
    if (!this.host.boolean("quick_toggle")) {
      uiLib.clear_slot("composer");
      return;
    }

    let on = !h.contains(this.off, this.room);
    let tip10;
    if (on) {
      tip10 = "Write Uppercase is on here";
    } else {
      tip10 = "Write Uppercase is off here";
    }

    let button = uiLib.icon_button("toggle", "text-case", tip10);
    if (on) {
      button["selected"] = true;
    }

    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(undefined, SECTIONS);
    this.host.read_all();
    this.off = this.host.get("off") ?? [];
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$draw();
    }
  }
  $event(_ctx, event) {
    {
      let value11;
      if (((value11 = event), value11?.kind === "room_selected")) {
        this.room = event.room ?? "";
        this.$draw();
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value12 = input;
    if (!(value12?.kind === "widget")) {
      return;
    }
    let slot = value12.slot;
    let id = value12.id;
    let subject = value12.subject;
    if (!h.equal(slot, "composer") || !h.equal(id, "toggle")) {
      return;
    }

    let room13;
    if (h.is_empty(subject)) {
      room13 = h.clone(this.room);
    } else {
      room13 = subject;
    }

    if (!h.remove(this.off, room13)) {
      h.insert(this.off, room13);
    }

    let off = h.clone(this.off);
    this.host.put("off", off);
    this.$draw();
  }
  $hook(_ctx, hook) {
    let wanted14;
    {
      const value15 = hook.hook;
      if (value15 === "message_pre_send") {
        wanted14 = this.host.boolean("normal");
      } else if (value15 === "message_pre_edit") {
        wanted14 = this.host.boolean("edits");
      } else {
        wanted14 = false;
      }
    }
    let wanted16 =
      wanted14 &&
      !(
        this.host.boolean("quick_toggle") &&
        h.is_some_and(hook.subject.draft, (draft) => h.contains(this.off, draft.room))
      );
    let value18 = h.filter(hook.subject.draft, (arg17) => wanted16);
    if (!(value18 != null)) {
      return "unchanged";
    }
    let draft = value18;
    let body = capitalise(draft.body, this.$options());
    if (h.equal(body, draft.body)) {
      return "unchanged";
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
  }
}
export class Options {
  blocked = [];
  lines = false;
  skip_code = false;
}
const plugin = new WriteUppercase();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
