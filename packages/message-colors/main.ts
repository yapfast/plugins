import { register, type Batch } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { clamp, hydrate } from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, redecorate } from "../../kit/index";
import * as ui from "../../kit/ui";

export function hex(text: string) {
  if (!/^[a-f\d]{3,4}$|^[a-f\d]{6}([a-f\d]{2})?$/i.test(text)) return;
  return "#" + (text.length <= 4 ? text.replace(/./g, "$&$&") : text).toLowerCase();
}

function parts(inside: string) {
  return inside
    .split(/[, /]+/)
    .map((part) => part.replace(/%+$/, "").replace(/(?:deg)+$/, ""))
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite);
}

export function hsl(hue: number, saturation: number, lightness: number) {
  const s = clamp(saturation, 0, 100) / 100;
  const l = clamp(lightness, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const sector = (((hue % 360) + 360) % 360) / 60;
  const x = chroma * (1 - Math.abs((sector % 2) - 1));
  const channels = [
    [chroma, x, 0],
    [x, chroma, 0],
    [0, chroma, x],
    [0, x, chroma],
    [x, 0, chroma],
    [chroma, 0, x],
  ];
  const offset = l - chroma / 2;
  return channels[Math.floor(sector)].map((channel) => clamp(Math.round((channel + offset) * 255), 0, 255));
}

function byte(color: string, at: number) {
  return Number.parseInt(color.slice(at, at + 2), 16) / 255;
}

/** Black or white words on a ground of `value` (`#rrggbb[aa]`), as the original flips them: a ground whose relative lightness (0 to 255) is over 115 takes dark words. */
export function inkOn(value: string) {
  if (lightness(value) > 115.0) return "#1e1f22";
  return "#ffffff";
}

/** A colour's relative lightness, 0 to 255. */
export function lightness(value: string) {
  const channel = (at: number) => {
    const v = byte(value, at);
    if (v <= 0.04045) return v / 12.92;
    return ((v + 0.055) / 1.055) ** 2.4;
  };
  return (0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)) * 255.0;
}

/** Whether words in this colour would vanish on a dark or a light ground (under 20% or over 85% lightness): those take the colour as a ground instead, which reads on either theme. */
export function vanishes(value: string) {
  const channels = [1, 3, 5].map((at) => byte(value, at));
  const share = (Math.max(...channels) + Math.min(...channels)) / 2;
  return share < 0.2 || share > 0.85;
}

/** The colour codes in `body`, as (what was written, `#rrggbb[aa]`), once each. */
export function codes(body: string, forms: string, short: boolean, most: number) {
  const out: [string, string][] = [];
  let i = 0;
  if (!body.includes("#") && (forms !== "all" || !body.includes("("))) return out;
  let [tick, fence] = [false, false];
  while (i < body.length && out.length < most) {
    if (!"`#rh".includes(body[i])) {
      i++;
      continue;
    }
    const rest = body.slice(i);
    if (rest.startsWith("```")) {
      fence = !fence;
      i += 3;
      continue;
    }
    if (rest.startsWith("`")) {
      tick = !tick;
      i += 1;
      continue;
    }
    if (tick || fence) {
      i += 1;
      continue;
    }
    if (i && /[\p{L}\p{N}/&#]/u.test(body[i - 1])) {
      i++;
      continue;
    }
    let value: string | undefined;
    let written = "";
    if (rest.startsWith("#")) {
      const digits = /^#([a-zA-Z0-9]*)/.exec(rest)?.[1] ?? "";
      if (digits.length >= 6 || (forms !== "long" && short && /\D/.test(digits))) value = hex(digits);
      written = "#" + digits;
    } else if (forms === "all") {
      const match = /^(rgba?|hsla?)\(([^)]*)\)/.exec(rest);
      if (match) {
        const numbers = parts(match[2]);
        if (numbers.length >= 3) {
          const channels = match[1].startsWith("rgb")
            ? numbers.slice(0, 3).map((n) => Math.trunc(clamp(n, 0, 255)))
            : hsl(numbers[0], numbers[1], numbers[2]);
          written = match[0];
          value = "#" + channels.map((n) => n.toString(16).padStart(2, "0")).join("");
        }
      }
    }
    if (!value) {
      i++;
      continue;
    }
    if (!out.some(([known]) => known === written)) out.push([written, value]);
    i += written.length;
  }
  return out;
}

const host = new Host();

function decorate(request: DecorateRequest) {
  if (request.body.length === 0 || (request.own && !host.boolean("mine"))) return;
  const most = Math.min(Math.trunc(Math.max(integerSetting(host, "most"), 1)), Mark.MAX);
  const found = codes(request.body, host.string("forms"), host.boolean("short_hex"), most);
  if (!found.length) return;
  const render = host.string("render");
  if (render === "block") {
    const cells = found.map(([written, color]) => ui.swatch(color, ui.clip(written, 40)));
    return Decoration.card(ui.tree([ui.row(cells)])).intoAnswer();
  }
  const decoration = new Decoration();
  for (const [written, color] of found) {
    const mark =
      render === "background" || vanishes(color)
        ? Mark.create(written, "colour").withBackground(color).withColour(inkOn(color))
        : Mark.coloured(written, color);
    decoration.marks.push(mark);
  }
  return decoration.intoAnswer();
}

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    redecorate();
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
