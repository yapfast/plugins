import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { Embed, FLAG_SUPPRESS_EMBEDS } from "../../kit/message";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const NOTED = 3000;
export const SAVE_EVERY_MS = 60_000;
export const STATES = 20_000;
export const DAY_MS = 86_400_000;
export const SECTIONS = [
  ["Collapsing", ["collapse_by_default", "embeds", "attachments", "names"]],
  ["Remembering", ["save_states", "save_days"]],
];

/** A message's contents from what Yapfast says of it. Embeds Discord flagged as suppressed are not drawn by Yapfast and are left out. */
export function contents(message: MessageView) {
  const embeds =
    ((message.flags ?? 0) & FLAG_SUPPRESS_EMBEDS) !== 0
      ? []
      : h.collect(
          h.map(
            h.filter_map(h.iter(message.embeds), (embed) => h.ok(h.clone(embed))),
            (embed) => label(embed),
          ),
        );
  return Object.assign(new Contents(), {
    embeds,
    files: h.collect(h.map(h.iter(message.attachments), (file) => h.clone(file.name))),
  });
}

/** What an embed is called on a folded line: as the original, its provider, else its author, else its title, else the host of its address. */
export function label(embed: any) {
  return h.otherwise(
    h.otherwise(
      [
        Embed.prototype.providerName.call(embed),
        Embed.prototype.authorName.call(embed),
        h.clone(embed.title),
      ].find((words) => !h.is_empty(words.trim())),
      () => hostOf(embed.url),
    ),
    () => "Embed",
  );
}

