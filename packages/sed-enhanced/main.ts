import {
  register,
  type Answer,
  type Batch,
  type Command,
  type Event,
  type Hook,
  type MessageView,
} from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";

export const KEPT = 30;

/** Splits `s/find/replace/flags`: the separator is one of `/ | $ # @ !`, and a backslash in front of it keeps it in the text. */
export function parse(text: string) {
  try {
    const nextText = text.trim();
    const chars = h.chars(nextText);
    if (h.requireValue(chars.next()) !== "s") return;
    const sep = h.requireValue(h.filter(chars.next(), (c) => h.contains("/|$#@!", c)));
    const rest = h.collect(chars);
    let parts = [""];
    let i = 0;
    while (i < rest.length) {
      const c = rest[i];
      if (c === "\\" && i + 1 < rest.length) {
        let last = h.requireValue(h.last_mut(parts));
        last = h.append(last, c);
        parts[parts.length - 1] = last + rest[i + 1];
        i += 2;
        continue;
      }
      if (h.equal(c, sep) && parts.length < 3) {
        parts.push("");
        if (parts.length === 3) {
          const flags = h.joinText(h.iter(rest.slice(i + 1)));
          if (h.all(h.chars(flags), (f) => h.contains("rgmisudyv", f)))
            return Object.assign(new Sed(), {
              find: parts[0],
              replace: parts[1],
              flags,
            });
          return;
        }
      } else {
        parts[parts.length - 1] += c;
      }
      i += 1;
    }
    if (parts.length === 2)
      return Object.assign(new Sed(), {
        find: parts[0],
        replace: parts[1],
        flags: "",
      });
    return;
  } catch (error) {
    return h.propagate(error);
  }
}

export function unescapePlain(text: string) {
  let out = "";
  const chars = h.chars(text);
  let entry;
  let c;
  while (((entry = chars.next()), entry != null) && ((c = entry), true)) {
    if (c === "\\" && h.is_some_and(h.peek(chars), (n) => h.contains("*?+/", n))) {
      out += chars.next();
    } else {
      out += c;
    }
  }
  return out;
}

