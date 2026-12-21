import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const REFRESH = "refresh";
export const PUMP = "pump";
export const ONLINE = "online";
export const VOICE = "voice";
export const PER_TICK = 5;
export const TICK_MS = 400;
export const SECTIONS = [
  ["Where it shows", ["tooltip", "menu_row", "rail_badge"]],
  [
    "What it counts",
    ["show_online", "show_total", "voice_activity", "tooltip_voice", "count_idle", "count_dnd"],
  ],
  ["Numbers", ["number_style", "refresh_seconds"]],
];
export function number(n, style) {
  if (h.equal(style, "compact") && n >= 1000) {
    let value1 = (() => {
      if (n >= 1_000_000_000) {
        return [n / 1e9, "B"];
      } else {
        if (n >= 1_000_000) {
          return [n / 1e6, "M"];
        } else {
          return [n / 1e3, "K"];
        }
      }
    })();
    let value = value1[0];
    let unit = value1[1];
    let text2;
    if (value < 10.0) {
      text2 = `${h.format(value, ".1")}`;
    } else {
      text2 = `${h.format(value, ".0")}`;
    }

    return `${h.strip_suffix(text2, ".0") ?? text2}${unit}`;
  }

  let digits = h.to_string(n);
  let out = "";
  for (const item3 of h.items(h.enumerate(h.chars(digits)))) {
    let i = item3[0];
    let c = item3[1];
    if (i > 0 && h.equal((h.len(digits) - i) % 3, 0)) {
      out = h.append(out, ",");
    }

    out = h.append(out, c);
  }
  return out;
}
export function counts(presence, idle, dnd) {
  const value4 = presence;
  if (value4 === "online") {
    return true;
  } else if (value4 === "idle") {
    return idle;
  } else if (value4 === "dnd") {
    return dnd;
  } else {
    return false;
  }
}
export class MemberCount {
  host = new hostLib.Host();
  started = false;
  servers = [];
  asked_servers = false;
  totals = Object.create(null);
  online = Object.create(null);
  voice = Object.create(null);
  queue = [];
  asked = [];
  pumping = false;
  shown = undefined;
  marks = Object.create(null);
  $style() {
    return this.host.string("number_style");
  }
  $fmt(n) {
    return number(n, this.$style());
  }
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.$read_servers();
    this.$read_online();
    this.$read_voice();
    h.timers_after(Number(this.$refresh()) * 1000, REFRESH);
  }
  $refresh() {
    return h.integer(h.clamp(hostLib.integer(this.host, "refresh_seconds"), 15, 600));
  }
  $wants_totals() {
    return (
      (this.host.boolean("tooltip") && this.host.boolean("show_total")) ||
      h.equal(this.host.string("rail_badge"), "total")
    );
  }
  $read_servers() {
    if (this.asked_servers) {
      return;
    }

    this.asked_servers = true;
    {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.$reply("servers", answer);
      }
    }
  }
  $read_details(id) {
    let tag = `about:${id}`;
    {
      let answer = this.host.ask("servers.details", { server: id }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $read_online() {
    let answer = this.host.ask("people.members", {}, ONLINE);
    if (answer != null) {
      this.$reply(ONLINE, answer);
    }
  }
  $read_voice() {
    let answer = this.host.ask("rooms.list", {}, VOICE);
    if (answer != null) {
      this.$reply(VOICE, answer);
    }
  }
  $pump_on() {
    if (!this.pumping && !h.is_empty(this.queue)) {
      this.pumping = true;
      h.timers_after(0, PUMP);
    }
  }
  $queue_totals() {
    if (!this.$wants_totals()) {
      return;
    }

    let ids = h.collect(
      h.map(h.iter(this.servers), (arg9) => {
        let id = arg9[0];
        return h.clone(id);
      }),
    );
    for (const item10 of h.items(ids)) {
      let id = item10;
      if (!h.contains_key(this.totals, id) && h.insert(this.asked, h.clone(id))) {
        h.push_back(this.queue, id);
      }
    }
    this.$pump_on();
  }
  $reply(tag, answer) {
    try {
      let value11 = answer;
      if (!h.has(value11, "ok")) {
        return;
      }
      let value = value11.ok;
      {
        const value12 = tag;
        if (value12 === "servers") {
          let value13;
          let list;
          if (((value13 = value), Array.isArray(value13)) && ((list = value13), true)) {
            this.servers = h.collect(
              h.filter_map(h.iter(list), (one) => {
                try {
                  let id = h.requireValue(h.and_then(h.as_str(one?.["id"]), textLib.discord_id));
                  return [id, h.as_str(one?.["name"]) ?? ""];
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            );
            this.$queue_totals();
            this.$draw();
          }
        } else if (value12 === ONLINE) {
          let value14;
          let list;
          if (((value14 = value), Array.isArray(value14)) && ((list = value14), true)) {
            let value15 = [this.host.boolean("count_idle"), this.host.boolean("count_dnd")];
            let idle = value15[0];
            let dnd = value15[1];
            let server = undefined;
            let count = 0;
            for (const item16 of h.items(list)) {
              let one = item16;
              {
                let id = h.and_then(h.as_str(one?.["server"]), textLib.discord_id);
                if (id != null) {
                  server = id;
                }
              }
              if (counts(h.as_str(one?.["presence"]) ?? "offline", idle, dnd)) {
                count += 1;
              }
            }
            {
              let server19 = server;
              if (server19 != null) {
                h.insert(this.online, server19, count);
                this.$draw();
              }
            }
          }
        } else if (value12 === VOICE) {
          let value20;
          let list;
          if (((value20 = value), Array.isArray(value20)) && ((list = value20), true)) {
            let now = Object.create(null);
            for (const item21 of h.items(list)) {
              let room = item21;
              {
                let value22;
                let server;
                if (
                  ((value22 = h.and_then(h.as_str(room?.["server"]), textLib.discord_id)), value22 != null) &&
                  ((server = value22), true)
                ) {
                  let here = h.integer(h.map_or(h.as_array(room?.["voice"]), 0, h.len));
                  h.increment(now, server, here);
                }
              }
            }
            this.voice = now;
            this.$draw();
          }
        } else {
          let id = h.strip_prefix(tag, "about:");
          if (id != null) {
            let count = h.as_u64(value?.["member_count"]);
            if (count != null) {
              h.insert(this.totals, id, count);
              this.$draw();
            }
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $lines(id, dialog) {
    let out = [];
    if (this.host.boolean("show_online")) {
      let online = h.map_or_else(
        h.get(this.online, id),
        () => "?",
        (n) => this.$fmt(n),
      );
      out = h.append(
        out,
        (() => {
          if (dialog) {
            return `${online} online in this channel`;
          } else {
            return `${online} online`;
          }
        })(),
      );
    }

    {
      let value25;
      let total;
      if (
        this.host.boolean("show_total") &&
        ((value25 = h.get(this.totals, id)), value25 != null) &&
        ((total = value25), true)
      ) {
        out = h.append(
          out,
          (() => {
            if (dialog) {
              return `${this.$fmt(total)} total server members`;
            } else {
              return `${this.$fmt(total)} members`;
            }
          })(),
        );
      }
    }
    let in_voice = h.get(this.voice, id) ?? 0;
    let wants_voice26;
    if (dialog) {
      wants_voice26 = this.host.boolean("voice_activity");
    } else {
      wants_voice26 = this.host.boolean("tooltip_voice");
    }

    if (wants_voice26 && in_voice > 0) {
      out = h.append(
        out,
        (() => {
          if (dialog) {
            return `${this.$fmt(in_voice)} members in voice`;
          } else {
            return `${this.$fmt(in_voice)} in voice`;
          }
        })(),
      );
    }

    return out;
  }
  $mark_of(id) {
    let mark = railLib.PlaceMark.server(id);
    if (this.host.boolean("tooltip")) {
      mark = mark.$tooltip(this.$lines(id, false).join("\n"));
    }

    let badge27;
    {
      const value28 = h.as_str(this.host.string("rail_badge"));
      if (value28 === "total") {
        badge27 = h.map(h.get(this.totals, id), (n) => [n, "normal"]);
      } else if (value28 === "online") {
        badge27 = h.map(h.get(this.online, id), (n) => [n, "success"]);
      } else if (value28 === "voice") {
        badge27 = h.map(
          h.filter(h.get(this.voice, id), (n) => n > 0),
          (n) => [n, "accent"],
        );
      } else {
        badge27 = undefined;
      }
    }
    {
      let value29;
      let n;
      let tone;
      if (((value29 = badge27), value29 != null) && ((n = value29[0]), true) && ((tone = value29[1]), true)) {
        mark = mark.$badge(lookLib.MemberBadge.new_(this.$fmt(n), tone));
      }
    }
    return mark;
  }
  $draw() {
    let ids = h.collect(
      h.map(h.iter(this.servers), (arg30) => {
        let id = arg30[0];
        return h.clone(id);
      }),
    );
    for (const item31 of h.items(ids)) {
      let id = item31;
      let mark = this.$mark_of(id);
      if (h.is_empty(mark)) {
        if (h.remove(this.marks, id) != null) {
          railLib.clear("Server", id).$call();
        }

        continue;
      }

      let payload = h.clone(mark.$request().payload);
      if (!h.equal(h.get(this.marks, id), payload)) {
        mark.$send();
        h.insert(this.marks, id, payload);
      }
    }
    this.$draw_dialog();
  }
  $name_of(id) {
    return h.map_or_else(
      h.find(h.iter(this.servers), (arg33) => {
        let one = arg33[0];
        return h.equal(one, id);
      }),
      () => "This server",
      (arg32) => {
        let name = arg32[1];
        return h.clone(name);
      },
    );
  }
  $draw_dialog() {
    let value34 = this.shown;
    if (!(value34 != null)) {
      return;
    }
    let id = value34;
    let online = h.map_or_else(
      h.get(this.online, id),
      () => "?",
      (n) => this.$fmt(n),
    );
    let rows = [uiLib.row([uiLib.title("Member count")]), uiLib.row([uiLib.muted(this.$name_of(id))])];
    let line = (rows35, icon, number36, tone, words) => {
      let rest = (h.strip_prefix(words, h.as_str(number36)) ?? words).trim();
      rows35 = h.append(
        rows35,
        uiLib.row([
          uiLib.glyph(icon, tone),
          uiLib.toned(uiLib.text(`**${number36}**`), tone),
          uiLib.muted(rest),
        ]),
      );
    };
    if (this.host.boolean("show_online")) {
      line(rows, "users", h.clone(online), "success", `${online} online in this channel`);
    }

    if (this.host.boolean("show_total")) {
      const value37 = h.get(this.totals, id);
      if (value37 != null) {
        let total = value37;
        line(rows, "users", this.$fmt(total), "muted", `${this.$fmt(total)} total server members`);
      } else if (value37 == null) {
        rows = h.append(rows, uiLib.row([uiLib.spinner("Reading the member count")]));
      }
    }

    let in_voice = h.get(this.voice, id) ?? 0;
    if (this.host.boolean("voice_activity") && in_voice > 0) {
      line(rows, "headphones", this.$fmt(in_voice), "muted", `${this.$fmt(in_voice)} members in voice`);
    }

    if (h.get(this.online, id) == null && this.host.boolean("show_online")) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted("Open this server to count who is online: Yapfast reads that from its member list."),
        ]),
      );
    }

    uiLib.dialog(uiLib.tree(rows));
  }
  $open(target) {
    let id = textLib.discord_id(target) ?? target;
    this.shown = h.clone(id);
    this.$read_servers();
    this.$read_voice();
    if (!h.contains_key(this.totals, id)) {
      this.$read_details(id);
    }

    this.$draw_dialog();
  }
  $pump() {
    for (const item38 of h.items(h.range(0, PER_TICK))) {
      let value39 = h.pop_front(this.queue);
      if (!(value39 != null)) {
        break;
      }
      let id = value39;
      this.$read_details(id);
    }
    if (h.is_empty(this.queue)) {
      this.pumping = false;
    } else {
      h.timers_after(TICK_MS, PUMP);
    }
  }
  $settings_changed() {
    this.$queue_totals();
    this.marks = h.clear(this.marks);
    railLib.clear_list("Server").$call();
    this.$read_online();
    this.$draw();
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    for (const item40 of h.items(answers.replies)) {
      let tag = item40[0];
      let answer = item40[1];
      this.$reply(tag, answer);
    }
    if (answers.touched()) {
      this.$settings_changed();
    }
  }
  $event(_ctx, event) {
    this.$start();
    {
      const value41 = h.as_str(event.kind);
      if (value41 === "room_selected") {
        this.$read_online();
        h.timers_after(2000, ONLINE);
      } else if (value41 === "presence") {
        h.timers_after(3000, ONLINE);
      } else if (value41 === "voice_join" || value41 === "voice_leave") {
        h.timers_after(1000, VOICE);
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value42 = input;
      if (
        value42?.kind === "menu" &&
        (() => {
          let action = value42.action;
          let target = value42.target;
          return h.equal(action, "count");
        })()
      ) {
        let action = value42.action;
        let target = value42.target;
        this.$open(target);
      } else if (
        value42?.kind === "dismissed" &&
        (() => {
          let slot = value42.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value42.slot;
        this.shown = undefined;
      } else if (
        value42?.kind === "widget" &&
        (() => {
          let slot = value42.slot;
          let id = value42.id;
          return h.equal(slot, "settings.page") && h.equal(id, "#opened");
        })()
      ) {
        let slot = value42.slot;
        let id = value42.id;

        formLib.show(
          "Yapfast shows these counts on a server's tile and in its menu: it has no member list header for a plugin to draw in.",
          SECTIONS,
        );
      } else {
      }
    }
  }
  $timer(_ctx, tag) {
    {
      const value43 = tag;
      if (value43 === REFRESH) {
        this.$read_online();
        this.$read_voice();
        for (const item44 of h.items(h.clone(this.servers))) {
          let id = item44[0];
          h.remove(this.totals, id);
          h.remove(this.asked, id);
        }
        this.$queue_totals();
        h.timers_after(Number(this.$refresh()) * 1000, REFRESH);
      } else if (value43 === PUMP) {
        this.$pump();
      } else if (value43 === ONLINE) {
        this.$read_online();
      } else if (value43 === VOICE) {
        this.$read_voice();
      } else {
      }
    }
    return undefined;
  }
}
const plugin = new MemberCount();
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
