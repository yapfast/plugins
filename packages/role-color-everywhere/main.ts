import { register, type Batch, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { refresh_identity } from "../../kit/index";
import { Identity, Place } from "../../kit/look";

export const YAPFAST_LACKS = [
  ["Mention", "mentions"],
  ["Voice", "voice"],
  ["Typing", "typing"],
  ["Profile", "profile"],
];

/** The places to colour: the ones switched on, and the author line and member list as well when lightening takes over Yapfast's own colour. None when every switch is off. */
export function places(on: (value: string) => boolean, lightenBy: number) {
  const chosen = h.collect(
    h.map(
      h.filter(h.iter(YAPFAST_LACKS), (item) => {
        const key = item[1];
        return on(key);
      }),
      (item) => item[0],
    ),
  );
  if (chosen.length === 0) return;
  const takesOver = (place: string) => lightenBy > 0 && !!(place === "Message" || place === "MemberList");
  return Place.ALL.filter((place) => h.contains(chosen, place) || takesOver(place));
}

/** `colour` mixed `percent` toward white. */
export function lighten(colour: number, percent: number) {
  const mix = (channel: number) => channel + Math.trunc(((255 - channel) * Math.min(percent, 100)) / 100);
  return (mix((colour >> 16) & 255) << 16) | (mix((colour >> 8) & 255) << 8) | mix(colour & 255);
}

export class RoleColor {
  host = new Host();

  identity(request: Person) {
    try {
      if (request.own && !this.host.boolean("own")) return;
      const server = h.requireValue(h.clone(request.server));
      let nextMember;
      const requireValueResult = h.requireValue(
        this.host.ask(
          "people.member",
          {
            server,
            person: request.person,
          },
          "member",
        ),
      );
      if (h.has(requireValueResult, "ok")) {
        const member = requireValueResult.ok;
        nextMember = member;
      } else {
        return;
      }
      const lightenBy = Math.trunc(h.clamp(integerSetting(this.host, "lighten"), 0, 60));
      const nextPlaces = h.requireValue(places((key) => this.host.boolean(key), lightenBy));
      const colour = h.integer(
        h.requireValue(h.filter(h.as_u64(h.get(nextMember, "colour")), (colour) => colour !== 0)),
      );
      return new Identity().nameColour(lighten(colour, lightenBy)).withPlaces(nextPlaces).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      refresh_identity(undefined);
    }
  }
}

const plugin = new RoleColor();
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
