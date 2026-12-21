import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
export const SECTIONS = [
  ["Which messages", ["ignore_blocked", "ignore_bots", "reply_own"]],
  ["Stepping", ["at_end", "jump"]],
];
export const INTRO =
  "Bind the four keys in Settings > Keybinds (Vencord uses Ctrl+Up / Ctrl+Down to reply and Ctrl+Shift+Up / Down to edit). A bound key works wherever Yapfast hears it, not only in the composer.";
export const KEPT = 300;
export function step(ids, cursor, up, wrap) {
  try {
    let last = h.requireValue(h.checked_sub(h.len(ids), 1));
    let value1 = h.and_then(cursor, (id) => h.position(h.iter(ids), (one) => h.equal(one, id)));
    if (!(value1 != null)) {
      return h.clone(ids[last]);
    }
    let at = value1;
    let to2;
    if (up) {
      const value3 = h.checked_sub(at, 1);
      if (value3 != null) {
        let to = value3;
        to2 = to;
      } else if (value3 == null && (() => wrap)()) {
        to2 = last;
      } else if (value3 == null) {
        return undefined;
      }
    } else {
      if (at < last) {
        to2 = at + 1;
      } else {
        if (wrap) {
          to2 = 0;
        } else {
          return undefined;
        }
      }
    }

    return !h.equal(to2, at) ? (() => h.clone(ids[to2]))() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export class QuickReply {
  host = new hostLib.Host();
  room = "";
  messages = [];
  blocked = [];
  reply = undefined;
  edit = undefined;
  $remember(message) {
    if (!h.is_empty(message.room) && !h.equal(message.room, this.room)) {
      return;
    }

    {
      const value4 = h.position(h.iter(this.messages), (one) => h.equal(one.id, message.id));
      if (value4 != null) {
        let at = value4;
        this.messages[at] = message;
      } else if (value4 == null) {
        this.messages = h.append(this.messages, message);
        h.sort_by_key(this.messages, (one) => one.at);
        if (h.len(this.messages) > KEPT) {
          h.remove(this.messages, 0);
        }
      }
    }
  }
  $candidates(replying) {
    return h.collect(
      h.map(
        h.filter(
          h.filter(
            h.filter(
              h.filter(h.iter(this.messages), (m) => !m.deleted),
              (m) => {
                if (replying) {
                  return this.host.boolean("reply_own") || !m.author.own;
                } else {
                  return m.author.own;
                }
              },
            ),
            (m) =>
              m.author.own ||
              !(
                this.host.boolean("ignore_blocked") &&
                h.contains(this.blocked, textLib.person_id(m.author.id))
              ),
          ),
          (m) => m.author.own || !(this.host.boolean("ignore_bots") && m.author.bot),
        ),
        (m) => h.clone(m.id),
      ),
    );
  }
  $walk(replying, up) {
    if (h.is_empty(this.room)) {
      return;
    }

    let ids = this.$candidates(replying);
    let cursor5;
    if (replying) {
      cursor5 = h.clone(this.reply);
    } else {
      cursor5 = h.clone(this.edit);
    }

    let value6 = step(ids, cursor5, up, h.equal(this.host.string("at_end"), "wrap"));
    if (!(value6 != null)) {
      return;
    }
    let to = value6;
    let call7;
    if (replying) {
      call7 = "discord.start_reply";
    } else {
      call7 = "discord.start_edit";
    }

    hostLib.post(call7, { room: this.room, message: to });
    if (this.host.boolean("jump")) {
      hostLib.post("messages.jump_to", { room: this.room, message: to });
    }

    if (replying) {
      this.reply = to;
    } else {
      this.edit = to;
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$answer(tag, answer);
    }
  }
  $answer(tag, answer) {
    const value9 = [h.split_once(tag, ":"), answer];
    if (
      value9[0] != null &&
      value9[0][0] === "history" &&
      h.has(value9[1], "ok") &&
      Array.isArray(value9[1].ok) &&
      (() => {
        let room = value9[0][1];
        let list = value9[1].ok;
        return h.equal(room, this.room);
      })()
    ) {
      let room = value9[0][1];
      let list = value9[1].ok;

      for (const item10 of h.items(list)) {
        let one = item10;
        {
          let value11;
          let message;
          if (((value11 = one), !h.failed(value11)) && ((message = value11), true)) {
            this.$remember(message);
          }
        }
      }
    } else if (
      value9[0] == null &&
      h.has(value9[1], "ok") &&
      Array.isArray(value9[1].ok) &&
      (() => {
        let list = value9[1].ok;
        return h.equal(tag, "blocked");
      })()
    ) {
      let list = value9[1].ok;

      this.blocked = h.unique(h.filter_map(h.iter(list), (one) => h.map(h.as_str(one?.["id"]), h.to_owned)));
    } else {
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(INTRO, SECTIONS);
    if (this.host.boolean("ignore_blocked")) {
      this.$ask("people.blocked", {}, "blocked");
    }

    return undefined;
  }
  $answered(ctx) {
    for (const item12 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item12[0];
      let answer = item12[1];
      this.$answer(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      const value13 = event;
      if (value13?.kind === "room_selected") {
        this.room = event.room ?? "";
        this.messages = h.clear(this.messages);
        this.reply = undefined;
        this.edit = undefined;
        let room = h.clone(this.room);
        this.$ask("messages.history", { room: room, limit: 100 }, `history:${room}`);
        if (this.host.boolean("ignore_blocked")) {
          this.$ask("people.blocked", {}, "blocked");
        }
      } else if (value13?.kind === "message_create") {
        let value14;
        let message;
        if (((value14 = h.message(event)), value14 != null) && ((message = value14), true)) {
          if (message.author.own && h.equal(message.room, this.room)) {
            this.reply = undefined;
            this.edit = undefined;
          }

          this.$remember(message);
        }
      } else if (value13?.kind === "message_update") {
        let value15;
        let message;
        if (((value15 = h.message(event)), value15 != null) && ((message = value15), true)) {
          if (message.author.own && h.equal(this.edit, h.as_str(message.id))) {
            this.edit = undefined;
          }

          this.$remember(message);
        }
      } else if (value13?.kind === "message_delete") {
        let id = h.as_str(event.payload?.["id"]) ?? "";
        h.retain(this.messages, (one) => !h.equal(one.id, id));
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value16;
    let action;
    if (((value16 = input), value16?.kind === "keybind") && ((action = value16.action), true)) {
      const value17 = h.as_str(action);
      if (value17 === "reply_up") {
        this.$walk(true, true);
      } else if (value17 === "reply_down") {
        this.$walk(true, false);
      } else if (value17 === "edit_up") {
        this.$walk(false, true);
      } else if (value17 === "edit_down") {
        this.$walk(false, false);
      } else {
      }
    }
  }
}
const plugin = new QuickReply();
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
