import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as messageLib from "../../kit/message";
import * as uiLib from "../../kit/ui";
export const PUMP = "pump";
export const GAP_MS = 250;
export const KEEP = 400;
export const FACE = 16;
export function bare(id) {
  return h.rsplit(id, ":").next() ?? id;
}
export function label_of(key, emoji) {
  const value1 = h.split_once(emoji, ":");
  if (
    value1 != null &&
    (() => {
      let name = value1[0];
      let id = value1[1];
      return !h.is_empty(id) && /^[0-9]*$/.test(id);
    })()
  ) {
    let name = value1[0];
    let id = value1[1];
    return `<:${name}:${id}>`;
  } else if (true && (() => !h.is_empty(key))()) {
    return key;
  } else {
    return `:${emoji}:`;
  }
}
export function rest(count, shown) {
  let more = h.saturating_sub(count, h.integer(shown));
  return more > 0 ? (() => `+${more}`)() : undefined;
}
export function names(people, shown, count) {
  let drawn = h.collect(
    h.map(h.iter(people).take(shown), (one) => {
      if (h.is_empty(one.name)) {
        return h.as_str(one.username);
      } else {
        return h.as_str(one.name);
      }
    }),
  );
  let more = h.saturating_sub(count, h.integer(h.len(drawn)));
  {
    const value2 = [h.len(drawn), more];
    if (value2[0] === 0) {
      return "";
    } else if (value2[1] === 0 && (() => h.equal(h.len(drawn), 1))()) {
      return drawn[0];
    } else if (value2[1] === 0) {
      return `${drawn.slice(0, h.len(drawn) - 1).join(", ")} and ${drawn[h.len(drawn) - 1]}`;
    } else if (value2[1] === 1) {
      return `${drawn.join(", ")} and 1 other`;
    } else {
      let more3 = value2[1];
      return `${drawn.join(", ")} and ${more3} others`;
    }
  }
}
export function answer_id(answer) {
  const value4 = answer;
  if (h.has(value4, "ok")) {
    let value = value4.ok;
    return h.as_str(value?.["id"]) ?? "";
  } else {
    return "";
  }
}
export class Chip {
  emoji = "";
  label = "";
  count = 0;
  users = [];
}
export class Entry {
  room = "";
  message = "";
  chips = [];
  skipped = false;
}
export class WhoReacted {
  host = new hostLib.Host();
  held = Object.create(null);
  order = [];
  queue = [];
  pumping = false;
  dirty = false;
  blocked = [];
  me = "";
  $avatars() {
    return h.integer(h.clamp(hostLib.integer(this.host, "avatars"), 1, 10));
  }
  $start_pump() {
    if (!this.pumping && !h.is_empty(this.queue)) {
      this.pumping = true;
      h.timers_after(0, PUMP);
    }
  }
  $remember(entry) {
    let key = bare(entry.message);
    if (!h.contains_key(this.held, key)) {
      h.push_back(this.order, h.clone(key));
      while (h.len(this.order) > KEEP) {
        let old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.held, old);
        }
      }
    }

    h.insert(this.held, key, entry);
  }
  $run(job) {
    const value6 = job;
    if (value6?.variant === "Reactors") {
      let room = value6.room;
      let message = value6.message;
      {
        let tag = `rx|${room}|${message}`;
        {
          let answer = this.host.ask("discord.reactors", { room: room, message: message }, tag);
          if (answer != null) {
            this.$reply(tag, answer);
          }
        }
      }
    } else if (value6?.variant === "Users") {
      let room = value6.room;
      let message = value6.message;
      let emoji = value6.emoji;
      {
        let tag = `us|${room}|${message}|${emoji}`;
        let limit = h.integer(this.$avatars() + 8);
        {
          let answer = messageLib.reaction_users(room, message, emoji).$limit(limit).$ask(this.host, tag);
          if (answer != null) {
            this.$reply(tag, answer);
          }
        }
      }
    }
  }
  $reply(tag, answer) {
    let parts = h.collect(h.splitn(tag, 4, "|"));
    {
      const value9 = parts;
      if (value9.length === 3 && value9[0] === "rx") {
        let room = value9[1];
        let message = value9[2];
        {
          let value10 = answer;
          if (!(h.has(value10, "ok") && Array.isArray(value10.ok))) {
            return;
          }
          let list = value10.ok;
          let most = h.integer(h.clamp(hostLib.integer(this.host, "most_reactions"), 1, 25));
          let entry = Object.assign(new Entry(), { room: room, message: message });
          if (h.len(list) > most) {
            entry.skipped = true;
          } else {
            for (const item11 of h.items(list)) {
              let one = item11;
              let emoji = h.as_str(one?.["emoji"]) ?? "";
              if (h.is_empty(emoji)) {
                continue;
              }

              let label = label_of(h.as_str(one?.["key"]) ?? "", emoji);
              entry.chips = h.append(
                entry.chips,
                Object.assign(new Chip(), {
                  emoji: h.clone(emoji),
                  label: label,
                  count: h.as_u64(one?.["count"]) ?? 0,
                  users: [],
                }),
              );
              h.push_back(this.queue, {
                variant: "Users",
                ...{ room: room, message: message, emoji: emoji },
              });
            }
          }

          this.$remember(entry);
          this.dirty = true;
        }
      } else if (value9.length === 4 && value9[0] === "us") {
        let _room = value9[1];
        let message = value9[2];
        let emoji = value9[3];

        let value12;
        let users;
        let value13;
        let entry;
        let value14;
        let chip;
        if (
          ((value12 = messageLib.reactors_answer(answer)), value12 != null) &&
          ((users = value12), true) &&
          ((value13 = h.get_mut(this.held, bare(message))), value13 != null) &&
          ((entry = value13), true) &&
          ((value14 = h.find(h.iter(entry.chips), (chip) => h.equal(chip.emoji, emoji))), value14 != null) &&
          ((chip = value14), true)
        ) {
          chip.users = users;
          this.dirty = true;
        }
      } else {
      }
    }
    this.$start_pump();
  }
  $forget(message) {
    if (h.remove(this.held, bare(message)) != null) {
      h.retain(this.order, (one) => !h.equal(one, bare(message)));
      this.dirty = true;
      this.$start_pump();
    }
  }
  $decorate(request) {
    let key = bare(request.message);
    let value15 = h.clone(h.get(this.held, key));
    if (!(value15 != null)) {
      this.$remember(
        Object.assign(new Entry(), { room: h.clone(request.room), message: h.clone(request.message) }),
      );
      h.push_back(this.queue, { variant: "Reactors", ...{ room: request.room, message: request.message } });
      this.$start_pump();
      return undefined;
    }
    let entry = value15;
    if (entry.skipped || h.is_empty(entry.chips)) {
      return undefined;
    }

    let shown = this.$avatars();
    let hide_blocked = this.host.boolean("hide_blocked");
    let show_own = this.host.boolean("show_own");
    let count_rest = this.host.boolean("show_count");
    let on_chip = !h.equal(this.host.string("place"), "card");
    let rows = [];
    let chips = [];
    for (const item16 of h.items(entry.chips)) {
      let chip = item16;
      let people = h.collect(
        h.filter(
          h.filter(
            h.iter(chip.users),
            (one) => !(hide_blocked && h.any(h.iter(this.blocked), (b) => h.equal(bare(b), bare(one.id)))),
          ),
          (one) => show_own || !h.equal(bare(one.id), bare(this.me)),
        ),
      );
      if (h.is_empty(people)) {
        continue;
      }

      if (on_chip) {
        let on = indexLib.ReactionChip.new_(chip.emoji);
        for (const item17 of h.items(h.iter(people).take(shown))) {
          let one = item17;
          on = on.$avatar(one.avatar);
        }
        {
          let value18;
          let more;
          if (
            count_rest &&
            ((value18 = rest(chip.count, Math.min(h.len(people), shown))), value18 != null) &&
            ((more = value18), true)
          ) {
            on = on.$text(more);
          }
        }
        chips = h.append(chips, on.$tooltip(names(people, shown, chip.count)));
        continue;
      }

      let cells = [uiLib.text(chip.label)];
      for (const item19 of h.items(h.iter(people).take(shown))) {
        let one = item19;
        let name20;
        if (h.is_empty(one.name)) {
          name20 = h.clone(one.username);
        } else {
          name20 = h.clone(one.name);
        }

        if (h.starts_with(one.avatar, "https://")) {
          let face = { kind: "image", src: one.avatar, text: name20, round: true, width: FACE, height: FACE };
          face = uiLib.tip(face, name20);
          cells = h.append(cells, face);
        } else {
          cells = h.append(cells, uiLib.tip(uiLib.muted(h.joinText(h.chars(name20).take(1))), name20));
        }
      }
      {
        let value21;
        let more;
        if (
          count_rest &&
          ((value21 = rest(chip.count, Math.min(h.len(people), shown))), value21 != null) &&
          ((more = value21), true)
        ) {
          cells = h.append(cells, uiLib.muted(more));
        }
      }
      rows = h.append(rows, uiLib.row(cells));
    }
    if (on_chip) {
      return Object.assign(new indexLib.Decoration(), { reactions: chips }).$into_answer();
    }

    if (h.is_empty(rows)) {
      return undefined;
    }

    return indexLib.Decoration.card(uiLib.tree(rows)).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    {
      let answer = this.host.ask("account.me", {}, "me");
      if (answer != null) {
        this.me = answer_id(answer);
      }
    }
    {
      let answer = this.host.ask("people.blocked", {}, "blocked");
      if (answer != null) {
        this.$read_blocked(answer);
      }
    }
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item24 of h.items(answers.replies)) {
      let tag = item24[0];
      let answer = item24[1];
      {
        const value25 = h.as_str(tag);
        if (value25 === "me") {
          this.me = answer_id(answer);
        } else if (value25 === "blocked") {
          this.$read_blocked(answer);
        } else {
          this.$reply(tag, answer);
        }
      }
    }
    if (answers.touched()) {
      this.held = h.clear(this.held);
      this.order = h.clear(this.order);
      this.queue = h.clear(this.queue);
      indexLib.redecorate();
    }
  }
  $event(_ctx, event) {
    {
      let value27;
      let reaction;
      if (
        (() => {
          const value26 = h.as_str(event.kind);
          if (value26 === "reaction_add" || value26 === "reaction_remove") {
            return true;
          } else {
            return false;
          }
        })() &&
        ((value27 = messageLib.Reaction.read(event.payload)), value27 != null) &&
        ((reaction = value27), true)
      ) {
        this.$forget(reaction.message);
        if (this.dirty) {
          this.dirty = false;
          indexLib.redecorate();
        }
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (!h.equal(tag, PUMP)) {
      return undefined;
    }

    {
      let job = h.pop_front(this.queue);
      if (job != null) {
        this.$run(job);
      }
    }
    if (this.dirty) {
      this.dirty = false;
      indexLib.redecorate();
    }

    if (h.is_empty(this.queue)) {
      this.pumping = false;
    } else {
      h.timers_after(GAP_MS, PUMP);
    }

    return undefined;
  }
  $read_blocked(answer) {
    let value29;
    let list;
    if (
      ((value29 = answer), h.has(value29, "ok") && Array.isArray(value29.ok)) &&
      ((list = value29.ok), true)
    ) {
      this.blocked = h.collect(h.filter_map(h.iter(list), (one) => h.map(h.as_str(one?.["id"]), h.to_owned)));
    }
  }
}
const plugin = new WhoReacted();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
