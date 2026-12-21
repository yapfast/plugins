import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as channelsLib from "./channels";
import * as hostLib from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as settingsLib from "../../kit/settings";
import * as stackLib from "./stack";
import * as tagsLib from "./tags";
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
export function channel_of(room) {
  return h.rsplit(room, ":").next() ?? room;
}
export class Toasts {
  host = new hostLib.Host();
  stack = new stackLib.Stack();
  open = "";
  focused = false;
  waiting = [];
  notify_for = [];
  channels = new channelsLib.Channels();
  friends = [];
  ignored = peopleLib.Picker.default_();
  names = Object.create(null);
  offset = 0;
  static default_() {
    return Object.assign(new Toasts(), {
      host: new hostLib.Host(),
      stack: new stackLib.Stack(),
      open: "",
      focused: true,
      waiting: [],
      notify_for: [],
      channels: new channelsLib.Channels(),
      friends: [],
      names: Object.create(null),
      offset: 0,
      ignored: peopleLib.Picker.named("ignored_users")
        .$fixed(false)
        .$labels(
          Object.assign(peopleLib.Labels.default_(), { list: "Ignore Users", empty_except: "Nobody yet." }),
        ),
    });
  }
  static plain(id) {
    return textLib.discord_id(id) ?? id;
  }
  $ask_friends() {
    let value1;
    let answer;
    if (
      this.host.boolean("friends") &&
      ((value1 = this.host.ask("people.friends", {}, "friends")), value1 != null) &&
      ((answer = value1), true)
    ) {
      this.$reply("friends", answer);
    }
  }
  $page() {
    let rows = [uiLib.row([uiLib.settings_form(["max", "dms", "mentions", "friends"])])];
    rows = h.extended(rows, this.ignored.$rows("People to ignore displaying notifications for."));
    rows = h.extended(
      rows,
      this.channels.$rows(
        "channels",
        "Notify For",
        "Channels to always receive notifications from.",
        "None yet.",
        this.notify_for,
      ),
    );
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["when_away"])]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Example Button",
          "Show an example toast notification.",
          uiLib.small(uiLib.secondary("example", "Show example")),
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $open_room() {}
  $wanted(message) {
    if (message.author.own || this.ignored.$listed(message.author.id)) {
      return false;
    }

    if (h.equal(message.room, this.open)) {
      return false;
    }

    if (!this.focused && !this.host.boolean("when_away")) {
      return false;
    }

    let direct = textLib.is_dm(message.room);
    return (
      (this.host.boolean("dms") && direct) ||
      (this.host.boolean("mentions") && message.mentions_me) ||
      (!direct &&
        this.host.boolean("friends") &&
        h.contains(this.friends, Toasts.plain(message.author.id))) ||
      h.any(h.iter(this.notify_for), (id) => h.equal(id, channel_of(message.room)))
    );
  }
  $show(message) {
    let who = message.author.display_name ?? message.author.name;
    let room_name = h.filter(
      h.clone(this.stack.$room_name(message.room)),
      (arg2) => !textLib.is_dm(message.room),
    );
    let body3;
    if (!h.is_empty(message.body)) {
      let lookup = Object.assign(new tagsLib.Lookup(), {
        host: this.host,
        users: this.names,
        server: h.map(textLib.room_parts(message.room), (arg4) => {
          let server = arg4[0];
          return server;
        }),
        offset: this.offset,
      });
      body3 = uiLib.clip(h.replace(tagsLib.readable(message.body, lookup), "\n", " "), 500);
    } else {
      if (!h.is_empty(message.attachments)) {
        body3 = "Sent a file";
      } else {
        body3 = "";
      }
    }

    let header5;
    {
      const value6 = [this.stack.$server_of(message.room), room_name];
      if (value6[0] != null && value6[1] != null) {
        let server = value6[0][0];
        let icon = value6[0][1];
        let name = value6[1];

        header5 = [h.clone(icon), `${uiLib.clip(server, 32)} › #${uiLib.clip(name, 40)}`];
      } else if (value6[0] == null && value6[1] != null) {
        let name = value6[1];
        header5 = ["", `#${uiLib.clip(name, 60)}`];
      } else {
        header5 = undefined;
      }
    }
    let shown = Object.assign(stackLib.Shown.new_(message.author.avatar, who, body3), { header: header5 });
    let most = h.integer(h.clamp(hostLib.integer(this.host, "max"), 1, 5));
    let now = hostLib.now_ms();
    this.stack.$push(now, shown, message.room, message.id, most);
    this.stack.$draw(now, KEEP_MS);
  }
  $arrived(message) {
    let name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
    if (this.ignored.$seen(message.author.id, name, message.author.avatar ?? "")) {
      this.$page();
    }

    if (h.len(this.names) < 4000 && !h.is_empty(message.author.id)) {
      h.insert(this.names, Toasts.plain(message.author.id), h.clone(name));
    }

    this.$open_room();
    if (!this.$wanted(message)) {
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
    {
      let id = h.strip_prefix(tag, "person:");
      if (id != null) {
        {
          let value10;
          let name;
          if (
            ((value10 = (() => {
              let value11;
              let found;
              if (((value11 = answer), h.has(value11, "ok")) && ((found = value11.ok), true)) {
                return tagsLib.name_in(found);
              } else {
                return undefined;
              }
            })()),
            value10 != null) &&
            ((name = value10), true)
          ) {
            h.insert(this.names, id, name);
          }
        }
        return;
      }
    }
    if (h.equal(tag, "locale")) {
      {
        let value12;
        let value;
        if (((value12 = answer), h.has(value12, "ok")) && ((value = value12.ok), true)) {
          this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
        }
      }
      return;
    }

    if (h.equal(tag, "friends")) {
      {
        let value13;
        let people;
        if (
          ((value13 = answer), h.has(value13, "ok") && Array.isArray(value13.ok)) &&
          ((people = value13.ok), true)
        ) {
          this.friends = h.unique(
            h.map(
              h.filter_map(h.iter(people), (person) => h.as_str(person?.["id"])),
              Toasts.plain,
            ),
          );
        }
      }
      return;
    }

    if (h.equal(tag, channelsLib.SERVERS_TAG)) {
      if (this.channels.$servers_answered(answer)) {
        this.$page();
      }

      return;
    }

    if (h.equal(tag, "servers")) {
      {
        let value14;
        let value;
        if (((value14 = answer), h.has(value14, "ok")) && ((value = value14.ok), true)) {
          this.stack.$remember_servers(value);
        }
      }
      this.stack.servers_answered = true;
      for (const item15 of h.items(h.take(this.waiting, (next) => (this.waiting = next)))) {
        let message = item15;
        this.$place(message);
      }
      return;
    }

    let value16 = h.strip_prefix(tag, "room:");
    if (!(value16 != null)) {
      return;
    }
    let room = value16;
    {
      let value17;
      let value;
      if (((value17 = answer), h.has(value17, "ok")) && ((value = value17.ok), true)) {
        let value18;
        let name;
        if (((value18 = h.as_str(value?.["name"])), value18 != null) && ((name = value18), true)) {
          this.stack.$remember_room(room, name);
        }
      }
    }
    let value19 = h.partition(h.iter(h.take(this.waiting, (next) => (this.waiting = next))), (m) =>
      h.equal(m.room, room),
    );
    let ready = value19[0];
    let rest = value19[1];
    this.waiting = rest;
    for (const item20 of h.items(ready)) {
      let message = item20;
      this.$show(message);
    }
  }
  $example() {
    let avatar21;
    {
      const value22 = this.host.ask("account.me", {}, "me");
      if (value22 != null && h.has(value22, "ok")) {
        let me = value22.ok;
        avatar21 = h.map(h.as_str(me?.["avatar"]), h.to_owned);
      } else {
        avatar21 = undefined;
      }
    }
    let shown = stackLib.Shown.new_(
      avatar21,
      "Example Notification",
      "This is an example toast notification!",
    );
    let most = h.integer(h.clamp(hostLib.integer(this.host, "max"), 1, 5));
    let now = hostLib.now_ms();
    this.stack.$push(now, shown, "", "", most);
    this.stack.$draw(now, KEEP_MS);
  }
  $activate(_ctx, _activation) {
    try {
      this.host.load(manifest);
      this.notify_for = channelsLib.ids(this.host.string("channels"));
      settingsLib.migrate(this.host, "ignored", "ignored_users", (old) => {
        try {
          let people = h.collect(
            h.map(h.iter(ids(h.requireValue(h.as_str(old)))), (id) => ({ id: id, name: "" })),
          );
          return { allow: false, people: people };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.ignored.$load(this.host);
      this.$ask_friends();
      {
        let answer = this.host.ask("app.locale", {}, "locale");
        if (answer != null) {
          this.$reply("locale", answer);
        }
      }
      this.$page();
      return undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    let friends_changed = h.any(h.iter(answers.settings), (key) => h.equal(key, "friends"));
    let redraw = false;
    for (const item24 of h.items(answers.replies)) {
      let tag = item24[0];
      let answer = item24[1];
      if (this.ignored.$answered(tag, answer)) {
        redraw = true;
      } else {
        this.$reply(tag, answer);
      }
    }
    if (redraw && !touched) {
      this.$page();
    }

    if (touched) {
      this.notify_for = channelsLib.ids(this.host.string("channels"));
      if (friends_changed) {
        this.$ask_friends();
      }

      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      const value25 = event;
      if (value25?.kind === "room_selected") {
        this.open = event.room ?? "";
      } else if (value25?.kind === "message_create") {
        let value26;
        let message;
        if (((value26 = h.message(event)), value26 != null) && ((message = value26), true)) {
          this.$arrived(message);
        }
      } else if (true && (() => h.equal(h.to_string(event.kind), "app_focus"))()) {
        this.focused = h.as_bool(event.payload?.["focused"]) ?? true;
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value27 = input;
    if (
      value27?.kind === "widget" &&
      (() => {
        let slot = value27.slot;
        let id = value27.id;
        let value = value27.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value27.slot;
      let id = value27.id;
      let value = value27.value;
      {
        const value28 = h.as_str(id);
        if (value28 === "#opened") {
          this.ignored.$refresh(this.host);
          this.channels.$refresh(this.host);
          this.$ask_friends();
          this.$page();
        } else if (value28 === "example") {
          this.$example();
        } else if (
          true &&
          (() => this.ignored.$input(this.host, id, value) || this.ignored.$take_redraw())()
        ) {
          this.$page();
        } else {
          let taken = h.clone(this.notify_for);
          {
            let changed = this.channels.$input("channels", id, value, taken);
            if (changed != null) {
              channelsLib.store(this.host, "channels", changed);
              this.notify_for = changed;
              this.$page();
            } else {
              if (this.channels.$take_redraw()) {
                this.$page();
              }
            }
          }
        }
      }
    } else if (value27?.kind === "widget") {
      let id = value27.id;

      this.stack.$open(id);
    } else if (value27?.kind === "dismissed") {
      this.stack.$clear();
    } else {
    }
  }
}
const plugin = Toasts.default_();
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
