import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type Reply,
  type Speak,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import { fill } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** What happened between two states of the call: (setting, person). */
export function changes(before: Call, after: Call) {
  let out = [];
  if (!h.equal(before.room, after.room)) {
    if (after.room != null) {
      out.push([before.room != null ? "move" : "you_join", ""]);
    }
    return out;
  }
  for (const item of h.items(after.people)) {
    const [id, person] = item;
    const was = h.get(before.people, id);
    if (was == null) {
      out.push(["join", h.clone(id)]);
    } else {
      if (person.own) {
        if (!h.equal(person.deafened, was.deafened)) {
          out.push([person.deafened ? "deafen" : "undeafen", h.clone(id)]);
        } else if (!h.equal(person.muted, was.muted)) {
          out.push([person.muted ? "mute" : "unmute", h.clone(id)]);
        }
      }
      if (person.streaming && !was.streaming) {
        out.push(["stream", h.clone(id)]);
      }
      if (person.video && !was.video) {
        out.push(["camera", h.clone(id)]);
      }
    }
  }
  for (const item of h.items(h.keys(before.people))) {
    const id = item;
    if (!h.contains_key(after.people, id)) {
      out.push(["leave", h.clone(id)]);
    }
  }
  return out;
}

export function expand(template: string, user: string, channel: string) {
  const line = h.replace(
    h.replace(
      h.replace(h.replace(template, "{{USER}}", user), "{{CHANNEL}}", channel),
      "{{DISPLAY_NAME}}",
      user,
    ),
    "{{NICKNAME}}",
    user,
  );
  return fill(line, [
    ["user", user],
    ["channel", channel],
  ]);
}

/** A name as the voice should say it. */
export function sayable(name: string, latin: boolean) {
  if (!latin) return name;
  const kept = h.joinText(h.filter(h.chars(name), (c) => h.is_ascii_alphanumeric(c) || c === " "));
  return kept.trim();
}
export const SAMPLES = [
  ["join", "Join"],
  ["leave", "Leave"],
  ["move", "Move"],
  ["you_join", "You join"],
  ["mute", "Mute"],
  ["unmute", "Unmute"],
  ["deafen", "Deafen"],
  ["undeafen", "Undeafen"],
  ["stream", "Stream"],
  ["camera", "Camera"],
];

