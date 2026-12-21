import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as moderateLib from "../../kit/moderate";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
export function action_of(menu) {
  return (() => {
    const value1 = menu;
    if (value1 === "voice-tools-disconnect-all") {
      return ["disconnect", "Disconnected"];
    } else if (value1 === "voice-tools-mute-all") {
      return ["mute", "Muted"];
    } else if (value1 === "voice-tools-unmute-all") {
      return ["unmute", "Unmuted"];
    } else if (value1 === "voice-tools-deafen-all") {
      return ["deafen", "Deafened"];
    } else if (value1 === "voice-tools-undeafen-all") {
      return ["undeafen", "Undeafened"];
    } else {
      return undefined;
    }
  })();
}
export function bare(id) {
  return h.discord_person_id(id);
}
export function bare_room(room) {
  return h.rsplit(room, ":").next() ?? room;
}
export class VoiceChatUtilities {
  host = new hostLib.Host();
  queue = [];
  label = "";
  done = 0;
  failed = 0;
  last_error = "";
  waiting = false;
  moving = undefined;
  sent = 0;
  $me() {
    const value2 = requestLib.Request.new_("account.me", {}).$call();
    if (h.has(value2, "ok")) {
      let v = value2.ok;
      return h.map(h.as_str(v?.["id"]), (s) => bare(s)) ?? "";
    } else {
      return "";
    }
  }
  $people(room) {
    try {
      let value3 = requestLib.Request.new_("rooms.get", { room: room }).$call();
      if (!h.has(value3, "ok")) {
        return undefined;
      }
      let v = value3.ok;
      let server = h.requireValue(h.as_str(v?.["server"]));
      let me = this.$me();
      let people = h.collect(
        h.filter_map(h.iter(h.requireValue(h.as_array(v?.["voice"]))), (p) => {
          try {
            let id = bare(h.requireValue(h.as_str(p?.["id"])));
            return [h.clone(id), h.equal(id, me) || h.equal(h.as_bool(p?.["own"]), true)];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      return [server, people];
    } catch (error) {
      return h.propagate(error);
    }
  }
  $begin(room, action, label, to) {
    let value4 = this.$people(room);
    if (!(value4 != null)) {
      uiLib.toast_icon("Couldn't read who is in that channel", "close");
      return;
    }
    let server = value4[0];
    let people = value4[1];
    let with_me = this.host.boolean("include_self") || h.equal(action, "move");
    for (const item5 of h.items(people)) {
      let id = item5[0];
      let own = item5[1];
      if (own && !with_me) {
        continue;
      }

      h.push_back(this.queue, [h.clone(server), id, action, h.map(to, h.to_owned)]);
    }
    if (h.is_empty(this.queue)) {
      uiLib.toast_icon("There is nobody to do that to", "close");
      return;
    }

    this.label = label;
    this.done = 0;
    this.failed = 0;
    this.sent = 0;
    this.last_error = h.clear(this.last_error);
    this.$step();
  }
  $step() {
    let batch = h.integer(Math.max(Math.round(hostLib.number(this.host, "wait_after")), 1.0));
    let n = 0;
    while (n < batch) {
      let value6 = h.pop_front(this.queue);
      if (!(value6 != null)) {
        break;
      }
      let server = value6[0];
      let person = value6[1];
      let action = value6[2];
      let to = value6[3];
      let m7;
      {
        const value8 = action;
        if (value8 === "move") {
          m7 = moderateLib.move_to(server, person, to ?? "");
        } else if (value8 === "disconnect") {
          m7 = moderateLib.disconnect(server, person);
        } else if (value8 === "mute") {
          m7 = moderateLib.mute(server, person, true);
        } else if (value8 === "unmute") {
          m7 = moderateLib.mute(server, person, false);
        } else if (value8 === "deafen") {
          m7 = moderateLib.deafen(server, person, true);
        } else {
          m7 = moderateLib.deafen(server, person, false);
        }
      }
      this.sent += 1;
      {
        let answer = m7.$request().$ask(this.host, "mod");
        if (answer != null) {
          this.$settle(answer);
        }
      }
      n += 1;
    }

    if (h.is_empty(this.queue)) {
      this.waiting = false;
      this.$finish_soon();
    } else {
      this.waiting = true;
      let ms = h.integer(Math.max(Math.round(hostLib.number(this.host, "wait_seconds") * 1000.0), 500.0));
      h.timers_after(ms, "next");
    }
  }
  $settle(answer) {
    {
      const value10 = requestLib.refusal(answer);
      if (value10 == null) {
        this.done += 1;
      } else if (value10 != null) {
        let why = value10;

        this.failed += 1;
        this.last_error = why;
      }
    }
    this.$finish_soon();
  }
  $finish_soon() {
    if (h.is_empty(this.queue) && !this.waiting && this.done + this.failed >= this.sent && this.sent > 0) {
      let word = this.label;
      let text11;
      if (h.equal(this.failed, 0)) {
        text11 = `${word} ${this.done} ${(() => {
          if (h.equal(this.done, 1)) {
            return "person";
          } else {
            return "people";
          }
        })()}`;
      } else {
        text11 = `${word} ${this.done}, Discord refused ${this.failed}: ${uiLib.clip(this.last_error, 80)}`;
      }

      this.sent = 0;
      if (this.host.boolean("report")) {
        uiLib.toast_icon(
          text11,
          (() => {
            if (h.equal(this.failed, 0)) {
              return "check";
            } else {
              return "close";
            }
          })(),
        );
      }
    }
  }
  $mention(room) {
    let value12 = this.$people(room);
    if (!(value12 != null)) {
      return;
    }
    let people = value12[1];
    let text = "";
    for (const item13 of h.items(people)) {
      let id = item13[0];
      let own = item13[1];
      if (!own) {
        text += `<@${id}> `;
      }
    }
    if (h.is_empty(text)) {
      uiLib.toast_icon("There is nobody to mention", "close");
      return;
    }

    let open14;
    {
      const value15 = requestLib.Request.new_("rooms.selected", {}).$call();
      if (h.has(value15, "ok")) {
        let v = value15.ok;
        open14 = h.map(h.as_str(v?.["id"]), h.to_owned);
      } else {
        open14 = undefined;
      }
    }
    {
      let open17 = open14;
      if (open17 != null) {
        requestLib.Request.new_("composer.insert", { room: open17, text: text }).$post();
      }
    }
  }
  $move_dialog(room) {
    try {
      let value18 = this.$people(room);
      if (!(value18 != null)) {
        return;
      }
      let server = value18[0];
      let value19 = requestLib.Request.new_("rooms.list", {}).$call();
      if (!(h.has(value19, "ok") && Array.isArray(value19.ok))) {
        return;
      }
      let rooms = value19.ok;
      let choices = h.collect(
        h.filter_map(
          h.filter(
            h.iter(rooms),
            (r) =>
              h.equal(h.as_str(r?.["server"]), h.as_str(server)) &&
              !h.equal(h.as_str(r?.["id"]), room) &&
              h.is_array(r?.["voice"]),
          ),
          (r) => {
            try {
              return [h.requireValue(h.as_str(r?.["name"])), h.requireValue(h.as_str(r?.["id"]))];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
      if (h.is_empty(choices)) {
        uiLib.toast_icon("No other voice channel with people in it is listed", "close");
        return;
      }

      let names = h.collect(
        h.map(h.iter(choices), (arg20) => {
          let n = arg20[0];
          return h.as_str(n);
        }),
      );
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Move all")]),
          uiLib.row([uiLib.muted("Everyone in this channel, you too, is moved to the channel you pick.")]),
          uiLib.row([uiLib.dropdown("target", "Move to", names, names[0])]),
          uiLib.dialog_buttons(["move_cancel", "Cancel"], ["move_go", "Move all"], "primary"),
        ]),
      );
      let first = h.clone(choices[0][1]);
      this.moving = [room, first, choices];
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item21 of h.items(this.host.absorb(ctx).replies)) {
      let answer = item21[1];
      this.$settle(answer);
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "next")) {
      this.waiting = false;
      if (h.is_empty(this.queue)) {
        this.$finish_soon();
      } else {
        this.$step();
      }
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value22 = input;
    if (value22?.kind === "menu") {
      let action = value22.action;
      let target = value22.target;

      if (h.equal(action, "voice-tools-mention-all")) {
        this.$mention(target);
      } else {
        if (h.equal(action, "voice-tools-move-all")) {
          this.$move_dialog(target);
        } else {
          let value23;
          let what;
          let label;
          if (
            ((value23 = action_of(action)), value23 != null) &&
            ((what = value23[0]), true) &&
            ((label = value23[1]), true)
          ) {
            this.$begin(target, what, label, undefined);
          }
        }
      }
    } else if (
      value22?.kind === "widget" &&
      (() => {
        let slot = value22.slot;
        let id = value22.id;
        let value = value22.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value22.slot;
      let id = value22.id;
      let value = value22.value;
      {
        const value24 = h.as_str(id);
        if (value24 === "target") {
          let value25;
          let to;
          let choices;
          let value26;
          let room;
          if (
            ((value25 = this.moving), value25 != null) &&
            ((to = value25[1]), true) &&
            ((choices = value25[2]), true) &&
            ((value26 = h.find(h.iter(choices), (arg27) => {
              let n = arg27[0];
              return h.equal(n, value);
            })),
            value26 != null) &&
            ((room = value26[1]), true)
          ) {
            to = h.clone(room);
          }
        } else if (value24 === "move_go") {
          uiLib.clear_slot("dialog");
          {
            let value28;
            let room;
            let to;
            if (
              ((value28 = h.take(this.moving, (v) => (this.moving = undefined))), value28 != null) &&
              ((room = value28[0]), true) &&
              ((to = value28[1]), true)
            ) {
              this.$begin(room, "move", "Moved", bare_room(to));
            }
          }
        } else if (value24 === "move_cancel") {
          uiLib.clear_slot("dialog");
          this.moving = undefined;
        } else {
        }
      }
    } else {
    }
  }
}
const plugin = new VoiceChatUtilities();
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
  },
});
