import { log_warn } from "../../kit/helpers";
import { refusal } from "../../kit/request";
import { watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as uiLib from "../../kit/ui";

watchSettings(manifest, (host) => {
  const askMasked = host.boolean("domain") ? false : undefined;
  const error = refusal(uiLib.link_options(askMasked));
  if (error) log_warn("Link options not set: " + error);
});
