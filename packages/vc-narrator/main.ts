import { register, type Answer, type Batch, type Event, type Json, type Speak } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_str as asString,
  clone,
  equal,
  filter as filterValue,
  get as getField,
  has as hasField,
  insert,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  iter as sequence,
  map as mapValue,
  otherwise,
  partition,
  replace as replaceText,
  retain,
  take,
} from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import { fill } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** What happened between two states of the call: (setting, person). */
export function changes(before: Call, after: Call) {
  const out = [];
  if (!equal(before.room, after.room)) {
    if (after.room != null) {
      out.push([before.room != null ? "move" : "you_join", ""]);
    }
    return out;
  }
  for (const [id, person] of Object.entries(after.people)) {
    const was = getField(before.people, id);
    if (was == null) {
      out.push(["join", id]);
    } else {
      if (person.own) {
        if (person.deafened !== was.deafened) {
          out.push([person.deafened ? "deafen" : "undeafen", id]);
        } else if (person.muted !== was.muted) {
          out.push([person.muted ? "mute" : "unmute", id]);
        }
      }
      if (person.streaming && !was.streaming) {
        out.push(["stream", id]);
      }
      if (person.video && !was.video) {
        out.push(["camera", id]);
      }
    }
  }
  for (const id of Object.keys(before.people)) {
    if (!Object.hasOwn(after.people, id)) {
      out.push(["leave", id]);
    }
  }
  return out;
}
export function expand(template: string, user: string, channel: string) {
  const line = replaceText(
    replaceText(
      replaceText(replaceText(template, "{{USER}}", user), "{{CHANNEL}}", channel),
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
  const kept = Array.from(name)
    .filter((c) => isAsciiAlphanumeric(c) || c === " ")
    .join("");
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
  const buttons = mapValue(sequence(SAMPLES), (item) => {
    const [key, label] = item;
    return uiLib.small(uiLib.secondary(`sample.${key}`, label));
  });
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = [
    uiLib.row([
      uiLib.muted(
        "You can customise the spoken messages below. You can disable specific messages by setting them to nothing. The special placeholders {{USER}}, {{DISPLAY_NAME}}, {{NICKNAME}} and {{CHANNEL}} will be replaced with the user's name (nothing if it's yourself), the user's display name, the user's nickname and the channel's name respectively.",
      ),
    ]),
  ];
  rows.push(...uiLib.group("Play example sounds", [uiLib.row([uiLib.grid(5, buttons)])]));
  rows.push(...uiLib.group("Voice", [form(["voice", "volume", "rate"])]));
  rows.push(
    ...uiLib.group("Messages", [
      form(["say_own_name", "latin", "join", "leave", "move", "mute", "unmute", "deafen", "undeafen"]),
    ]),
  );
  rows.push(
    ...uiLib.group("Added in this port", [form(["you_join", "stream", "camera", "self", "unknown", "most"])]),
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
    for (const person of asArray(getField(value, "people")) ?? []) {
      const textValue = asString(person?.id);
      if (textValue == null) continue;
      insert(
        people,
        textValue,
        Object.assign(new Person(), {
          muted: person?.muted === true,
          deafened: person?.deafened === true,
          streaming: person?.streaming === true,
          video: person?.video === true,
          own: person?.own === true,
        }),
      );
    }
    return Object.assign(new Call(), {
      room: asString(getField(value, "room")),
      name: asString(getField(value, "name")) ?? "",
      people,
    });
  }
}
const host = new Host();
let call = new Call();
const names: Record<string, string> = Object.create(null);
/** Lines waiting on a name: (setting, person). */
let waiting: [string, string][] = [];
/** Says `line` in the voice, pace and loudness the settings ask for. */
function speak(line: string) {
  const payload: Speak = {
    text: line,
  };
  const voice = host.string("voice");
  if (voice.trim().length !== 0) {
    payload.voice = voice.trim();
  }
  payload.rate = Math.min(200, Math.max(50, integerSetting(host, "rate")));
  payload.volume = Math.min(100, Math.max(0, integerSetting(host, "volume")));
  post("audio.speak", payload);
}
function say(setting: string, person: string) {
  const template = host.string(setting);
  if (template.trim().length === 0) return;
  const own = person.length === 0 || matchesValue(getField(call.people, person), (p) => p.own);
  const nameless = !!(
    setting === "mute" ||
    setting === "unmute" ||
    setting === "deafen" ||
    setting === "undeafen"
  );
  const latin = host.boolean("latin");
  let nextName;
  if (own) {
    if (host.boolean("say_own_name") && !nameless) {
      const id =
        mapValue(
          Object.entries(call.people).find((item) => {
            const p = item[1];
            return p.own;
          }),
          (item) => {
            const id = item[0];
            return id;
          },
        ) ?? person;
      nextName = mapValue(getField(names, id), (name) => sayable(name, latin)) ?? "";
    } else {
      nextName = "";
    }
  } else {
    nextName = otherwise(
      filterValue(
        mapValue(getField(names, person), (name) => sayable(name, latin)),
        (name) => !isEmpty(name),
      ),
      () => host.string("unknown"),
    );
  }
  const channel = sayable(call.name, latin);
  const nextChannel = channel.length === 0 ? "channel" : channel;
  speak(expand(template, nextName, nextChannel));
}
function handleVoice(payload: Json) {
  for (const person of asArray(getField(payload, "people")) ?? []) {
    const entry = [asString(person?.id), asString(person?.name)] as const;
    if (entry[0] != null && entry[1] != null) {
      const [id, name] = entry;
      if (!isEmpty(name)) {
        names[id] = name;
      }
    }
  }
  const after = Call.read(payload);
  const lines = changes(call, after);
  call = after;
  const narrateSelf = host.boolean("self");
  retain(lines, (item) => {
    const [what, id] = item;
    return (
      isEmpty(id) ||
      narrateSelf ||
      !!(what === "mute" || what === "unmute" || what === "deafen" || what === "undeafen") ||
      !matchesValue(getField(call.people, id), (p) => p.own)
    );
  });
  const most = Math.trunc(Math.min(20, Math.max(1, integerSetting(host, "most"))));
  if (lines.length > most) {
    const joined = filterValue(sequence(lines), (item) => {
      const what = item[0];
      return what === "join";
    }).count();
    const left = filterValue(sequence(lines), (item) => {
      const what = item[0];
      return what === "leave";
    }).count();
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
    speak(line);
    return;
  }
  for (const [what, id] of lines) {
    const own = matchesValue(getField(call.people, id), (p) => p.own);
    if (isEmpty(id) || own || Object.hasOwn(names, id)) {
      say(what, id);
    } else {
      waiting.push([what, clone(id)]);
      ask(
        "people.get",
        {
          person: id,
        },
        `name:${id}`,
      );
    }
  }
}
function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function handleReply(tag: string, answer: Answer) {
  const suffix = tag.startsWith("name:") ? tag.slice("name:".length) : undefined;
  if (suffix == null) return;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    const name = asString(getField(value, "display_name")) ?? asString(getField(value, "name")) ?? "";
    if (!isEmpty(name)) {
      names[suffix] = name;
    }
  }
  const [ready, rest] = partition(sequence(take(waiting, (next) => (waiting = next))), (item) => {
    const who = item[1];
    return equal(who, suffix);
  });
  waiting = rest;
  for (const [what, who] of ready) {
    say(what, who);
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
function handleEvent(event: Event) {
  if (event.kind === "voice_state") {
    const payload = clone(event.payload);
    handleVoice(payload);
  }
}
register({
  activate() {
    host.load(manifest);
  },
  command() {
    const line = expand(host.string("join"), "Ada", "General");
    speak(line);
    uiLib.toast(`Said “${line}”`);
    return "none";
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      drawPage();
    } else {
      const sample = SAMPLES.find(([key]) => id === `sample.${key}`);
      if (!sample) return;
      const own = Object.entries(call.people).find(([, person]) => person.own);
      const name = own && getField(names, own[0]);
      const line = expand(host.string(sample[0]), name ?? "you", "general");
      if (line.trim()) speak(line);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
