import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const BEFORE = [
  [
    "Private notifications",
    ["enabled", "level", "when", "sharing_level", "also_camera", "hide_avatar", "other_plugins"],
  ],
];
export const WORDS = [
  [
    "What they say instead",
    ["title_text", "body_text", "title_sender", "body_sender", "title_place", "body_place"],
  ],
];
export const AFTER = [["The button, the menus and the toast", ["show_button", "menus", "toast"]]];
export const LEVELS = ["Show", "Text", "Sender", "Place", "None"];
export function server_of(room) {
  return h.filter(
    h.map(textLib.room_parts(room), (arg1) => {
      let server = arg1[0];
      return server;
    }),
    (server) => !h.equal(server, "@me"),
  );
}
export function place_of(title, sender) {
  if (h.is_empty(sender)) {
    return "";
  }

  return (h.and_then(h.strip_prefix(title, sender), (rest) => h.strip_prefix(rest, " in ")) ?? "").trim();
}
export function fill(template, title, sender, place) {
  let out = "";
  let rest = template;
  {
    let value2;
    let at;
    while (((value2 = h.find(rest, "{")), value2 != null) && ((at = value2), true)) {
      out += rest.slice(0, at);
      let tail = rest.slice(at, undefined);
      let value3 = (() => {
        if (h.starts_with(tail, "{title}")) {
          return [title, 7];
        } else {
          if (h.starts_with(tail, "{sender}")) {
            return [sender, 8];
          } else {
            if (h.starts_with(tail, "{place}")) {
              return [place, 7];
            } else {
              return [undefined, 1];
            }
          }
        }
      })();
      let value = value3[0];
      let len = value3[1];
      {
        const value4 = value;
        if (value4 != null) {
          let value5 = value4;

          if (h.is_empty(value5) && h.starts_with(tail, "{place}")) {
            for (const item6 of h.items([" in ", " from ", " at ", " of "])) {
              let joiner = item6;
              if (h.ends_with(out, joiner)) {
                out = out.slice(0, -joiner.length);
                break;
              }
            }
          }

          out += value5;
        } else if (value4 == null) {
          out = h.append(out, "{");
        }
      }
      rest = rest.slice(at + len, undefined);
    }
  }
  out += rest;
  return out.trim();
}
export function rewritten(level, words, title, sender, place) {
  if (
    (() => {
      const value7 = level;
      if (value7 === "Show" || value7 === "None") {
        return true;
      } else {
        return false;
      }
    })()
  ) {
    return undefined;
  }

  return [fill(words.title, title, sender, place), fill(words.body, title, sender, place)];
}
export function drops_avatar(level, hide_avatar) {
  return hide_avatar && LEVELS.indexOf(level) >= 2;
}
export function default_words(level) {
  const value8 = level;
  if (value8 === "Text") {
    return Object.assign(new Words(), { title: "{title}", body: "New message from {sender}" });
  } else if (value8 === "Sender") {
    return Object.assign(new Words(), { title: "New message in {place}", body: "Open Yapfast to read it" });
  } else {
    return Object.assign(new Words(), { title: "New message", body: "Open Yapfast to read it" });
  }
}
export function decide(rules, own) {
  if (!rules.enabled || (rules.only_sharing && !rules.sharing)) {
    return undefined;
  }

  let level9;
  {
    const value10 = own;
    if (value10 != null) {
      let level = value10;
      level9 = level;
    } else if (value10 == null) {
      const value11 = h.filter(rules.sharing_level, (arg12) => rules.sharing);
      if (value11 != null) {
        let shared = value11;
        level9 = Math.max(rules.level, shared);
      } else if (value11 == null) {
        level9 = rules.level;
      }
    }
  }
  return !h.equal(level9, "Show") ? level9 : undefined;
}
export class Words {
  title = "";
  body = "";
}
export class Rules {
  enabled = false;
  level = "Show";
  only_sharing = false;
  sharing_level = undefined;
  sharing = false;
}
export class Private {
  host = new hostLib.Host();
  lists = [];
  view = 0;
  room = "";
  streaming = false;
  video = false;
  said = [];
  $sharing() {
    return this.streaming || (this.host.boolean("also_camera") && this.video);
  }
  $rules() {
    return Object.assign(new Rules(), {
      enabled: this.host.boolean("enabled"),
      level: Level.parse(this.host.string("level")) ?? "Text",
      only_sharing: h.equal(this.host.string("when"), "sharing"),
      sharing_level: Level.parse(this.host.string("sharing_level")),
      sharing: this.$sharing(),
    });
  }
  $own_level(room) {
    try {
      let server = server_of(room);
      let by_room = h.find(h.zip(h.iter(LEVELS), this.lists), (arg13) => {
        let list = arg13[1];
        return h.any(h.iter(list.scope.channels), (channel) => h.equal(channel.id, room));
      });
      {
        let value14;
        let level;
        if (((value14 = by_room), value14 != null) && ((level = value14[0]), true)) {
          return level;
        }
      }
      let server15 = h.requireValue(server);
      return h.map(
        h.find(h.zip(h.iter(LEVELS), this.lists), (arg17) => {
          let list = arg17[1];
          return h.any(h.iter(list.scope.servers), (listed) => h.equal(listed.id, server15));
        }),
        (arg16) => {
          let level = arg16[0];
          return level;
        },
      );
    } catch (error) {
      return h.propagate(error);
    }
  }
  $words(level) {
    let value19 = (() => {
      const value18 = level;
      if (value18 === "Text") {
        return ["title_text", "body_text"];
      } else if (value18 === "Sender") {
        return ["title_sender", "body_sender"];
      } else {
        return ["title_place", "body_place"];
      }
    })();
    let title = value19[0];
    let body = value19[1];
    return Object.assign(new Words(), { title: this.host.string(title), body: this.host.string(body) });
  }
  $answer(n) {
    try {
      let level = h.requireValue(decide(this.$rules(), this.$own_level(n.room)));
      if (h.equal(level, "None")) {
        if (this.host.boolean("toast")) {
          this.said = h.append(this.said, `Held back a notification from ${n.author_name}`);
        }

        return Object.assign(h.clone(n), { show: false });
      }

      let place = place_of(n.title, n.author_name);
      let value20 = h.requireValue(rewritten(level, this.$words(level), n.title, n.author_name, place));
      let title = value20[0];
      let body = value20[1];
      if (this.host.boolean("toast")) {
        this.said = h.append(
          this.said,
          `Hid ${Level.prototype.$what.call(level)} a notification from ${n.author_name}`,
        );
      }

      let avatar = n.avatar && !drops_avatar(level, this.host.boolean("hide_avatar"));
      return Object.assign(h.clone(n), { title: title, body: body, avatar: avatar });
    } catch (error) {
      return h.propagate(error);
    }
  }
  $answer_toast(t) {
    try {
      if (!this.host.boolean("other_plugins")) {
        return undefined;
      }

      let own = !h.is_empty(t.room) ? (() => this.$own_level(t.room))() : undefined;
      let level = h.requireValue(decide(this.$rules(), own));
      let poster = h.rsplit(t.plugin, ".").next() ?? t.plugin;
      if (h.equal(level, "None")) {
        if (this.host.boolean("toast")) {
          this.said = h.append(this.said, `Held back a toast from ${poster}`);
        }

        return Object.assign(h.clone(t), { show: false });
      }

      let value21 = h.requireValue(rewritten(level, this.$words(level), t.title, t.title, t.from));
      let title = value21[0];
      let text = value21[1];
      if (this.host.boolean("toast")) {
        this.said = h.append(this.said, `Hid ${Level.prototype.$what.call(level)} a toast from ${poster}`);
      }

      let changed = Object.assign(h.clone(t), { text: text });
      if (LEVELS.indexOf(level) >= 2) {
        changed.title = title;
        if (drops_avatar(level, this.host.boolean("hide_avatar"))) {
          changed.avatar = "";
        }
      }

      if (LEVELS.indexOf(level) >= 3) {
        changed.from = "";
      }

      return changed;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $picker(level) {
    let at = h.position(h.iter(LEVELS), (l) => h.equal(l, level)) ?? 0;
    return this.lists[at];
  }
  static labels(_level) {
    return Object.assign(scopeLib.Labels.default_(), {
      servers: "Servers",
      channels: "Channels, DMs and people",
      empty_except: "None yet.",
      empty_only: "None yet.",
    });
  }
  $new_lists() {
    this.lists = h.collect(
      h.map(h.iter(LEVELS), (level) => {
        let picker = scopeLib.Picker.named(Level.prototype.$list.call(level))
          .$labels(Private.labels(level))
          .$fixed(true);
        picker.$load(this.host);
        return picker;
      }),
    );
  }
  $save(level) {
    let picker = this.$picker(level);
    let value22 = [picker.$name(), h.clone(picker.scope)];
    let name = value22[0];
    let scope = value22[1];
    hostLib.put(this.host, name, scope);
  }
  $only_here(keep) {
    let value23 = (() => {
      let list = this.$picker(keep);
      return [
        h.collect(h.map(h.iter(list.scope.servers), (n) => h.clone(n.id))),
        h.collect(h.map(h.iter(list.scope.channels), (n) => h.clone(n.id))),
      ];
    })();
    let servers = value23[0];
    let channels = value23[1];
    for (const item24 of h.items(h.filter(h.iter(LEVELS), (level) => !h.equal(level, keep)))) {
      let level = item24;
      let list = this.$picker(level);
      let before = [h.len(list.scope.servers), h.len(list.scope.channels)];
      h.retain(list.scope.servers, (n) => !h.contains(servers, n.id));
      h.retain(list.scope.channels, (n) => !h.contains(channels, n.id));
      if (!h.equal(before, [h.len(list.scope.servers), h.len(list.scope.channels)])) {
        this.$save(level);
      }
    }
  }
  $named(kind, id, fallback) {
    for (const item25 of h.items(this.lists)) {
      let list = item25;
      {
        let named = list.$candidate(kind, id);
        if (named != null) {
          return named;
        }
      }
    }
    let name27;
    if (h.equal(kind, "servers")) {
      name27 = h.find_map(h.iter(this.lists), (l) => h.clone(h.get(l.server_names, id)));
    } else {
      name27 = undefined;
    }

    let icon28;
    if (h.equal(kind, "servers")) {
      icon28 = h.find_map(h.iter(this.lists), (l) => h.clone(h.get(l.server_icons, id))) ?? "";
    } else {
      icon28 = "";
    }

    return { id: id, name: h.otherwise(name27, () => fallback), icon: icon28 };
  }
  $cycle(kind, id) {
    let listed = (level, this_) => {
      let list = this_.lists[h.position(h.iter(LEVELS), (l) => h.equal(l, level)) ?? 0];
      let entries29;
      if (h.equal(kind, "servers")) {
        entries29 = list.scope.servers;
      } else {
        entries29 = list.scope.channels;
      }

      return h.any(h.iter(entries29), (n) => h.equal(n.id, id));
    };
    let now = h.find(h.iter(LEVELS), (level) => listed(level, this));
    let next30;
    {
      const value31 = now;
      if (value31 == null) {
        next30 = "Show";
      } else if (value31 != null) {
        let level = value31;
        next30 = h.find(h.iter(LEVELS), (next) => {
          return LEVELS.indexOf(next) > LEVELS.indexOf(level);
        });
      }
    }
    let fallback32;
    if (h.equal(kind, "servers")) {
      fallback32 = "this server";
    } else {
      fallback32 = "this conversation";
    }

    let named = this.$named(kind, id, fallback32);
    let name = h.clone(named.name);
    {
      let level = now;
      if (level != null) {
        let list = this.$picker(level);
        if (h.equal(kind, "servers")) {
          h.retain(list.scope.servers, (n) => !h.equal(n.id, id));
        } else {
          h.retain(list.scope.channels, (n) => !h.equal(n.id, id));
        }

        this.$save(level);
      }
    }
    {
      const value34 = next30;
      if (value34 != null) {
        let level = value34;
        {
          let list = this.$picker(level);
          if (h.equal(kind, "servers")) {
            list.scope.servers = h.append(list.scope.servers, named);
          } else {
            list.scope.channels = h.append(list.scope.channels, named);
          }

          this.$save(level);
          return `Notifications from ${name} will ${Level.prototype.$says.call(level)}`;
        }
      } else if (value34 == null) {
        return `Notifications from ${name} use the level in settings again`;
      }
    }
  }
  $say(words, icon) {
    uiLib.toast_icon(words, icon);
  }
  $effective() {
    return decide(this.$rules(), undefined);
  }
  $draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }

    let rules = this.$rules();
    let effective = this.$effective();
    let words35;
    if (!rules.enabled) {
      words35 = "Notifications show everything (private notifications are off)";
    } else {
      if (rules.only_sharing && !rules.sharing) {
        words35 = "Notifications show everything until you share your screen";
      } else {
        words35 = `Notifications will ${Level.prototype.$says.call(effective ?? "Show")}`;
      }
    }

    let button = uiLib.icon_button("toggle", "shield", words35);
    if (effective == null) {
      button["tone"] = "danger";
      button["selected"] = true;
    }

    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast asks this plugin before it shows a notification about a message. It changes the words the notification shows; the message itself is never touched, and clicking a notification opens the same conversation.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(BEFORE));
    rows = h.extended(rows, formLib.sections(WORDS));
    rows = h.append(rows, uiLib.row([uiLib.caption("Preview")]));
    for (const item36 of h.items(["Text", "Sender", "Place"])) {
      let level = item36;
      let words = this.$words(level);
      {
        let value37;
        let title;
        let body;
        if (
          ((value37 = rewritten(level, words, "Bob in #general (Friends)", "Bob", "#general (Friends)")),
          value37 != null) &&
          ((title = value37[0]), true) &&
          ((body = value37[1]), true)
        ) {
          rows = h.append(rows, uiLib.row([uiLib.list_row("", title, body, false, [])]));
        }
      }
    }
    rows = h.append(rows, uiLib.row([uiLib.divider()]));
    rows = h.append(rows, uiLib.row([uiLib.caption("Places with their own level")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "A server, channel or DM below uses its level whatever the level above says. A channel's own level beats its server's. \"When it hides\" still applies.",
        ),
      ]),
    );
    let names = h.collect(h.map(h.iter(LEVELS), (level) => Level.prototype.$short.call(level)));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Show",
          "Pick the level whose list you want to edit.",
          uiLib.segmented("ov.view", names, Level.prototype.$short.call(LEVELS[this.view])),
        ),
      ]),
    );
    for (const item38 of h.items(h.enumerate(h.iter(LEVELS)))) {
      let at = item38[0];
      let level = item38[1];
      if (!h.equal(at, this.view)) {
        let list = this.lists[at];
        let value39 = [h.len(list.scope.servers), h.len(list.scope.channels)];
        let s = value39[0];
        let c = value39[1];
        if (s + c > 0) {
          let count = (n, one, many) => {
            if (h.equal(n, 1)) {
              return `1 ${one}`;
            } else {
              return `${n} ${many}`;
            }
          };
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.muted(
                `${Level.prototype.$short.call(level)}: ${count(s, "server", "servers")}, ${count(c, "channel or DM", "channels and DMs")}`,
              ),
            ]),
          );
        }
      }
    }
    let level = LEVELS[this.view];
    rows = h.extended(
      rows,
      this.lists[this.view].$rows(
        `Notifications from the places below will ${Level.prototype.$says.call(level)}.`,
      ),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off every list.", [
          uiLib.secondary("reset", "Clear the lists"),
        ]),
      ]),
    );
    rows = h.extended(rows, formLib.sections(AFTER));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    let view = this.view;
    let host = this.host;
    this.lists[view].$refresh(host);
    this.$page();
  }
  $run(command) {
    let said = [];
    {
      let value40;
      let value;
      if (((value40 = command.options["value"]), value40 != null) && ((value = value40), true)) {
        this.host.set("enabled", value);
        said = h.append(
          said,
          (() => {
            if (value) {
              return "Private notifications are on";
            } else {
              return "Private notifications are off";
            }
          })(),
        );
      }
    }
    {
      let value41;
      let level;
      if (
        ((value41 = h.and_then(command.options["level"], Level.parse)), value41 != null) &&
        ((level = value41), true)
      ) {
        this.host.set("level", Level.prototype.$key.call(level));
        said = h.append(said, `Notifications will ${Level.prototype.$says.call(level)}`);
      }
    }
    if (h.is_empty(said)) {
      let on = !this.host.boolean("enabled");
      this.host.set("enabled", on);
      said = h.append(
        said,
        (() => {
          if (on) {
            return "Private notifications are on";
          } else {
            return "Private notifications are off";
          }
        })(),
      );
    }

    this.$page();
    this.$draw();
    return { notice: { text: said.join(". ") } };
  }
  $toggle() {
    let on = !this.host.boolean("enabled");
    this.host.set("enabled", on);
    this.$say(
      (() => {
        if (on) {
          return "Private notifications are on";
        } else {
          return "Private notifications are off";
        }
      })(),
      "bell-off",
    );
    this.$page();
    this.$draw();
  }
  $voice(state) {
    this.streaming = h.as_bool(state?.["streaming"]) ?? false;
    this.video = h.as_bool(state?.["video"]) ?? false;
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$new_lists();
    {
      let value42;
      let state;
      if (
        ((value42 = this.host.ask("voice.state", {}, "voice")), value42 != null && h.has(value42, "ok")) &&
        ((state = value42.ok), true)
      ) {
        this.$voice(state);
      }
    }
    this.$refresh_page();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item43 of h.items(answers.replies)) {
      let tag = item43[0];
      let answer = item43[1];
      if (h.equal(tag, "voice")) {
        {
          let value44;
          let state;
          if (((value44 = answer), h.has(value44, "ok")) && ((state = value44.ok), true)) {
            this.$voice(state);
            redraw = true;
          }
        }
        continue;
      }

      for (const item45 of h.items(this.lists)) {
        let list = item45;
        if (list.$answered(tag, answer)) {
          redraw = true;
        }
      }
    }
    if (answers.touched()) {
      this.$page();
      this.$draw();
    } else {
      if (redraw) {
        this.$page();
        this.$draw();
      }
    }
  }
  $event(_ctx, event) {
    {
      const value46 = event;
      if (value46?.kind === "room_selected") {
        this.room = event.room ?? "";
      } else if (
        value46?.kind != null &&
        (() => {
          let envelope = value46;
          return h.equal(h.to_string(envelope.kind), "voice_state");
        })()
      ) {
        let envelope = value46;
        {
          let before = this.$sharing();
          let payload = h.clone(envelope.payload);
          this.$voice(payload);
          if (!h.equal(before, this.$sharing())) {
            this.$draw();
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let outcome47;
    {
      const value48 = hook.hook;
      if (value48 === "notification_pre_show") {
        outcome47 = h.map(
          h.and_then(hook.subject.notification, (n) => this.$answer(n)),
          (notification) => ({ changed: { notification } }),
        );
      } else if (value48 === "toast_pre_show") {
        outcome47 = h.map(
          h.and_then(hook.subject.toast, (t) => this.$answer_toast(t)),
          (toast) => ({ changed: { toast } }),
        );
      } else {
        outcome47 = undefined;
      }
    }
    if (!h.is_empty(this.said)) {
      h.timers_after(20, "said");
    }

    return h.otherwise(outcome47, () => "unchanged");
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "said")) {
      for (const item49 of h.items(h.take(this.said, (next) => (this.said = next)))) {
        let words = item49;
        uiLib.toast_icon(words, "bell-off");
      }
    }

    return undefined;
  }
  $command(_ctx, command) {
    return this.$run(command);
  }
  $input(_ctx, input) {
    const value50 = input;
    if (value50?.kind === "widget") {
      let slot = value50.slot;
      let id = value50.id;
      let value = value50.value;
      {
        const value51 = h.as_str(slot);
        if (value51 === "composer" && (() => h.equal(id, "toggle"))()) {
          this.$toggle();
        } else if (value51 === "settings.page") {
          if (h.equal(id, "#opened")) {
            this.$refresh_page();
          } else {
            if (h.equal(id, "ov.view")) {
              let value52;
              let at;
              if (
                ((value52 = h.position(h.iter(LEVELS), (level) =>
                  h.equal(Level.prototype.$short.call(level), value),
                )),
                value52 != null) &&
                ((at = value52), true)
              ) {
                this.view = at;
                this.$refresh_page();
              }
            } else {
              if (h.equal(id, "reset")) {
                for (const item53 of h.items(LEVELS)) {
                  let level = item53;
                  let list = this.$picker(level);
                  list.scope.servers = h.clear(list.scope.servers);
                  list.scope.channels = h.clear(list.scope.channels);
                  this.$save(level);
                }
                this.$page();
              } else {
                let level = LEVELS[this.view];
                let value54 = [this.host, this.lists[this.view]];
                let host = value54[0];
                let list = value54[1];
                if (list.$input(host, id, value)) {
                  this.$only_here(level);
                  this.$page();
                } else {
                  if (this.lists[this.view].$take_redraw()) {
                    this.$page();
                  }
                }
              }
            }
          }
        } else {
        }
      }
    } else if (value50?.kind === "menu") {
      let action = value50.action;
      let target = value50.target;
      {
        const value55 = h.as_str(action);
        if (value55 === "toggle") {
          this.$toggle();
        } else if (value55 === "server") {
          let words = this.$cycle("servers", target);
          this.$say(words, "bell-off");
          this.$page();
        } else if (value55 === "room") {
          let id56;
          if (h.is_empty(target)) {
            id56 = h.clone(this.room);
          } else {
            id56 = target;
          }

          let words = this.$cycle("channels", id56);
          this.$say(words, "bell-off");
          this.$page();
        } else {
        }
      }
    } else if (
      value50?.kind === "keybind" &&
      (() => {
        let action = value50.action;
        return h.equal(action, "toggle");
      })()
    ) {
      let action = value50.action;
      this.$toggle();
    } else {
    }
  }
}
export class Level {
  static parse(text) {
    const value57 = text;
    if (value57 === "show" || value57 === "full") {
      return "Show";
    } else if (value57 === "text") {
      return "Text";
    } else if (value57 === "sender") {
      return "Sender";
    } else if (value57 === "place") {
      return "Place";
    } else if (value57 === "none") {
      return "None";
    } else {
      return undefined;
    }
  }
  $key() {
    const value58 = this;
    if (value58 === "Show") {
      return "show";
    } else if (value58 === "Text") {
      return "text";
    } else if (value58 === "Sender") {
      return "sender";
    } else if (value58 === "Place") {
      return "place";
    } else if (value58 === "None") {
      return "none";
    }
  }
  $short() {
    const value59 = this;
    if (value59 === "Show") {
      return "Show all";
    } else if (value59 === "Text") {
      return "Hide text";
    } else if (value59 === "Sender") {
      return "Hide sender";
    } else if (value59 === "Place") {
      return "Hide all";
    } else if (value59 === "None") {
      return "Don't show";
    }
  }
  $what() {
    const value60 = this;
    if (value60 === "Text") {
      return "the message of";
    } else if (value60 === "Sender") {
      return "the message and sender of";
    } else {
      return "everything about";
    }
  }
  $says() {
    const value61 = this;
    if (value61 === "Show") {
      return "show everything";
    } else if (value61 === "Text") {
      return "hide the message text";
    } else if (value61 === "Sender") {
      return "hide the text and who sent it";
    } else if (value61 === "Place") {
      return "hide everything, even the server and channel";
    } else if (value61 === "None") {
      return "not show the notification";
    }
  }
  $list() {
    return `ov_${Level.prototype.$key.call(this)}`;
  }
}
const plugin = new Private();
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
