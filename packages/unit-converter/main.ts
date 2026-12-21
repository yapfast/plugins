import { register, type Batch, type Command, type Event, type Json, type Message } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { Decoration, redecorate } from "../../kit/index";
import { Kind, convert } from "./original";
import { migrate } from "../../kit/settings";
import * as uiLib from "../../kit/ui";

export const KINDS = ["length", "weight", "temperature", "speed"];

/** The conversion of `text`: every rule of the direction `to` names, the original's way. */
export function conversion(text: string, kinds: string[], digits: number, to: string) {
  const nextKinds = Kind.ALL.filter((kind) => h.contains(kinds, h.enumName(kind)));
  return convert(text, to, nextKinds, digits);
}
export const SECTIONS = [
  ["Converting", ["button", "auto", "digits"]],
  ["Kinds to convert", KINDS],
];
export const MY_UNITS = [
  ["imperial", "Imperial"],
  ["metric", "Metric"],
];

/** The settings page: My units on top (its own card: a caption over a custom row and then a form would split into two cards), then the sections. */
export function page(to: string) {
  const words = MY_UNITS.map((item) => item[1]);
  const chosen = (MY_UNITS.find((item) => {
    const value = item[0];
    return value === to;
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
  rows = h.extended(rows, formSections(SECTIONS));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

export class Converter {
  host = new Host();
  room = "";

  /** Conversions asked for from the hover bar, by message id: drawn under that message, as the original's accessory is. */
  shown: Record<string, any> = Object.create(null);

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  kinds() {
    return h.collect(
      h.map(
        h.filter(h.iter(KINDS), (kind) => this.host.boolean(kind)),
        (kind) => kind,
      ),
    );
  }

  run(text: string) {
    const kinds = this.kinds();
    const nextKinds = h.collect(h.map(h.iter(kinds), h.as_str));
    return conversion(
      text,
      nextKinds,
      Math.trunc(h.clamp(integerSetting(this.host, "digits"), 0, 6)),
      this.host.string("to"),
    );
  }

  /** The hover bar button, or none. */
  draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("convert", "refresh", "Convert units")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  /** The message's own text converted, kept and drawn under it as the original's accessory is: the text, a dash and a Dismiss. */
  show(message: string, text: string) {
    if (h.len(this.shown) >= 200) {
      this.shown = h.clear(this.shown);
    }
    const converted = this.run(text);
    h.insert(this.shown, message, converted);
    redecorate();
  }

  fetch(message: string) {
    const room = this.openRoom();
    if (h.is_empty(room)) return;
    const answer = this.host.ask(
      "messages.get",
      {
        room,
        message,
      },
      `get:${message}`,
    );
    if (answer != null) {
      this.got(message, answer);
    }
  }

  got(message: string, answer: any) {
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      const text =
        h.filter(h.as_str(h.get(value, "body_raw")), (text) => !h.is_empty(text)) ??
        h.as_str(h.get(value, "body")) ??
        "";
      if (!h.is_empty(text)) {
        this.show(message, text);
      }
    }
  }

  activate() {
    try {
      this.host.load(manifest);
      for (const kind of KINDS) {
        migrate(this.host, "kinds", kind, (old: Json) => {
          try {
            const listed = h.any(h.split(h.requireValue(h.as_str(old)), ","), (k) =>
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
      this.draw();
      return;
    } catch (error) {
      return h.propagate(error);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      page(this.host.string("to"));
      this.draw();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const message = h.strip_prefix(tag, "get:");
      if (message != null) {
        this.got(message, answer);
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        let entry;
        let to;
        if (
          id === "seg.to" &&
          ((entry = MY_UNITS.find((item) => {
            const words = item[1];
            return words === value;
          })),
          entry != null) &&
          ((to = entry[0]), true)
        ) {
          this.host.set("to", to);
        }
        page(this.host.string("to"));
        return;
      }
    }
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      if (id === "dismiss") {
        const message = h.strip_prefix(subject, "e:") ?? subject;
        if (h.remove(this.shown, message) != null) {
          redecorate();
        }
        return;
      }
    }
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      if (id === "convert") {
        this.fetch(h.strip_prefix(subject, "e:") ?? subject);
      }
    }
  }

  handleCommand(command: Command) {
    try {
      return {
        notice: {
          text: this.run(h.requireValue(command.options.text)),
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }

  decorate(request: Message) {
    const text = h.get(this.shown, request.message);
    if (text != null) {
      const tree = uiLib.tree([
        uiLib.row([uiLib.muted(`${text} - `), uiLib.small(uiLib.link_button("dismiss", "Dismiss"))]),
      ]);
      return Decoration.card(tree).intoAnswer();
    }
    if (!this.host.boolean("auto") || request.body.length === 0) return;
    const nextText = h.as_str(request.body_raw) || request.body;
    const converted = this.run(nextText);
    if (converted === nextText) return;
    return Decoration.annotation(converted, "muted").intoAnswer();
  }
}

const plugin = new Converter();
register({
  decorate(request) {
    return plugin.decorate(request);
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
