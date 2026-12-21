import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Merging", ["window", "separator", "attachments", "replies", "toast"]],
  ["Where", ["dms", "servers"]],
];
export const LIMIT = 2000;
export function joined(old, new_, separator) {
  let glue1;
  {
    const value2 = separator;
    if (value2 === "space") {
      glue1 = " ";
    } else if (value2 === "blank") {
      glue1 = "\n\n";
    } else {
      glue1 = "\n";
    }
  }
  let both = `${old}${glue1}${new_}`;
  return h.chars(both).count() <= LIMIT ? both : undefined;
}
export function needs_wiring(body) {
  let chars = h.collect(h.chars(body));
  for (const item3 of h.items(h.enumerate(h.iter(chars)))) {
    let i = item3[0];
    let c = item3[1];
    let start = h.equal(i, 0) || !(h.is_alphanumeric(chars[i - 1]) || h.equal(chars[i - 1], "<"));
    if (h.equal(c, "@") && start) {
      let word = h.joinText(
        h.take_while(
          h.iter(chars.slice(i + 1, undefined)),
          (c4) => h.is_alphanumeric(c4) || h.equal(c4, "_"),
        ),
      );
      if (
        !h.is_empty(word) &&
        !h.equal(word, "everyone") &&
        !h.equal(word, "here") &&
        !h.equal(word, "silent")
      ) {
        return true;
      }
    }

    if (h.equal(c, ":") && start) {
      let word = h.joinText(
        h.take_while(
          h.iter(chars.slice(i + 1, undefined)),
          (c5) => h.is_alphanumeric(c5) || h.equal(c5, "_"),
        ),
      );
      if (h.len(word) >= 2 && h.equal(h.get(chars, i + 1 + h.chars(word).count()), ":")) {
        return true;
      }
    }
  }
  return false;
}
export class Last {
  id = "";
  own = false;
  body = "";
  at = 0;
  files = false;
}
export class Merge {
  room = "";
  text = "";
}
export class Burst {
  host = new hostLib.Host();
  last = Object.create(null);
  merges = Object.create(null);
  next = 0;
  $warm() {
    [
      hostLib.integer(this.host, "window"),
      this.host.string("separator"),
      this.host.boolean("replies"),
      this.host.boolean("dms"),
      this.host.boolean("servers"),
      this.host.boolean("toast"),
      this.host.boolean("attachments"),
    ];
  }
  $remember(message) {
    if (message.author.own) {
      this.$warm();
    }

    if (h.len(this.last) > 200 && !h.contains_key(this.last, message.room)) {
      this.last = h.clear(this.last);
    }

    h.insert(
      this.last,
      h.clone(message.room),
      Object.assign(new Last(), {
        id: h.clone(message.id),
        own: message.author.own,
        body: h.clone(message.body),
        at: message.at,
        files: !h.is_empty(message.attachments),
      }),
    );
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(undefined, SECTIONS);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item6 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item6[0];
      let answer = item6[1];
      let value7 = h.remove(this.merges, tag);
      if (!(value7 != null)) {
        continue;
      }
      let merge = value7;
      {
        let value8;
        if (((value8 = answer), h.has(value8, "ok"))) {
          continue;
        }
      }
      hostLib.post("messages.send", { room: merge.room, body: merge.text });
      uiLib.toast("Couldn't add to your last message, so it was sent on its own");
    }
  }
  $event(_ctx, event) {
    {
      const value9 = event;
      if (value9?.kind === "message_create") {
        let value10;
        let message;
        if (((value10 = h.message(event)), value10 != null) && ((message = value10), true)) {
          this.$remember(message);
        }
      } else if (value9?.kind === "message_update") {
        let value11;
        let message;
        if (((value11 = h.message(event)), value11 != null) && ((message = value11), true)) {
          let value12;
          let last;
          if (
            ((value12 = h.filter(h.get_mut(this.last, message.room), (last) => h.equal(last.id, message.id))),
            value12 != null) &&
            ((last = value12), true)
          ) {
            last.body = h.clone(message.body);
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value14 = h.filter(hook.subject.draft, (arg13) => h.equal(hook.hook, "message_pre_send"));
    if (!(value14 != null)) {
      return "unchanged";
    }
    let draft = value14;
    if (
      !h.is_empty(draft.attachments) ||
      h.is_empty(draft.body.trim()) ||
      !h.is_some_and(h.get(this.last, draft.room), (last) => last.own)
    ) {
      return "unchanged";
    }

    let dm = textLib.is_dm(draft.room);
    if (
      (dm && !this.host.boolean("dms")) ||
      (!dm && !this.host.boolean("servers")) ||
      !h.is_empty(draft.attachments) ||
      h.is_empty(draft.body.trim()) ||
      (draft.reply_to != null && !this.host.boolean("replies"))
    ) {
      return "unchanged";
    }

    if (needs_wiring(draft.body)) {
      return "unchanged";
    }

    let value15 = h.clone(h.filter(h.get(this.last, draft.room), (last) => last.own));
    if (!(value15 != null)) {
      return "unchanged";
    }
    let last = value15;
    if (last.files && !this.host.boolean("attachments")) {
      return "unchanged";
    }

    let window = h.integer(Math.max(hostLib.integer(this.host, "window"), 1)) * 1000;
    if (h.saturating_sub(hostLib.now_ms(), last.at) > window) {
      return "unchanged";
    }

    let value16 = joined(last.body, draft.body, this.host.string("separator"));
    if (!(value16 != null)) {
      return "unchanged";
    }
    let body = value16;
    this.next += 1;
    let tag = `merge:${this.next}`;
    {
      const value17 = this.host.ask("messages.edit", { room: draft.room, message: last.id, body: body }, tag);
      if (value17 != null && (h.has(value17, "error") || h.has(value17, "denied"))) {
        return "unchanged";
      } else if (value17 != null) {
      } else if (value17 == null) {
        h.insert(
          this.merges,
          tag,
          Object.assign(new Merge(), { room: h.clone(draft.room), text: h.clone(draft.body) }),
        );
      }
    }
    {
      let kept = h.get_mut(this.last, draft.room);
      if (kept != null) {
        kept.body = body;
        kept.at = hostLib.now_ms();
      }
    }
    if (this.host.boolean("toast")) {
      uiLib.toast("Added to your last message");
    }

    return { block: { reason: "Added to your last message" } };
  }
}
const plugin = new Burst();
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
