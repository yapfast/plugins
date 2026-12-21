import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as originalLib from "./original";
import * as settingsLib from "../../kit/settings";
import * as uiLib from "../../kit/ui";
export const KINDS = ["length", "weight", "temperature", "speed"];
export function conversion(text, kinds, digits, to) {
  let kinds1 = h.collect(
    h.filter(h.iter(originalLib.Kind.ALL), (kind) => h.contains(kinds, h.enumName(kind))),
  );
  return originalLib.convert(text, to, kinds1, digits);
}
export const SECTIONS = [
  ["Converting", ["button", "auto", "digits"]],
  ["Kinds to convert", KINDS],
];
export const MY_UNITS = [
  ["imperial", "Imperial"],
  ["metric", "Metric"],
];
export function page(to) {
  let words = h.collect(
    h.map(h.iter(MY_UNITS), (arg2) => {
      let words = arg2[1];
      return words;
    }),
  );
  let chosen = (h.find(h.iter(MY_UNITS), (arg3) => {
    let value = arg3[0];
    return h.equal(value, to);
  }) ?? MY_UNITS[0])[1];
  let rows = [
    uiLib.row([
      uiLib.setting(
        "My units",
        "The units you use and want things converted to. Imperial converts metric units into imperial, Metric the other way, as the original does.",
        uiLib.segmented("seg.to", words, chosen),
      ),
    ]),
  ];
  rows = h.extended(rows, formLib.sections(SECTIONS));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
export class Converter {
  host = new hostLib.Host();
  room = "";
  shown = Object.create(null);
  $open_room() {
    return h.clone(this.room);
  }
  $kinds() {
    return h.collect(
      h.map(
        h.filter(h.iter(KINDS), (kind) => this.host.boolean(kind)),
        (kind) => kind,
      ),
    );
  }
  $run(text) {
    let kinds = this.$kinds();
    let kinds4 = h.collect(h.map(h.iter(kinds), h.as_str));
    return conversion(
      text,
      kinds4,
      h.integer(h.clamp(hostLib.integer(this.host, "digits"), 0, 6)),
      this.host.string("to"),
    );
  }
  $draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("convert", "refresh", "Convert units")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $show(message, text) {
    if (h.len(this.shown) >= 200) {
      this.shown = h.clear(this.shown);
    }

    let converted = this.$run(text);
    h.insert(this.shown, message, converted);
    indexLib.redecorate();
  }
  $fetch(message) {
    let room = this.$open_room();
    if (h.is_empty(room)) {
      return;
    }

    {
      let answer = this.host.ask("messages.get", { room: room, message: message }, `get:${message}`);
      if (answer != null) {
        this.$got(message, answer);
      }
    }
  }
  $got(message, answer) {
    let value6;
    let value;
    if (((value6 = answer), h.has(value6, "ok")) && ((value = value6.ok), true)) {
      let text =
        h.filter(h.as_str(value?.["body_raw"]), (text) => !h.is_empty(text)) ??
        h.as_str(value?.["body"]) ??
        "";
      if (!h.is_empty(text)) {
        this.$show(message, text);
      }
    }
  }
  $activate(_ctx, _activation) {
    try {
      this.host.load(manifest);
      for (const item7 of h.items(KINDS)) {
        let kind = item7;
        settingsLib.migrate(this.host, "kinds", kind, (old) => {
          try {
            let listed = h.any(h.split(h.requireValue(h.as_str(old)), ","), (k) =>
              h.eq_ignore_ascii_case(k.trim(), kind),
            );
            return listed;
          } catch (error) {
            return h.propagate(error);
          }
        });
      }
      this.host.read_all();
      page(this.host.string("to"));
      this.$draw();
      return undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      page(this.host.string("to"));
      this.$draw();
    }

    for (const item8 of h.items(answers.replies)) {
      let tag = item8[0];
      let answer = item8[1];
      {
        let message = h.strip_prefix(tag, "get:");
        if (message != null) {
          this.$got(message, answer);
        }
      }
    }
  }
  $event(_ctx, event) {
    {
      let value10;
      if (((value10 = event), value10?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    {
      let value11;
      let slot;
      let id;
      let value;
      if (
        ((value11 = input), value11?.kind === "widget") &&
        ((slot = value11.slot), true) &&
        ((id = value11.id), true) &&
        ((value = value11.value), true) &&
        h.equal(slot, "settings.page")
      ) {
        {
          let value12;
          let to;
          if (
            h.equal(id, "seg.to") &&
            ((value12 = h.find(h.iter(MY_UNITS), (arg13) => {
              let words = arg13[1];
              return h.equal(words, h.as_str(value));
            })),
            value12 != null) &&
            ((to = value12[0]), true)
          ) {
            this.host.set("to", to);
          }
        }
        page(this.host.string("to"));
        return;
      }
    }
    {
      let value14;
      let id;
      let subject;
      if (
        ((value14 = input), value14?.kind === "widget") &&
        ((id = value14.id), true) &&
        ((subject = value14.subject), true) &&
        h.equal(id, "dismiss")
      ) {
        let message = h.strip_prefix(subject, "e:") ?? subject;
        if (h.remove(this.shown, message) != null) {
          indexLib.redecorate();
        }

        return;
      }
    }
    {
      let value15;
      let id;
      let subject;
      if (
        ((value15 = input), value15?.kind === "widget") &&
        ((id = value15.id), true) &&
        ((subject = value15.subject), true) &&
        h.equal(id, "convert")
      ) {
        this.$fetch(h.strip_prefix(subject, "e:") ?? subject);
      }
    }
  }
  $command(_ctx, command) {
    try {
      return { notice: { text: this.$run(h.requireValue(command.options["text"])) } };
    } catch (error) {
      return h.propagate(error);
    }
  }
  $decorate(request) {
    {
      let text = h.get(this.shown, request.message);
      if (text != null) {
        let tree = uiLib.tree([
          uiLib.row([uiLib.muted(`${text} - `), uiLib.small(uiLib.link_button("dismiss", "Dismiss"))]),
        ]);
        return indexLib.Decoration.card(tree).$into_answer();
      }
    }
    if (!this.host.boolean("auto") || h.is_empty(request.body)) {
      return undefined;
    }

    let text17;
    if (h.is_empty(request.body_raw)) {
      text17 = request.body;
    } else {
      text17 = request.body_raw;
    }

    let converted = this.$run(text17);
    if (h.equal(converted, text17)) {
      return undefined;
    }

    return indexLib.Decoration.annotation(converted, "muted").$into_answer();
  }
}
const plugin = new Converter();
register({
  decorate(request) {
    return plugin.$decorate(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
