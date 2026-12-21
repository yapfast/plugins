import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  filter as filterValue,
  get as getField,
  has as hasField,
  integer as integerValue,
  iter as sequence,
  map as mapValue,
  parse as parseInteger,
  reason as answerReason,
  strip_prefix as stripPrefix,
  zip,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { room_parts as roomParts } from "../../kit/text";
import * as ui from "../../kit/ui";

/** A colour's hex, `#rrggbb`. */
export function hex(colour: number, upper: boolean) {
  const text = `#${(colour & 0xff_ffff).toString(16).padStart(6, "0")}`;
  if (upper) return text.toUpperCase();
  return text;
}

export function rgbParts(colour: number) {
  return [Math.trunc(colour >> 16), (colour >> 8) & 255, colour & 255];
}

export function rgb(colour: number) {
  const [r, g, b] = rgbParts(colour);
  return `rgb(${r}, ${g}, ${b})`;
}

export function hsl(colour: number) {
  const [r, g, b] = rgbParts(colour);
  const red = r / 255,
    green = g / 255,
    blue = b / 255;
  const max = Math.max(red, green, blue),
    min = Math.min(red, green, blue);
  const light = (max + min) / 2;
  const delta = max - min;
  let hue = 0,
    saturation = 0;
  if (delta) {
    saturation = delta / (1 - Math.abs(2 * light - 1));
    if (max === red) hue = (60 * ((green - blue) / delta + 6)) % 360;
    else if (max === green) hue = 60 * ((blue - red) / delta + 2);
    else hue = 60 * ((red - green) / delta + 4);
  }
  return `hsl(${Math.round(hue) % 360}, ${Math.round(saturation * 100.0)}%, ${Math.round(light * 100.0)}%)`;
}

/** The colours as the format says: `equicord` is the original's line. */
export function formatted(colours: number[], format: string, upper: boolean) {
  const hexes = colours.map((c) => hex(c, upper));
  if (format === "equicord" && colours.length === 2) {
    const primary = colours[0];
    const secondary = colours[1];
    return `Primary-color ${hex(primary, upper)}, Secondary-Color ${hex(secondary, upper)}`;
  } else if (format === "equicord" && colours.length === 1) {
    const only = colours[0];
    return `Banner-color ${hex(only, upper)}`;
  } else if (format === "hex_lines") {
    return hexes.join("\n");
  } else if (format === "rgb") {
    return colours.map((c) => rgb(c)).join(", ");
  } else if (format === "hsl") {
    return colours.map((c) => hsl(c)).join(", ");
  } else if (format === "css" && colours.length === 2) {
    const primary = colours[0];
    const secondary = colours[1];
    return `linear-gradient(${hex(primary, upper)}, ${hex(secondary, upper)})`;
  } else if (format === "decimal") {
    return colours.map((c) => String(c & 0xff_ffff)).join(", ");
  } else if (format === "json") {
    return `[${hexes.map((h10) => `\"${h10}\"`).join(", ")}]`;
  } else {
    return hexes.join(", ");
  }
}

/** A profile's colours: its theme's two, or its banner's one when allowed. */
export function coloursOf(profile: Json, accent: boolean): [number[], boolean] | undefined {
  const theme = (asArray(getField(profile, "theme_colours")) ?? [])
    .map((c) => mapValue(asUnsigned(c), (c11) => integerValue(c11)))
    .filter((value) => value != null);
  if (theme.length >= 2) return [theme.slice(0, 2), true];
  const colour = accent ? asUnsigned(getField(profile, "accent")) : undefined;
  if (colour != null) return [[Math.trunc(colour)], false];
}

const host = new Host();

let room = "";
/** What the open dialog offers to copy. */
let currentOffered: string[] = [];
/** What each offered form is, for the toast its Copy shows. */
let offeredNames: string[] = [];
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function onServer() {
  return filterValue(roomParts(room)?.[0], (server) => server !== "@me");
}

