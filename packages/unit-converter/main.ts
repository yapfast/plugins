import { register, type Batch, type Command, type Event, type Json, type Message } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  any as some,
  as_str as asString,
  enumName,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  filter as filterValue,
  get as getField,
  has as hasField,
  is_empty as isEmpty,
  remove,
  split as splitText,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { Decoration, redecorate } from "../../kit/index";
import { Kind, convert } from "./original";
import { migrate } from "../../kit/settings";
import * as uiLib from "../../kit/ui";
export const KINDS = ["length", "weight", "temperature", "speed"];

/** The conversion of `text`: every rule of the direction `to` names, the original's way. */
export function conversion(text: string, kinds: string[], digits: number, to: string) {
  const nextKinds = Kind.ALL.filter((kind) => kinds.includes(enumName(kind)));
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
  const rows = [
    uiLib.row([
      uiLib.setting(
        "My units",
        "The units you use and want things converted to. Imperial converts metric units into imperial, Metric the other way, as the original does.",
        uiLib.segmented("seg.to", words, chosen),
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
const host = new Host();
let currentRoom = "";
/** Conversions asked for from the hover bar, by message id: drawn under that message, as the original's accessory is. */
let shown: Record<string, any> = Object.create(null);
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentRoom;
}
function getKinds() {
  return KINDS.filter((kind) => host.boolean(kind)).map((kind) => kind);
}
function run(text: string) {
  const kinds = getKinds();
  const nextKinds = kinds.map((item) => item);
  return conversion(
    text,
    nextKinds,
    Math.trunc(Math.min(6, Math.max(0, integerSetting(host, "digits")))),
    host.string("to"),
  );
}
/** The hover bar button, or none. */
function draw() {
  if (host.boolean("button")) {
    uiLib.set_slot(
      "message.actions",
      uiLib.tree([uiLib.row([uiLib.icon_button("convert", "refresh", "Convert units")])]),
    );
  } else {
    uiLib.clear_slot("message.actions");
  }
}
/** The message's own text converted, kept and drawn under it as the original's accessory is: the text, a dash and a Dismiss. */
function show(message: string, text: string) {
  if (Object.keys(shown).length >= 200) {
    shown = Object.create(null);
  }
  const converted = run(text);
  shown[message] = converted;
  redecorate();
}
function fetch(message: string) {
  const room = openRoom();
  if (room.length === 0) return;
  const answer = host.ask(
    "messages.get",
    {
      room,
      message,
    },
    `get:${message}`,
  );
  if (answer != null) {
    got(message, answer);
  }
}
function got(message: string, answer: any) {
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    const text =
      filterValue(asString(getField(value, "body_raw")), (text) => !isEmpty(text)) ??
      asString(getField(value, "body")) ??
      "";
    if (!isEmpty(text)) {
      show(message, text);
    }
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    page(host.string("to"));
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    const message = tag.startsWith("get:") ? tag.slice("get:".length) : undefined;
    if (message != null) {
      got(message, answer);
    }
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}
register({
  decorate(request: Message) {
    const text = getField(shown, request.message);
    if (text != null) {
      const tree = uiLib.tree([
        uiLib.row([uiLib.muted(`${text} - `), uiLib.small(uiLib.link_button("dismiss", "Dismiss"))]),
      ]);
      return Decoration.card(tree).intoAnswer();
    }
    if (!host.boolean("auto") || request.body.length === 0) return;
    const nextText = asString(request.body_raw) || request.body;
    const converted = run(nextText);
    if (converted === nextText) return;
    return Decoration.annotation(converted, "muted").intoAnswer();
  },
  activate() {
    host.load(manifest);
    for (const kind of KINDS) {
      migrate(host, "kinds", kind, (old: Json) => {
        const text = asString(old);
        if (text == null) return;
        return some(splitText(text, ","), (k) => eqIgnoreAsciiCase(k.trim(), kind));
      });
    }
    host.read_all();
    page(host.string("to"));
    draw();
    return;
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "seg.to") {
          const unit = MY_UNITS.find(([, label]) => label === value);
          if (unit) host.set("to", unit[0]);
        }
        page(host.string("to"));
        return;
      }
    }
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      if (id === "dismiss") {
        const message = (subject.startsWith("e:") ? subject.slice("e:".length) : undefined) ?? subject;
        if (remove(shown, message) != null) {
          redecorate();
        }
        return;
      }
    }
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      if (id === "convert") {
        fetch((subject.startsWith("e:") ? subject.slice("e:".length) : undefined) ?? subject);
      }
    }
  },
  command(command: Command) {
    const value = command.options.text;
    if (typeof value !== "string") return "none";
    return {
      notice: {
        text: run(value),
      },
    };
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
