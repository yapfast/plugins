import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
export const SWEEP = "sweep";
export const MUTED_FOR_MS = 30_000;
export function bare(id) {
  return h.rsplit(id, ":").next() ?? id;
}
export function server_of(room) {
  try {
    let parts = h.split(room, ":");
    let value1 = [h.requireValue(parts.next()), h.requireValue(parts.next()), h.requireValue(parts.next())];
    let net = value1[0];
    let server = value1[1];
    let channel = value1[2];
    return h.equal(net, "discord") && !h.equal(server, "@me") && !h.is_empty(channel)
      ? (() => `${net}:${server}`)()
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function sentence(names) {
  const value2 = names;
  if (value2.length === 0) {
    return "";
  } else if (value2.length === 1) {
    let a = value2[0];
    return `${a} is typing...`;
  } else if (value2.length === 2) {
    let a = value2[0];
    let b = value2[1];
    return `${a} and ${b} are typing...`;
  } else if (value2.length === 3) {
    let a = value2[0];
    let b = value2[1];
    let c = value2[2];
    return `${a}, ${b}, and ${c} are typing...`;
  } else {
    return "Several people are typing...";
  }
}
export class Typist {
  room = "";
  person = "";
  name = "";
  left = 0;
}
export class TypingIndicator {
  host = new hostLib.Host();
  typing = [];
  open = "";
  blocked = [];
  muted = [];
  shown_rows = [];
  shown_tiles = [];
  $hold() {
    return h.integer(h.clamp(hostLib.integer(this.host, "hold_seconds"), 3, 30));
  }
  $ignored(person) {
    let one = (id) => h.equal(bare(id), bare(person));
    {
      const value3 = this.host.setting("ignored_people");
      if (value3 != null && Array.isArray(value3)) {
        let list = value3;
        return h.any(h.filter_map(h.iter(list), h.as_str), one);
      } else if (value3 != null && typeof value3 === "string") {
        let id = value3;
        return one(id);
      } else {
        return false;
      }
    }
  }
  $is_muted(room) {
    let now = hostLib.now_ms();
    {
      let value4;
      let muted;
      let at;
      if (
        ((value4 = h.find(h.iter(this.muted), (arg5) => {
          let r = arg5[0];
          return h.equal(r, room);
        })),
        value4 != null) &&
        ((muted = value4[1]), true) &&
        ((at = value4[2]), true) &&
        h.saturating_sub(now, at) < MUTED_FOR_MS
      ) {
        return muted;
      }
    }
    let muted6;
    {
      const value7 = requestLib.Request.new_("rooms.get", { room: room }).$call();
      if (h.has(value7, "ok")) {
        let value = value7.ok;
        muted6 = h.as_bool(value?.["muted"]) ?? false;
      } else {
        muted6 = false;
      }
    }
    h.retain(this.muted, (arg8) => {
      let r = arg8[0];
      return !h.equal(r, room);
    });
    this.muted = h.append(this.muted, [room, muted6, now]);
    return muted6;
  }
  $shown_people(room) {
    if (!this.host.boolean("include_current_channel") && h.equal(room, this.open)) {
      return [];
    }

    let blocked_ok = this.host.boolean("include_blocked_users");
    let people = [];
    for (const item9 of h.items(h.filter(h.iter(this.typing), (one) => h.equal(one.room, room)))) {
      let one = item9;
      if (
        !h.any(h.iter(people), (seen) => h.equal(seen.person, one.person)) &&
        (blocked_ok || !h.any(h.iter(this.blocked), (b) => h.equal(bare(b), bare(one.person))))
      ) {
        people = h.append(people, h.clone(one));
      }
    }
    if (!h.is_empty(people) && !this.host.boolean("include_muted_channels") && this.$is_muted(room)) {
      return [];
    }

    return people;
  }
  $badge(count) {
    let tone = this.host.string("tone");
    let words10;
    if (h.equal(this.host.string("indicator_mode"), "dots")) {
      words10 = "";
    } else {
      words10 = h.to_string(count);
    }

    let badge = lookLib.MemberBadge.new_(words10, tone);
    if (h.equal(this.host.string("indicator_mode"), "avatars")) {
      return badge;
    } else {
      return badge.$icon(this.host.string("icon"));
    }
  }
  $tooltip(people) {
    let names = h.collect(h.map(h.iter(people), (one) => h.as_str(one.name)));
    return sentence(names);
  }
  $draw() {
    let rooms = [];
    for (const item11 of h.items(this.typing)) {
      let one = item11;
      if (!h.contains(rooms, one.room)) {
        rooms = h.append(rooms, h.clone(one.room));
      }
    }
    let rows_now = [];
    let tiles = [];
    for (const item12 of h.items(rooms)) {
      let room = item12;
      let people = this.$shown_people(room);
      if (h.is_empty(people)) {
        continue;
      }

      let mark = rowsLib.RowMark.room(room).$badge(this.$badge(h.len(people)));
      if (this.host.boolean("tooltip")) {
        mark = mark.$tooltip(this.$tooltip(people));
      }

      rows_now = h.append(rows_now, [h.clone(room), mark.$request().payload]);
      {
        let value13;
        let server;
        if (
          this.host.boolean("server_tiles") &&
          ((value13 = server_of(room)), value13 != null) &&
          ((server = value13), true)
        ) {
          const value14 = h.find(h.iter(tiles), (arg15) => {
            let s = arg15[0];
            return h.equal(s, server);
          });
          if (value14 != null) {
            let entry = value14;
            entry[1] += h.len(people);
          } else if (value14 == null) {
            tiles = h.append(tiles, [server, h.len(people), this.$tooltip(people)]);
          }
        }
      }
    }
    for (const item16 of h.items(rows_now)) {
      let room = item16[0];
      let payload = item16[1];
      if (
        !h.any(h.iter(this.shown_rows), (arg17) => {
          let r = arg17[0];
          let p = arg17[1];
          return h.equal(r, room) && h.equal(p, payload);
        })
      ) {
        requestLib.Request.new_("ui.mark_row", h.clone(payload)).$done();
      }
    }
    for (const item18 of h.items(this.shown_rows)) {
      let room = item18[0];
      if (
        !h.any(h.iter(rows_now), (arg19) => {
          let r = arg19[0];
          return h.equal(r, room);
        })
      ) {
        rowsLib.clear(room).$done();
      }
    }
    this.shown_rows = rows_now;
    let tiles_now = [];
    for (const item20 of h.items(tiles)) {
      let server = item20[0];
      let count = item20[1];
      let tooltip = item20[2];
      let mark = railLib.PlaceMark.server(server).$badge(this.$badge(count));
      if (this.host.boolean("tooltip")) {
        mark = mark.$tooltip(tooltip);
      }

      let payload = mark.$request().payload;
      if (
        !h.any(h.iter(this.shown_tiles), (arg21) => {
          let s = arg21[0];
          let p = arg21[1];
          return h.equal(s, server) && h.equal(p, payload);
        })
      ) {
        mark.$send();
      }

      tiles_now = h.append(tiles_now, [server, payload]);
    }
    for (const item22 of h.items(this.shown_tiles)) {
      let server = item22[0];
      if (
        !h.any(h.iter(tiles_now), (arg23) => {
          let s = arg23[0];
          return h.equal(s, server);
        })
      ) {
        railLib.clear("Server", server).$done();
      }
    }
    this.shown_tiles = tiles_now;
  }
  $typed(room, person, name) {
    if (server_of(room) == null || h.is_empty(person) || this.$ignored(person)) {
      return;
    }

    let left = this.$hold();
    {
      const value24 = h.find(
        h.iter(this.typing),
        (one) => h.equal(one.room, room) && h.equal(one.person, person),
      );
      if (value24 != null) {
        let one = value24;

        one.left = left;
        if (!h.is_empty(name)) {
          one.name = name;
        }
      } else if (value24 == null) {
        this.typing = h.append(
          this.typing,
          Object.assign(new Typist(), {
            room: room,
            person: person,
            name: (() => {
              if (h.is_empty(name)) {
                return "Someone";
              } else {
                return name;
              }
            })(),
            left: left,
          }),
        );
      }
    }
    h.timers_after(1000, SWEEP);
    this.$draw();
  }
  $sent(room, person) {
    let before = h.len(this.typing);
    h.retain(this.typing, (one) => !(h.equal(one.room, room) && h.equal(one.person, person)));
    if (!h.equal(h.len(this.typing), before)) {
      this.$draw();
    }
  }
  $ask_blocked() {
    let answer = this.host.ask("people.blocked", {}, "blocked");
    if (answer != null) {
      this.$read_blocked(answer);
    }
  }
  $read_blocked(answer) {
    let value26;
    let list;
    if (
      ((value26 = answer), h.has(value26, "ok") && Array.isArray(value26.ok)) &&
      ((list = value26.ok), true)
    ) {
      this.blocked = h.collect(h.filter_map(h.iter(list), (one) => h.map(h.as_str(one?.["id"]), h.to_owned)));
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$ask_blocked();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item27 of h.items(answers.replies)) {
      let tag = item27[0];
      let answer = item27[1];
      if (h.equal(tag, "blocked")) {
        this.$read_blocked(answer);
      }
    }
    if (answers.touched() || !h.is_empty(answers.replies)) {
      this.muted = h.clear(this.muted);
      this.shown_rows = h.clear(this.shown_rows);
      this.shown_tiles = h.clear(this.shown_tiles);
      rowsLib.clear(undefined).$done();
      railLib.clear_list("Server").$done();
      this.$draw();
    }
  }
  $event(_ctx, event) {
    let room = event.room ?? "";
    {
      const value28 = h.as_str(event.kind);
      if (value28 === "room_selected") {
        this.open = room;
        this.$draw();
      } else if (value28 === "typing" && (() => !event.own)()) {
        let author = event.author ?? "";
        let payload = event.payload;
        let person = h.map(h.as_str(payload?.["person"]), h.to_owned) ?? author;
        let name = h.as_str(payload?.["name"]) ?? "";
        this.$typed(room, person, name);
      } else if (value28 === "message_create" && (() => !event.own)()) {
        let author = event.author ?? "";
        this.$sent(room, author);
      } else {
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (!h.equal(tag, SWEEP)) {
      return undefined;
    }

    for (const item29 of h.items(this.typing)) {
      let one = item29;
      one.left = h.saturating_sub(one.left, 1);
    }
    h.retain(this.typing, (one) => one.left > 0);
    this.$draw();
    if (!h.is_empty(this.typing)) {
      h.timers_after(1000, SWEEP);
    }

    return undefined;
  }
}
const plugin = new TypingIndicator();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
