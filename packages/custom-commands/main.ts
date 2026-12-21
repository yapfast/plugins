import { register, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, post, putStored, settingField, settingFlag, settingRows } from "../../kit/host";

export function arguments_(text: any) {
  try {
    return h.collect(
      h.filter_map(h.split(text, ";"), (pair) => {
        try {
          const requireValueResult = h.requireValue(h.split_once(pair, "="));
          const [name, value] = requireValueResult;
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

export function fill(text: string, given: [string, string][]) {
  let out = "";
  let rest = text;
  let entry;
  let open;
  while (((entry = h.find(rest, "{{")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const findResult = h.find(rest.slice(open), "}}");
    if (findResult == null) {
      out += rest.slice(open);
      rest = "";
      break;
    }
    const close = findResult;
    const inside = rest.slice(open + 2, open + close);
    const result = (() => {
      const splitOnceResult = h.split_once(inside, "=");
      if (splitOnceResult != null) {
        const [name, default_] = splitOnceResult;
        return [name.trim().toLowerCase(), default_.trim()];
      } else return [inside.trim().toLowerCase(), undefined];
    })();
    const [name, default_] = result;
    const nextFindResult = given.find((item) => {
      const key = item[0];
      return key === name;
    });
    if (nextFindResult != null) {
      const value = nextFindResult[1];
      out += value;
    } else if (default_ != null) {
      out += default_;
    } else return h.error(`this tag needs \`${name}\`: /tag args:${name}=…`);
    rest = rest.slice(open + close + 2);
  }
  out += rest;
  return h.replace(out, "\\n", "\n");
}

/** `;;name` replaced by each tag's text, for the inline prefix. */
export function expand(body: string, prefix: string, tags: Record<string, Tag>) {
  if (prefix.length === 0 || !h.contains(body, prefix)) return body;
  let out = "";
  let rest = body;
  let entry;
  let at;
  while (((entry = h.find(rest, prefix)), entry != null) && ((at = entry), true)) {
    out += rest.slice(0, at);
    const after = rest.slice(at + prefix.length, undefined);
    const length =
      h.find(after, (c) => !(h.is_ascii_alphanumeric(c) || c === "-" || c === "_")) ?? after.length;
    const name = after.slice(0, length).toLowerCase();
    const andThenResult = h.and_then(h.get(tags, name), (tag) => h.ok(fill(tag.text, [])));
    if (andThenResult != null) {
      const text = andThenResult;
      out += text;
    } else {
      out += prefix;
      out += after.slice(0, length);
    }
    rest = after.slice(length);
  }
  out += rest;
  return out;
}

export class Tags {
  host = new Host();
  room = "";

  openRoom() {
    return this.room;
  }

  /** Every tag: the settings' list, then the ones made with `/tag-add`. */
  all() {
    const all = Object.create(null);
    for (const row of settingRows(this.host, "tags")) {
      const name = settingField(row, "name").toLowerCase();
      if (name.length !== 0) {
        h.insert(
          all,
          name,
          Object.assign(new Tag(), {
            text: settingField(row, "text"),
            private: settingFlag(row, "private", false),
          }),
        );
      }
    }
    const made = getStored(this.host, "made") ?? Object.create(null);
    for (const item of h.items(made)) {
      const name = item[0];
      const text = item[1][0];
      const private_ = item[1][1];
      h.entry(all, name).orInsert(
        Object.assign(new Tag(), {
          text,
          private: private_,
        }),
      );
    }
    return all;
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const body = expand(draft.body, this.host.string("inline"), this.all());
    if (body === draft.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body,
        }),
      },
    };
  }

  handleCommand(command: Command) {
    try {
      const name = (h.as_str(command.options.name) ?? "").trim().toLowerCase();
      const asStrResult = command.name;
      if (asStrResult === "tag") {
        const removeResult = h.remove(this.all(), name);
        if (removeResult == null)
          return {
            failed: {
              message: `No tag called \`${name}\`. /tags lists them.`,
            },
          };
        const tag = removeResult;
        let nextText;
        const fillResult = fill(tag.text, arguments_(command.options.args ?? ""));
        if (!h.failed(fillResult)) {
          const text = fillResult;
          nextText = text;
        } else if (h.failed(fillResult)) {
          const why = fillResult.failure;
          return {
            failed: {
              message: why,
            },
          };
        }
        if (command.options.private ?? tag.private)
          return {
            notice: {
              text: nextText,
            },
          };
        const room = h.otherwise(
          h.filter(h.clone(command.room), (room) => !h.is_empty(room)),
          () => this.openRoom(),
        );
        if (h.is_empty(room))
          return {
            failed: {
              message: "Open a conversation first.",
            },
          };
        post("messages.send", {
          room,
          body: nextText,
        });
        return "none";
      } else if (asStrResult === "tag-add") {
        if (
          h.is_empty(name) ||
          !h.all(h.chars(name), (c) => h.is_ascii_alphanumeric(c) || c === "-" || c === "_")
        )
          return {
            failed: {
              message: "A tag's name is letters, digits, - and _.",
            },
          };
        const text = h.requireValue(command.options.text);
        const made = getStored(this.host, "made") ?? Object.create(null);
        h.insert(made, h.clone(name), [text, false]);
        putStored(this.host, "made", made);
        return {
          notice: {
            text: `Saved the tag \`${name}\`.`,
          },
        };
      } else if (asStrResult === "tag-delete") {
        const made = getStored(this.host, "made") ?? Object.create(null);
        if (h.remove(made, name) == null)
          return {
            failed: {
              message: `No tag \`${name}\` made with /tag-add; tags in settings are removed there.`,
            },
          };
        putStored(this.host, "made", made);
        return {
          notice: {
            text: `Removed the tag \`${name}\`.`,
          },
        };
      } else {
        const all = this.all();
        if (h.is_empty(all))
          return {
            notice: {
              text: "No tags yet: /tag-add makes one.",
            },
          };
        const names = h.collect(h.map(h.keys(all), (nextName) => `\`${nextName}\``));
        return {
          notice: {
            text: `Your tags: ${names.join(", ")}`,
          },
        };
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
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
