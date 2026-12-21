import { register, type Answer, type Batch, type Event, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const URL = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.mp3";
export const URL_HD = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.wav";
export const GAP_MS = 300;
export const MOST_BOOMS = 10;

export function countMoyai(text: string) {
  let count = h.matches(text, "🗿").count();
  let rest = text;
  let entry;
  let start;
  while (((entry = h.find(rest, ":")), entry != null) && ((start = entry), true)) {
    const after = rest.slice(start + 1);
    const findResult = h.find(after, ":");
    if (findResult == null) break;
    const end = findResult;
    const name = after.slice(0, end);
    if (
      name.length !== 0 &&
      h.all(h.chars(name), (c) => h.is_alphanumeric(c) || c === "_") &&
      isMoyaiName(name)
    ) {
      count += 1;
      rest = after.slice(end + 1);
    } else {
      rest = after;
    }
  }
  return Math.min(count, MOST_BOOMS);
}

/** Whether an emoji's name is a moyai: the emoji, or `moyai` or `moai` in it. */
export function isMoyaiName(name: string) {
  const nextName = name.toLowerCase();
  return nextName === "🗿" || h.contains(nextName, "moyai") || h.contains(nextName, "moai");
}

export class Moyai {
  host = new Host();
  open = "";
  last = 0;

  /** Whether the window has lost focus, as `app_focus` last said. */
  away = false;

  /** The people you blocked, for Ignore Blocked. */
  blocked: string[] = [];

  /** Each downloaded recording, by address. */
  sounds: Record<string, any> = Object.create(null);

  /** Addresses asked for and not answered yet. */
  asked: string[] = [];

  /** Booms still to play for the messages seen, one every 300 ms. */
  queued: number[] = [];
  waiting = false;

  /** Plays the recording for the chosen quality, downloading it first when it isn't here: the original sets an audio element's source each time. */
  boom() {
    if (this.away && !this.host.boolean("unfocused")) return;
    const now = appNowMs();
    const gap = Math.trunc(Math.max(integerSetting(this.host, "cooldown"), 0)) * 1000;
    if (this.last !== 0 && h.saturating_sub(now, this.last) < gap) return;
    this.last = now;
    this.play();
  }

  /** One message's booms: one now, and the rest 300 ms apart, each message on its own. */
  booms(count: number) {
    if (count === 0) return;
    this.boom();
    if (count > 1) {
      this.queued.push(count - 1);
      if (!this.waiting) {
        this.waiting = true;
        h.timers_after(GAP_MS, "boom");
      }
    }
  }

  /** The recording to play: the chosen quality's. */
  url() {
    if (this.host.string("quality") === "HD") return URL_HD;
    return URL;
  }

  play() {
    const url = this.url();
    const cloneResult = h.clone(h.get(this.sounds, url));
    if (cloneResult == null) {
      this.fetch(url);
      return;
    }
    const sound = cloneResult;
    const volume = h.clamp(integerSetting(this.host, "volume"), 0, 100);
    if (sound?.variant === "Bytes") {
      const nextSound = sound.data;
      post("audio.play", {
        sound_base64: nextSound,
        volume,
      });
    } else if (sound?.variant === "Body") {
      const body = sound.data;
      const answer = this.host.ask(
        "audio.play",
        {
          body,
          volume,
        },
        "played",
      );
      if (answer != null) {
        this.handleReply("played", answer);
      }
    }
  }

  fetch(url: string) {
    if (this.asked.some((asked) => asked === url)) return;
    this.asked.push(url);
    const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), url);
    if (answer != null) {
      this.handleReply(url, answer);
    }
  }

  /** Whether `person` is one you blocked and Ignore Blocked is on. */
  ignored(person: string | undefined) {
    return (
      this.host.boolean("ignore_blocked") &&
      h.is_some_and(person, (nextPerson) => h.contains(this.blocked, nextPerson))
    );
  }

  readBlocked() {
    if (!this.host.boolean("ignore_blocked")) return;
    const answer = this.host.ask("people.blocked", {}, "blocked");
    if (answer != null) {
      this.handleReply("blocked", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "played") {
      if (!!h.has(answer, "error") && h.remove(this.sounds, URL_HD) != null) {
        this.fetch(URL_HD);
      }
      return;
    }
    if (tag === "blocked") {
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const people = answer.ok;
        this.blocked = h.unique(h.filter_map(h.iter(people), (person) => h.as_str(h.get(person, "id"))));
      }
      return;
    }
    h.retain(this.asked, (asked) => asked !== tag);
    let kept;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      kept = h.and_then(
        h.filter(h.ok(value), (response) => h.http_HttpResponse_is_success(response) && response.bytes > 0),
        (response) => {
          const nextEntry = [response.body_base64, response.body_id] as const;
          if (nextEntry[0] != null) {
            const encoded = nextEntry[0];
            return {
              variant: "Bytes",
              data: encoded,
            };
          } else if (nextEntry[0] == null && nextEntry[1] != null) {
            const body = nextEntry[1];
            return {
              variant: "Body",
              data: body,
            };
          } else {
            return;
          }
        },
      );
    } else {
      kept = undefined;
    }
    const nextKept = kept;
    if (nextKept != null) {
      h.insert(this.sounds, tag, nextKept);
      this.play();
    } else {
      uiLib.toast("Moyai couldn't download its sound from GitHub");
    }
  }

  /** The settings page: the original's settings, then the port's own. */
  static draw_page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Moyai", [form(["volume", "unfocused", "ignore_bots", "ignore_blocked"])]);
    rows = h.extended(
      rows,
      uiLib.group("Added in this port", [form(["messages", "reactions", "own", "open_only", "cooldown"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** Whether `room` is the open conversation (when Only In The Open One is on). */
  here(room: string | undefined) {
    if (!this.host.boolean("open_only")) return true;
    return h.is_some_and(room, (nextRoom) => nextRoom === this.open);
  }

  activate() {
    this.host.load(manifest);
    this.readBlocked();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (answers.settings.some((key) => key === "ignore_blocked")) {
      this.readBlocked();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        Moyai.draw_page();
      }
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "app_focus") {
      this.away = h.as_bool(h.get(event.payload, "focused")) === false;
      return;
    }
    if (event?.kind === "room_selected") {
      this.open = event.room ?? "";
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult == null) return;
      const message = messageResult;
      if (
        !this.host.boolean("messages") ||
        !this.here(event.room) ||
        (message.author.own && !this.host.boolean("own")) ||
        (message.author.bot && this.host.boolean("ignore_bots")) ||
        this.ignored(h.as_str(message.author.id))
      )
        return;
      const count = countMoyai(h.is_empty(message.body_raw) ? message.body : message.body_raw);
      this.booms(count);
    } else if (event?.kind === "reaction_add") {
      if (
        !this.host.boolean("reactions") ||
        !this.here(event.room) ||
        (event.own && !this.host.boolean("own")) ||
        this.ignored(event.author)
      )
        return;
      const payload = event.payload;
      const said = (key: string) =>
        h.is_some_and(h.as_str(h.get(payload, key)), (name) => isMoyaiName(h.trim_matches(name, ":")));
      if (said("emoji") || said("key")) {
        this.boom();
      }
    }
  }

  handleTimer(tag: string) {
    if (tag !== "boom") return;
    this.queued = this.queued.map((left) => left - 1);
    const booming = this.queued.length;
    h.retain(this.queued, (left) => left > 0);
    for (let remaining = booming; remaining > 0; remaining--) {
      this.boom();
    }
    if (this.queued.length === 0) {
      this.waiting = false;
    } else {
      h.timers_after(GAP_MS, "boom");
    }
  }

  handleCommand(): Reply {
    this.play();
    return "none";
  }
}

const plugin = new Moyai();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
