import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";

import { xxh64 } from "./hash";

export function hash(id, seed) {
  return xxh64(h.as_bytes(`${id}${seed}`));
}
export function hsl(hue, saturation, lightness) {
  let value5 = [h.clamp(saturation, 0.0, 100.0) / 100.0, h.clamp(lightness, 0.0, 100.0) / 100.0];
  let s = value5[0];
  let l = value5[1];
  let c = (1.0 - Math.abs(2.0 * l - 1.0)) * s;
  let h6 = h.rem_euclid(hue, 360.0) / 60.0;
  let x = c * (1.0 - Math.abs((h6 % 2.0) - 1.0));
  let value8 = (() => {
    const value7 = h.integer(h6);
    if (value7 === 0) {
      return [c, x, 0.0];
    } else if (value7 === 1) {
      return [x, c, 0.0];
    } else if (value7 === 2) {
      return [0.0, c, x];
    } else if (value7 === 3) {
      return [0.0, x, c];
    } else if (value7 === 4) {
      return [x, 0.0, c];
    } else {
      return [c, 0.0, x];
    }
  })();
  let r = value8[0];
  let g = value8[1];
  let b = value8[2];
  let m = l - c / 2.0;
  let byte = (v) => h.integer(h.clamp(Math.round((v + m) * 255.0), 0.0, 255.0));
  return (byte(r) << 16) | (byte(g) << 8) | byte(b);
}
export function colour_of(id, seed, saturation, lightness) {
  return hsl(Number(hash(id, seed) % 360n), saturation, lightness);
}
export function page() {
  let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Colors", [form(["lightness", "saturation", "seed"])]);
  rows = h.extended(rows, uiLib.group("Who gets one", [form(["only_uncoloured", "only_dms", "own"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
export class Irc {
  host = new hostLib.Host();
  $identity(request) {
    if (request.own && !this.host.boolean("own")) {
      return undefined;
    }

    if (this.host.boolean("only_dms") && request.server != null) {
      return undefined;
    }

    {
      let value9;
      let server;
      let value10;
      let member;
      if (
        this.host.boolean("only_uncoloured") &&
        ((value9 = request.server), value9 != null) &&
        ((server = value9), true) &&
        ((value10 = this.host.ask("people.member", { server: server, person: request.person }, "member")),
        value10 != null && h.has(value10, "ok")) &&
        ((member = value10.ok), true) &&
        h.is_some_and(h.as_u64(member?.["colour"]), (c) => !h.equal(c, 0))
      ) {
        return undefined;
      }
    }
    let id = textLib.discord_id(request.person) ?? request.person;
    let colour = colour_of(
      id,
      this.host.string("seed"),
      hostLib.number(this.host, "saturation"),
      hostLib.number(this.host, "lightness"),
    );
    return { name_colour: colour };
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    page();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.refresh_identity(undefined);
      indexLib.redecorate();
    }
  }
}
const plugin = new Irc();
register({
  identity(request) {
    return plugin.$identity(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
