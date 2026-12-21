import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const ROOMS = 400;
export function day_of(ms, offset_minutes) {
  return h.div_euclid(h.integer(Math.trunc(ms / 1000)) + offset_minutes * 60, 86_400);
}
export function prune(days, today) {
  let done = (d) =>
    h.is_some_and(h.get(days, d), (arg1) => {
      let me = arg1[0];
      let them = arg1[1];
      return me && them;
    });
  let day = today - 1;
  while (done(day)) {
    day -= 1;
  }

  let keep = h.split_off(days, day);
  days = keep;
}
export function streak(days, today) {
  let done = (d) =>
    h.is_some_and(h.get(days, d), (arg2) => {
      let me = arg2[0];
      let them = arg2[1];
      return me && them;
    });
  let today_done = done(today);
  let day3;
  if (today_done) {
    day3 = today;
  } else {
    day3 = today - 1;
  }

  let count = 0;
  while (done(day3)) {
    count += 1;
    day3 -= 1;
  }

  return [count, today_done];
}
export function tier(days) {
  const value4 = days;
  if (value4 >= 100 && value4 <= 100) {
    return ["Elite", "accent"];
  } else if (value4 >= 60 && value4 <= 60) {
    return ["Diamond", "accent"];
  } else if (value4 >= 45 && value4 <= 45) {
    return ["Platinum", "accent"];
  } else if (value4 >= 30 && value4 <= 30) {
    return ["Gold", "danger"];
  } else if (value4 >= 14 && value4 <= 14) {
    return ["Silver", "warning"];
  } else if (value4 >= 7 && value4 <= 7) {
    return ["Bronze", "warning"];
  } else {
    return ["", "warning"];
  }
}
export function draw_page() {
  let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Where it shows", [form(["own", "outside_dms", "every"])]);
  rows = h.extended(
    rows,
    uiLib.group("Colours", [
      form(["tiers"]),
      uiLib.row([
        uiLib.muted(
          "Yapfast draws a badge in one of its tones, so each tier takes the nearest tone to the original's colour: Elite #9b39fe, Diamond #f7409c, Platinum #856bfe, Gold #f75340, Silver #f57b0b, Bronze #b08d57, Default #f59e0b. They can't be changed yet.",
        ),
      ]),
    ]),
  );
  rows = h.extended(rows, uiLib.group("Counting", [form(["min"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
export class Streaks {
  host = new hostLib.Host();
  offset_minutes = 0;
  rooms = undefined;
  room = "";
  dirty = false;
  latest = Object.create(null);
  partners = undefined;
  $rooms() {
    if (this.rooms == null) {
      this.rooms = hostLib.get(this.host, "rooms") ?? Object.create(null);
    }

    return this.rooms;
  }
  $note(room, at, own) {
    this.$read_offset();
    let day = day_of(at, this.offset_minutes);
    let days = h.entry(this.$rooms(), room).$or_insert_with(() => Object.create(null));
    let flags = h.entry(days, day).$or_insert([false, false]);
    let before = [...flags];
    if (own) {
      flags[0] = true;
    } else {
      flags[1] = true;
    }

    let changed = !h.equal(flags, before);
    this.dirty ||= changed;
    while (h.len(this.$rooms()) > ROOMS) {
      let quietest = h.map(
        h.min_by_key(
          h.filter(h.iter(this.$rooms()), (arg8) => {
            let key = arg8[0];
            return !h.equal(h.as_str(key), room);
          }),
          (arg6) => {
            let days7 = arg6[1];
            return h.next_back(h.keys(days7)) ?? h.MIN;
          },
        ),
        (arg5) => {
          let key = arg5[0];
          return h.clone(key);
        },
      );
      {
        const value9 = quietest;
        if (value9 != null) {
          let key = value9;

          h.remove(this.$rooms(), key);
        } else if (value9 == null) {
          break;
        }
      }
    }
  }
  $partners() {
    if (this.partners == null) {
      this.partners = hostLib.get(this.host, "partners") ?? Object.create(null);
    }

    return this.partners;
  }
  $partner(room, person) {
    let id = textLib.person_id(person);
    if (!h.equal(h.map(h.get(this.$partners(), id), h.as_str), room)) {
      h.insert(this.$partners(), id, room);
      let partners = h.clone(this.$partners());
      hostLib.put(this.host, "partners", partners);
    }
  }
  $save() {
    if (this.dirty) {
      this.dirty = false;
      let today = this.$today();
      for (const item10 of h.items(h.values_mut(this.$rooms()))) {
        let days = item10;
        prune(days, today);
      }
      let rooms = h.clone(this.$rooms());
      hostLib.put(this.host, "rooms", rooms);
      indexLib.redecorate();
    }
  }
  $history(room, answer) {
    let value11 = answer;
    if (!(h.has(value11, "ok") && Array.isArray(value11.ok))) {
      return;
    }
    let messages = value11.ok;
    for (const item12 of h.items(messages)) {
      let message = item12;
      {
        let value13;
        let message14;
        if (((value13 = message), !h.failed(value13)) && ((message14 = value13), true)) {
          this.$note(room, message14.at, message14.author.own);
          if (!message14.author.own) {
            this.$partner(room, message14.author.id);
          }

          let latest = h.entry(this.latest, room).$or_default();
          if (message14.author.own) {
            latest[0] = h.clone(message14.id);
          } else {
            latest[1] = h.clone(message14.id);
          }
        }
      }
    }
    this.dirty = true;
    this.$save();
  }
  $today() {
    return day_of(hostLib.now_ms(), this.offset_minutes);
  }
  $read_offset() {
    let value15;
    let locale;
    let value16;
    let minutes;
    if (
      ((value15 = this.host.ask("app.locale", {}, "locale")), value15 != null && h.has(value15, "ok")) &&
      ((locale = value15.ok), true) &&
      ((value16 = h.as_i64(locale?.["utc_offset_minutes"])), value16 != null) &&
      ((minutes = value16), true)
    ) {
      this.offset_minutes = minutes;
    }
  }
  $decorate(request) {
    try {
      if (request.own && !this.host.boolean("own")) {
        return undefined;
      }

      let room17;
      if (textLib.is_dm(request.room)) {
        room17 = h.clone(request.room);
      } else {
        if (this.host.boolean("outside_dms") && !request.own) {
          room17 = h.clone(
            h.requireValue(
              h.filter(
                h.get(this.$partners(), textLib.person_id(request.author)),
                (room) => !h.is_empty(room),
              ),
            ),
          );
        } else {
          return undefined;
        }
      }

      let elsewhere = !h.equal(room17, request.room);
      if (
        !elsewhere &&
        !this.host.boolean("every") &&
        h.is_none_or(h.get(this.latest, request.room), (arg18) => {
          let mine = arg18[0];
          let theirs = arg18[1];
          return !h.equal(
            (() => {
              if (request.own) {
                return mine;
              } else {
                return theirs;
              }
            })(),
            request.message,
          );
        })
      ) {
        return undefined;
      }

      let today = this.$today();
      let days = h.requireValue(h.get(this.$rooms(), room17));
      let value19 = streak(days, today);
      let count = value19[0];
      let today_done = value19[1];
      if (count < h.integer(Math.max(hostLib.integer(this.host, "min"), 1))) {
        return undefined;
      }

      let value20 = tier(count);
      let tone = value20[1];
      let tone21;
      if (!today_done) {
        tone21 = "muted";
      } else {
        if (this.host.boolean("tiers")) {
          tone21 = tone;
        } else {
          tone21 = "warning";
        }
      }

      return indexLib.Decoration.author([
        indexLib.AuthorBadge.new_(`🔥 ${count}`, tone21).$tip(`${count} day streak`),
      ]).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$read_offset();
    this.$rooms();
    let stale = h.any(h.keys(this.$partners()), (key) => h.starts_with(key, "n:"));
    if (stale) {
      h.retain(this.$partners(), (key, arg22) => !h.starts_with(key, "n:"));
      let partners = h.clone(this.$partners());
      hostLib.put(this.host, "partners", partners);
    }

    draw_page();
    return undefined;
  }
  $input(_ctx, input) {
    let value23;
    let slot;
    let id;
    if (
      ((value23 = input), value23?.kind === "widget") &&
      ((slot = value23.slot), true) &&
      ((id = value23.id), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "#opened")
    ) {
      draw_page();
    }
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item24 of h.items(answers.replies)) {
      let tag = item24[0];
      let answer = item24[1];
      {
        let room = h.strip_prefix(tag, "history:");
        if (room != null) {
          this.$history(room, answer);
        }
      }
    }
    if (touched) {
      indexLib.redecorate();
    }
  }
  $deactivate(_ctx) {
    this.$save();
    return undefined;
  }
  $event(_ctx, event) {
    {
      const value26 = event;
      if (value26?.kind === "room_selected") {
        this.room = event.room ?? "";
        if (textLib.is_dm(this.room)) {
          let room = h.clone(this.room);
          {
            let answer = this.host.ask("messages.history", { room: room, limit: 100 }, `history:${room}`);
            if (answer != null) {
              this.$history(room, answer);
            }
          }
        }
      } else if (value26?.kind === "message_create") {
        let value28;
        let message;
        if (
          ((value28 = h.message(event)), value28 != null) &&
          ((message = value28), true) &&
          textLib.is_dm(message.room)
        ) {
          this.$note(message.room, message.at, message.author.own);
          if (!message.author.own) {
            this.$partner(message.room, message.author.id);
          }

          let latest = h.entry(this.latest, h.clone(message.room)).$or_default();
          if (message.author.own) {
            latest[0] = h.clone(message.id);
          } else {
            latest[1] = h.clone(message.id);
          }

          this.dirty = true;
          this.$save();
        }
      } else {
      }
    }
    return undefined;
  }
  $command(_ctx, command) {
    let room = h.otherwise(h.clone(command.room), () => h.clone(this.room));
    let today = this.$today();
    let value29 = h.get(this.$rooms(), room);
    if (!(value29 != null)) {
      return { notice: { text: "No streak here yet" } };
    }
    let days = value29;
    let value30 = streak(days, today);
    let count = value30[0];
    let today_done = value30[1];
    return {
      notice: {
        text: (() => {
          const value31 = [count, today_done];
          if (value31[0] === 0) {
            return "No streak here yet";
          } else if (value31[1] === true) {
            let n = value31[0];
            return `🔥 ${n} days in a row, and today is done`;
          } else if (value31[1] === false) {
            let n = value31[0];
            return `🔥 ${n} days in a row; write to each other today to keep it going`;
          }
        })(),
      },
    };
  }
}
const plugin = new Streaks();
register({
  decorate(request) {
    return plugin.$decorate(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
