import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as messageLib from "../../kit/message";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const NOTED = 3000;
export const SAVE_EVERY_MS = 60_000;
export const STATES = 20_000;
export const DAY_MS = 86_400_000;
export const SECTIONS = [
  ["Collapsing", ["collapse_by_default", "embeds", "attachments", "names"]],
  ["Remembering", ["save_states", "save_days"]],
];
export function contents(message) {
  let embeds1;
  if (!h.equal(message.flags & messageLib.FLAG_SUPPRESS_EMBEDS, 0)) {
    embeds1 = [];
  } else {
    embeds1 = h.collect(
      h.map(
        h.filter_map(h.iter(message.embeds), (embed) => h.ok(h.clone(embed))),
        (embed) => label(embed),
      ),
    );
  }

  return Object.assign(new Contents(), {
    embeds: embeds1,
    files: h.collect(h.map(h.iter(message.attachments), (file) => h.clone(file.name))),
  });
}
export function label(embed) {
  return h.otherwise(
    h.otherwise(
      h.find(
        h.iter([
          messageLib.Embed.prototype.$provider_name.call(embed),
          messageLib.Embed.prototype.$author_name.call(embed),
          h.clone(embed.title),
        ]),
        (words) => !h.is_empty(words.trim()),
      ),
      () => host_of(embed.url),
    ),
    () => "Embed",
  );
}
export function host_of(url) {
  try {
    let rest = h.requireValue(
      h.otherwise(h.strip_prefix(url, "https://"), () => h.strip_prefix(url, "http://")),
    );
    let host = h.split(rest, ["/", "?", "#"]).next() ?? "";
    return !h.is_empty(host) ? (() => host)() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function key(kind, id) {
  return `${kind}:${textLib.discord_id(id) ?? id}`;
}
export function control(id, shown, what) {
  let value2 = (() => {
    if (shown) {
      return ["eye-off", `Collapse ${what}`];
    } else {
      return ["eye", `Show ${what}`];
    }
  })();
  let icon = value2[0];
  let words = value2[1];
  return uiLib.tip(uiLib.icon_button(id, icon, words), words);
}
export function count(n, noun) {
  if (h.equal(n, 1)) {
    return `1 ${noun}`;
  } else {
    return `${n} ${noun}s`;
  }
}
export class Contents {
  embeds = [];
  files = [];
}
export class State {
  shown = false;
  seen = 0;
}
export class Collapse {
  host = new hostLib.Host();
  states = undefined;
  noted = Object.create(null);
  order = [];
  asked = [];
  now = 0;
  dirty = false;
  saved_at = 0;
  $states() {
    if (this.states == null) {
      this.states = hostLib.get(this.host, "states") ?? Object.create(null);
    }

    return this.states;
  }
  $shown(kind, id) {
    let by_default = !this.host.boolean("collapse_by_default");
    if (!this.host.boolean("save_states")) {
      return by_default;
    }

    let value3 = [key(kind, id), this.now];
    let key4 = value3[0];
    let now = value3[1];
    let kept = h.map(h.get_mut(this.$states(), key4), (state) => {
      let changed = !h.equal(state.seen, now);
      state.seen = now;
      return [state.shown, changed];
    });
    {
      const value5 = kept;
      if (value5 != null) {
        let shown = value5[0];
        let changed = value5[1];

        this.dirty ||= changed;
        return shown;
      } else if (value5 == null) {
        return by_default;
      }
    }
  }
  $toggle(kind, id) {
    let shown = !this.$shown(kind, id);
    this.now = hostLib.now_ms();
    if (this.host.boolean("save_states")) {
      let value6 = [key(kind, id), this.now];
      let key7 = value6[0];
      let seen = value6[1];
      let states = this.$states();
      h.insert(states, key7, Object.assign(new State(), { shown: shown, seen: seen }));
      if (h.len(states) > STATES) {
        let oldest = h.collect(
          h.map(h.iter(states), (arg8) => {
            let key9 = arg8[0];
            let state = arg8[1];
            return [state.seen, h.clone(key9)];
          }),
        );
        oldest.sort();
        for (const item10 of h.items(h.iter(oldest).take(h.len(states) - STATES))) {
          let key11 = item10[1];
          h.remove(states, key11);
        }
      }

      this.$save();
    } else {
      let value12 = [key(kind, id), this.now];
      let key13 = value12[0];
      let seen = value12[1];
      h.insert(this.$states(), key13, Object.assign(new State(), { shown: shown, seen: seen }));
    }

    indexLib.redecorate();
  }
  $save() {
    let states = h.clone(this.$states());
    hostLib.put(this.host, "states", states);
    this.dirty = false;
    this.saved_at = this.now;
  }
  $flush() {
    if (this.dirty && h.saturating_sub(this.now, this.saved_at) >= SAVE_EVERY_MS) {
      this.$save();
    }
  }
  $cleanup() {
    let oldest = h.saturating_sub(
      this.now,
      h.integer(Math.max(hostLib.integer(this.host, "save_days"), 0)) * DAY_MS,
    );
    let before = h.len(this.$states());
    h.retain(this.$states(), (arg14, state) => state.seen >= oldest);
    if (!h.equal(h.len(this.$states()), before)) {
      this.$save();
    }
  }
  $note(message) {
    let value15 = h.map(textLib.discord_id(message.id), h.to_owned);
    if (!(value15 != null)) {
      return;
    }
    let id = value15;
    let seen = contents(message);
    if (h.insert(this.noted, h.clone(id), seen) == null) {
      this.order = h.append(this.order, id);
      if (h.len(this.order) > NOTED) {
        let old = h.remove(this.order, 0);
        h.remove(this.noted, old);
      }
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let value17 = answer;
    if (!h.has(value17, "ok")) {
      return;
    }
    let value = value17.ok;
    if (h.equal(tag, "history")) {
      for (const item18 of h.items(h.clone(h.as_array(value)) ?? [])) {
        let message = item18;
        {
          let value19;
          let message20;
          if (((value19 = message), !h.failed(value19)) && ((message20 = value19), true)) {
            h.insert(this.asked, h.clone(message20.id));
            this.$note(message20);
          }
        }
      }
    } else {
      let value21;
      let message;
      if (
        h.starts_with(tag, "get:") &&
        ((value21 = value), !h.failed(value21)) &&
        ((message = value21), true)
      ) {
        this.$note(message);
      }
    }
  }
  $page() {
    formLib.show(
      "Adds a button under messages with embeds or attachments that folds them into one line.",
      SECTIONS,
    );
  }
  $decorate(request) {
    try {
      this.now = hostLib.now_ms();
      this.$flush();
      if (h.len(this.asked) > 2 * NOTED) {
        this.asked = h.clear(this.asked);
      }

      let id = textLib.discord_id(request.message) ?? request.message;
      if (!h.contains_key(this.noted, id) && h.insert(this.asked, h.clone(id))) {
        let payload = { room: request.room, message: id };
        this.$ask("messages.get", payload, `get:${id}`);
      }

      let held = h.requireValue(h.clone(h.get(this.noted, id)));
      let embeds = this.host.boolean("embeds") && !h.is_empty(held.embeds);
      let files =
        this.host.boolean("attachments") && (!h.is_empty(held.files) || !h.is_empty(request.stickers));
      if (!embeds && !files) {
        return undefined;
      }

      let names = this.host.boolean("names");
      let answer = new indexLib.Decoration();
      let cells = [];
      if (embeds) {
        let shown = this.$shown("e", id);
        cells = h.append(
          cells,
          control(
            "embeds",
            shown,
            (() => {
              if (h.equal(h.len(held.embeds), 1)) {
                return "embed";
              } else {
                return "embeds";
              }
            })(),
          ),
        );
        if (!shown) {
          answer.hide_embeds = true;
          cells = h.append(
            cells,
            uiLib.muted(
              (() => {
                if (names) {
                  return held.embeds.join(", ");
                } else {
                  return count(h.len(held.embeds), "embed");
                }
              })(),
            ),
          );
        }
      }

      if (files) {
        let shown = this.$shown("a", id);
        cells = h.append(cells, control("files", shown, "attachments"));
        if (!shown) {
          answer.hide_media = true;
          let names_of = h.clone(held.files);
          if (!h.is_empty(request.stickers)) {
            names_of = h.append(names_of, count(h.len(request.stickers), "sticker"));
          }

          cells = h.append(
            cells,
            uiLib.muted(
              (() => {
                if (names) {
                  return names_of.join(", ");
                } else {
                  return count(h.len(names_of), "attachment");
                }
              })(),
            ),
          );
        }
      }

      answer.tree = uiLib.tree([uiLib.row(cells)]);
      return answer.$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.now = hostLib.now_ms();
    this.$states();
    this.$cleanup();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let late = !h.is_empty(answers.replies);
    let touched = answers.touched();
    let answers_days = h.any(h.iter(answers.settings), (key22) => h.equal(key22, "save_days"));
    for (const item23 of h.items(answers.replies)) {
      let tag = item23[0];
      let answer = item23[1];
      this.$reply(tag, answer);
    }
    if (answers_days) {
      this.now = hostLib.now_ms();
      this.$cleanup();
    }

    if (touched || late) {
      indexLib.redecorate();
    }
  }
  $event(_ctx, event) {
    {
      const value24 = event;
      if (value24?.kind === "room_selected") {
        let room = event.room ?? "";
        this.$ask("messages.history", { room: room, limit: 100 }, "history");
      } else if (value24?.kind === "message_create" || value24?.kind === "message_update") {
        let value25;
        let message;
        if (((value25 = h.message(event)), value25 != null) && ((message = value25), true)) {
          this.$note(message);
          if (
            (() => {
              const value26 = event;
              if (value26?.kind === "message_update") {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            indexLib.redecorate();
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value27;
    let id;
    let subject;
    if (
      ((value27 = input), value27?.kind === "widget") &&
      ((id = value27.id), true) &&
      ((subject = value27.subject), true)
    ) {
      const value28 = h.as_str(id);
      if (value28 === "embeds") {
        this.$toggle("e", subject);
      } else if (value28 === "files") {
        this.$toggle("a", subject);
      } else {
      }
    }
  }
}
const plugin = new Collapse();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
