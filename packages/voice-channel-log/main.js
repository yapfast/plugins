import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const CHANNELS = 12;
export function changes(before, after) {
  let out = [];
  let name = (p, id) => {
    if (h.is_empty(p.name)) {
      return id;
    } else {
      return h.clone(p.name);
    }
  };
  if (!h.equal(before.room, after.room)) {
    if (after.room != null) {
      out = h.append(out, ["Join", "You", "Joined the channel", true]);
      for (const item2 of h.items(
        h.filter(h.iter(after.people), (arg1) => {
          let p = arg1[1];
          return !p.own;
        }),
      )) {
        let id = item2[0];
        let p = item2[1];
        out = h.append(out, ["Join", name(p, id), "Was already in the channel", false]);
      }
    }

    return out;
  }

  for (const item3 of h.items(after.people)) {
    let id = item3[0];
    let p = item3[1];
    let who = name(p, id);
    {
      const value4 = h.get(before.people, id);
      if (value4 == null) {
        out = h.append(out, ["Join", who, "Joined the channel", p.own]);
      } else if (value4 != null) {
        let was = value4;

        for (const item5 of h.items([
          ["Mute", p.muted, was.muted, "Muted", "Unmuted"],
          ["Mute", p.deafened, was.deafened, "Deafened", "Undeafened"],
          ["Server", p.server_muted, was.server_muted, "Server muted", "Server unmuted"],
          ["Camera", p.video, was.video, "Turned on camera", "Turned off camera"],
          ["Stream", p.streaming, was.streaming, "Started screensharing", "Stopped screensharing"],
        ])) {
          let kind = item5[0];
          let now = item5[1];
          let then = item5[2];
          let on = item5[3];
          let off = item5[4];
          if (!h.equal(now, then)) {
            out = h.append(out, [
              kind,
              h.clone(who),
              (() => {
                if (now) {
                  return on;
                } else {
                  return off;
                }
              })(),
              p.own,
            ]);
          }
        }
      }
    }
  }
  for (const item6 of h.items(before.people)) {
    let id = item6[0];
    let p = item6[1];
    if (!h.contains_key(after.people, id)) {
      out = h.append(out, ["Join", name(p, id), "Left the channel", p.own]);
    }
  }
  return out;
}
export function clock(ms, offset) {
  let secs = h.integer(Math.trunc(ms / 1000)) + offset * 60;
  let day = h.rem_euclid(secs, 86_400);
  let value7 = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60)];
  let hour = value7[0];
  let minute = value7[1];
  return `${(() => {
    if (h.equal(hour % 12, 0)) {
      return 12;
    } else {
      return hour % 12;
    }
  })()}:${h.format(minute, "02")} ${(() => {
    if (hour < 12) {
      return "AM";
    } else {
      return "PM";
    }
  })()}`;
}
export function event_icon(what) {
  let what8 = what.toLowerCase();
  if (h.starts_with(what8, "left")) {
    return "chevron-left";
  } else {
    if (h.contains(what8, "deafen")) {
      return "volume-off";
    } else {
      if (h.contains(what8, "mute")) {
        return "mic-off";
      } else {
        if (h.contains(what8, "camera")) {
          return "image";
        } else {
          if (h.contains(what8, "screenshar")) {
            return "eye";
          } else {
            return "chevron-right";
          }
        }
      }
    }
  }
}
export function elapsed(start, at) {
  try {
    let minutes = Math.trunc(h.requireValue(h.checked_sub(at, start)) / 60_000);
    return (() => {
      const value9 = [Math.trunc(minutes / 60), minutes % 60];
      if (value9[0] === 0 && value9[1] === 0) {
        return "start of call";
      } else if (value9[0] === 0) {
        let m = value9[1];
        return `${m}m into the call`;
      } else {
        let h10 = value9[0];
        let m = value9[1];
        return `${h10}h ${m}m into the call`;
      }
    })();
  } catch (error) {
    return h.propagate(error);
  }
}
export function date(ms, offset) {
  let days = h.div_euclid(h.integer(Math.trunc(ms / 1000)) + offset * 60, 86_400);
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month11;
  if (mp < 10) {
    month11 = mp + 3;
  } else {
    month11 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month11 <= 2);
  const DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${DAYS[h.integer(h.rem_euclid(days, 7))]} ${MONTHS[h.integer(month11 - 1)]} ${h.format(day, "02")} ${year}`;
}
export class Person {
  name = "";
  muted = false;
  deafened = false;
  server_muted = false;
  video = false;
  streaming = false;
  own = false;
}
export class Call {
  room = undefined;
  name = "";
  people = Object.create(null);
  static read(value) {
    try {
      let flag = (p, k) => h.as_bool(p[k]) ?? false;
      let people = h.dictionary(
        h.filter_map(h.iter(h.as_array(value?.["people"])), (p) => {
          try {
            let id = h.requireValue(h.as_str(p?.["id"]));
            return [
              id,
              Object.assign(new Person(), {
                name: h.as_str(p?.["name"]) ?? "",
                muted: flag(p, "muted"),
                deafened: flag(p, "deafened"),
                server_muted: flag(p, "server_muted"),
                video: flag(p, "video"),
                streaming: flag(p, "streaming"),
                own: flag(p, "own"),
              }),
            ];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      return Object.assign(new Call(), {
        room: h.map(h.as_str(value?.["room"]), h.to_owned),
        name: h.as_str(value?.["name"]) ?? "",
        people: people,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
}
export class Log {
  host = new hostLib.Host();
  call = new Call();
  shown = undefined;
  blocked = [];
  $offset_minutes() {
    if (this.host.boolean("system_time")) {
      for (const item12 of h.items(["app.locale", "app.version"])) {
        let method = item12;
        {
          let value13;
          let answer;
          let value14;
          let minutes;
          if (
            ((value13 = h.call_send(method, {})), !h.failed(value13) && h.has(value13, "ok")) &&
            ((answer = value13.ok), true) &&
            ((value14 = h.as_i64(answer?.["utc_offset_minutes"])), value14 != null) &&
            ((minutes = value14), true)
          ) {
            return minutes;
          }
        }
      }
    }

    return hostLib.integer(this.host, "offset") * 60;
  }
  $wanted(kind, own) {
    if (own && !this.host.boolean("self")) {
      return false;
    }

    return this.host.boolean(
      (() => {
        const value15 = kind;
        if (value15 === "Join") {
          return "joins";
        } else if (value15 === "Mute") {
          return "mutes";
        } else if (value15 === "Server") {
          return "server";
        } else if (value15 === "Camera") {
          return "camera";
        } else if (value15 === "Stream") {
          return "stream";
        }
      })(),
    );
  }
  $read_blocked() {
    if (!this.host.boolean("ignore_blocked")) {
      return;
    }

    {
      let answer = this.host.ask("people.blocked", {}, "blocked");
      if (answer != null) {
        this.$reply("blocked", answer);
      }
    }
  }
  $reply(tag, answer) {
    let value17;
    let people;
    if (
      ((value17 = [tag, answer]),
      value17[0] === "blocked" && h.has(value17[1], "ok") && Array.isArray(value17[1].ok)) &&
      ((people = value17[1].ok), true)
    ) {
      this.blocked = h.unique(
        h.filter_map(h.iter(people), (person) => h.map(h.as_str(person?.["id"]), h.to_owned)),
      );
      let call = h.take(this.call, (next) => (this.call = next));
      this.call = this.$seen(call);
    }
  }
  $seen(call) {
    if (this.host.boolean("ignore_blocked")) {
      h.retain(call.people, (id, person) => person.own || !h.contains(this.blocked, id));
    }

    return call;
  }
  static draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Logging", [
      form(["joins", "server", "camera", "stream", "ignore_blocked", "system_time", "offset"]),
    ]);
    rows = h.extended(rows, uiLib.group("Added in this port", [form(["mutes", "self", "most"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $logs() {
    return hostLib.get(this.host, "logs") ?? Object.create(null);
  }
  $show(room) {
    let logs = this.$logs();
    let room18 = h.otherwise(h.map(room, h.to_owned), () => hostLib.get(this.host, "last"));
    let value20 = h.and_then(room18, (room19) => h.map(h.get(logs, room19), (log) => [room19, log]));
    if (!(value20 != null)) {
      return { notice: { text: "Nothing logged yet: join a voice channel first" } };
    }
    let room21 = value20[0];
    let name = value20[1][0];
    let entries = value20[1][1].map((data) => ({ variant: data.length === 3 ? "Full" : "Line", data }));
    this.shown = room21;
    let offset = this.$offset_minutes();
    const SHOWN = 70;
    let tree = [uiLib.row([uiLib.title(`${name} logs`)])];
    if (h.len(entries) > SHOWN) {
      tree = h.append(tree, uiLib.row([uiLib.muted(`The newest ${SHOWN} of ${h.len(entries)} entries`)]));
    }

    if (h.is_empty(entries)) {
      tree = h.append(tree, uiLib.row([uiLib.empty_state("", "No logs to display.", "")]));
    }

    let day = "";
    let start = undefined;
    for (const item22 of h.items(entries.slice(0, h.saturating_sub(h.len(entries), SHOWN)))) {
      let entry = item22;
      {
        let value23;
        let at;
        let who;
        let what;
        if (
          ((value23 = entry), value23?.variant === "Full") &&
          ((at = value23.data[0]), true) &&
          ((who = value23.data[1]), true) &&
          ((what = value23.data[2]), true) &&
          h.equal(who, "You") &&
          h.equal(what, "Joined the channel")
        ) {
          start = at;
        }
      }
    }
    for (const item24 of h.items(entries.slice(h.saturating_sub(h.len(entries), SHOWN), undefined))) {
      let entry = item24;
      let at = Entry.prototype.$at.call(entry);
      let today = date(at, offset);
      if (!h.equal(today, day)) {
        tree = h.append(tree, uiLib.row([uiLib.caption(today)]));
        day = today;
      }

      let value26 = (() => {
        const value25 = entry;
        if (value25?.variant === "Full") {
          let who = value25.data[1];
          let what = value25.data[2];
          return [h.as_str(who), h.as_str(what)];
        } else if (value25?.variant === "Line") {
          let line = value25.data[1];
          return [h.as_str(line), ""];
        }
      })();
      let who = value26[0];
      let what = value26[1];
      if (h.equal(who, "You") && h.equal(what, "Joined the channel")) {
        start = at;
      }

      let stamp = uiLib.text(clock(at, offset));
      let time27;
      {
        const value28 = h.and_then(start, (start29) => elapsed(start29, at));
        if (value28 != null) {
          let into = value28;
          time27 = uiLib.at_end(
            uiLib.grid(1, [uiLib.at_end(h.clone(stamp)), uiLib.at_end(uiLib.small(uiLib.muted(into)))]),
          );
        } else if (value28 == null) {
          time27 = uiLib.at_end(stamp);
        }
      }
      let icon = uiLib.glyph(event_icon(what), "muted");
      let line = uiLib.list_row("", who, what, true, [time27, icon]);
      line["width"] = 32;
      line["small"] = true;
      tree = h.append(tree, uiLib.row([line]));
    }
    tree = h.append(tree, uiLib.end_buttons([uiLib.danger("clear", "Clear logs")]));
    uiLib.dialog(uiLib.tree(tree));
    return "none";
  }
  $clear() {
    let value30 = h.clone(this.shown);
    if (!(value30 != null)) {
      return;
    }
    let room = value30;
    let logs = this.$logs();
    {
      let log = h.get_mut(logs, room);
      if (log != null) {
        log[1] = h.clear(log[1]);
        hostLib.put(this.host, "logs", logs);
      }
    }
    this.$show(room);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$read_blocked();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item32 of h.items(answers.replies)) {
      let tag = item32[0];
      let answer = item32[1];
      this.$reply(tag, answer);
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "ignore_blocked"))) {
      this.$read_blocked();
    }
  }
  $event(_ctx, event) {
    if (!h.equal(h.to_string(event.kind), "voice_state")) {
      return undefined;
    }

    let after = this.$seen(Call.read(event.payload));
    if (!h.equal(after.room != null, this.call.room != null)) {
      if (after.room != null) {
        uiLib.set_slot(
          "call.actions",
          uiLib.tree([uiLib.row([uiLib.icon_button("logs", "file", "Voice channel logs")])]),
        );
      } else {
        uiLib.clear_slot("call.actions");
      }
    }

    let found = changes(this.call, after);
    this.call = after;
    let value33 = h.clone(this.call.room);
    if (!(value33 != null)) {
      return undefined;
    }
    let room = value33;
    let lines = h.collect(
      h.map(
        h.filter(h.iter(found), (arg35) => {
          let kind = arg35[0];
          let own = arg35[3];
          return this.$wanted(kind, own);
        }),
        (arg34) => {
          let who = arg34[1];
          let what = arg34[2];
          return [who, what];
        },
      ),
    );
    if (h.is_empty(lines)) {
      return undefined;
    }

    let logs = this.$logs();
    let most = h.integer(Math.max(hostLib.integer(this.host, "most"), 20));
    let at = event.at;
    let entry = h.entry(logs, h.clone(room)).$or_insert_with(() => [h.clone(this.call.name), []]);
    entry[0] = h.clone(this.call.name);
    h.extend(
      entry[1],
      h.map(h.iter(lines), (arg36) => {
        let who = arg36[0];
        let what = arg36[1];
        return [at, who, what];
      }),
    );
    let over = h.saturating_sub(h.len(entry[1]), most);
    h.drain(entry[1], h.range(0, over));
    while (h.len(logs) > CHANNELS) {
      let oldest = h.map(
        h.min_by_key(h.iter(logs), (arg38) => {
          let entries = arg38[1][1];
          return h.map_or(h.last(entries), 0, (entry) => entry[0]);
        }),
        (arg37) => {
          let k = arg37[0];
          return h.clone(k);
        },
      );
      {
        const value39 = oldest;
        if (
          value39 != null &&
          (() => {
            let key = value39;
            return !h.equal(key, room);
          })()
        ) {
          let key = value39;

          h.remove(logs, key);
        } else {
          break;
        }
      }
    }

    hostLib.put(this.host, "logs", logs);
    hostLib.put(this.host, "last", room);
    return undefined;
  }
  $command(_ctx, command) {
    if (h.equal(command.name, "vclog-clear")) {
      hostLib.put(this.host, "logs", Object.create(null));
      return { notice: { text: "Voice logs cleared" } };
    }

    let room = h.clone(this.call.room);
    return this.$show(room);
  }
  $input(_ctx, input) {
    const value40 = input;
    if (
      value40?.kind === "widget" &&
      (() => {
        let slot = value40.slot;
        let id = value40.id;
        return h.equal(slot, "dialog") && h.equal(id, "clear");
      })()
    ) {
      let slot = value40.slot;
      let id = value40.id;
      this.$clear();
    } else if (
      value40?.kind === "widget" &&
      (() => {
        let slot = value40.slot;
        let id = value40.id;
        return h.equal(slot, "call.actions") && h.equal(id, "logs");
      })()
    ) {
      let slot = value40.slot;
      let id = value40.id;
      {
        let room = h.clone(this.call.room);
        {
          let value41;
          let text;
          if (
            ((value41 = this.$show(room)), value41?.notice != null) &&
            ((text = value41.notice.text), true)
          ) {
            uiLib.toast(text);
          }
        }
      }
    } else if (
      value40?.kind === "widget" &&
      (() => {
        let slot = value40.slot;
        let id = value40.id;
        return h.equal(slot, "settings.page") && h.equal(id, "#opened");
      })()
    ) {
      let slot = value40.slot;
      let id = value40.id;
      Log.draw_page();
    } else if (
      value40?.kind === "dismissed" &&
      (() => {
        let slot = value40.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value40.slot;
      this.shown = undefined;
    } else {
    }
  }
}
export class Entry {
  $at() {
    const value42 = this;
    if (value42?.variant === "Full" || value42?.variant === "Line") {
      let at = value42.data[0];
      return at;
    }
  }
}
const plugin = new Log();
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
