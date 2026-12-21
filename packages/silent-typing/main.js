import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const BEFORE = [["Hiding my typing", ["hide"]]];
export const AFTER = [
  ["Exceptions", ["after_servers", "after_dms", "in_voice"]],
  ["The button and the menu", ["show_button", "click", "composer_menu", "toast"]],
];
export function server_of(room) {
  return h.filter(
    h.map(textLib.room_parts(room), (arg1) => {
      let server = arg1[0];
      return server;
    }),
    (server) => !h.equal(server, "@me"),
  );
}
export function listed(scope, room) {
  if (h.any(h.iter(scope.channels), (channel) => h.equal(channel.id, room))) {
    return "Channel";
  } else {
    if (
      h.is_some_and(server_of(room), (server) =>
        h.any(h.iter(scope.servers), (listed2) => h.equal(listed2.id, server)),
      )
    ) {
      return "Server";
    } else {
      return "No";
    }
  }
}
export function decide(rules, room) {
  if (!rules.hide) {
    return Object.assign(new Verdict(), { hidden: false, why: "Off" });
  }

  if (rules.in_voice && h.equal(rules.voice_room, room)) {
    return Object.assign(new Verdict(), { hidden: false, why: "Voice" });
  }

  let window3;
  if (textLib.is_dm(room)) {
    window3 = rules.after_dms;
  } else {
    window3 = rules.after_servers;
  }

  if (
    window3 > 0 &&
    h.is_some_and(rules.last_sent, (sent) => rules.now < h.saturating_add(sent, window3 * 1000))
  ) {
    return Object.assign(new Verdict(), { hidden: false, why: "Recent" });
  }

  return Object.assign(new Verdict(), {
    hidden: rules.scope.$covers(room),
    why: { variant: "List", data: listed(rules.scope, room) },
  });
}
export function tooltip(verdict) {
  let place = (listed4) => {
    const value5 = listed4;
    if (value5 === "Channel") {
      return "this channel";
    } else if (value5 === "Server") {
      return "this server";
    } else if (value5 === "No") {
      return "everywhere else";
    }
  };
  {
    const value6 = verdict.why;
    if (value6 === "Off") {
      return "Typing visible (hiding is off)";
    } else if (value6 === "Voice") {
      return "Typing visible: you are in this call";
    } else if (value6 === "Recent") {
      return "Typing visible for a moment: you just sent a message";
    } else if (
      value6?.variant === "List" &&
      (() => {
        let listed7 = value6.data;
        return verdict.hidden;
      })()
    ) {
      let listed7 = value6.data;
      return `Typing hidden (${(() => {
        if (h.equal(listed7, "No")) {
          return "here";
        } else {
          return place(listed7);
        }
      })()})`;
    } else if (value6?.variant === "List") {
      let listed8 = value6.data;
      return `Typing visible (${place(listed8)})`;
    }
  }
}
export class Verdict {
  hidden = false;
  why = "Off";
}
export class Rules {
  hide = false;
  scope = new scopeLib.Scope();
  in_voice = false;
  voice_room = undefined;
  after_servers = 0;
  after_dms = 0;
  last_sent = undefined;
  now = 0;
}
export class Typing {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  room = "";
  room_name = "";
  voice_room = undefined;
  sent = Object.create(null);
  unstamped = [];
  clock = new hostLib.Clock();
  $verdict(room, now) {
    let rules = Object.assign(new Rules(), {
      hide: this.host.boolean("hide"),
      scope: this.picker.scope,
      in_voice: this.host.boolean("in_voice"),
      voice_room: this.voice_room,
      after_servers: h.integer(Math.max(hostLib.integer(this.host, "after_servers"), 0)),
      after_dms: h.integer(Math.max(hostLib.integer(this.host, "after_dms"), 0)),
      last_sent: h.get(this.sent, room),
      now: now,
    });
    return decide(rules, room);
  }
  $save() {
    let scope = h.clone(this.picker.scope);
    hostLib.put(this.host, this.picker.$name(), scope);
  }
  $window_ms(room) {
    let seconds9;
    if (textLib.is_dm(room)) {
      seconds9 = hostLib.integer(this.host, "after_dms");
    } else {
      seconds9 = hostLib.integer(this.host, "after_servers");
    }

    return h.integer(Math.max(seconds9, 0)) * 1000;
  }
  $arm_window(now) {
    let next = h.min(
      h.filter(
        h.map(h.iter(this.sent), (arg10) => {
          let room = arg10[0];
          let at = arg10[1];
          return h.saturating_add(at, this.$window_ms(room));
        }),
        (end) => end > now,
      ),
    );
    {
      let end = next;
      if (end != null) {
        h.timers_after(end - now + 25, "window");
      }
    }
  }
  $draw() {
    if (!this.host.boolean("show_button") || h.is_empty(this.room)) {
      uiLib.clear_slot("composer");
      return;
    }

    let verdict = this.$verdict(this.room, this.clock.$read());
    let button12;
    if (verdict.hidden) {
      let struck = uiLib.icon_button("toggle", "pencil-off", tooltip(verdict));
      struck["tone"] = "danger";
      struck["selected"] = true;
      button12 = struck;
    } else {
      button12 = uiLib.icon_button("toggle", "pencil", tooltip(verdict));
    }

    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button12])]));
  }
  $say(words, icon) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(words, icon);
    }
  }
  $called(room) {
    let name13;
    if (h.equal(room, this.room) && !h.is_empty(this.room_name)) {
      name13 = h.clone(this.room_name);
    } else {
      const value14 = this.picker.$candidate("channels", room);
      if (value14 != null) {
        let named = value14;
        name13 = h.split(named.name, " \u{b7} ").next() ?? "";
      } else if (value14 == null) {
        return "this conversation";
      }
    }

    if (textLib.is_dm(room) || h.starts_with(name13, "#")) {
      return name13;
    } else {
      return `#${name13}`;
    }
  }
  $flip_global() {
    let hide = !this.host.boolean("hide");
    this.host.set("hide", hide);
    if (hide) {
      return "Your typing is hidden";
    } else {
      return "Your typing is shown everywhere";
    }
  }
  $flip_channel(room) {
    let here = this.$called(room);
    {
      const value15 = listed(this.picker.scope, room);
      if (value15 === "Server") {
        return "Its server is on the list: change it from the server instead.";
      } else if (value15 === "Channel") {
        h.retain(this.picker.scope.channels, (channel) => !h.equal(channel.id, room));
      } else if (value15 === "No") {
        let named = h.otherwise(this.picker.$candidate("channels", room), () => ({
          id: room,
          name: h.clone(here),
          icon: "",
        }));
        this.picker.scope.channels = h.append(this.picker.scope.channels, named);
      }
    }
    this.$save();
    return this.$report(room, here);
  }
  $flip_server(room) {
    let value16 = h.map(server_of(room), h.to_owned);
    if (!(value16 != null)) {
      return "Direct messages have no server.";
    }
    let server = value16;
    let name = h.otherwise(h.clone(h.get(this.picker.server_names, server)), () => "this server");
    if (h.any(h.iter(this.picker.scope.servers), (listed17) => h.equal(listed17.id, server))) {
      h.retain(this.picker.scope.servers, (listed18) => !h.equal(listed18.id, server));
    } else {
      let icon = h.clone(h.get(this.picker.server_icons, server)) ?? "";
      this.picker.scope.servers = h.append(this.picker.scope.servers, {
        id: server,
        name: h.clone(name),
        icon: icon,
      });
    }

    this.$save();
    return this.$report(room, name);
  }
  $report(room, place) {
    let verdict = this.$verdict(room, 0);
    let hidden = this.picker.scope.$covers(room);
    let words19;
    if (hidden) {
      words19 = "hidden";
    } else {
      words19 = "shown";
    }

    if (h.equal(verdict.why, "Off")) {
      return `Your typing will be ${words19} in ${place}, once hiding is on`;
    }

    return `Your typing is ${words19} in ${place}`;
  }
  $flip(kind, room) {
    const value20 = kind;
    if (value20 === "global") {
      return this.$flip_global();
    } else if (value20 === "server") {
      return this.$flip_server(room);
    } else {
      return this.$flip_channel(room);
    }
  }
  $act(kind, room) {
    let words = this.$flip(kind, room);
    this.$say(
      words,
      (() => {
        if (h.equal(kind, "global")) {
          return "pencil-off";
        } else {
          return "pencil";
        }
      })(),
    );
    indexLib.redecorate();
    this.$page();
    this.$draw();
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast stops saying that you're typing, in the places below. Nothing else about your messages changes.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(BEFORE));
    rows = h.append(rows, uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.$rows("Hidden everywhere except what you list, or only in what you list."),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
          uiLib.secondary("reset", "Clear the list"),
        ]),
      ]),
    );
    rows = h.extended(rows, formLib.sections(AFTER));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  static labels() {
    return {
      mode: "Hide my typing",
      except: scopeLib.EXCEPT,
      only: scopeLib.ONLY,
      servers: "Servers",
      channels: "Channels, DMs and people",
      empty_except: "None yet, so your typing is hidden everywhere.",
      empty_only: "None yet, so your typing shows everywhere.",
    };
  }
  $run(command) {
    let room = h.otherwise(h.clone(command.room), () => h.clone(this.room));
    if (h.equal(command.name, "silenttype")) {
      let hide = command.options["value"] ?? !this.host.boolean("hide");
      this.host.set("hide", hide);
      this.$draw();
      return {
        notice: {
          text: (() => {
            if (hide) {
              return "Silent typing enabled!";
            } else {
              return "Silent typing disabled!";
            }
          })(),
        },
      };
    }

    let said = [];
    {
      let kind = command.options["toggle"];
      if (kind != null) {
        said = h.append(said, this.$flip(kind, room));
      }
    }
    {
      let by_default = command.options["hidden_by_default"];
      if (by_default != null) {
        this.picker.scope.allow = !by_default;
        this.$save();
        said = h.append(
          said,
          (() => {
            if (by_default) {
              return "Your typing is hidden everywhere except the list";
            } else {
              return "Your typing is hidden only where the list says";
            }
          })(),
        );
      }
    }
    {
      let value23;
      let button;
      if (((value23 = command.options["button"]), value23 != null) && ((button = value23), true)) {
        this.host.set("show_button", button);
        said = h.append(
          said,
          (() => {
            if (button) {
              return "The button is shown";
            } else {
              return "The button is hidden";
            }
          })(),
        );
      }
    }
    {
      let value24;
      let menu;
      if (((value24 = command.options["menu"]), value24 != null) && ((menu = value24), true)) {
        this.host.set("composer_menu", menu);
        said = h.append(
          said,
          (() => {
            if (menu) {
              return "The composer's menu rows are shown";
            } else {
              return "The composer's menu rows are hidden";
            }
          })(),
        );
      }
    }
    if (h.is_empty(said)) {
      let verdict = this.$verdict(room, this.clock.$read());
      said = h.append(said, tooltip(verdict));
    }

    this.$page();
    this.$draw();
    return { notice: { text: said.join(". ") } };
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.picker = scopeLib.Picker.default_().$labels(Typing.labels());
    this.picker.$load(this.host);
    this.$refresh_page();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    this.clock.$read();
    let redraw = false;
    for (const item25 of h.items(answers.replies)) {
      let tag = item25[0];
      let answer = item25[1];
      if (this.picker.$answered(tag, answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.$page();
      this.$draw();
    }

    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    this.clock.$see(event.at);
    {
      const value26 = event;
      if (value26?.kind === "room_selected") {
        this.clock.$read();
        this.room = event.room ?? "";
        let payload = event.payload;
        this.room_name = h.as_str(payload?.["name"]) ?? h.as_str(payload?.["room_name"]) ?? "";
        this.$draw();
      } else if (
        value26?.kind != null &&
        (() => {
          let envelope = value26;
          return h.equal(h.to_string(envelope.kind), "voice_state");
        })()
      ) {
        let envelope = value26;

        this.voice_room = h.map(h.as_str(envelope.payload?.["room"]), h.to_owned);
        if (this.host.boolean("in_voice")) {
          this.$draw();
        }
      } else {
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    const value27 = hook.hook;
    if (value27 === "typing_pre_send") {
      let value28 = hook.subject.typing;
      if (!(value28 != null)) {
        return "unchanged";
      }
      let typing = value28;
      let now29;
      if (h.contains_key(this.sent, typing.room)) {
        now29 = this.clock.$last();
      } else {
        now29 = 0;
      }

      if (this.$verdict(typing.room, now29).hidden) {
        return { block: { reason: "Hiding that you are typing" } };
      }

      return "unchanged";
    } else if (value27 === "message_pre_send") {
      {
        let value30;
        let draft;
        if (((value30 = hook.subject.draft), value30 != null) && ((draft = value30), true)) {
          let window31;
          if (textLib.is_dm(draft.room)) {
            window31 = hostLib.integer(this.host, "after_dms");
          } else {
            window31 = hostLib.integer(this.host, "after_servers");
          }

          if (window31 > 0) {
            h.insert(this.sent, h.clone(draft.room), this.clock.$last());
            this.unstamped = h.append(this.unstamped, h.clone(draft.room));
            h.timers_after(50, "stamp");
          }
        }
      }
      return "unchanged";
    } else {
      return "unchanged";
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "stamp")) {
      let now = this.clock.$read();
      for (const item32 of h.items(h.take(this.unstamped, (next) => (this.unstamped = next)))) {
        let room = item32;
        {
          let at = h.get_mut(this.sent, room);
          if (at != null) {
            this.sent[room] = now;
          }
        }
      }
      this.$arm_window(now);
      this.$draw();
    } else {
      if (h.equal(tag, "window")) {
        let now = this.clock.$read();
        h.retain(this.sent, (arg34, at) => now < h.saturating_add(at, 3_600_000));
        this.$arm_window(now);
        this.$draw();
      }
    }

    return undefined;
  }
  $command(_ctx, command) {
    return this.$run(command);
  }
  $input(_ctx, input) {
    const value35 = input;
    if (value35?.kind === "widget") {
      let slot = value35.slot;
      let id = value35.id;
      let value = value35.value;
      let subject = value35.subject;
      {
        const value36 = h.as_str(slot);
        if (value36 === "composer" && (() => h.equal(id, "toggle"))()) {
          let kind = this.host.string("click");
          let room37;
          if (h.is_empty(subject)) {
            room37 = h.clone(this.room);
          } else {
            room37 = subject;
          }

          this.$act(kind, room37);
        } else if (value36 === "settings.page") {
          if (h.equal(id, "#opened")) {
            this.$refresh_page();
          } else {
            if (h.equal(id, "reset")) {
              this.picker.scope.servers = h.clear(this.picker.scope.servers);
              this.picker.scope.channels = h.clear(this.picker.scope.channels);
              this.$save();
              this.$page();
              this.$draw();
            } else {
              if (this.picker.$input(this.host, id, value)) {
                this.$page();
                this.$draw();
              } else {
                if (this.picker.$take_redraw()) {
                  this.$page();
                }
              }
            }
          }
        } else {
        }
      }
    } else if (value35?.kind === "menu") {
      let action = value35.action;
      let target = value35.target;
      {
        let room38;
        if (h.is_empty(target)) {
          room38 = h.clone(this.room);
        } else {
          room38 = h.clone(target);
        }

        {
          const value39 = h.as_str(action);
          if (value39 === "global") {
            this.$act("global", room38);
          } else if (value39 === "composer_channel" || value39 === "channel") {
            this.$act("channel", room38);
          } else if (value39 === "composer_server") {
            this.$act("server", room38);
          } else if (value39 === "server") {
            this.$act_server_id(target);
          } else {
          }
        }
      }
    } else if (value35?.kind === "keybind") {
      let action = value35.action;
      {
        const value40 = h.as_str(action);
        if (value40 === "toggle") {
          this.$act("global", h.clone(this.room));
        } else if (value40 === "toggle_channel") {
          this.$act("channel", h.clone(this.room));
        } else if (value40 === "toggle_server") {
          this.$act("server", h.clone(this.room));
        } else {
        }
      }
    } else {
    }
  }
  $act_server_id(server) {
    this.$act("server", `discord:${server}:0`);
  }
}
const plugin = new Typing();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  command(command) {
    return plugin.$command({}, command);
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
