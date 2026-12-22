import { call, log } from "@yapfast/sdk";
import { refusal } from "../../kit/request";
import { watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
watchSettings(manifest, (host) => {
  const options = host.boolean("domain")
    ? {
        ask_masked: false,
      }
    : {};
  const error = refusal(call("ui.link_options", options));
  if (error) log(`Link options not set: ${error}`, "warn");
});
