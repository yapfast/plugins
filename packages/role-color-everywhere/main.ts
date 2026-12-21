import { call, register, type Batch, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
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
  const chosen = YAPFAST_LACKS.filter((item) => {
    const key = item[1];
    return on(key);
  }).map((item) => item[0]);
  if (chosen.length === 0) return;
  const takesOver = (place: string) => lightenBy > 0 && !!(place === "Message" || place === "MemberList");
  return Place.ALL.filter((place) => chosen.includes(place) || takesOver(place));
}

/** `colour` mixed `percent` toward white. */
export function lighten(colour: number, percent: number) {
  const mix = (channel: number) => channel + Math.trunc(((255 - channel) * Math.min(percent, 100)) / 100);
  return (mix((colour >> 16) & 255) << 16) | (mix((colour >> 8) & 255) << 8) | mix(colour & 255);
}
const host = new Host();

function identity({ own, server, person }: Person) {
  if (typeof server !== "string" || (own && !host.boolean("own"))) return;
  const member = call("people.member", {
    server,
    person,
  });
  if (member === "unsupported" || !("ok" in member)) return;
  const colour = member.ok?.colour;
  if (!colour || colour < 0 || !Number.isInteger(colour)) return;
  const percent = Math.max(0, Math.min(60, integerSetting(host, "lighten")));
  const enabled = places((key) => host.boolean(key), percent);
  if (enabled) return new Identity().nameColour(lighten(colour, percent)).withPlaces(enabled).intoAnswer();
}

function activate(): undefined {
  host.load(manifest);
}

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    refresh_identity(undefined);
  }
}

register({
  identity,
  activate,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
