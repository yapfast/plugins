// Port of the Yapfast catalog's Signature (6gah, GPL-3.0-or-later).
import meta from "./yapfast-plugin.json";
import { handlers, definePlugin, settings, call, post, register, setting, type Cell } from "@yapfast/sdk";

let override: boolean | undefined;
let changes: string | undefined;

function enabled() {
  return override ?? setting("start_on", true);
}

function draw() {
  if (!setting("show_button", true)) {
    post("ui.clear_slot", {
      slot: "composer",
    });
    return;
  }
  const selected = enabled();
  const text = selected ? "Disable Signature" : "Enable Signature";
  const button: Cell = {
    kind: "button",
    id: "toggle",
    text,
    tooltip: text,
    selected: selected || undefined,
    icon: selected ? "pencil-off" : "pencil",
    tone: selected ? "danger" : undefined,
  };
  post("ui.set_slot", {
    slot: "composer",
    tree: {
      rows: [
        {
          cells: [button],
        },
      ],
    },
  });
}
const { id, name, version, description } = meta;

function field(key: string) {
  return meta.settings.find((item) => item.key === key)!;
}
const plugin = definePlugin({
  id,
  name,
  version,
  description,
  settings: {
    name: settings.string({
      label: field("name").label,
      default: String(field("name").default),
    }),
    header: settings.string({
      label: field("header").label,
      default: String(field("header").default),
    }),
    skip_short: settings.bool({
      label: field("skip_short").label,
      default: Boolean(field("skip_short").default),
    }),
  },
  activate() {
    const saved = call("storage.get", {
      key: "on",
    });
    if (saved !== "unsupported" && "ok" in saved && typeof saved.ok === "boolean") override = saved.ok;
    const watch = call("settings.on_change");
    if (watch !== "unsupported" && "pending" in watch) changes = watch.pending.tag;
    draw();
  },
  batch({ results }) {
    if (results.some((result) => String(result.call) === changes)) draw();
  },
  input({ kind, id, action }) {
    const actionId = kind === "widget" ? id : kind === "menu" || kind === "keybind" ? action : undefined;
    if (actionId !== "toggle") return;
    override = !enabled();
    post("storage.set", {
      key: "on",
      value: override,
    });
    draw();
  },
  hooks: {
    messagePreSend({ draft, settings }) {
      if (!enabled()) return;
      const { body } = draft;
      const name = settings.name.trim();
      if (!name || !body.trim() || (settings.skip_short && !/\S\s+\S/.test(body))) return;
      const line = [settings.header.trim(), name].filter(Boolean).join(" ");
      if (body.trimEnd().endsWith(line)) return;
      return {
        ...draft,
        body: body + "\n" + line,
      };
    },
  },
});
register(
  handlers(plugin, {
    call,
    post,
  }),
);