/** The settings page as the original's: its note on the messages (one muted line), Play example sounds with a small button per message, then the settings, the original's in its order and the port's own after them. */
export function drawPage() {
  const buttons = h.map(h.iter(SAMPLES), (item) => {
    const [key, label] = item;
    return uiLib.small(uiLib.secondary(`sample.${key}`, label));
  });
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = [
    uiLib.row([
      uiLib.muted(
        "You can customise the spoken messages below. You can disable specific messages by setting them to nothing. The special placeholders {{USER}}, {{DISPLAY_NAME}}, {{NICKNAME}} and {{CHANNEL}} will be replaced with the user's name (nothing if it's yourself), the user's display name, the user's nickname and the channel's name respectively.",
      ),
    ]),
  ];
  rows = h.extended(rows, uiLib.group("Play example sounds", [uiLib.row([uiLib.grid(5, buttons)])]));
  rows = h.extended(rows, uiLib.group("Voice", [form(["voice", "volume", "rate"])]));
  rows = h.extended(
    rows,
    uiLib.group("Messages", [
      form(["say_own_name", "latin", "join", "leave", "move", "mute", "unmute", "deafen", "undeafen"]),
    ]),
  );
  rows = h.extended(
    rows,
    uiLib.group("Added in this port", [form(["you_join", "stream", "camera", "self", "unknown", "most"])]),
  );
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

export class Person {
  muted = false;
  deafened = false;
  streaming = false;
  video = false;
  own = false;
}

export class Call {
  room: string | undefined = undefined;
  name = "";
  people: Record<string, Person> = Object.create(null);

  static read(value: Json) {
    const people = Object.create(null);
    for (const person of h.items(h.iter(h.as_array(h.get(value, "people"))))) {
      const asStrResult = h.as_str(person?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      h.insert(
        people,
        id,
        Object.assign(new Person(), {
          muted: h.as_bool(person?.muted) ?? false,
          deafened: h.as_bool(person?.deafened) ?? false,
          streaming: h.as_bool(person?.streaming) ?? false,
          video: h.as_bool(person?.video) ?? false,
          own: h.as_bool(person?.own) ?? false,
        }),
      );
    }
    return Object.assign(new Call(), {
      room: h.as_str(h.get(value, "room")),
      name: h.as_str(h.get(value, "name")) ?? "",
      people,
    });
  }
}

export class Narrator {
  host = new Host();
  call = new Call();
  names: Record<string, string> = Object.create(null);

  /** Lines waiting on a name: (setting, person). */
  waiting: [string, string][] = [];

  /** Says `line` in the voice, pace and loudness the settings ask for. */
  speak(line: string) {
    const payload: Speak = {
      text: line,
    };
    const voice = this.host.string("voice");
    if (voice.trim().length !== 0) {
      payload.voice = voice.trim();
    }
    payload.rate = h.clamp(integerSetting(this.host, "rate"), 50, 200);
    payload.volume = h.clamp(integerSetting(this.host, "volume"), 0, 100);
    post("audio.speak", payload);
  }

  say(setting: string, person: string) {
    const template = this.host.string(setting);
    if (template.trim().length === 0) return;
    const own = person.length === 0 || h.is_some_and(h.get(this.call.people, person), (p) => p.own);
    const nameless = !!(
      setting === "mute" ||
      setting === "unmute" ||
      setting === "deafen" ||
      setting === "undeafen"
    );
    const latin = this.host.boolean("latin");
    let nextName;
    if (own) {
      if (this.host.boolean("say_own_name") && !nameless) {
        const id =
          h.map(
            h.find(h.iter(this.call.people), (item) => {
              const p = item[1];
              return p.own;
            }),
            (item) => {
              const id = item[0];
              return h.as_str(id);
            },
          ) ?? person;
        nextName = h.map(h.get(this.names, id), (name) => sayable(name, latin)) ?? "";
      } else {
        nextName = "";
      }
    } else {
      nextName = h.otherwise(
        h.filter(
          h.map(h.get(this.names, person), (name) => sayable(name, latin)),
          (name) => !h.is_empty(name),
        ),
        () => this.host.string("unknown"),
      );
    }
    const channel = sayable(this.call.name, latin);
    const nextChannel = channel.length === 0 ? "channel" : channel;
    this.speak(expand(template, nextName, nextChannel));
  }

  voice(payload: Json) {
    for (const item of h.items(h.iter(h.as_array(h.get(payload, "people"))))) {
      const person = item;
      const entry = [h.as_str(person?.id), h.as_str(person?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        if (!h.is_empty(name)) {
          h.insert(this.names, id, name);
        }
      }
    }
    const after = Call.read(payload);
    const lines = changes(this.call, after);
    this.call = after;
    const narrateSelf = this.host.boolean("self");
    h.retain(lines, (item) => {
      const [what, id] = item;
      return (
        h.is_empty(id) ||
        narrateSelf ||
        !!(what === "mute" || what === "unmute" || what === "deafen" || what === "undeafen") ||
        !h.is_some_and(h.get(this.call.people, id), (p) => p.own)
      );
    });
    const most = Math.trunc(h.clamp(integerSetting(this.host, "most"), 1, 20));
    if (lines.length > most) {
      const joined = h
        .filter(h.iter(lines), (item) => {
          const what = item[0];
          return what === "join";
        })
        .count();
      const left = h
        .filter(h.iter(lines), (item) => {
          const what = item[0];
          return what === "leave";
        })
        .count();
      let line;
      const entry = [joined, left] as const;
      if (entry[0] === 0 && entry[1] === 0) {
        line = `${lines.length} changes in the call`;
      } else if (entry[1] === 0) {
        const j = entry[0];
        line = `${j} people joined`;
      } else if (entry[0] === 0) {
        const l = entry[1];
        line = `${l} people left`;
      } else {
        const [j, l] = entry;
        line = `${j} people joined and ${l} left`;
      }
      this.speak(line);
      return;
    }
    for (const item of lines) {
      const [what, id] = item;
      const own = h.is_some_and(h.get(this.call.people, id), (p) => p.own);
      if (h.is_empty(id) || own || h.contains_key(this.names, id)) {
        this.say(what, id);
      } else {
        this.waiting.push([what, h.clone(id)]);
        this.ask(
          "people.get",
          {
            person: id,
          },
          `name:${id}`,
        );
      }
    }
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const stripPrefixResult = h.strip_prefix(tag, "name:");
    if (stripPrefixResult == null) return;
    const id = stripPrefixResult;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      const name = h.as_str(h.get(value, "display_name")) ?? h.as_str(h.get(value, "name")) ?? "";
      if (!h.is_empty(name)) {
        h.insert(this.names, id, name);
      }
    }
    const partitionResult = h.partition(
      h.iter(h.take(this.waiting, (next) => (this.waiting = next))),
      (item) => {
        const who = item[1];
        return h.equal(who, id);
      },
    );
    const [ready, rest] = partitionResult;
    this.waiting = rest;
    for (const item of ready) {
      const [what, who] = item;
      this.say(what, who);
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "voice_state") {
      const payload = h.clone(event.payload);
      this.voice(payload);
    }
  }

  handleCommand(): Reply {
    const line = expand(this.host.string("join"), "Ada", "General");
    this.speak(line);
    uiLib.toast(`Said “${line}”`);
    return "none";
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      drawPage();
    } else {
      const key = h.strip_prefix(id, "sample.");
      let entry;
      let nextKey;
      if (key != null) {
        if (
          ((entry = SAMPLES.find((item) => {
            const k = item[0];
            return k === key;
          })),
          entry != null) &&
          ((nextKey = entry[0]), true)
        ) {
          const own = h.clone(
            h.and_then(
              h.find(h.iter(this.call.people), (item) => {
                const p = item[1];
                return p.own;
              }),
              (item) => {
                const nextId = item[0];
                return h.get(this.names, nextId);
              },
            ),
          );
          const line = expand(this.host.string(nextKey), own ?? "you", "general");
          if (line.trim().length !== 0) {
            this.speak(line);
          }
        }
      }
    }
  }
}

const plugin = new Narrator();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
