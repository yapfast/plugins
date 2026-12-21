import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
export function arguments_(text) {
  try {
    return h.collect(
      h.filter_map(h.split(text, ";"), (pair) => {
        try {
          let value1 = h.requireValue(h.split_once(pair, "="));
          let name = value1[0];
          let value = value1[1];
          return [name.trim().toLowerCase(), value.trim()];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function fill(text, given) {
  let out = "";
  let rest = text;
  {
    let value2;
    let open;
    while (((value2 = h.find(rest, "{{")), value2 != null) && ((open = value2), true)) {
      out += rest.slice(0, open);
      let value3 = h.find(rest.slice(open, undefined), "}}");
      if (!(value3 != null)) {
        out += rest.slice(open, undefined);
        rest = "";
        break;
      }
      let close = value3;
      let inside = rest.slice(open + 2, open + close);
      let value5 = (() => {
        const value4 = h.split_once(inside, "=");
        if (value4 != null) {
          let name = value4[0];
          let default_ = value4[1];
          return [name.trim().toLowerCase(), default_.trim()];
        } else if (value4 == null) {
          return [inside.trim().toLowerCase(), undefined];
        }
      })();
      let name = value5[0];
      let default_ = value5[1];
      {
        const value6 = h.find(h.iter(given), (arg7) => {
          let key = arg7[0];
          return h.equal(key, name);
        });
        if (value6 != null) {
          let value = value6[1];
          out += value;
        } else if (value6 == null) {
          const value8 = default_;
          if (value8 != null) {
            let default_9 = value8;
            out += default_9;
          } else if (value8 == null) {
            return h.error(`this tag needs \`${name}\`: /tag args:${name}=…`);
          }
        }
      }
      rest = rest.slice(open + close + 2, undefined);
    }
  }
  out += rest;
  return h.replace(out, "\\n", "\n");
}
export function expand(body, prefix, tags) {
  if (h.is_empty(prefix) || !h.contains(body, prefix)) {
    return body;
  }

  let out = "";
  let rest = body;
  {
    let value10;
    let at;
    while (((value10 = h.find(rest, prefix)), value10 != null) && ((at = value10), true)) {
      out += rest.slice(0, at);
      let after = rest.slice(at + h.len(prefix), undefined);
      let length =
        h.find(after, (c) => !(h.is_ascii_alphanumeric(c) || h.equal(c, "-") || h.equal(c, "_"))) ??
        h.len(after);
      let name = after.slice(0, length).toLowerCase();
      {
        const value11 = h.and_then(h.get(tags, name), (tag) => h.ok(fill(tag.text, [])));
        if (value11 != null) {
          let text = value11;
          out += text;
        } else if (value11 == null) {
          out += prefix;
          out += after.slice(0, length);
        }
      }
      rest = after.slice(length, undefined);
    }
  }
  out += rest;
  return out;
}
export class Tags {
  host = new hostLib.Host();
  room = "";
  $open_room() {
    return h.clone(this.room);
  }
  $all() {
    let all = Object.create(null);
    for (const item12 of h.items(hostLib.rows(this.host, "tags"))) {
      let row = item12;
      let name = hostLib.field(row, "name").toLowerCase();
      if (!h.is_empty(name)) {
        h.insert(
          all,
          name,
          Object.assign(new Tag(), {
            text: hostLib.field(row, "text"),
            private: hostLib.flag(row, "private", false),
          }),
        );
      }
    }
    let made = hostLib.get(this.host, "made") ?? Object.create(null);
    for (const item13 of h.items(made)) {
      let name = item13[0];
      let text = item13[1][0];
      let private_ = item13[1][1];
      h.entry(all, name).$or_insert(Object.assign(new Tag(), { text: text, private: private_ }));
    }
    return all;
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $event(_ctx, event) {
    {
      let value14;
      if (((value14 = event), value14?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value16 = h.filter(hook.subject.draft, (arg15) => h.equal(hook.hook, "message_pre_send"));
    if (!(value16 != null)) {
      return "unchanged";
    }
    let draft = value16;
    let body = expand(draft.body, this.host.string("inline"), this.$all());
    if (h.equal(body, draft.body)) {
      return "unchanged";
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
  }
  $command(_ctx, command) {
    try {
      let name = (command.options["name"] ?? "").trim().toLowerCase();
      {
        const value17 = h.as_str(command.name);
        if (value17 === "tag") {
          let value18 = h.remove(this.$all(), name);
          if (!(value18 != null)) {
            return { failed: { message: `No tag called \`${name}\`. /tags lists them.` } };
          }
          let tag = value18;
          let text19;
          {
            const value20 = fill(tag.text, arguments_(command.options["args"] ?? ""));
            if (!h.failed(value20)) {
              let text = value20;
              text19 = text;
            } else if (h.failed(value20)) {
              let why = value20.failure;
              return { failed: { message: why } };
            }
          }
          if (command.options["private"] ?? tag.private) {
            return { notice: { text: text19 } };
          }

          let room = h.otherwise(
            h.filter(h.clone(command.room), (room) => !h.is_empty(room)),
            () => this.$open_room(),
          );
          if (h.is_empty(room)) {
            return { failed: { message: "Open a conversation first." } };
          }

          hostLib.post("messages.send", { room: room, body: text19 });
          return "none";
        } else if (value17 === "tag-add") {
          if (
            h.is_empty(name) ||
            !h.all(h.chars(name), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, "-") || h.equal(c, "_"))
          ) {
            return { failed: { message: "A tag's name is letters, digits, - and _." } };
          }

          let text = h.requireValue(command.options["text"]);
          let made = hostLib.get(this.host, "made") ?? Object.create(null);
          h.insert(made, h.clone(name), [text, false]);
          hostLib.put(this.host, "made", made);
          return { notice: { text: `Saved the tag \`${name}\`.` } };
        } else if (value17 === "tag-delete") {
          let made = hostLib.get(this.host, "made") ?? Object.create(null);
          if (h.remove(made, name) == null) {
            return {
              failed: {
                message: `No tag \`${name}\` made with /tag-add; tags in settings are removed there.`,
              },
            };
          }

          hostLib.put(this.host, "made", made);
          return { notice: { text: `Removed the tag \`${name}\`.` } };
        } else {
          let all = this.$all();
          if (h.is_empty(all)) {
            return { notice: { text: "No tags yet: /tag-add makes one." } };
          }

          let names = h.collect(h.map(h.keys(all), (name21) => `\`${name21}\``));
          return { notice: { text: `Your tags: ${names.join(", ")}` } };
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
}
export class Tag {
  text = "";
  private = false;
}
const plugin = new Tags();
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
