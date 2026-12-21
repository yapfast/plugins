import { call, register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { as_bytes as asBytes, rem_euclid as remEuclid } from "../../kit/helpers";
import { Host, numericSetting } from "../../kit/host";
import { redecorate, refresh_identity as refreshIdentity } from "../../kit/index";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";
import { xxh64 } from "./hash";

export function hash(id: string, seed: string) {
  return xxh64(asBytes(`${id}${seed}`));
}

/** `0xRRGGBB` from hue (degrees), saturation and lightness (percent). */
export function hsl(hue: number, saturation: number, lightness: number) {
  const [s, l] = [
    Math.min(100.0, Math.max(0.0, saturation)) / 100.0,
    Math.min(100.0, Math.max(0.0, lightness)) / 100.0,
  ];
  const c = (1.0 - Math.abs(2.0 * l - 1.0)) * s;
  const h6 = remEuclid(hue, 360.0) / 60.0;
  const x = c * (1.0 - Math.abs((h6 % 2.0) - 1.0));
  const [r, g, b] = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][Math.floor(h6)];
  const m = l - c / 2.0;
  const byte = (v: number) => Math.trunc(Math.min(255.0, Math.max(0.0, Math.round((v + m) * 255.0))));
  return (byte(r) << 16) | (byte(g) << 8) | byte(b);
}

/** A person's colour. */
export function colourOf(id: string, seed: string, saturation: number, lightness: number) {
  return hsl(Number(hash(id, seed) % 360n), saturation, lightness);
}

/** The settings page: the manifest's form in two groups. */
export function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Colors", [form(["lightness", "saturation", "seed"])]);
  rows.push(...ui.group("Who gets one", [form(["only_uncoloured", "only_dms", "own"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

const host = new Host();

register({
  identity(request) {
    const { server, person } = request;
    if (request.own && !host.boolean("own")) return;
    if (server != null && host.boolean("only_dms")) return;
    if (typeof server === "string" && host.boolean("only_uncoloured")) {
      const answer = call("people.member", {
        server,
        person,
      });
      if (answer !== "unsupported" && "ok" in answer && answer.ok?.colour) return;
    }
    const id = discordId(request.person) ?? request.person;
    const colour = colourOf(
      id,
      host.string("seed"),
      numericSetting(host, "saturation"),
      numericSetting(host, "lightness"),
    );
    return {
      name_colour: colour,
    };
  },
  activate() {
    host.load(manifest);
    host.read_all();
    page();
  },
  event(batch) {
    if (host.absorb(batch).touched()) {
      refreshIdentity(undefined);
      redecorate();
    }
  },
});
