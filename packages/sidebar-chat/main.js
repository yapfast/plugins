import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as besideLib from "../../kit/beside";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEPT = "kept";
export const HISTORY = "history";
export function previous(history, beside, open) {
  return h.find(
    h.map(h.rev(h.iter(history)), h.as_str),
    (room) => !h.equal(room, beside) && !h.equal(room, open),
  );
}
export function remember(history, room, most) {
  h.retain(history, (one) => !h.equal(one, room));
  history = h.append(history, room);
  let extra = h.saturating_sub(h.len(history), Math.max(most, 2));
  h.drain(history, h.range(0, extra));
}
export function sits_beside(room) {
  return h.starts_with(room, "discord:");
}
export function dm_of(rooms, names) {
  try {
    let wanted = h.collect(
      h.filter(
        h.map(h.iter(names), (name) => name.trim().toLowerCase()),
        (name) => !h.is_empty(name),
      ),
    );
    return h.find_map(h.iter(h.requireValue(h.as_array(rooms))), (room) => {
      try {
        let direct = (h.as_bool(room?.["dm"]) ?? false) && !(h.as_bool(room?.["group"]) ?? false);
        let name = h.requireValue(h.as_str(room?.["name"])).trim().toLowerCase();
        return direct && h.contains(wanted, name)
          ? (() => h.map(h.as_str(room?.["id"]), h.to_owned))()
          : undefined;
      } catch (error) {
        return h.propagate(error);
      }
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export class SidebarChat {
  host = new hostLib.Host();
  open = "";
  beside = undefined;
  history = [];
  me = "";
  restored = false;
  $most() {
    return h.integer(h.clamp(hostLib.integer(this.host, "history_size"), 2, 30));
  }
  $say(words) {
    if (this.host.boolean("say_refusals")) {
      uiLib.toast(words);
    }
  }
  $show(room) {
    if (h.is_empty(room)) {
      return;
    }

    if (!sits_beside(room) || h.equal(room, this.open) || !besideLib.open(room).$done()) {
      this.$say("That conversation can't open in the sidebar");
    }
  }
  $show_person(person) {
    if (h.equal(person, this.me)) {
      return;
    }

    let names = [];
    {
      let value1;
      let one;
      if (
        ((value1 = this.host.ask("people.get", { person: person }, "person")),
        value1 != null && h.has(value1, "ok")) &&
        ((one = value1.ok), true)
      ) {
        for (const item2 of h.items(["display_name", "name", "username"])) {
          let key = item2;
          {
            let name = h.as_str(one[key]);
            if (name != null) {
              names = h.append(names, name);
            }
          }
        }
      }
    }
    let rooms4;
    {
      const value5 = this.host.ask("rooms.list", {}, "rooms");
      if (value5 != null && h.has(value5, "ok")) {
        let list = value5.ok;
        rooms4 = list;
      } else {
        rooms4 = null;
      }
    }
    {
      const value6 = dm_of(rooms4, names);
      if (value6 != null) {
        let room = value6;
        this.$show(room);
      } else if (value6 == null) {
        this.$say("No direct message with that person is in your list");
      }
    }
  }
  $step_back() {
    const value7 = h.map(previous(this.history, this.beside, this.open), h.to_owned);
    if (value7 != null) {
      let room = value7;
      this.$show(room);
    } else if (value7 == null) {
      this.$say("No earlier sidebar chat to open");
    }
  }
  $kept() {
    return h.filter(hostLib.get(this.host, KEPT), (room) => !h.is_empty(room));
  }
  $restore() {
    if (this.restored || h.is_empty(this.open)) {
      return;
    }

    this.restored = true;
    if (!this.host.boolean("persist_sidebar")) {
      hostLib.remove(this.host, KEPT);
      return;
    }

    {
      let value8;
      let room;
      if (
        ((value8 = h.filter(this.$kept(), (room) => !h.equal(room, this.open))), value8 != null) &&
        ((room = value8), true) &&
        !besideLib.open(room).$done()
      ) {
        hostLib.remove(this.host, KEPT);
      }
    }
  }
  $beside_changed(change) {
    this.beside = h.filter(h.clone(change.room), (arg9) => change.split);
    {
      const value10 = h.clone(this.beside);
      if (value10 != null) {
        let room = value10;
        {
          let most = this.$most();
          remember(this.history, room, most);
          hostLib.put(this.host, HISTORY, this.history);
          if (this.host.boolean("persist_sidebar")) {
            hostLib.put(this.host, KEPT, room);
          }
        }
      } else if (value10 == null && (() => this.restored)()) {
        hostLib.remove(this.host, KEPT);
      } else if (value10 == null) {
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.history = hostLib.get(this.host, HISTORY) ?? [];
    {
      let value11;
      let me;
      if (
        ((value11 = this.host.ask("account.me", {}, "me")), value11 != null && h.has(value11, "ok")) &&
        ((me = value11.ok), true)
      ) {
        this.me = h.as_str(me?.["id"]) ?? "";
      }
    }
    {
      let value12;
      let room;
      if (
        ((value12 = this.host.ask("rooms.selected", {}, "selected")),
        value12 != null && h.has(value12, "ok")) &&
        ((room = value12.ok), true)
      ) {
        this.open = h.as_str(room?.["id"]) ?? "";
      }
    }
    this.$restore();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item13 of h.items(answers.replies)) {
      let tag = item13[0];
      let reply = item13[1];
      {
        let value14;
        let room;
        if (
          h.equal(tag, "selected") &&
          ((value14 = reply), h.has(value14, "ok")) &&
          ((room = value14.ok), true)
        ) {
          this.open = h.as_str(room?.["id"]) ?? "";
          this.$restore();
        }
      }
    }
    if (answers.touched() && !this.host.boolean("persist_sidebar")) {
      hostLib.remove(this.host, KEPT);
    }
  }
  $event(_ctx, event) {
    {
      const value15 = event;
      if (value15?.kind === "room_selected") {
        this.open = event.room ?? "";
        this.$restore();
      } else if (
        value15?.kind != null &&
        (() =>
          (() => {
            const value16 = event.kind;
            if (
              typeof value16 === "string" &&
              (() => {
                let name = value16;
                return h.equal(name, "beside_change");
              })()
            ) {
              let name = value16;
              return true;
            } else {
              return false;
            }
          })())()
      ) {
        let change = besideLib.BesideChange.read(event.payload);
        if (change != null) {
          this.$beside_changed(change);
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value18 = input;
    if (
      value18?.kind === "menu" &&
      (() => {
        let action = value18.action;
        let target = value18.target;
        return h.equal(action, "open");
      })()
    ) {
      let action = value18.action;
      let target = value18.target;
      this.$show(target);
    } else if (
      value18?.kind === "menu" &&
      (() => {
        let action = value18.action;
        let target = value18.target;
        return h.equal(action, "user");
      })()
    ) {
      let action = value18.action;
      let target = value18.target;
      {
        let person = textLib.discord_id(target) ?? target;
        this.$show_person(person);
      }
    } else if (
      value18?.kind === "keybind" &&
      (() => {
        let action = value18.action;
        return h.equal(action, "previous");
      })()
    ) {
      let action = value18.action;
      this.$step_back();
    } else if (
      value18?.kind === "keybind" &&
      (() => {
        let action = value18.action;
        return h.equal(action, "close");
      })()
    ) {
      let action = value18.action;

      besideLib.close().$call();
    } else {
    }
  }
}
const plugin = new SidebarChat();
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
