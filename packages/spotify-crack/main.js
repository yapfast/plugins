import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };

import * as hostLib from "../../kit/host";
export const SET_OVERRIDES = "spotify.set_overrides";
export function overrides(no_auto_pause, keep_activity_on_idle) {
  return { premium: true, no_auto_pause: no_auto_pause, keep_activity_on_idle: keep_activity_on_idle };
}
export class SpotifyCrack {
  host = new hostLib.Host();
  $apply() {
    let payload = overrides(
      this.host.boolean("no_spotify_auto_pause"),
      this.host.boolean("keep_spotify_activity_on_idle"),
    );
    this.host.ask(SET_OVERRIDES, payload, "overrides");
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$apply();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$apply();
    }
  }
}
const plugin = new SpotifyCrack();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
