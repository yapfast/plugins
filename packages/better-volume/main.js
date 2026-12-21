import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const NORMAL = 100;
export const STREAM_NORMAL = 54;
export function normal(stream) {
  if (stream) {
    return STREAM_NORMAL;
  } else {
    return NORMAL;
  }
}
export function same(a, b) {
  return h.abs_diff(a, b) <= 1;
}
export function bare(id) {
  return h.rsplit(id, ":").next() ?? id;
}
export function parse(text) {
  try {
    let n = h.requireValue(h.ok(h.parse(h.trim_end_matches(text.trim(), "%").trim())));
    return h.is_finite(n)
      ? (() => h.integer(h.clamp(Math.round(n), 0.0, Number(voiceLib.MAX_PERCENT))))()
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function key(person, stream) {
  if (stream) {
    return `${person}/stream`;
  } else {
    return person;
  }
}
export class Saved {
  toJSON() {
    const result = { ...this };
    if (this.user == null) delete result.user;
    if (this.stream == null) delete result.stream;
    return result;
  }
  user = undefined;
  stream = undefined;
}
export class Dialog {
  person = "";
  name = "";
  stream = false;
  percent = 0;
}
export class BetterVolume {
  host = new hostLib.Host();
  saved = Object.create(null);
  applied = Object.create(null);
  room = undefined;
  dialog = undefined;
  $open(person, stream) {
    let person1 = bare(person);
    let value2 = voiceLib.volume(person1, stream);
    if (!(value2 != null)) {
      uiLib.toast("Volume can only be set for someone in your call.");
      return;
    }
    let now = value2;
    let name = this.$name_of(person1);
    this.dialog = Object.assign(new Dialog(), {
      person: h.clone(person1),
      name: name,
      stream: stream,
      percent: now.percent,
    });
    this.$draw();
  }
  $name_of(person) {
    let call = requestLib.answer(requestLib.Request.new_("voice.state", null).$call());
    return (
      h.and_then(
        h.and_then(
          h.and_then(call, (call3) => h.as_array(call3?.["people"])),
          (people) => h.find(h.iter(people), (p) => h.equal(h.map(h.as_str(p?.["id"]), bare), person)),
        ),
        (p) => h.as_str(p?.["name"]),
      ) ?? "This person"
    );
  }
  $draw() {
    let value4 = this.dialog;
    if (!(value4 != null)) {
      return;
    }
    let dialog = value4;
    let title5;
    if (dialog.stream) {
      title5 = "Stream Volume";
    } else {
      title5 = "User Volume";
    }

    let rows = [
      uiLib.row([uiLib.title(title5)]),
      uiLib.row([
        uiLib.muted(`${dialog.name}: type a number from 0 to 400, ${normal(dialog.stream)} is as they come.`),
      ]),
      uiLib.row([
        uiLib.number("percent", "Volume (%)", Number(dialog.percent), 0.0, Number(voiceLib.MAX_PERCENT), 1.0),
      ]),
      uiLib.row([uiLib.at_end(uiLib.button("reset", "Reset")), uiLib.at_end(uiLib.primary("done", "Done"))]),
    ];
    uiLib.dialog_about(dialog.person, uiLib.tree(rows));
  }
  $apply(person, stream, percent) {
    voiceLib.set_volume(person, stream, percent).$done();
    let entry = h.entry(this.saved, person).$or_insert_with(() => new Saved());
    let slot6;
    if (stream) {
      slot6 = entry.stream;
    } else {
      slot6 = entry.user;
    }

    entry[stream ? "stream" : "user"] = percent === normal(stream) ? undefined : percent;
    if (h.equal(entry, new Saved())) {
      h.remove(this.saved, person);
    }

    h.insert(this.applied, key(person, stream), percent);
    hostLib.put(this.host, "saved", this.saved);
  }
  $dialog_input(id, value) {
    let value7 = h.clone(this.dialog);
    if (!(value7 != null)) {
      return;
    }
    let dialog = value7;
    {
      const value8 = id;
      if (value8 === "percent") {
        let percent = parse(value);
        if (percent != null) {
          this.$apply(dialog.person, dialog.stream, percent);
          {
            let open = this.dialog;
            if (open != null) {
              open.percent = percent;
            }
          }
        }
      } else if (value8 === "reset") {
        let normal11 = normal(dialog.stream);
        this.$apply(dialog.person, dialog.stream, normal11);
        {
          let open = this.dialog;
          if (open != null) {
            open.percent = normal11;
          }
        }
        this.$draw();
      } else if (value8 === "done") {
        this.dialog = undefined;
        uiLib.clear_slot("dialog");
      } else {
      }
    }
  }
  $call(call) {
    try {
      let room = h.map(h.as_str(call?.["room"]), h.to_owned);
      if (!h.equal(room, this.room)) {
        this.applied = h.clear(this.applied);
      }

      this.room = room;
      if (this.room == null || !this.host.boolean("reapply")) {
        return;
      }

      let people = h.collect(
        h.filter_map(
          h.filter(h.iter(h.as_array(call?.["people"])), (p) => !(h.as_bool(p?.["own"]) ?? false)),
          (p) => {
            try {
              return [bare(h.requireValue(h.as_str(p?.["id"]))), h.as_bool(p?.["streaming"]) ?? false];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
      h.retain(this.applied, (k, arg13) =>
        h.any(h.iter(people), (arg14) => {
          let id = arg14[0];
          return h.equal(bare(h.split(k, "/").next() ?? k), id);
        }),
      );
      for (const item15 of h.items(people)) {
        let id = item15[0];
        let streaming = item15[1];
        for (const item16 of h.items([false, true])) {
          let stream = item16;
          if (stream && !streaming) {
            continue;
          }

          let k = key(id, stream);
          let value17 = h.get(this.saved, id);
          if (!(value17 != null)) {
            break;
          }
          let entry = value17;
          let value18 = (() => {
            if (stream) {
              return entry.stream;
            } else {
              return entry.user;
            }
          })();
          if (!(value18 != null)) {
            continue;
          }
          let percent = value18;
          if (h.contains_key(this.applied, k)) {
            continue;
          }

          let now = h.map(voiceLib.volume(id, stream), (v) => v.percent);
          if (h.is_some_and(now, (now19) => !same(now19, normal(stream)) && !same(now19, percent))) {
            this.$forget(id, stream);
            continue;
          }

          voiceLib.set_volume(id, stream, percent).$done();
          h.insert(this.applied, k, percent);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $forget(person, stream) {
    {
      let entry = h.get_mut(this.saved, person);
      if (entry != null) {
        if (stream) {
          entry.stream = undefined;
        } else {
          entry.user = undefined;
        }

        if (h.equal(entry, new Saved())) {
          h.remove(this.saved, person);
        }
      }
    }
    hostLib.put(this.host, "saved", this.saved);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.saved = hostLib.get(this.host, "saved") ?? Object.create(null);
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $event(_ctx, event) {
    if (h.equal(h.as_str(event.kind), "voice_state")) {
      this.$call(event.payload);
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value21 = input;
    if (
      value21?.kind === "menu" &&
      (() => {
        let action = value21.action;
        let target = value21.target;
        return h.equal(action, "user") || h.equal(action, "stream");
      })()
    ) {
      let action = value21.action;
      let target = value21.target;
      this.$open(target, h.equal(action, "stream"));
    } else if (
      value21?.kind === "widget" &&
      (() => {
        let slot = value21.slot;
        let id = value21.id;
        let value = value21.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value21.slot;
      let id = value21.id;
      let value = value21.value;
      this.$dialog_input(id, value);
    } else if (
      value21?.kind === "dismissed" &&
      (() => {
        let slot = value21.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value21.slot;
      this.dialog = undefined;
    } else {
    }
  }
}
const plugin = new BetterVolume();
register({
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