/** `body` with the edit applied, or why it can't be. */
export function apply(sed: Sed, body: string, regexByDefault: boolean) {
  try {
    const regex = !h.equal(h.contains(sed.flags, "r"), regexByDefault);
    const all = h.contains(sed.flags, "g");
    if (!regex) {
      const entry = [unescapePlain(sed.find), unescapePlain(sed.replace)] as const;
      const [find, replace] = entry;
      if (find.length === 0) return body;
      return all ? h.replace(body, find, replace) : h.replacen(body, find, replace, 1);
    }
    const re = h.requireValue(
      h.map_err(
        new h.Pattern(sed.find)
          .caseInsensitive(h.contains(sed.flags, "i"))
          .multiLine(h.contains(sed.flags, "m"))
          .dotMatchesNewLine(h.contains(sed.flags, "s"))
          .build(),
        (why: string) => `that regular expression doesn't compile: ${why}`,
      ),
    );
    const pattern = all ? re.re : new RegExp(re.re.source, re.re.flags.replace("g", ""));
    return body.replace(pattern, sed.replace);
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
  host = new Host();
  rooms: Record<string, Own[]> = Object.create(null);
  room = "";

  /** Rooms whose recent messages were asked for. */
  loaded: any[] = [];

  /** Reads a room's recent messages (a plugin that starts with a room open hears `room_selected` for it first). */
  load(room: string) {
    if (room.length === 0 || !h.insert(this.loaded, room)) return;
    const tag = `history:${room}`;
    const answer = this.host.ask(
      "messages.history",
      {
        room,
        limit: 50,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  remember(message: MessageView) {
    if (!message.author.own || message.deleted) return;
    let list = h.entry(this.rooms, h.clone(message.room)).orDefault();
    const text = h.is_empty(message.body_raw) ? h.clone(message.body) : h.clone(message.body_raw);
    const own = Object.assign(new Own(), {
      id: h.clone(message.id),
      body: text,
      files: !h.is_empty(message.attachments),
    });
    const findResult = h.find(h.iter(list), (m) => h.equal(m.id, own.id));
    if (findResult != null) {
      Object.assign(findResult, own);
    } else {
      list = h.append(list, own);
      if (h.len(list) > KEPT) {
        h.remove(list, 0);
      }
    }
  }

  /** Runs the edit on the message it is for; the line to tell the person. */
  run(room: string, replyTo: string | undefined, text: string) {
    try {
      const sed = h.requireValue(h.ok_or_else(parse(text), () => "that isn't s/find/replace/"));
      const list = h.entry(this.rooms, room).orDefault();
      let target;
      if (replyTo != null) {
        target = h.requireValue(
          h.ok_or(
            h.position(h.iter(list), (m) => h.equal(m.id, replyTo)),
            "you can only edit your own messages",
          ),
        );
      } else {
        target = h.requireValue(h.ok_or(h.checked_sub(h.len(list), 1), "no recent message of yours to edit"));
      }
      const own = h.clone(list[target]);
      const after = h.requireValue(apply(sed, own.body, this.host.boolean("regex_by_default")));
      if (h.equal(after, own.body)) return "Nothing to change";
      if (h.is_empty(after.trim()) && !own.files) {
        post("messages.delete", {
          room,
          message: own.id,
        });
        h.remove(list, target);
        return "Deleted your message";
      }
      post("messages.edit", {
        room,
        message: own.id,
        body: after,
      });
      list[target].body = after;
      return "Edited your message";
    } catch (error) {
      return h.propagate(error);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [answer, h.strip_prefix(tag, "history:")] as const;
    if (!(h.has(entry[0], "ok") && Array.isArray(entry[0].ok) && entry[1] != null)) return;
    const messages = entry[0].ok;
    const nextMessages = h.collect(h.filter_map(h.iter(messages), (message) => h.ok(message)));
    h.sort_by_key(nextMessages, (message) => message.at);
    for (const item of nextMessages) {
      const message = item;
      this.remember(message);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      const room = this.room;
      h.remove(this.loaded, room);
      this.load(room);
    } else if (event?.kind === "message_create" || event?.kind === "message_update") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.remember(message);
      }
    } else if (event?.kind === "message_delete") {
      const id = h.as_str(h.get(event.payload, "id")) ?? "";
      const nextRoom = event.room;
      let entry;
      let list;
      if (nextRoom != null) {
        if (((entry = h.get_mut(this.rooms, nextRoom)), entry != null) && ((list = entry), true)) {
          h.retain(list, (m) => !h.equal(m.id, id) && !h.ends_with(id, m.id));
        }
      }
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (parse(draft.body) == null) return "unchanged";
    const entry = [draft.room, h.clone(draft.reply_to), draft.body] as const;
    const room = entry[0];
    const replyTo = entry[1];
    const body = entry[2];
    return (() => {
      const done = this.run(room, replyTo, body);
      if (!h.failed(done)) {
        return {
          block: {
            reason: done,
          },
        };
      } else if (h.failed(done)) {
        const why = done.failure;
        return {
          block: {
            reason: why,
          },
        };
      }
    })();
  }

  handleCommand(command: Command) {
    try {
      const room = h.otherwise(
        h.filter(h.clone(command.room), (r) => !h.is_empty(r)),
        () => this.room,
      );
      const text = h.requireValue(command.options.expression);
      return (() => {
        const done = this.run(room, undefined, text);
        if (!h.failed(done)) {
          return {
            notice: {
              text: done,
            },
          };
        } else if (h.failed(done)) {
          const why = done.failure;
          return {
            failed: {
              message: why,
            },
          };
        }
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new SedEnhanced();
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
