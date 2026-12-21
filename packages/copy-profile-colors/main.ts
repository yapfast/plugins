import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** A colour's hex, `#rrggbb`. */
export function hex(colour: number, upper: boolean) {
  const text = `#${h.format(colour & 0xff_ffff, "06x")}`;
  if (upper) return text.toUpperCase();
  return text;
}

export function rgbParts(colour: number) {
  return [Math.trunc(colour >> 16), (colour >> 8) & 255, colour & 255];
}

export function rgb(colour: number) {
  const rgbPartsResult = rgbParts(colour);
  const r = rgbPartsResult[0];
  const g = rgbPartsResult[1];
  const b = rgbPartsResult[2];
  return `rgb(${r}, ${g}, ${b})`;
}

export function hsl(colour: number) {
  const rgbPartsResult = rgbParts(colour);
  const r = rgbPartsResult[0];
  const g = rgbPartsResult[1];
  const b = rgbPartsResult[2];
  const entry = [Number(r) / 255.0, Number(g) / 255.0, Number(b) / 255.0] as const;
  const r4 = entry[0];
  const g5 = entry[1];
  const b6 = entry[2];
  const max = Math.max(Math.max(r4, g5), b6);
  const min = Math.min(Math.min(r4, g5), b6);
  const light = (max + min) / 2.0;
  const delta = max - min;
  const result = (() => {
    if (delta === 0.0) return [0.0, 0.0];
    {
      const saturation = delta / (1.0 - Math.abs(2.0 * light - 1.0));
      let nextHue;
      if (max === r4) {
        nextHue = 60.0 * h.rem_euclid((g5 - b6) / delta, 6.0);
      } else if (max === g5) {
        nextHue = 60.0 * ((b6 - r4) / delta + 2.0);
      } else {
        nextHue = 60.0 * ((r4 - g5) / delta + 4.0);
      }
      return [nextHue, saturation];
    }
  })();
  const [hue, saturation] = result;
  return `hsl(${Math.trunc(Math.round(hue)) % 360}, ${Math.trunc(Math.round(saturation * 100.0))}%, ${Math.trunc(Math.round(light * 100.0))}%)`;
}

/** The colours as the format says: `equicord` is the original's line. */
export function formatted(colours: number[], format: string, upper: boolean) {
  const hexes = colours.map((c) => hex(c, upper));
  const entry = [format, colours] as const;
  if (entry[0] === "equicord" && entry[1].length === 2) {
    const primary = entry[1][0];
    const secondary = entry[1][1];
    return `Primary-color ${hex(primary, upper)}, Secondary-Color ${hex(secondary, upper)}`;
  } else if (entry[0] === "equicord" && entry[1].length === 1) {
    const only = entry[1][0];
    return `Banner-color ${hex(only, upper)}`;
  } else if (entry[0] === "hex_lines") {
    return hexes.join("\n");
  } else if (entry[0] === "rgb") {
    return colours.map((c) => rgb(c)).join(", ");
  } else if (entry[0] === "hsl") {
    return colours.map((c) => hsl(c)).join(", ");
  } else if (entry[0] === "css" && entry[1].length === 2) {
    const primary = entry[1][0];
    const secondary = entry[1][1];
    return `linear-gradient(${hex(primary, upper)}, ${hex(secondary, upper)})`;
  } else if (entry[0] === "decimal") {
    return colours.map((c) => h.to_string(c & 0xff_ffff)).join(", ");
  } else if (entry[0] === "json") {
    return `[${hexes.map((h10) => `\"${h10}\"`).join(", ")}]`;
  } else {
    return hexes.join(", ");
  }
}

/** A profile's colours: its theme's two, or its banner's one when allowed. */
export function coloursOf(profile: Json, accent: boolean) {
  const theme = h.collect(
    h.filter_map(h.iter(h.as_array(h.get(profile, "theme_colours"))), (c) =>
      h.map(h.as_u64(c), (c11) => h.integer(c11)),
    ),
  );
  if (theme.length >= 2) return [h.clone(theme.slice(0, 2)), true];
  let entry;
  let colour;
  if (accent && ((entry = h.as_u64(h.get(profile, "accent"))), entry != null) && ((colour = entry), true))
    return [[h.integer(colour)], false];
}

export class CopyColours {
  host = new Host();
  room = "";

  /** What the open dialog offers to copy. */
  offered: string[] = [];

  /** What each offered form is, for the toast its Copy shows. */
  offered_names: string[] = [];

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  server() {
    return h.filter(
      h.map(room_parts(this.room), (item) => item[0]),
      (server) => server !== "@me",
    );
  }

