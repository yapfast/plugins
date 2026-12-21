import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as settingsLib from "../../kit/settings";
import * as stackLib from "./stack";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEEP_MS = 5500;
export function ids(text) {
  return h.unique(
    h.filter(
      h.map(h.split(text, ","), (id) => id.trim()),
      (id) => !h.is_empty(id),
    ),
  );
}
export class Notifier {
  host = new hostLib.Host();
  stack = new stackLib.Stack();
  open = "";
  waiting = [];
  users = peopleLib.Picker.default_();
  static default_() {
    return Object.assign(new Notifier(), {
      host: new hostLib.Host(),
      stack: new stackLib.Stack(),
      open: "",
      waiting: [],
      users: peopleLib.Picker.named("watched")
        .$fixed(true)
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Users",
            empty_only: "Nobody yet. Add someone here or from their menu's Toast me when they message.",
          }),
        ),
    });
  }
  $open_room() {
    return h.clone(this.open);
  }
  $page() {
    let rows = this.users.$rows("The people whose messages you get a toast for.");
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["also_system"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $migrate() {
    try {
      settingsLib.migrate(this.host, "users", "watched", (old) => {
        try {
          let people = h.collect(
            h.map(h.iter(ids(h.requireValue(h.as_str(old)))), (id) => ({ id: id, name: "" })),
          );
          return { allow: true, people: people };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.users.$load(this.host);
      {
        let value1;
        let picked;
        if (((value1 = hostLib.get(this.host, "picked")), value1 != null) && ((picked = value1), true)) {
          for (const item2 of h.items(picked)) {
            let id = item2;
            this.users.$add_from_menu(this.host, id, "");
          }
          hostLib.remove(this.host, "picked");
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $show(message) {
    let who = message.author.display_name ?? message.author.name;
    let room_name = h.filter(h.clone(this.stack.$room_name(message.room)), (name) => !h.is_empty(name));
    let place3;
    if (textLib.is_dm(message.room)) {
      place3 = h.otherwise(room_name, () => "their dms");
    } else {
      const value4 = [this.stack.$server_of(message.room), room_name];
      if (value4[0] != null && value4[1] != null) {
        let server = value4[0][0];
        let name = value4[1];
        place3 = `${server} › #${name}`;
      } else if (value4[0] == null && value4[1] != null) {
        let name = value4[1];
        place3 = `#${name}`;
      } else if (value4[0] != null && value4[1] == null) {
        let server = value4[0][0];
        place3 = h.clone(server);
      } else if (value4[0] == null && value4[1] == null) {
        place3 = "a channel";
      }
    }

    let title = `${who} sent a message`;
    let line = `Click to jump to ${place3}`;
    if (this.host.boolean("also_system")) {
      hostLib.post("notify.send", { text: `${title}\n${line}`, room: message.room });
    }

    let shown = stackLib.Shown.card(message.author.avatar, title, line);
    let now = hostLib.now_ms();
    this.stack.$push(now, shown, message.room, message.id, 3);
    this.stack.$draw(now, KEEP_MS);
  }
  $arrived(message) {
    let name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
    this.users.$seen(message.author.id, name, message.author.avatar ?? "");
    if (message.author.own || !this.users.$listed(message.author.id)) {
      return;
    }

    if (h.equal(message.room, this.$open_room())) {
      return;
    }

    this.$place(message);
  }
  $place(message) {
    if (!textLib.is_dm(message.room) && !this.stack.servers_answered) {
      this.waiting = h.append(this.waiting, message);
      if (!this.stack.servers_asked) {
        this.stack.servers_asked = true;
        {
          let answer = this.host.ask("servers.list", {}, "servers");
          if (answer != null) {
            this.$reply("servers", answer);
          }
        }
      }

      return;
    }

    if (textLib.is_dm(message.room) || this.stack.$room_name(message.room) != null) {
      this.$show(message);
      return;
    }

    let room = h.clone(message.room);
    this.waiting = h.append(this.waiting, message);
    {
      let answer = this.host.ask("rooms.get", { room: room }, `room:${room}`);
      if (answer != null) {
        this.$reply(`room:${room}`, answer);
      }
    }
  }
  $reply(tag, answer) {
    if (h.equal(tag, "servers")) {
      {
        let value7;
        let value;
        if (((value7 = answer), h.has(value7, "ok")) && ((value = value7.ok), true)) {
          this.stack.$remember_servers(value);
        }
      }
      this.stack.servers_answered = true;
      for (const item8 of h.items(h.take(this.waiting, (next) => (this.waiting = next)))) {
        let message = item8;
        this.$place(message);
      }
      return;
    }

    let value9 = h.strip_prefix(tag, "room:");
    if (!(value9 != null)) {
      return;
    }
    let room = value9;
    {
      let value10;
      let value;
      if (((value10 = answer), h.has(value10, "ok")) && ((value = value10.ok), true)) {
        let value11;
        let name;
        if (((value11 = h.as_str(value?.["name"])), value11 != null) && ((name = value11), true)) {
          this.stack.$remember_room(room, name);
        }
      }
    }
    let value12 = h.partition(h.iter(h.take(this.waiting, (next) => (this.waiting = next))), (m) =>
      h.equal(m.room, room),
    );
    let ready = value12[0];
    let rest = value12[1];
    this.waiting = rest;
    for (const item13 of h.items(ready)) {
      let message = item13;
      this.$show(message);
    }
  }
  $pick(person) {
    let said14;
    if (this.users.$remove(this.host, person)) {
      said14 = "No toasts for that person any more";
    } else {
      this.users.$add_from_menu(this.host, person, "");
      said14 = "You'll get a toast when they message";
    }

    uiLib.toast(said14);
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$migrate();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let redraw = false;
    for (const item15 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item15[0];
      let answer = item15[1];
      if (this.users.$answered(tag, answer)) {
        redraw = true;
      } else {
        this.$reply(tag, answer);
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      const value16 = event;
      if (value16?.kind === "room_selected") {
        this.open = event.room ?? "";
      } else if (value16?.kind === "message_create") {
        let value17;
        let message;
        if (((value17 = h.message(event)), value17 != null) && ((message = value17), true)) {
          this.$arrived(message);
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
        return h.equal(action, "watch");
      })()
    ) {
      let action = value18.action;
      let target = value18.target;
      this.$pick(target);
    } else if (
      value18?.kind === "widget" &&
      (() => {
        let slot = value18.slot;
        let id = value18.id;
        let value = value18.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value18.slot;
      let id = value18.id;
      let value = value18.value;

      if (h.equal(id, "#opened")) {
        this.users.$refresh(this.host);
        this.$page();
      } else {
        if (this.users.$input(this.host, id, value) || this.users.$take_redraw()) {
          this.$page();
        }
      }
    } else if (value18?.kind === "widget") {
      let id = value18.id;

      this.stack.$open(id);
    } else if (value18?.kind === "dismissed") {
      this.stack.$clear();
    } else {
    }
  }
}
const plugin = Notifier.default_();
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
