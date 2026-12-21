import { register, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, integerSetting, post, putStored } from "../../kit/host";
import { discord_id, is_dm, is_snowflake, user_mention } from "../../kit/text";

/** `@123456789012345678` turned into `<@123456789012345678>`; `undefined` when none. */
export function mentions(body: string) {
  let out = "";
  const chars = h.collect(h.char_indices(body));
  let i = 0;
  let changed = false;
  let last = 0;
  while (i < chars.length) {
    const nextI = chars[i];
    const [at, c] = nextI;
    const beforeOk =
      at === 0 ||
      h.is_whitespace(chars[i - 1][1]) ||
      (() => {
        const entry = chars[i - 1][1];
        return entry === "(" || entry === "[";
      })();
    if (c === "@" && beforeOk) {
      const digits = h.joinText(
        h.take_while(
          h.map(h.iter(chars.slice(i + 1)), (item) => item[1]),
          h.is_ascii_digit,
        ),
      );
      if (is_snowflake(digits)) {
        const end = at + 1 + digits.length;
        const afterOk = h.is_none_or(h.chars(body.slice(end)).next(), (c5) => !h.is_alphanumeric(c5));
        if (afterOk) {
          out += body.slice(last, at);
          out += h.otherwise(user_mention(digits), () => `<@${digits}>`);
          last = end;
          changed = true;
          i += 1 + digits.length;
          continue;
        }
      }
    }
    i += 1;
  }
  out += body.slice(last);
  return changed ? out : undefined;
}

/** People whose name contains `query` (or whose id is it), best matches first. */
export function find(people: Record<string, string>, query: string) {
  const nextQuery = h.trim_start_matches(query.trim(), "@").toLowerCase();
  if (h.is_empty(nextQuery)) return [];
  const found = h.collect(
    h.filter_map(h.iter(people), (item) => {
      const [id, name] = item;
      const lower = name.toLowerCase();
      let rank;
      if (id === nextQuery || lower === nextQuery) {
        rank = 0;
      } else if (h.starts_with(lower, nextQuery)) {
        rank = 1;
      } else if (h.contains(lower, nextQuery)) {
        rank = 2;
      } else {
        return;
      }
      return [rank, id, name];
    }),
  );
  found.sort();
  return found.map((item) => {
    const id = item[1];
    const name = item[2];
    return [id, name];
  });
}

export class Universal {
  host = new Host();
  people: Record<string, string> | undefined = undefined;
  dirty = 0;

  withPeople() {
    if (this.people == null) {
      this.people = getStored(this.host, "people") ?? Object.create(null);
    }
    return this.people;
  }

  remember(id: string, name: string) {
    const most = Math.trunc(Math.max(integerSetting(this.host, "most"), 100));
    const people = this.withPeople();
    if (h.is_some_and(h.get(people, id), (known) => h.equal(known, name))) return;
    h.insert(people, id, name);
    while (h.len(people) > most) {
      const first = h.keys(people).next();
      if (first != null) {
        h.remove(people, first);
      }
    }
    this.dirty += 1;
    if (this.dirty >= 5) {
      this.save();
    }
  }

  save() {
    this.dirty = 0;
    const people = h.clone(this.withPeople());
    putStored(this.host, "people", people);
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  deactivate() {
    if (this.dirty > 0) {
      this.save();
    }
  }

  handleEvent(event: Event) {
    if (!this.host.boolean("remember")) return;
    const entry = [event, h.message(event)] as const;
    if (entry[0]?.kind === "message_create" && entry[1] != null) {
      const message = entry[1];
      if (this.host.boolean("dm_only") && !is_dm(message.room)) return;
      const name = h.clone(message.author.display_name) ?? h.clone(message.author.name);
      const id = discord_id(message.author.id) ?? message.author.id;
      this.remember(id, name);
    }
  }

  handleHook(hook: Hook) {
    const filterResult =
      this.host.boolean("raw_ids") && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const mentionsResult = mentions(draft.body);
    if (mentionsResult != null) {
      const body = mentionsResult;
      return {
        changed: {
          draft: Object.assign(h.clone(draft), {
            body,
          }),
        },
      };
    } else return "unchanged";
  }

  handleCommand(command: Command) {
    try {
      const who = h.requireValue(command.options.who).trim();
      const id = h.trim_start_matches(h.trim_end_matches(h.trim_start_matches(who, "<@"), ">"), ["@", "!"]);
      const result = (() => {
        if (is_snowflake(id)) {
          const name = h.otherwise(h.clone(h.get(this.withPeople(), id)), () => id);
          return [id, name];
        } else {
          const found = find(this.withPeople() ?? {}, who);
          const lenResult = found.length;
          if (lenResult === 0)
            return {
              failed: {
                message: `Nobody called ${who} has been seen yet`,
              },
            };
          if (lenResult === 1) return h.clone(found[0]);
          const top = h.collect(
            h.map(h.iter(found).take(5), (item) => {
              const [id18, name] = item;
              return `${name} (${id18})`;
            }),
          );
          return {
            notice: {
              text: `More than one: ${top.join(", ")}. Run it again with an id.`,
            },
          };
        }
      })();
      if (!Array.isArray(result)) return result;
      const [nextId, name] = result;
      const room = h.clone(command.room) ?? "";
      post("composer.insert", {
        room,
        text: `${h.otherwise(user_mention(nextId), () => `<@${nextId}>`)} `,
      });
      return {
        notice: {
          text: `Mentioning ${name}`,
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new Universal();
register({
  activate() {
    plugin.activate();
  },

  deactivate() {
    plugin.deactivate();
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
