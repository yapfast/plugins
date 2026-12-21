import { register, type Batch, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, numericSetting } from "../../kit/host";
import { redecorate, refresh_identity } from "../../kit/index";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";
import { xxh64 } from "./hash";

export function hash(id: string, seed: string) {
  return xxh64(h.as_bytes(`${id}${seed}`));
}

/** `0xRRGGBB` from hue (degrees), saturation and lightness (percent). */
export function hsl(hue: number, saturation: number, lightness: number) {
  const entry = [h.clamp(saturation, 0.0, 100.0) / 100.0, h.clamp(lightness, 0.0, 100.0) / 100.0] as const;
  const [s, l] = entry;
  const c = (1.0 - Math.abs(2.0 * l - 1.0)) * s;
  const h6 = h.rem_euclid(hue, 360.0) / 60.0;
  const x = c * (1.0 - Math.abs((h6 % 2.0) - 1.0));
  const result = (() => {
    const integerResult = Math.trunc(h6);
    if (integerResult === 0) return [c, x, 0.0];
    if (integerResult === 1) return [x, c, 0.0];
    if (integerResult === 2) return [0.0, c, x];
    if (integerResult === 3) return [0.0, x, c];
    if (integerResult === 4) return [x, 0.0, c];
    return [c, 0.0, x];
  })();
  const r = result[0];
  const g = result[1];
  const b = result[2];
  const m = l - c / 2.0;
  const byte = (v: number) => Math.trunc(h.clamp(Math.round((v + m) * 255.0), 0.0, 255.0));
  return (byte(r) << 16) | (byte(g) << 8) | byte(b);
}

/** A person's colour. */
export function colourOf(id: string, seed: string, saturation: number, lightness: number) {
  return hsl(Number(hash(id, seed) % 360n), saturation, lightness);
}

/** The settings page: the manifest's form in two groups. */
export function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Colors", [form(["lightness", "saturation", "seed"])]);
  rows = h.extended(rows, uiLib.group("Who gets one", [form(["only_uncoloured", "only_dms", "own"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

export class Irc {
  host = new Host();

  identity(request: Person) {
    if (request.own && !this.host.boolean("own")) return;
    if (this.host.boolean("only_dms") && request.server != null) return;
    {
      let entry;
      let server;
      let nextEntry;
      let member;
      if (
        this.host.boolean("only_uncoloured") &&
        ((entry = request.server), entry != null) &&
        ((server = entry), true) &&
        ((nextEntry = this.host.ask(
          "people.member",
          {
            server,
            person: request.person,
          },
          "member",
        )),
        nextEntry != null && h.has(nextEntry, "ok")) &&
        ((member = h.get(nextEntry, "ok")), true) &&
        h.is_some_and(h.as_u64(member?.colour), (c) => c !== 0)
      )
        return;
    }
    const id = discord_id(request.person) ?? request.person;
    const colour = colourOf(
      id,
      this.host.string("seed"),
      numericSetting(this.host, "saturation"),
      numericSetting(this.host, "lightness"),
    );
    return {
      name_colour: colour,
    };
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    page();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      refresh_identity(undefined);
      redecorate();
    }
  }
}

const plugin = new Irc();
register({
  identity(request) {
    return plugin.identity(request);
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
