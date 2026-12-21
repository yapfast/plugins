import { watchSettings, type Host } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };

function applyOverrides(host: Host) {
  host.ask(
    "spotify.set_overrides",
    {
      premium: true,
      no_auto_pause: host.boolean("no_spotify_auto_pause"),
      keep_activity_on_idle: host.boolean("keep_spotify_activity_on_idle"),
    },
    "overrides",
  );
}
watchSettings(manifest, applyOverrides);
