import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function decoded(body, min_length) {
  let out = [];
  for (const item1 of h.items(
    h.split(body, (c) => !(h.is_ascii_alphanumeric(c) || h.contains("+/=_-", c))),
  )) {
    let piece = item1;
    let trimmed = h.trim_matches(piece, "=");
    if (h.len(trimmed) < min_length || h.equal(h.len(trimmed) % 4, 1)) {
      continue;
    }

    let text = h.joinText(
      h.map(h.chars(trimmed), (c) => {
        const value2 = c;
        if (value2 === "-") {
          return "+";
        } else if (value2 === "_") {
          return "/";
        } else {
          let c3 = value2;
          return c3;
        }
      }),
    );
    while (!h.equal(h.len(text) % 4, 0)) {
      text = h.append(text, "=");
    }

    let value4 = h.base64_decode(text);
    if (!(value4 != null)) {
      continue;
    }
    let bytes = value4;
    let value5 = h.from_utf8(bytes);
    if (h.failed(value5)) {
      continue;
    }
    let string = value5;
    let printable = h.filter(h.chars(string), (c) => !h.is_control(c) || h.is_whitespace(c)).count();
    if (h.is_empty(string) || printable * 10 < h.chars(string).count() * 9) {
      continue;
    }

    if (!h.contains(out, string)) {
      out = h.append(out, string);
    }
  }
  return out;
}
export class Decode {
  host = new hostLib.Host();
  room = "";
  found = [];
  $draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("decode", "eye", "Decode Base64")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $start(message) {
    let room = h.clone(this.room);
    let tag = `get:${message}`;
    {
      let answer = this.host.ask("messages.get", { room: room, message: message }, tag);
      if (answer != null) {
        this.$reply(answer);
      }
    }
  }
  $reply(answer) {
    let value7 = answer;
    if (!(h.has(value7, "ok") && h.object(value7.ok))) {
      return;
    }
    let message = value7.ok;
    let body = h.and_then(h.get(message, "body"), h.as_str) ?? "";
    this.found = decoded(body, h.integer(h.clamp(hostLib.integer(this.host, "min_length"), 4, 64)));
    if (h.is_empty(this.found)) {
      uiLib.toast("No Base64 that reads as text in that message");
      return;
    }

    if (h.equal(this.host.string("action"), "copy")) {
      hostLib.post("clipboard.write", { text: this.found.join("\n") });
      uiLib.toast("Copied to clipboard!");
      return;
    }

    let rows = [
      uiLib.row([uiLib.title("Decoded Base64 Content")]),
      uiLib.row([uiLib.caption("Decoded Content")]),
    ];
    for (const item8 of h.items(this.found)) {
      let text = item8;
      rows = h.append(rows, uiLib.row([uiLib.code(uiLib.clip(text, 1500))]));
    }
    rows = h.append(
      rows,
      uiLib.end_buttons(
        h.map(h.range(0, h.len(this.found)), (i) => {
          let words9;
          if (h.len(this.found) > 1) {
            words9 = `Copy Decoded Content ${i + 1}`;
          } else {
            words9 = "Copy Decoded Content";
          }

          return uiLib.primary(`copy${i}`, words9);
        }),
      ),
    );
    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }

    for (const item10 of h.items(answers.replies)) {
      let tag = item10[0];
      let answer = item10[1];
      if (h.starts_with(tag, "get:")) {
        this.$reply(answer);
      }
    }
  }
  $event(_ctx, event) {
    {
      let value11;
      if (((value11 = event), value11?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value12 = input;
    if (
      value12?.kind === "widget" &&
      (() => {
        let id = value12.id;
        let subject = value12.subject;
        return h.equal(id, "decode");
      })()
    ) {
      let id = value12.id;
      let subject = value12.subject;
      this.$start(subject);
    } else if (value12?.kind === "widget") {
      let id = value12.id;

      let value13;
      let index;
      let value14;
      let text;
      if (
        ((value13 = h.and_then(h.strip_prefix(id, "copy"), (n) => h.ok(h.parse(n)))), value13 != null) &&
        ((index = value13), true) &&
        ((value14 = h.get(this.found, index)), value14 != null) &&
        ((text = value14), true)
      ) {
        hostLib.post("clipboard.write", { text: text });
        uiLib.toast("Decoded content copied to clipboard!");
      }
    } else if (
      value12?.kind === "menu" &&
      (() => {
        let action = value12.action;
        let target = value12.target;
        return h.equal(action, "decode");
      })()
    ) {
      let action = value12.action;
      let target = value12.target;
      this.$start(target);
    } else {
    }
  }
}
const plugin = new Decode();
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
