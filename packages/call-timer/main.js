import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as rowsLib from "../../kit/rows";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const MOST_PER_TICK = 500;
export const MOST_TRACKED = 3500;
export function format(ms, style, seconds) {
  let value1 = [Math.trunc(ms / 86_400_000), Math.trunc((ms % 86_400_000) / 3_600_000)];
  let d = value1[0];
  let h2 = value1[1];
  let value3 = [Math.trunc((ms % 3_600_000) / 60_000), Math.trunc((ms % 60_000) / 1000)];
  let m = value3[0];
  let s = value3[1];
  let human = h.equal(style, "human");
  let number = (n) => {
    if (human) {
      return h.to_string(n);
    } else {
      return `${h.format(n, "02")}`;
    }
  };
  let unit = (u) => {
    if (human) {
      return u;
    } else {
      return "";
    }
  };
  let delim4;
  if (human) {
    delim4 = " ";
  } else {
    delim4 = ":";
  }

  let res = "";
  if (d > 0) {
    res += `${d}${unit("d")}${delim4}`;
  }

  if (h2 > 0 || !h.is_empty(res) || !seconds) {
    res += `${number(h2)}${unit("h")}${delim4}`;
  }

  if (m > 0 || !h.is_empty(res) || !human || !seconds) {
    res += `${number(m)}${unit("m")}`;
  }

  if (seconds && (m > 0 || !h.is_empty(res) || !human)) {
    res += delim4;
  }

  if (seconds) {
    res += `${number(s)}${unit("s")}`;
  }

  return res;
}
export class Seen {
  since = 0;
  key = "";
}
export class Timer {
  host = new hostLib.Host();
  clock = new hostLib.Clock();
  seen = Object.create(null);
  ticking = false;
  cursor = 0;
  gone = [];
  $interval() {
    if (this.host.boolean("show_seconds")) {
      return 1000;
    } else {
      return 5000;
    }
  }
  $arm() {
    if (!h.is_empty(this.seen)) {
      h.timers_cancel("tick");
      h.timers_every(this.$interval(), "tick");
      this.ticking = true;
    } else {
      if (this.ticking) {
        h.timers_cancel("tick");
        this.ticking = false;
      }
    }
  }
  $badge(since, now) {
    let time = format(
      h.saturating_sub(now, since),
      this.host.string("format"),
      this.host.boolean("show_seconds"),
    );
    if (this.host.boolean("show_without_hover")) {
      return [lookLib.MemberBadge.new_(time, "muted").$look("Plain"), time];
    } else {
      return [lookLib.MemberBadge.new_("", "muted").$icon("clock").$tooltip(time), `clock:${time}`];
    }
  }
  $mark(room, person, now) {
    let value5 = h.get(this.seen, [room, person]);
    if (!(value5 != null)) {
      return false;
    }
    let seen = value5;
    let value6 = this.$badge(seen.since, now);
    let badge = value6[0];
    let key = value6[1];
    if (h.equal(seen.key, key)) {
      return false;
    }

    rowsLib.RowMark.person(room, person).$badge(badge).$send();
    {
      let seen8 = h.get_mut(this.seen, [room, person]);
      if (seen8 != null) {
        seen8.key = key;
      }
    }
    return true;
  }
  $came(room, person, at) {
    if (
      h.is_empty(person) ||
      h.is_none_or(textLib.room_parts(room), (arg9) => {
        let server = arg9[0];
        return h.equal(server, "@me");
      })
    ) {
      return;
    }

    let key = [room, person];
    if (!h.contains_key(this.seen, key)) {
      if (h.len(this.seen) >= MOST_TRACKED) {
        return;
      }

      h.insert(this.seen, key, Object.assign(new Seen(), { since: at, key: "" }));
    }

    if (!this.ticking) {
      this.$arm();
    }
  }
  $went(room, person) {
    if (h.remove(this.seen, [room, person]) != null) {
      this.gone = h.append(this.gone, [room, person]);
      if (h.is_empty(this.seen)) {
        this.$arm();
      }
    }
  }
  $tick(now) {
    let sent = 0;
    while (sent < MOST_PER_TICK) {
      let value10 = this.gone.pop();
      if (!(value10 != null)) {
        break;
      }
      let room = value10[0];
      let person = value10[1];
      if (!h.contains_key(this.seen, [h.clone(room), h.clone(person)])) {
        rowsLib.RowMark.person(room, person).$send();
        sent += 1;
      }
    }

    let keys = h.collect(h.clone(h.map(h.keys(this.seen), (k) => k.split(","))));
    keys.sort();
    if (h.is_empty(keys)) {
      return;
    }

    let start = this.cursor % h.len(keys);
    h.rotate_left(keys, start);
    let at = 0;
    for (const item11 of h.items(keys)) {
      let room = item11[0];
      let person = item11[1];
      if (sent >= MOST_PER_TICK) {
        break;
      }

      at += 1;
      if (this.$mark(room, person, now)) {
        sent += 1;
      }
    }
    this.cursor = (() => {
      if (sent >= MOST_PER_TICK) {
        return start + at;
      } else {
        return 0;
      }
    })();
  }
  $rooms(list) {
    let now = this.clock.$read();
    for (const item12 of h.items(list)) {
      let room = item12;
      let id = h.as_str(room?.["id"]) ?? "";
      for (const item13 of h.items(h.iter(h.as_array(room?.["voice"])))) {
        let person = item13;
        if (h.as_bool(person?.["own"]) ?? false) {
          continue;
        }

        {
          let who = h.as_str(person?.["id"]);
          if (who != null) {
            this.$came(id, who, now);
          }
        }
      }
    }
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Format", [form(["format", "show_seconds"])]);
    rows = h.extended(rows, uiLib.group("Everyone in a voice channel", [form(["show_without_hover"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $reply(tag, answer) {
    let value15;
    let list;
    if (
      ((value15 = [tag, answer]),
      value15[0] === "rooms" && h.has(value15[1], "ok") && Array.isArray(value15[1].ok)) &&
      ((list = value15[1].ok), true)
    ) {
      this.$rooms(list);
      let now = this.clock.$read();
      this.$tick(now);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    {
      let answer = this.host.ask("rooms.list", {}, "rooms");
      if (answer != null) {
        this.$reply("rooms", answer);
      }
    }
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item17 of h.items(answers.replies)) {
      let tag = item17[0];
      let answer = item17[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      for (const item18 of h.items(h.values_mut(this.seen))) {
        let seen = item18;
        seen.key = h.clear(seen.key);
      }
      this.$arm();
      let now = this.clock.$read();
      this.$tick(now);
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "tick")) {
      let now = this.clock.$read();
      this.$tick(now);
    }

    return undefined;
  }
  $event(_ctx, event) {
    let at = event.at;
    this.clock.$see(at);
    let payload = event.payload;
    let person = h.as_str(payload?.["person"]) ?? "";
    let room = h.as_str(payload?.["room"]) ?? "";
    if (event.own) {
      return undefined;
    }

    {
      const value19 = h.as_str(h.to_string(event.kind));
      if (value19 === "voice_join") {
        this.$came(room, person, at);
      } else if (value19 === "voice_leave") {
        this.$went(room, person);
      } else {
        return undefined;
      }
    }
    this.$tick(at);
    return undefined;
  }
  $input(_ctx, input) {
    let value20;
    let slot;
    let id;
    if (
      ((value20 = input), value20?.kind === "widget") &&
      ((slot = value20.slot), true) &&
      ((id = value20.id), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "#opened")
    ) {
      this.$page();
    }
  }
}
const plugin = new Timer();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
