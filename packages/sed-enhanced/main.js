import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json";
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
export const KEPT = 30;
export function parse(text) {
  try {
    let text1 = text.trim();
    let chars = h.chars(text1);
    if (!h.equal(h.requireValue(chars.next()), "s")) {
      return undefined;
    }

    let sep = h.requireValue(h.filter(chars.next(), (c) => h.contains("/|$#@!", c)));
    let rest = h.collect(chars);
    let parts = [""];
    let i = 0;
    while (i < h.len(rest)) {
      let c = rest[i];
      if (h.equal(c, "\\") && i + 1 < h.len(rest)) {
        let last = h.requireValue(h.last_mut(parts));
        last = h.append(last, c);
        parts[parts.length - 1] = last + rest[i + 1];
        i += 2;
        continue;
      }

      if (h.equal(c, sep) && h.len(parts) < 3) {
        parts = h.append(parts, "");
        if (h.equal(h.len(parts), 3)) {
          let flags = h.joinText(h.iter(rest.slice(i + 1, undefined)));
          if (h.chars(flags).all((f) => h.contains("rgmisudyv", f))) {
            return Object.assign(new Sed(), {
              find: h.clone(parts[0]),
              replace: h.clone(parts[1]),
              flags: flags,
            });
          }

          return undefined;
        }
      } else {
        parts[parts.length - 1] += c;
      }

      i += 1;
    }

    if (h.equal(h.len(parts), 2)) {
      return Object.assign(new Sed(), { find: h.clone(parts[0]), replace: h.clone(parts[1]), flags: "" });
    }

    return undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function unescape_plain(text) {
  let out = "";
  let chars = h.chars(text);
  {
    let value2;
    let c;
    while (((value2 = chars.next()), value2 != null) && ((c = value2), true)) {
      if (h.equal(c, "\\") && h.is_some_and(chars.peek(), (n) => h.contains("*?+/", n))) {
        out = h.append(out, chars.next());
      } else {
        out = h.append(out, c);
      }
    }
  }
  return out;
}
export function replacement(text) {
  let out = "";
  let chars = h.collect(h.chars(text));
  let i = 0;
  while (i < h.len(chars)) {
    if (h.equal(chars[i], "$") && i + 1 < h.len(chars)) {
      const value3 = chars[i + 1];
      if (value3 === "&") {
        out += "${0}";
        i += 2;
        continue;
      } else if (value3 === "$") {
        out += "$$";
        i += 2;
        continue;
      } else if (
        true &&
        (() => {
          let d = value3;
          return h.is_ascii_digit(d);
        })()
      ) {
        let d = value3;
        {
          let n = "";
          let j = i + 1;
          while (j < h.len(chars) && h.is_ascii_digit(chars[j]) && h.len(n) < 2) {
            n = h.append(n, chars[j]);
            j += 1;
          }

          out += `\${{n}}`;
          i = j;
          continue;
        }
      } else {
      }
    }

    out = h.append(out, chars[i]);
    i += 1;
  }

  return out;
}
export function apply(sed, body, regex_by_default) {
  try {
    let regex = !h.equal(h.contains(sed.flags, "r"), regex_by_default);
    let all = h.contains(sed.flags, "g");
    if (!regex) {
      let value4 = [unescape_plain(sed.find), unescape_plain(sed.replace)];
      let find = value4[0];
      let replace = value4[1];
      if (h.is_empty(find)) {
        return body;
      }

      return (() => {
        if (all) {
          return h.replace(body, find, replace);
        } else {
          return h.replacen(body, find, replace, 1);
        }
      })();
    }

    let re = h.requireValue(
      h.map_err(
        new h.Pattern(sed.find)
          .$case_insensitive(h.contains(sed.flags, "i"))
          .$multi_line(h.contains(sed.flags, "m"))
          .$dot_matches_new_line(h.contains(sed.flags, "s"))
          .$build(),
        (why) => `that regular expression doesn't compile: ${why}`,
      ),
    );
    let with_ = replacement(sed.replace);
    return (() => {
      if (all) {
        return re.$replace_all(body, h.as_str(with_));
      } else {
        return h.replace(re, body, h.as_str(with_));
      }
    })();
  } catch (error) {
    return h.propagate(error);
  }
}
export class Sed {
  find = "";
  replace = "";
  flags = "";
}
export class Own {
  id = "";
  body = "";
  files = false;
}
export class SedEnhanced {
  host = new hostLib.Host();
  rooms = Object.create(null);
  room = "";
  loaded = [];
  $load(room) {
    if (h.is_empty(room) || !h.insert(this.loaded, room)) {
      return;
    }

    let tag = `history:${room}`;
    {
      let answer = this.host.ask("messages.history", { room: room, limit: 50 }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $remember(message) {
    if (!message.author.own || message.deleted) {
      return;
    }

    let list = h.entry(this.rooms, h.clone(message.room)).$or_default();
    let text6;
    if (h.is_empty(message.body_raw)) {
      text6 = h.clone(message.body);
    } else {
      text6 = h.clone(message.body_raw);
    }

    let own = Object.assign(new Own(), {
      id: h.clone(message.id),
      body: text6,
      files: !h.is_empty(message.attachments),
    });
    {
      const value7 = h.find(h.iter(list), (m) => h.equal(m.id, own.id));
      if (value7 != null) {
        let known = value7;
        known = own;
      } else if (value7 == null) {
        list = h.append(list, own);
        if (h.len(list) > KEPT) {
          h.remove(list, 0);
        }
      }
    }
  }
  $run(room, reply_to, text) {
    try {
      let sed = h.requireValue(h.ok_or_else(parse(text), () => "that isn't s/find/replace/"));
      let list = h.entry(this.rooms, room).$or_default();
      let target8;
      {
        const value9 = reply_to;
        if (value9 != null) {
          let id = value9;
          target8 = h.requireValue(
            h.ok_or(
              h.iter(list).position((m) => h.equal(m.id, id)),
              "you can only edit your own messages",
            ),
          );
        } else if (value9 == null) {
          target8 = h.requireValue(
            h.ok_or(h.checked_sub(h.len(list), 1), "no recent message of yours to edit"),
          );
        }
      }
      let own = h.clone(list[target8]);
      let after = h.requireValue(apply(sed, own.body, this.host.boolean("regex_by_default")));
      if (h.equal(after, own.body)) {
        return "Nothing to change";
      }

      if (h.is_empty(after.trim()) && !own.files) {
        hostLib.post("messages.delete", { room: room, message: own.id });
        h.remove(list, target8);
        return "Deleted your message";
      }

      hostLib.post("messages.edit", { room: room, message: own.id, body: after });
      list[target8].body = after;
      return "Edited your message";
    } catch (error) {
      return h.propagate(error);
    }
  }
  $reply(tag, answer) {
    let value10 = [answer, h.strip_prefix(tag, "history:")];
    if (!(h.has(value10[0], "ok") && Array.isArray(value10[0].ok) && value10[1] != null)) {
      return;
    }
    let messages = value10[0].ok;
    let messages11 = h.collect(h.iter(messages).filter_map((message) => h.ok(message)));
    h.sort_by_key(messages11, (message) => message.at);
    for (const item12 of h.items(messages11)) {
      let message = item12;
      this.$remember(message);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item13 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item13[0];
      let answer = item13[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      const value14 = event;
      if (value14?.kind === "room_selected") {
        this.room = event.room ?? "";
        let room = h.clone(this.room);
        h.remove(this.loaded, room);
        this.$load(room);
      } else if (value14?.kind === "message_create" || value14?.kind === "message_update") {
        let value15;
        let message;
        if (((value15 = h.message(event)), value15 != null) && ((message = value15), true)) {
          this.$remember(message);
        }
      } else if (value14?.kind === "message_delete") {
        let id = h.as_str(event.payload?.["id"]) ?? "";
        {
          let value16;
          let room;
          let value17;
          let list;
          if (
            ((value16 = event.room), value16 != null) &&
            ((room = value16), true) &&
            ((value17 = h.get_mut(this.rooms, room)), value17 != null) &&
            ((list = value17), true)
          ) {
            h.retain(list, (m) => !h.equal(m.id, id) && !h.ends_with(id, m.id));
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value19 = h.filter(hook.subject.draft, (arg18) => h.equal(hook.hook, "message_pre_send"));
    if (!(value19 != null)) {
      return "unchanged";
    }
    let draft = value19;
    if (parse(draft.body) == null) {
      return "unchanged";
    }

    let value20 = [h.clone(draft.room), h.clone(draft.reply_to), h.clone(draft.body)];
    let room = value20[0];
    let reply_to = value20[1];
    let body = value20[2];
    return (() => {
      const value21 = this.$run(room, reply_to, body);
      if (!h.failed(value21)) {
        let done = value21;
        return { block: { reason: done } };
      } else if (h.failed(value21)) {
        let why = value21.failure;
        return { block: { reason: why } };
      }
    })();
  }
  $command(_ctx, command) {
    try {
      let room = h.otherwise(
        h.filter(h.clone(command.room), (r) => !h.is_empty(r)),
        () => h.clone(this.room),
      );
      let text = h.requireValue(command.options["expression"]);
      return (() => {
        const value22 = this.$run(room, undefined, text);
        if (!h.failed(value22)) {
          let done = value22;
          return { notice: { text: done } };
        } else if (h.failed(value22)) {
          let why = value22.failure;
          return { failed: { message: why } };
        }
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new SedEnhanced();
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
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