function start(person: string, inServer: boolean) {
  const server = inServer ? onServer() : undefined;
  if (inServer && server == null) {
    ui.toast("This is a DM, so it copies their main profile's colours");
  }
  const tag = server != null ? "server" : "main";
  let payload;
  if (server != null) {
    payload = {
      person,
      server,
    };
  } else {
    payload = {
      person,
    };
  }
  const answer = host.ask("people.profile", payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "selected") return;
  if (tag === "copy") {
    if ((answer !== "unsupported" && "denied" in answer) || (answer !== "unsupported" && "error" in answer)) {
      const reason = answerReason(answer);
      ui.toast(`Error copying profile colors! ${reason}`);
    }
    return;
  }
  let nextProfile;
  if (answer !== "unsupported" && "ok" in answer) {
    const profile = answer.ok;
    nextProfile = profile;
  } else if (
    (answer !== "unsupported" && "denied" in answer) ||
    (answer !== "unsupported" && "error" in answer)
  ) {
    const reason = answerReason(answer);
    ui.toast(`Couldn't read their profile: ${reason}`);
    return;
  } else {
    return;
  }
  const name = (asString(getField(nextProfile, "name")) || undefined) ?? "They";
  const selectedColours = coloursOf(nextProfile, host.boolean("accent"));
  if (selectedColours == null) {
    const place = tag === "server" ? "server profile" : "profile";
    ui.toast(`No profile colors found! ${name} hasn't given their ${place} a theme`);
    return;
  }
  const [colours, theme] = selectedColours;
  const format = host.string("format");
  const upper = host.boolean("upper");
  if (format === "pick") {
    offer(name, colours, theme, upper);
    return;
  }
  const text = formatted(colours, format, upper);
  const [what, said] = theme
    ? ["profile colors", "Profile colors copied to clipboard!"]
    : ["banner color (no theme)", "Banner color copied to clipboard!"];
  copy(text, `${name}'s ${what}`, said);
}
/** Copies `text` (`what` it is), and says `said` as the original's toast. */
function copy(text: string, what: string, said: string) {
  const reply = host.ask(
    "clipboard.write",
    {
      text,
    },
    "copy",
  );
  if (reply != null && hasField(reply, "denied")) {
    currentOffered = [text];
    offeredNames = [what];
    ui.dialog(
      ui.tree([
        ui.row([ui.title(what)]),
        ui.row([ui.muted("The profile came after the click could copy. Copy it from here.")]),
        ui.row([ui.code(text)]),
        ui.end_buttons([ui.primary("copy.0", "Copy")]),
      ]),
    );
  } else if (reply != null && hasField(reply, "error")) {
    const message = answerReason(reply);
    ui.toast(`Error copying profile colors! ${message}`);
  } else if (host.boolean("toast")) {
    ui.toast(said);
  }
}
/** Every form of every colour, each with Copy. */
function offer(name: string, colours: number[], theme: boolean, upper: boolean) {
  const rows = [ui.row([ui.title(`${name}'s ${theme ? "profile colors" : "banner color"}`)])];
  const offered = [];
  const names = [];
  const labels = theme ? ["Primary", "Secondary"] : ["Banner"];
  for (const [colour, label] of zip(sequence(colours), labels)) {
    if (rows.length > 1) {
      rows.push(ui.row([ui.divider()]));
    }
    rows.push(ui.row([ui.swatch(hex(colour, upper), ""), ui.caption(label)]));
    for (const [kind, form] of [
      ["Hex", hex(colour, upper)],
      ["RGB", rgb(colour)],
      ["HSL", hsl(colour)],
      ["Discord's number", String(colour & 0xff_ffff)],
    ]) {
      rows.push(ui.row([ui.setting(form, kind, ui.small(ui.secondary(`copy.${offered.length}`, "Copy")))]));
      names.push(`the ${label.toLowerCase()} colour's ${kind === "Discord's number" ? "number" : kind}`);
      offered.push(form);
    }
  }
  if (colours.length === 2) {
    const both = formatted(colours, "equicord", upper);
    const css = formatted(colours, "css", upper);
    rows.push(ui.row([ui.divider()]));
    rows.push(
      ui.row([
        ui.swatch(hex(colours[0], upper), ""),
        ui.swatch(hex(colours[1], upper), ""),
        ui.caption("Both"),
      ]),
    );
    for (const item of [
      ["As the original copies them", both, "both colours"],
      ["CSS gradient", css, "the CSS gradient"],
    ]) {
      const kind = item[0];
      const form = item[1];
      const what = item[2];
      rows.push(ui.row([ui.setting(form, kind, ui.small(ui.secondary(`copy.${offered.length}`, "Copy")))]));
      names.push(what);
      offered.push(form);
    }
  }
  currentOffered = offered;
  offeredNames = names;
  ui.dialog(ui.tree(rows));
}

function handleResults(batch: Batch) {
  for (const [tag, answer] of host.absorb(batch).replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    room = event.room ?? "";
  }
}

register({
  activate() {
    host.load(manifest);
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      if (action === "main") {
        start(target, false);
      } else if (action === "server") {
        start(target, true);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const index = parseInteger(stripPrefix(id, "copy."));
      const text = mapValue(index, (n) => currentOffered[n]);
      if (text != null) {
        const what = mapValue(index, (n) => offeredNames[n]) ?? "the colour";
        copy(text, what, "Copied to clipboard!");
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
