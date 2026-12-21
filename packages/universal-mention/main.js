import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
export function mentions(body) {
  let out = "";
  let chars = h.collect(h.char_indices(body));
  let i = 0;
  let changed = false;
  let last = 0;
  while (i < h.len(chars)) {
    let value1 = chars[i];
    let at = value1[0];
    let c = value1[1];
    let before_ok =
      h.equal(at, 0) ||
      h.is_whitespace(chars[i - 1][1]) ||
      (() => {
        const value2 = chars[i - 1][1];
        if (value2 === "(" || value2 === "[") {
          return true;
        } else {
          return false;
        }
      })();
    if (h.equal(c, "@") && before_ok) {
      let digits = h.joinText(
        h.take_while(
          h.map(h.iter(chars.slice(i + 1, undefined)), (arg3) => {
            let c4 = arg3[1];
            return c4;
          }),
          h.is_ascii_digit,
        ),
      );
      if (textLib.is_snowflake(digits)) {
        let end = at + 1 + h.len(digits);
        let after_ok = h.is_none_or(
          h.chars(body.slice(end, undefined)).next(),
          (c5) => !h.is_alphanumeric(c5),
        );
        if (after_ok) {
          out += body.slice(last, at);
          out += h.otherwise(textLib.user_mention(digits), () => `<@${digits}>`);
          last = end;
          changed = true;
          i += 1 + h.len(digits);
          continue;
        }
      }
    }

    i += 1;
  }

  out += body.slice(last, undefined);
  return changed ? out : undefined;
}
export function find(people, query) {
  let query6 = h.trim_start_matches(query.trim(), "@").toLowerCase();
  if (h.is_empty(query6)) {
    return [];
  }

  let found = h.collect(
    h.filter_map(h.iter(people), (arg7) => {
      let id = arg7[0];
      let name = arg7[1];
      let lower = name.toLowerCase();
      let rank8;
      if (h.equal(id, query6) || h.equal(lower, query6)) {
        rank8 = 0;
      } else {
        if (h.starts_with(lower, query6)) {
          rank8 = 1;
        } else {
          if (h.contains(lower, query6)) {
            rank8 = 2;
          } else {
            return undefined;
          }
        }
      }

      return [rank8, h.clone(id), h.clone(name)];
    }),
  );
  found.sort();
  return h.collect(
    h.map(h.iter(found), (arg9) => {
      let id = arg9[1];
      let name = arg9[2];
      return [id, name];
    }),
  );
}
export class Universal {
  host = new hostLib.Host();
  people = undefined;
  dirty = 0;
  $people() {
    if (this.people == null) {
      this.people = hostLib.get(this.host, "people") ?? Object.create(null);
    }

    return this.people;
  }
  $remember(id, name) {
    let most = h.integer(Math.max(hostLib.integer(this.host, "most"), 100));
    let people = this.$people();
    if (h.is_some_and(h.get(people, id), (known) => h.equal(known, name))) {
      return;
    }

    h.insert(people, id, name);
    while (h.len(people) > most) {
      let first = h.clone(h.keys(people).next());
      {
        let first11 = first;
        if (first11 != null) {
          h.remove(people, first11);
        }
      }
    }

    this.dirty += 1;
    if (this.dirty >= 5) {
      this.$save();
    }
  }
  $save() {
    this.dirty = 0;
    let people = h.clone(this.$people());
    hostLib.put(this.host, "people", people);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $deactivate(_ctx) {
    if (this.dirty > 0) {
      this.$save();
    }

    return undefined;
  }
  $event(_ctx, event) {
    if (!this.host.boolean("remember")) {
      return undefined;
    }

    {
      let value12;
      let message;
      if (
        ((value12 = [event, h.message(event)]),
        value12[0]?.kind === "message_create" && value12[1] != null) &&
        ((message = value12[1]), true)
      ) {
        if (this.host.boolean("dm_only") && !textLib.is_dm(message.room)) {
          return undefined;
        }

        let name = h.clone(message.author.display_name) ?? h.clone(message.author.name);
        let id = textLib.discord_id(message.author.id) ?? message.author.id;
        this.$remember(id, name);
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value14 = h.filter(hook.subject.draft, (arg13) => this.host.boolean("raw_ids"));
    if (!(value14 != null)) {
      return "unchanged";
    }
    let draft = value14;
    {
      const value15 = mentions(draft.body);
      if (value15 != null) {
        let body = value15;
        return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
      } else if (value15 == null) {
        return "unchanged";
      }
    }
  }
  $command(_ctx, command) {
    try {
      let who = h.requireValue(command.options["who"]).trim();
      let id = h.trim_start_matches(h.trim_end_matches(h.trim_start_matches(who, "<@"), ">"), ["@", "!"]);
      let value19 = (() => {
        if (textLib.is_snowflake(id)) {
          let name = h.otherwise(h.clone(h.get(this.$people(), id)), () => id);
          return [id, name];
        } else {
          let found = find(this.$people(), who);
          {
            const value16 = h.len(found);
            if (value16 === 0) {
              return { failed: { message: `Nobody called ${who} has been seen yet` } };
            } else if (value16 === 1) {
              return h.clone(found[0]);
            } else {
              let top = h.collect(
                h.map(h.iter(found).take(5), (arg17) => {
                  let id18 = arg17[0];
                  let name = arg17[1];
                  return `${name} (${id18})`;
                }),
              );
              return { notice: { text: `More than one: ${top.join(", ")}. Run it again with an id.` } };
            }
          }
        }
      })();
      if (!Array.isArray(value19)) return value19;
      let id20 = value19[0];
      let name = value19[1];
      let room = h.clone(command.room) ?? "";
      hostLib.post("composer.insert", {
        room: room,
        text: `${h.otherwise(textLib.user_mention(id20), () => `<@${id20}>`)} `,
      });
      return { notice: { text: `Mentioning ${name}` } };
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new Universal();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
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
