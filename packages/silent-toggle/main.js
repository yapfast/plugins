import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as settingsLib from "../../kit/settings";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["The switch", ["persist", "per_channel", "auto_disable", "start_on"]],
  ["Looks", ["show_button", "toast"]],
];
export function silenced(body) {
  let trimmed = body.trimStart();
  let already = h.is_some_and(
    h.strip_prefix(trimmed, "@silent"),
    (rest) => h.is_empty(rest) || h.starts_with(rest, h.is_whitespace),
  );
  if (already || h.is_empty(body.trim())) {
    return undefined;
  }

  return `@silent ${body}`;
}
export class Silent {
  host = new hostLib.Host();
  on = false;
  rooms = [];
  room = "";
  $is_on(room) {
    if (this.host.boolean("per_channel")) {
      return h.contains(this.rooms, room);
    } else {
      return this.on;
    }
  }
  $set(room, on) {
    if (this.host.boolean("per_channel")) {
      if (on) {
        h.insert(this.rooms, room);
      } else {
        h.remove(this.rooms, room);
      }

      let rooms = h.clone(this.rooms);
      hostLib.put(this.host, "rooms", rooms);
    } else {
      this.on = on;
      hostLib.put(this.host, "on", on);
    }

    if (this.host.boolean("toast")) {
      uiLib.toast(
        (() => {
          if (on) {
            return "Silent sending is on";
          } else {
            return "Silent sending is off";
          }
        })(),
      );
    }

    this.$draw();
  }
  $draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }

    let on = this.$is_on(this.room);
    let button1;
    if (on) {
      button1 = uiLib.icon_button("toggle", "bell", "Disable Silent Message");
    } else {
      let off = uiLib.icon_button("toggle", "bell-off", "Enable Silent Message");
      off["tone"] = "danger";
      off["selected"] = true;
      button1 = off;
    }

    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button1])]));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(undefined, SECTIONS);
    settingsLib.migrate(this.host, "after_send", "auto_disable", (old) => !h.equal(h.as_str(old), "stay"));
    let kept2;
    if (h.equal(this.host.string("persist"), "restarts")) {
      kept2 = hostLib.get(this.host, "on");
    } else {
      kept2 = undefined;
    }

    this.on = kept2 ?? this.host.boolean("start_on");
    this.rooms = hostLib.get(this.host, "rooms") ?? [];
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }
  }
  $event(_ctx, event) {
    {
      let value3;
      if (((value3 = event), value3?.kind === "room_selected")) {
        let room = event.room ?? "";
        if (
          !h.equal(room, this.room) &&
          !h.is_empty(this.room) &&
          h.equal(this.host.string("persist"), "none") &&
          !this.host.boolean("per_channel")
        ) {
          this.on = false;
          hostLib.put(this.host, "on", false);
        }

        this.room = room;
        this.$draw();
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value5 = h.filter(hook.subject.draft, (arg4) => h.equal(hook.hook, "message_pre_send"));
    if (!(value5 != null)) {
      return "unchanged";
    }
    let draft = value5;
    if (!this.$is_on(draft.room)) {
      return "unchanged";
    }

    let value6 = silenced(draft.body);
    if (!(value6 != null)) {
      return "unchanged";
    }
    let body = value6;
    let draft7 = Object.assign(h.clone(draft), { body: body });
    if (this.host.boolean("auto_disable")) {
      let room = h.clone(draft7.room);
      this.$set(room, false);
    }

    return { changed: { draft: draft7 } };
  }
  $input(_ctx, input) {
    let room8;
    {
      const value9 = input;
      if (
        value9?.kind === "widget" &&
        (() => {
          let id = value9.id;
          let subject = value9.subject;
          return h.equal(id, "toggle");
        })()
      ) {
        let id = value9.id;
        let subject = value9.subject;
        if (h.is_empty(subject)) {
          room8 = h.clone(this.room);
        } else {
          room8 = h.clone(subject);
        }
      } else if (
        value9?.kind === "keybind" &&
        (() => {
          let action = value9.action;
          return h.equal(action, "toggle");
        })()
      ) {
        let action = value9.action;
        room8 = h.clone(this.room);
      } else {
        return;
      }
    }
    let on = !this.$is_on(room8);
    this.$set(room8, on);
  }
}
const plugin = new Silent();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
