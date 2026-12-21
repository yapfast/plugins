import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
export function replace(text, trigger, every, pick) {
  if (h.is_empty(trigger) || !h.contains(text, trigger)) {
    return undefined;
  }

  let out = "";
  let rest = text;
  let first = undefined;
  let changed = false;
  {
    let value1;
    let at;
    while (((value1 = h.find(rest, trigger)), value1 != null) && ((at = value1), true)) {
      let after = rest.slice(at + h.len(trigger), undefined);
      let word_goes_on = h.is_some_and(h.chars(after).next(), (c) => h.is_alphanumeric(c) || h.equal(c, "_"));
      out += rest.slice(0, at);
      if (word_goes_on) {
        out += trigger;
      } else {
        let chosen2;
        if (every) {
          chosen2 = pick();
        } else {
          chosen2 = h.otherwise(h.clone(first), pick);
        }

        {
          const value3 = chosen2;
          if (value3 != null) {
            let id = value3;

            out += h.otherwise(textLib.user_mention(id), () => `<@${id}>`);
            first = id;
            changed = true;
          } else if (value3 == null) {
            out += trigger;
          }
        }
      }

      rest = after;
    }
  }
  out += rest;
  return changed ? out : undefined;
}
export class Someone {
  host = new hostLib.Host();
  seen = Object.create(null);
  seed = 0;
  $note(message) {
    let id = textLib.discord_id(message.author.id) ?? message.author.id;
    let room = h.entry(this.seen, h.clone(message.room)).$or_insert_with(() => Object.create(null));
    if (h.len(room) < 400 || h.contains_key(room, id)) {
      h.insert(room, id, [message.author.bot, message.author.own]);
    }
  }
  $next(bound) {
    if (h.equal(this.seed, 0)) {
      this.seed = hostLib.now_ms() | 1;
    }

    this.seed ^= this.seed << 13;
    this.seed ^= this.seed >> 7;
    this.seed ^= this.seed << 17;
    return h.integer((this.seed >>> 0) % h.integer(Math.max(bound, 1)));
  }
  $candidates(room) {
    let value4 = [this.host.boolean("bots"), this.host.boolean("yourself")];
    let bots = value4[0];
    let yourself = value4[1];
    return (
      h.map(h.get(this.seen, room), (people) =>
        h.collect(
          h.map(
            h.filter(h.iter(people), (arg6) => {
              let bot = arg6[1][0];
              let own = arg6[1][1];
              return (bots || !bot) && (yourself || !own);
            }),
            (arg5) => {
              let id = arg5[0];
              return h.clone(id);
            },
          ),
        ),
      ) ?? []
    );
  }
  $history(value) {
    let list = h.clone(h.get(value, "messages")) ?? value;
    for (const item7 of h.items(list ?? [])) {
      let message = item7;
      this.$note(message);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item8 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item8[0];
      let answer = item8[1];
      {
        let value9;
        let value;
        if (
          ((value9 = [h.equal(tag, "history"), answer]), value9[0] === true && h.has(value9[1], "ok")) &&
          ((value = value9[1].ok), true)
        ) {
          this.$history(value);
        }
      }
    }
  }
  $event(_ctx, event) {
    {
      const value10 = event;
      if (value10?.kind === "room_selected") {
        let room = event.room ?? "";
        {
          let answer = this.host.ask("messages.history", { room: room, limit: 100 }, "history");
          if (answer != null) {
            let value12;
            let value;
            if (((value12 = answer), h.has(value12, "ok")) && ((value = value12.ok), true)) {
              this.$history(value);
            }
          }
        }
      } else if (value10?.kind === "message_create") {
        let value13;
        let message;
        if (((value13 = h.message(event)), value13 != null) && ((message = value13), true)) {
          this.$note(message);
        }
      } else {
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value15 = h.filter(hook.subject.draft, (arg14) => h.equal(hook.hook, "message_pre_send"));
    if (!(value15 != null)) {
      return "unchanged";
    }
    let draft = value15;
    let trigger = this.host.string("trigger");
    if (!h.contains(draft.body, trigger)) {
      return "unchanged";
    }

    let people = this.$candidates(draft.room);
    let picks = [];
    for (const item16 of h.items(
      h.range(0, Math.max(Math.min(h.len(people), 1), h.matches(draft.body, trigger).count())),
    )) {
      picks = h.append(
        picks,
        (() => {
          if (h.is_empty(people)) {
            return undefined;
          } else {
            return h.clone(people[this.$next(h.len(people))]);
          }
        })(),
      );
    }
    let picks17 = h.iter(picks);
    let body = replace(draft.body, trigger, this.host.boolean("every"), () => picks17.next());
    return (() => {
      const value18 = body;
      if (value18 != null) {
        let body19 = value18;
        return { changed: { draft: Object.assign(h.clone(draft), { body: body19 }) } };
      } else if (value18 == null) {
        return "unchanged";
      }
    })();
  }
}
const plugin = new Someone();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
