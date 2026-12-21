import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function changes(before, after) {
  let out = [];
  if (!h.equal(before.room, after.room)) {
    if (after.room != null) {
      out = h.append(out, [
        (() => {
          if (before.room != null) {
            return "move";
          } else {
            return "you_join";
          }
        })(),
        "",
      ]);
    }

    return out;
  }

  for (const item1 of h.items(after.people)) {
    let id = item1[0];
    let person = item1[1];
    {
      const value2 = h.get(before.people, id);
      if (value2 == null) {
        out = h.append(out, ["join", h.clone(id)]);
      } else if (value2 != null) {
        let was = value2;

        if (person.own) {
          if (!h.equal(person.deafened, was.deafened)) {
            out = h.append(out, [
              (() => {
                if (person.deafened) {
                  return "deafen";
                } else {
                  return "undeafen";
                }
              })(),
              h.clone(id),
            ]);
          } else {
            if (!h.equal(person.muted, was.muted)) {
              out = h.append(out, [
                (() => {
                  if (person.muted) {
                    return "mute";
                  } else {
                    return "unmute";
                  }
                })(),
                h.clone(id),
              ]);
            }
          }
        }

        if (person.streaming && !was.streaming) {
          out = h.append(out, ["stream", h.clone(id)]);
        }

        if (person.video && !was.video) {
          out = h.append(out, ["camera", h.clone(id)]);
        }
      }
    }
  }
  for (const item3 of h.items(h.keys(before.people))) {
    let id = item3;
    if (!h.contains_key(after.people, id)) {
      out = h.append(out, ["leave", h.clone(id)]);
    }
  }
  return out;
}
export function expand(template, user, channel) {
  let line = h.replace(
    h.replace(
      h.replace(h.replace(template, "{{USER}}", user), "{{CHANNEL}}", channel),
      "{{DISPLAY_NAME}}",
      user,
    ),
    "{{NICKNAME}}",
    user,
  );
  return textLib.fill(line, [
    ["user", user],
    ["channel", channel],
  ]);
}
export function sayable(name, latin) {
  if (!latin) {
    return name;
  }

  let kept = h.joinText(h.filter(h.chars(name), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, " ")));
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
export function draw_page() {
  let buttons = h.map(h.iter(SAMPLES), (arg4) => {
    let key = arg4[0];
    let label = arg4[1];
    return uiLib.small(uiLib.secondary(`sample.${key}`, label));
  });
  let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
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
  room = undefined;
  name = "";
  people = Object.create(null);
  static read(value) {
    let people = Object.create(null);
    for (const item5 of h.items(h.iter(h.as_array(value?.["people"])))) {
      let person = item5;
      let value6 = h.as_str(person?.["id"]);
      if (!(value6 != null)) {
        continue;
      }
      let id = value6;
      h.insert(
        people,
        id,
        Object.assign(new Person(), {
          muted: h.as_bool(person?.["muted"]) ?? false,
          deafened: h.as_bool(person?.["deafened"]) ?? false,
          streaming: h.as_bool(person?.["streaming"]) ?? false,
          video: h.as_bool(person?.["video"]) ?? false,
          own: h.as_bool(person?.["own"]) ?? false,
        }),
      );
    }
    return Object.assign(new Call(), {
      room: h.map(h.as_str(value?.["room"]), h.to_owned),
      name: h.as_str(value?.["name"]) ?? "",
      people: people,
    });
  }
}
export class Narrator {
  host = new hostLib.Host();
  call = new Call();
  names = Object.create(null);
  waiting = [];
  $speak(line) {
    let payload = { text: line };
    let voice = this.host.string("voice");
    if (!h.is_empty(voice.trim())) {
      payload["voice"] = voice.trim();
    }

    payload["rate"] = h.clamp(hostLib.integer(this.host, "rate"), 50, 200);
    payload["volume"] = h.clamp(hostLib.integer(this.host, "volume"), 0, 100);
    hostLib.post("audio.speak", payload);
  }
  $say(setting, person) {
    let template = this.host.string(setting);
    if (h.is_empty(template.trim())) {
      return;
    }

    let own = h.is_empty(person) || h.is_some_and(h.get(this.call.people, person), (p) => p.own);
    let nameless = (() => {
      const value7 = setting;
      if (value7 === "mute" || value7 === "unmute" || value7 === "deafen" || value7 === "undeafen") {
        return true;
      } else {
        return false;
      }
    })();
    let latin = this.host.boolean("latin");
    let name8;
    if (own) {
      if (this.host.boolean("say_own_name") && !nameless) {
        let id =
          h.map(
            h.find(h.iter(this.call.people), (arg10) => {
              let p = arg10[1];
              return p.own;
            }),
            (arg9) => {
              let id = arg9[0];
              return h.as_str(id);
            },
          ) ?? person;
        name8 = h.map(h.get(this.names, id), (name) => sayable(name, latin)) ?? "";
      } else {
        name8 = "";
      }
    } else {
      name8 = h.otherwise(
        h.filter(
          h.map(h.get(this.names, person), (name) => sayable(name, latin)),
          (name) => !h.is_empty(name),
        ),
        () => this.host.string("unknown"),
      );
    }

    let channel = sayable(this.call.name, latin);
    let channel11;
    if (h.is_empty(channel)) {
      channel11 = "channel";
    } else {
      channel11 = channel;
    }

    this.$speak(expand(template, name8, channel11));
  }
  $voice(payload) {
    for (const item12 of h.items(h.iter(h.as_array(payload?.["people"])))) {
      let person = item12;
      {
        let value13;
        let id;
        let name;
        if (
          ((value13 = [h.as_str(person?.["id"]), h.as_str(person?.["name"])]),
          value13[0] != null && value13[1] != null) &&
          ((id = value13[0]), true) &&
          ((name = value13[1]), true) &&
          !h.is_empty(name)
        ) {
          h.insert(this.names, id, name);
        }
      }
    }
    let after = Call.read(payload);
    let lines = changes(this.call, after);
    this.call = after;
    let narrate_self = this.host.boolean("self");
    h.retain(lines, (arg14) => {
      let what = arg14[0];
      let id = arg14[1];
      return (
        h.is_empty(id) ||
        narrate_self ||
        (() => {
          const value15 = what;
          if (value15 === "mute" || value15 === "unmute" || value15 === "deafen" || value15 === "undeafen") {
            return true;
          } else {
            return false;
          }
        })() ||
        !h.is_some_and(h.get(this.call.people, id), (p) => p.own)
      );
    });
    let most = h.integer(h.clamp(hostLib.integer(this.host, "most"), 1, 20));
    if (h.len(lines) > most) {
      let joined = h
        .filter(h.iter(lines), (arg16) => {
          let what = arg16[0];
          return h.equal(what, "join");
        })
        .count();
      let left = h
        .filter(h.iter(lines), (arg17) => {
          let what = arg17[0];
          return h.equal(what, "leave");
        })
        .count();
      let line18;
      {
        const value19 = [joined, left];
        if (value19[0] === 0 && value19[1] === 0) {
          line18 = `${h.len(lines)} changes in the call`;
        } else if (value19[1] === 0) {
          let j = value19[0];
          line18 = `${j} people joined`;
        } else if (value19[0] === 0) {
          let l = value19[1];
          line18 = `${l} people left`;
        } else {
          let j = value19[0];
          let l = value19[1];
          line18 = `${j} people joined and ${l} left`;
        }
      }
      this.$speak(line18);
      return;
    }

    for (const item20 of h.items(lines)) {
      let what = item20[0];
      let id = item20[1];
      let own = h.is_some_and(h.get(this.call.people, id), (p) => p.own);
      if (h.is_empty(id) || own || h.contains_key(this.names, id)) {
        this.$say(what, id);
      } else {
        this.waiting = h.append(this.waiting, [what, h.clone(id)]);
        this.$ask("people.get", { person: id }, `name:${id}`);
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
    let value22 = h.strip_prefix(tag, "name:");
    if (!(value22 != null)) {
      return;
    }
    let id = value22;
    {
      let value23;
      let value;
      if (((value23 = answer), h.has(value23, "ok")) && ((value = value23.ok), true)) {
        let name = h.as_str(value?.["display_name"]) ?? h.as_str(value?.["name"]) ?? "";
        if (!h.is_empty(name)) {
          h.insert(this.names, id, name);
        }
      }
    }
    let value25 = h.partition(h.iter(h.take(this.waiting, (next) => (this.waiting = next))), (arg24) => {
      let who = arg24[1];
      return h.equal(who, id);
    });
    let ready = value25[0];
    let rest = value25[1];
    this.waiting = rest;
    for (const item26 of h.items(ready)) {
      let what = item26[0];
      let who = item26[1];
      this.$say(what, who);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item27 of h.items(answers.replies)) {
      let tag = item27[0];
      let answer = item27[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "voice_state")) {
      let payload = h.clone(event.payload);
      this.$voice(payload);
    }

    return undefined;
  }
  $command(_ctx, _command) {
    let line = expand(this.host.string("join"), "Ada", "General");
    this.$speak(line);
    uiLib.toast(`Said “${line}”`);
    return "none";
  }
  $input(_ctx, input) {
    let value28 = input;
    if (!(value28?.kind === "widget")) {
      return;
    }
    let slot = value28.slot;
    let id = value28.id;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    if (h.equal(id, "#opened")) {
      draw_page();
    } else {
      let value29;
      let key;
      let value30;
      let key32;
      if (
        ((value29 = h.strip_prefix(id, "sample.")), value29 != null) &&
        ((key = value29), true) &&
        ((value30 = h.find(h.iter(SAMPLES), (arg31) => {
          let k = arg31[0];
          return h.equal(k, key);
        })),
        value30 != null) &&
        ((key32 = value30[0]), true)
      ) {
        let own = h.clone(
          h.and_then(
            h.find(h.iter(this.call.people), (arg35) => {
              let p = arg35[1];
              return p.own;
            }),
            (arg33) => {
              let id34 = arg33[0];
              return h.get(this.names, id34);
            },
          ),
        );
        let line = expand(this.host.string(key32), own ?? "you", "general");
        if (!h.is_empty(line.trim())) {
          this.$speak(line);
        }
      }
    }
  }
}
const plugin = new Narrator();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
