import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function preview(draft, counts, limit, raw) {
  let rows = [uiLib.row([uiLib.title("Preview Message")])];
  if (h.is_empty(draft.trim())) {
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.empty_state("search", "The draft is empty", "Write something to see how it will look."),
      ]),
    );
  } else {
    rows = h.append(rows, uiLib.card([uiLib.text(draft)]));
  }

  if (counts) {
    let characters = h.chars(draft).count();
    let messages = Math.max(h.div_ceil(characters, Math.max(limit, 1)), 1);
    let words = h.split_whitespace(draft).count();
    let line = `${characters} characters · ${words} words`;
    if (characters > limit) {
      line += ` · ${messages} messages at ${limit} each`;
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted(line), uiLib.badge("Too long for one message", "warning")]),
      );
    } else {
      rows = h.append(rows, uiLib.row([uiLib.muted(line)]));
    }
  }

  if (raw && !h.is_empty(draft)) {
    rows = h.extended(rows, uiLib.group("As typed", [uiLib.row([uiLib.code(draft)])]));
  }

  return uiLib.tree(rows);
}
export class Preview {
  host = new hostLib.Host();
  room = "";
  $open_room() {
    return h.clone(this.room);
  }
  $ask_draft(room) {
    let room1;
    if (h.is_empty(room)) {
      room1 = this.$open_room();
    } else {
      room1 = room;
    }

    this.room = h.clone(room1);
    this.$ask("composer.get_draft", { room: room1 }, "draft");
  }
  $show(draft) {
    if (h.is_empty(draft.trim()) && !this.host.boolean("empty")) {
      uiLib.toast("Nothing to preview yet");
      return;
    }

    let tree = preview(
      draft,
      this.host.boolean("counts"),
      h.integer(Math.max(hostLib.integer(this.host, "limit"), 1)),
      this.host.boolean("raw"),
    );
    if (h.equal(this.host.string("where"), "banner")) {
      uiLib.set_slot("banner", tree);
    } else {
      uiLib.dialog(tree);
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    const value3 = [h.as_str(tag), answer];
    if (value3[0] === "draft" && h.has(value3[1], "ok") && typeof value3[1].ok === "string") {
      let draft = value3[1].ok;
      this.$show(draft);
    } else if (value3[0] === "draft" && h.has(value3[1], "ok")) {
      this.$show("");
    } else {
      let other = value3[1];
      h.log_warn(`the draft: ${h.format(other, "?")}`);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    uiLib.set_slot(
      "composer",
      uiLib.tree([uiLib.row([uiLib.icon_button("preview", "eye", "Preview Message")])]),
    );
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item4 of h.items(answers.replies)) {
      let tag = item4[0];
      let answer = item4[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value5;
      if (((value5 = event), value5?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $command(_ctx, _command) {
    let room = h.clone(this.room);
    this.$ask_draft(room);
    return "none";
  }
  $input(_ctx, input) {
    const value6 = input;
    if (
      value6?.kind === "widget" &&
      (() => {
        let slot = value6.slot;
        let id = value6.id;
        let subject = value6.subject;
        return h.equal(slot, "composer") && h.equal(id, "preview");
      })()
    ) {
      let slot = value6.slot;
      let id = value6.id;
      let subject = value6.subject;
      this.$ask_draft(subject);
    } else if (
      value6?.kind === "keybind" &&
      (() => {
        let action = value6.action;
        return h.equal(action, "preview");
      })()
    ) {
      let action = value6.action;
      {
        let room = h.clone(this.room);
        this.$ask_draft(room);
      }
    } else {
    }
  }
}
const plugin = new Preview();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
