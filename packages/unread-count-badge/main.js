import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
export function label(counted, limit) {
  const value1 = counted;
  if (value1 === 0) {
    return "1+";
  } else if (
    true &&
    (() => {
      let n = value1;
      return limit && n > 99;
    })()
  ) {
    let n = value1;
    return "99+";
  } else {
    let n = value1;
    return h.to_string(n);
  }
}
export function wanted(muted, show_muted, direct, dms) {
  return (show_muted || !muted) && (dms || !direct);
}
export class Unread {
  host = new hostLib.Host();
  counted = Object.create(null);
  marked = [];
  open = "";
  $look() {
    return lookLib.BadgeLook.parse(this.host.string("look")) ?? "Solid";
  }
  $mark(room, direct, muted) {
    let show = wanted(muted, this.host.boolean("show_muted"), direct, this.host.boolean("dms"));
    if (!show || h.equal(room, this.open)) {
      return this.$unmark(room);
    }

    let text = label(h.get(this.counted, room) ?? 0, this.host.boolean("limit"));
    let badge = lookLib.MemberBadge.new_(text, this.host.string("tone")).$look(this.$look());
    if (rowsLib.RowMark.room(room).$badge(badge).$send()) {
      h.insert(this.marked, room);
    }
  }
  $unmark(room) {
    if (h.remove(this.marked, room)) {
      rowsLib.clear(room).$done();
    }
  }
  $refresh() {
    let value2 = requestLib.Request.new_("rooms.list", {}).$call();
    if (!(h.has(value2, "ok") && Array.isArray(value2.ok))) {
      return;
    }
    let list = value2.ok;
    for (const item3 of h.items(list)) {
      let room = item3;
      let value4 = h.as_str(room?.["id"]);
      if (!(value4 != null)) {
        continue;
      }
      let id = value4;
      let unread = (h.as_u64(room?.["unread"]) ?? 0) > 0 || (h.as_u64(room?.["mentions"]) ?? 0) > 0;
      if (unread) {
        this.$mark(id, h.as_bool(room?.["dm"]) ?? false, h.as_bool(room?.["muted"]) ?? false);
      } else {
        h.remove(this.counted, id);
        this.$unmark(id);
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    {
      let value5;
      let room;
      if (
        ((value5 = h.call_send("rooms.selected", {})), !h.failed(value5) && h.has(value5, "ok")) &&
        ((room = value5.ok), true)
      ) {
        this.open = h.as_str(room?.["id"]) ?? "";
      }
    }
    this.$refresh();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$refresh();
    }
  }
  $event(_ctx, event) {
    {
      const value6 = h.as_str(h.to_string(event.kind));
      if (value6 === "room_selected") {
        this.open = event.room ?? "";
        h.remove(this.counted, this.open);
        let open = h.clone(this.open);
        this.$unmark(open);
        this.$refresh();
      } else if (value6 === "message_create") {
        let value7 = h.map(event.room, h.to_owned);
        if (!(value7 != null)) {
          return undefined;
        }
        let room = value7;
        if (event.own || h.equal(room, this.open)) {
          return undefined;
        }

        h.increment(this.counted, h.clone(room), 1);
        let value9 = (() => {
          const value8 = h.call_send("rooms.get", { room: room });
          if (!h.failed(value8) && h.has(value8, "ok")) {
            let view = value8.ok;
            return [h.as_bool(view?.["dm"]) ?? false, h.as_bool(view?.["muted"]) ?? false];
          } else {
            return [h.starts_with(room, "discord:@me"), false];
          }
        })();
        let direct = value9[0];
        let muted = value9[1];
        this.$mark(room, direct, muted);
      } else {
      }
    }
    return undefined;
  }
}
const plugin = new Unread();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
