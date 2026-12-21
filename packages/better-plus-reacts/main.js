import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const KEPT = 60;
export function parse(body) {
  try {
    let body1 = body.trim();
    let pluses = h.take_while(h.bytes(body1), (b) => h.equal(b, "+".charCodeAt(0))).count();
    if (h.equal(pluses, 0)) {
      return undefined;
    }

    let rest = body1.slice(pluses, undefined).trim();
    if (h.starts_with(rest, "<")) {
      let emoji = h.requireValue(h.filter(h.discord_Emoji_parse(rest), (emoji) => emoji.id != null));
      return [pluses, emoji.key];
    }

    {
      let value2;
      let name;
      if (
        ((value2 = h.and_then(h.strip_prefix(rest, ":"), (r) => h.strip_suffix(r, ":"))), value2 != null) &&
        ((name = value2), true)
      ) {
        let valid =
          h.contains(h.range(2, 32 + 1), h.len(name)) &&
          h.all(h.chars(name), (c) => h.is_alphanumeric(c) || h.equal(c, "_"));
        return valid ? (() => [pluses, rest])() : undefined;
      }
    }
    let single =
      !h.is_empty(rest) &&
      h.chars(rest).count() <= 8 &&
      h.all(h.chars(rest), (c) => !h.is_ascii(c) || h.equal(c, "\u{2764}")) &&
      !h.any(h.chars(rest), h.is_whitespace);
    return single ? (() => [pluses, rest])() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export class Plus {
  host = new hostLib.Host();
  recent = Object.create(null);
  $note(room, id, own) {
    let list = h.entry(this.recent, room).$or_default();
    if (
      !h.any(h.iter(list), (arg3) => {
        let known = arg3[0];
        return h.equal(known, id);
      })
    ) {
      list = h.append(list, [id, own]);
      if (h.len(list) > KEPT) {
        h.remove(list, 0);
      }
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let value5;
    let room;
    let value6;
    let messages;
    if (
      ((value5 = h.strip_prefix(tag, "history:")), value5 != null) &&
      ((room = value5), true) &&
      ((value6 = answer), h.has(value6, "ok") && Array.isArray(value6.ok)) &&
      ((messages = value6.ok), true)
    ) {
      let seen = [];
      for (const item7 of h.items(messages)) {
        let message = item7;
        {
          let value8;
          let message9;
          if (((value8 = message), !h.failed(value8)) && ((message9 = value8), true)) {
            seen = h.append(seen, [message9.id, message9.author.own]);
          }
        }
      }
      let list = h.entry(this.recent, room).$or_default();
      for (const item10 of h.items(h.rev(h.iter(seen)))) {
        let id = item10[0];
        let own = item10[1];
        if (
          !h.any(h.iter(list), (arg11) => {
            let known = arg11[0];
            return h.equal(known, id);
          })
        ) {
          h.insert(list, 0, [id, own]);
        }
      }
      let over = h.saturating_sub(h.len(list), KEPT);
      h.drain(list, h.range(0, over));
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item12 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item12[0];
      let answer = item12[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      const value13 = event;
      if (value13?.kind === "room_selected") {
        let room = event.room ?? "";
        this.$ask("messages.history", { room: room, limit: 50 }, `history:${room}`);
      } else if (value13?.kind === "message_create") {
        let value14;
        let message;
        if (((value14 = h.message(event)), value14 != null) && ((message = value14), true)) {
          this.$note(message.room, message.id, message.author.own);
        }
      } else {
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value16 = h.filter(hook.subject.draft, (arg15) => h.equal(hook.hook, "message_pre_send"));
    if (!(value16 != null)) {
      return "unchanged";
    }
    let draft = value16;
    let value17 = parse(draft.body);
    if (!(value17 != null)) {
      return "unchanged";
    }
    let pluses = value17[0];
    let emoji = value17[1];
    let own = this.host.boolean("own");
    let candidates =
      h.map(h.get(this.recent, draft.room), (list) =>
        h.collect(
          h.filter(h.iter(list), (arg18) => {
            let mine = arg18[1];
            return own || !mine;
          }),
        ),
      ) ?? [];
    if (pluses > h.integer(Math.max(hostLib.integer(this.host, "most"), 1)) || pluses > h.len(candidates)) {
      return { block: { reason: "Nothing that far up to react to" } };
    }

    let target = h.clone(candidates[h.len(candidates) - pluses][0]);
    hostLib.post("messages.react", { room: draft.room, message: target, emoji: emoji, add: true });
    if (this.host.boolean("say")) {
      uiLib.toast(
        `Reacted ${h.split(h.trim_matches(emoji, ":"), ":").next() ?? emoji} to the message ${pluses} up`,
      );
    }

    return { block: { reason: "Reacted instead of sending" } };
  }
}
const plugin = new Plus();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
