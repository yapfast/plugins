// Port of the Yapfast catalog's Copy User Mention (6gah, GPL-3.0-or-later).
import meta from "./yapfast-plugin.json";
import { handlers, definePlugin, settings, call, post, register } from "@yapfast/sdk";

const { id, name, version, description } = meta;
const plugin = definePlugin({
  id,
  name,
  version,
  description,
  settings: { toast: settings.bool({ label: meta.settings[0].label, default: meta.settings[0].default }) },
  input({ kind, action, target }, ctx) {
    if (kind !== "menu" || action !== "copy" || !target) return;
    const id = target.trim();
    const match = /^(?:discord:)?(\d{1,20})$/.exec(id) ?? /^<@!?(\d{1,20})>$/.exec(id);
    const text = match ? `<@${match[1]}>` : /^@.+:/.test(id) ? id : null;
    if (!text) {
      post("ui.toast", { text: "Couldn't copy the mention: they have no Discord ID" });
      return;
    }
    post("clipboard.write", { text });
    if (ctx.settings.toast) post("ui.toast", { text: `Copied ${text}` });
  },
});

register(handlers(plugin, { call, post }));