/** The host of an address, `example.com` of `https://example.com/a?b`. */
export function hostOf(url: string) {
  try {
    const rest = h.requireValue(
      h.otherwise(h.strip_prefix(url, "https://"), () => h.strip_prefix(url, "http://")),
    );
    const host = h.split(rest, ["/", "?", "#"]).next() ?? "";
    return !h.is_empty(host) ? host : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A message's state key: `e:`/`a:` and the digits of its id. */
export function key(kind: string, id: string) {
  return `${kind}:${discord_id(id) ?? id}`;
}

/** The folded or open control of one kind: Yapfast's own icon button, an eye to open what is folded and a crossed eye to fold what is open, with its words as the tooltip. */
export function control(id: string, shown: boolean, what: string) {
  const entry = shown ? ["eye-off", `Collapse ${what}`] : ["eye", `Show ${what}`];
  const [icon, words] = entry;
  return uiLib.tip(uiLib.icon_button(id, icon, words), words);
}

export function count(n: number, noun: string) {
  if (n === 1) return `1 ${noun}`;
  return `${n} ${noun}s`;
}

export class Contents {
  /** One word per embed: its site, author, title or address. */
  embeds: string[] = [];
  files: string[] = [];
}

export class State {
  shown = false;
  seen = 0;
}

export class Collapse {
  host = new Host();
  states: Record<string, State> | undefined = undefined;
  noted: Record<string, Contents> = Object.create(null);
  order: string[] = [];

  /** Messages asked for, so each is asked once. */
  asked: string[] = [];
  now = 0;

  /** A seen stamp was refreshed and not yet saved. */
  dirty = false;

  /** When the states were last saved. */
  saved_at = 0;

  withStates() {
    if (this.states == null) {
      this.states = getStored(this.host, "states") ?? Object.create(null);
    }
    return this.states;
  }

  /** Whether the kind of a message is open: its kept state, else the setting. */
  withShown(kind: string, id: string) {
    const byDefault = !this.host.boolean("collapse_by_default");
    if (!this.host.boolean("save_states")) return byDefault;
    const entry = [key(kind, id), this.now] as const;
    const [nextKey, now] = entry;
    const kept = h.map(h.get_mut(this.withStates(), nextKey), (state) => {
      const changed = !h.equal(state.seen, now);
      state.seen = now;
      return [state.shown, changed];
    });
    if (kept != null) {
      const [shown, changed] = kept;
      this.dirty ||= changed;
      return shown;
    } else return byDefault;
  }

  toggle(kind: string, id: string) {
    const shown = !this.withShown(kind, id);
    this.now = appNowMs();
    if (this.host.boolean("save_states")) {
      const entry = [key(kind, id), this.now] as const;
      const [nextKey, seen] = entry;
      const states = this.withStates();
      h.insert(
        states,
        nextKey,
        Object.assign(new State(), {
          shown,
          seen,
        }),
      );
      if (h.len(states) > STATES) {
        const oldest = h.collect(
          h.map(h.iter(states), (item) => {
            const [key9, state] = item;
            return [state.seen, key9];
          }),
        );
        oldest.sort();
        for (const item of h.items(h.iter(oldest).take(h.len(states) - STATES))) {
          const key11 = item[1];
          h.remove(states, key11);
        }
      }
      this.save();
    } else {
      const entry = [key(kind, id), this.now] as const;
      const [nextKey, seen] = entry;
      h.insert(
        this.withStates(),
        nextKey,
        Object.assign(new State(), {
          shown,
          seen,
        }),
      );
    }
    redecorate();
  }

  save() {
    const states = h.clone(this.withStates());
    putStored(this.host, "states", states);
    this.dirty = false;
    this.saved_at = this.now;
  }

  /** Saves refreshed stamps, at most once a minute. */
  flush() {
    if (this.dirty && h.saturating_sub(this.now, this.saved_at) >= SAVE_EVERY_MS) {
      this.save();
    }
  }

  /** Forgets the states not seen for the save duration, as the original does on start and stop. */
  cleanup() {
    const oldest = h.saturating_sub(
      this.now,
      Math.trunc(Math.max(integerSetting(this.host, "save_days"), 0)) * DAY_MS,
    );
    const before = h.len(this.withStates());
    h.retain(this.withStates(), (item, state) => state.seen >= oldest);
    if (!h.equal(h.len(this.withStates()), before)) {
      this.save();
    }
  }

  note(message: MessageView) {
    const discordIdResult = discord_id(message.id);
    if (discordIdResult == null) return;
    const id = discordIdResult;
    const seen = contents(message);
    if (h.insert(this.noted, h.clone(id), seen) == null) {
      this.order.push(id);
      if (this.order.length > NOTED) {
        const old = h.remove(this.order, 0);
        h.remove(this.noted, old);
      }
    }
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const value = answer.ok;
    if (tag === "history") {
      for (const item of h.items(h.clone(h.as_array(value)) ?? [])) {
        const message = item;
        if (!h.failed(message)) {
          h.insert(this.asked, h.clone(message.id));
          this.note(message);
        }
      }
    } else if (tag.startsWith("get:") && h.isMessage(value)) {
      this.note(value);
    }
  }

  page() {
    showForm(
      "Adds a button under messages with embeds or attachments that folds them into one line.",
      SECTIONS,
    );
  }

  decorate(request: DecorateRequest) {
    try {
      this.now = appNowMs();
      this.flush();
      if (this.asked.length > 2 * NOTED) {
        this.asked = h.clear(this.asked);
      }
      const id = discord_id(request.message) ?? request.message;
      if (!h.contains_key(this.noted, id) && h.insert(this.asked, h.clone(id))) {
        const payload = {
          room: request.room,
          message: id,
        };
        this.ask("messages.get", payload, `get:${id}`);
      }
      const held = h.requireValue(h.clone(h.get(this.noted, id)));
      const embeds = this.host.boolean("embeds") && !h.is_empty(held.embeds);
      const files =
        this.host.boolean("attachments") && (!h.is_empty(held.files) || request.stickers.length !== 0);
      if (!embeds && !files) return;
      const names = this.host.boolean("names");
      const answer = new Decoration();
      let cells = [];
      if (embeds) {
        const shown = this.withShown("e", id);
        cells.push(control("embeds", shown, h.len(held.embeds) === 1 ? "embed" : "embeds"));
        if (!shown) {
          answer.hide_embeds = true;
          cells.push(uiLib.muted(names ? held.embeds.join(", ") : count(h.len(held.embeds), "embed")));
        }
      }
      if (files) {
        const shown = this.withShown("a", id);
        cells.push(control("files", shown, "attachments"));
        if (!shown) {
          answer.hide_media = true;
          let namesOf = h.clone(held.files);
          if (request.stickers.length !== 0) {
            namesOf = h.append(namesOf, count(request.stickers.length, "sticker"));
          }
          cells.push(uiLib.muted(names ? namesOf.join(", ") : count(h.len(namesOf), "attachment")));
        }
      }
      answer.tree = uiLib.tree([uiLib.row(cells)]);
      return answer.intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.now = appNowMs();
    this.withStates();
    this.cleanup();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const late = answers.replies.length !== 0;
    const touched = answers.touched();
    const answersDays = answers.settings.some((nextKey) => nextKey === "save_days");
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (answersDays) {
      this.now = appNowMs();
      this.cleanup();
    }
    if (touched || late) {
      redecorate();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      this.ask(
        "messages.history",
        {
          room,
          limit: 100,
        },
        "history",
      );
    } else if (event?.kind === "message_create" || event?.kind === "message_update") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.note(message);
        if (event?.kind === "message_update") {
          redecorate();
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      if (id === "embeds") {
        this.toggle("e", subject);
      } else if (id === "files") {
        this.toggle("a", subject);
      }
    }
  }
}

const plugin = new Collapse();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
