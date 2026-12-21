import { register, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { MessageClick, reveal_spoilers } from "../../kit/message";

/** The key a setting names is held (and no other of ctrl/alt/meta). */
export function held(click: any, key: string) {
  const result = (() => {
    if (key === "alt") return [click.alt, click.ctrl, click.meta];
    if (key === "meta") return [click.meta, click.ctrl, click.alt];
    return [click.ctrl, click.alt, click.meta];
  })();
  const ctrl = result[0];
  const alt = result[1];
  const meta = result[2];
  return ctrl && !alt && !meta;
}

export function decide(click: any, key: string, chat: boolean, double: boolean) {
  if (click.clicks === 1 && held(click, key)) return click.shift && chat ? "Conversation" : "Message";
  if (double && click.double() && click.plain()) return "Message";
}

export class RevealAllSpoilers {
  host = new Host();

  click(event: Event) {
    const readResult = MessageClick.read(event.payload);
    if (readResult == null) return;
    const click = readResult;
    const filterResult = h.filter(event.room, (room) => room.length !== 0);
    if (filterResult == null) return;
    const room = filterResult;
    const key = this.host.string("key");
    const chat = this.host.boolean("chat");
    const double = this.host.boolean("double");
    const decideResult = decide(click, key, chat, double);
    if (decideResult != null && decideResult === "Message") {
      reveal_spoilers(room, click.message).post();
    } else if (decideResult != null && decideResult === "Conversation") {
      reveal_spoilers(room, undefined).post();
    } else if (decideResult == null) {
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleEvent(event: Event) {
    if (event.kind === "message_click") {
      this.click(event);
    }
  }
}

const plugin = new RevealAllSpoilers();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
