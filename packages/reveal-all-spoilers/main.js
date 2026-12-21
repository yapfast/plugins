import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as messageLib from "../../kit/message";
export function held(click, key) {
  let value2 = (() => {
    const value1 = key;
    if (value1 === "alt") {
      return [click.alt, click.ctrl, click.meta];
    } else if (value1 === "meta") {
      return [click.meta, click.ctrl, click.alt];
    } else {
      return [click.ctrl, click.alt, click.meta];
    }
  })();
  let ctrl = value2[0];
  let alt = value2[1];
  let meta = value2[2];
  return ctrl && !alt && !meta;
}
export function decide(click, key, chat, double) {
  if (h.equal(click.clicks, 1) && held(click, key)) {
    return (() => {
      if (click.shift && chat) {
        return "Conversation";
      } else {
        return "Message";
      }
    })();
  }

  if (double && click.$double() && click.$plain()) {
    return "Message";
  }

  return undefined;
}
export class RevealAllSpoilers {
  host = new hostLib.Host();
  $click(event) {
    let value3 = messageLib.MessageClick.read(event.payload);
    if (!(value3 != null)) {
      return;
    }
    let click = value3;
    let value4 = h.filter(event.room, (room) => !h.is_empty(room));
    if (!(value4 != null)) {
      return;
    }
    let room = value4;
    let key = this.host.string("key");
    let chat = this.host.boolean("chat");
    let double = this.host.boolean("double");
    {
      const value5 = decide(click, key, chat, double);
      if (value5 != null && value5 === "Message") {
        messageLib.reveal_spoilers(room, click.message).$post();
      } else if (value5 != null && value5 === "Conversation") {
        messageLib.reveal_spoilers(room, undefined).$post();
      } else if (value5 == null) {
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "message_click")) {
      this.$click(event);
    }

    return undefined;
  }
}
const plugin = new RevealAllSpoilers();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
