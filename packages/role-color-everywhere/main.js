import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
export const YAPFAST_LACKS = [
  ["Mention", "mentions"],
  ["Voice", "voice"],
  ["Typing", "typing"],
  ["Profile", "profile"],
];
export function places(on, lighten_by) {
  let chosen = h.collect(
    h.map(
      h.filter(h.iter(YAPFAST_LACKS), (arg2) => {
        let key = arg2[1];
        return on(key);
      }),
      (arg1) => {
        let place = arg1[0];
        return place;
      },
    ),
  );
  if (h.is_empty(chosen)) {
    return undefined;
  }

  let takes_over = (place) =>
    lighten_by > 0 &&
    (() => {
      const value3 = place;
      if (value3 === "Message" || value3 === "MemberList") {
        return true;
      } else {
        return false;
      }
    })();
  return h.collect(
    h.filter(h.iter(lookLib.Place.ALL), (place) => h.contains(chosen, place) || takes_over(place)),
  );
}
export function lighten(colour, percent) {
  let mix = (channel) => channel + Math.trunc(((255 - channel) * Math.min(percent, 100)) / 100);
  return (mix((colour >> 16) & 255) << 16) | (mix((colour >> 8) & 255) << 8) | mix(colour & 255);
}
export class RoleColor {
  host = new hostLib.Host();
  $identity(request) {
    try {
      if (request.own && !this.host.boolean("own")) {
        return undefined;
      }

      let server = h.requireValue(h.clone(request.server));
      let member4;
      {
        const value5 = h.requireValue(
          this.host.ask("people.member", { server: server, person: request.person }, "member"),
        );
        if (h.has(value5, "ok")) {
          let member = value5.ok;
          member4 = member;
        } else {
          return undefined;
        }
      }
      let lighten_by = h.integer(h.clamp(hostLib.integer(this.host, "lighten"), 0, 60));
      let places6 = h.requireValue(places((key) => this.host.boolean(key), lighten_by));
      let colour = h.integer(
        h.requireValue(h.filter(h.as_u64(member4?.["colour"]), (colour) => !h.equal(colour, 0))),
      );
      return new lookLib.Identity().$name_colour(lighten(colour, lighten_by)).$places(places6).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.refresh_identity(undefined);
    }
  }
}
const plugin = new RoleColor();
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
