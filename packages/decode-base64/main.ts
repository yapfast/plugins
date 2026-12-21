import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** What each Base64-looking piece of `body` decodes to, when it is readable. */
export function decoded(body: string, minLength: number) {
  let out = [];
  for (const piece of h.items(
    h.split(body, (c: string) => !(h.is_ascii_alphanumeric(c) || h.contains("+/=_-", c))),
  )) {
    const trimmed = h.trim_matches(piece, "=");
    if (h.len(trimmed) < minLength || h.len(trimmed) % 4 === 1) continue;
    let text = h.joinText(
      h.map(h.chars(trimmed), (c) => {
        if (c === "-") return "+";
        if (c === "_") return "/";
        return c;
      }),
    );
    while (text.length % 4 !== 0) {
      text += "=";
    }
    const base64DecodeResult = h.base64_decode(text);
    if (base64DecodeResult == null) continue;
    const bytes = base64DecodeResult;
    const fromUtf8Result = h.from_utf8(bytes);
    if (typeof fromUtf8Result !== "string") continue;
    const string = fromUtf8Result;
    const printable = h.filter(h.chars(string), (c) => !h.is_control(c) || h.is_whitespace(c)).count();
    if (string.length === 0 || printable * 10 < h.chars(string).count() * 9) continue;
    if (!h.contains(out, string)) {
      out.push(string);
    }
  }
  return out;
}

export class Decode {
  host = new Host();
  room = "";
  found: string[] = [];

  draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("decode", "eye", "Decode Base64")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  start(message: string) {
    const room = this.room;
    const tag = `get:${message}`;
    const answer = this.host.ask(
      "messages.get",
      {
        room,
        message,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(answer);
    }
  }

  handleReply(answer: Answer) {
    if (!(h.has(answer, "ok") && h.object(answer.ok))) return;
    const message = answer.ok;
    const body = h.and_then(h.get(message, "body"), h.as_str) ?? "";
    this.found = decoded(body, Math.trunc(h.clamp(integerSetting(this.host, "min_length"), 4, 64)));
    if (this.found.length === 0) {
      uiLib.toast("No Base64 that reads as text in that message");
      return;
    }
    if (this.host.string("action") === "copy") {
      post("clipboard.write", {
        text: this.found.join("\n"),
      });
      uiLib.toast("Copied to clipboard!");
      return;
    }
    let rows = [
      uiLib.row([uiLib.title("Decoded Base64 Content")]),
      uiLib.row([uiLib.caption("Decoded Content")]),
    ];
    for (const item of this.found) {
      const text = item;
      rows.push(uiLib.row([uiLib.code(uiLib.clip(text, 1500))]));
    }
    rows.push(
      uiLib.end_buttons(
        h.map(h.range(0, this.found.length), (i) => {
          const words = this.found.length > 1 ? `Copy Decoded Content ${i + 1}` : "Copy Decoded Content";
          return uiLib.primary(`copy${i}`, words);
        }),
      ),
    );
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.starts_with(tag, "get:")) {
        this.handleReply(answer);
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.id === "decode") {
      const subject = input.subject;
      this.start(subject);
    } else if (input.kind === "widget") {
      const id = input.id;
      const index = h.and_then(h.strip_prefix(id, "copy"), (n) => h.ok(h.parse(n)));
      let entry;
      let text;
      if (index != null) {
        if (((entry = h.get(this.found, index)), entry != null) && ((text = entry), true)) {
          post("clipboard.write", {
            text,
          });
          uiLib.toast("Decoded content copied to clipboard!");
        }
      }
    } else if (input.kind === "menu" && input.action === "decode") {
      const target = input.target;
      this.start(target);
    }
  }
}

const plugin = new Decode();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