  start(person: string, inServer: boolean) {
    const server = inServer ? this.server() : undefined;
    if (inServer && server == null) {
      uiLib.toast("This is a DM, so it copies their main profile's colours");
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
    const answer = this.host.ask("people.profile", payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "selected") return;
    if (tag === "copy") {
      if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        uiLib.toast(`Error copying profile colors! ${reason}`);
      }
      return;
    }
    let nextProfile;
    if (h.has(answer, "ok")) {
      const profile = answer.ok;
      nextProfile = profile;
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      uiLib.toast(`Couldn't read their profile: ${reason}`);
      return;
    } else {
      return;
    }
    const name = h.filter(h.as_str(h.get(nextProfile, "name")), (n) => !h.is_empty(n)) ?? "They";
    const coloursOfResult = coloursOf(nextProfile, this.host.boolean("accent"));
    if (coloursOfResult == null) {
      const place = tag === "server" ? "server profile" : "profile";
      uiLib.toast(`No profile colors found! ${name} hasn't given their ${place} a theme`);
      return;
    }
    const [colours, theme] = coloursOfResult;
    const format = this.host.string("format");
    const upper = this.host.boolean("upper");
    if (format === "pick") {
      this.offer(name, colours, theme, upper);
      return;
    }
    const text = formatted(colours, format, upper);
    const entry = theme
      ? ["profile colors", "Profile colors copied to clipboard!"]
      : ["banner color (no theme)", "Banner color copied to clipboard!"];
    const [what, said] = entry;
    this.copy(text, `${name}'s ${what}`, said);
  }

  /** Copies `text` (`what` it is), and says `said` as the original's toast. */
  copy(text: string, what: string, said: string) {
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    if (askResult != null && h.has(askResult, "denied")) {
      this.offered = [text];
      this.offered_names = [what];
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title(what)]),
          uiLib.row([uiLib.muted("The profile came after the click could copy. Copy it from here.")]),
          uiLib.row([uiLib.code(text)]),
          uiLib.end_buttons([uiLib.primary("copy.0", "Copy")]),
        ]),
      );
    } else if (askResult != null && h.has(askResult, "error")) {
      const message = h.reason(askResult);
      uiLib.toast(`Error copying profile colors! ${message}`);
    } else if (this.host.boolean("toast")) {
      uiLib.toast(said);
    }
  }

  /** Every form of every colour, each with Copy. */
  offer(name: string, colours: number[], theme: boolean, upper: boolean) {
    let rows = [uiLib.row([uiLib.title(`${name}'s ${theme ? "profile colors" : "banner color"}`)])];
    let offered = [];
    let names = [];
    const labels = theme ? ["Primary", "Secondary"] : ["Banner"];
    for (const item of h.items(h.zip(h.iter(colours), labels))) {
      const [colour, label] = item;
      if (rows.length > 1) {
        rows.push(uiLib.row([uiLib.divider()]));
      }
      rows.push(uiLib.row([uiLib.swatch(hex(colour, upper), ""), uiLib.caption(label)]));
      for (const nextItem of [
        ["Hex", hex(colour, upper)],
        ["RGB", rgb(colour)],
        ["HSL", hsl(colour)],
        ["Discord's number", h.to_string(colour & 0xff_ffff)],
      ]) {
        const [kind, form] = nextItem;
        rows.push(
          uiLib.row([
            uiLib.setting(form, kind, uiLib.small(uiLib.secondary(`copy.${offered.length}`, "Copy"))),
          ]),
        );
        names.push(`the ${label.toLowerCase()} colour's ${kind === "Discord's number" ? "number" : kind}`);
        offered.push(form);
      }
    }
    if (colours.length === 2) {
      const both = formatted(colours, "equicord", upper);
      const css = formatted(colours, "css", upper);
      rows.push(uiLib.row([uiLib.divider()]));
      rows.push(
        uiLib.row([
          uiLib.swatch(hex(colours[0], upper), ""),
          uiLib.swatch(hex(colours[1], upper), ""),
          uiLib.caption("Both"),
        ]),
      );
      for (const item of [
        ["As the original copies them", both, "both colours"],
        ["CSS gradient", css, "the CSS gradient"],
      ]) {
        const kind = item[0];
        const form = item[1];
        const what = item[2];
        rows.push(
          uiLib.row([
            uiLib.setting(form, kind, uiLib.small(uiLib.secondary(`copy.${offered.length}`, "Copy"))),
          ]),
        );
        names.push(what);
        offered.push(form);
      }
    }
    this.offered = offered;
    this.offered_names = names;
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "main") {
        this.start(target, false);
      } else if (action === "server") {
        this.start(target, true);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const index = h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n)));
      const text = h.and_then(index, (n) => h.clone(h.get(this.offered, n)));
      if (text != null) {
        const what = h.otherwise(
          h.and_then(index, (n) => h.clone(h.get(this.offered_names, n))),
          () => "the colour",
        );
        this.copy(text, what, "Copied to clipboard!");
      }
    }
  }
}

const plugin = new CopyColours();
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
