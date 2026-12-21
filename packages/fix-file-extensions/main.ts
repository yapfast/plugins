import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, settingField, settingRows } from "../../kit/host";
export const BUILT_IN: [string, string[]][] = [
  [".ogg", [".ogv", ".oga", ".ogx", ".ogm", ".spx", ".aac", ".wma"]],
  [".jpg", [".jpe", ".jif", ".jfi", ".pjpeg", ".pjp", ".bmp", ".tiff", ".tif"]],
  [".svg", [".svgz", ".ai", ".eps"]],
  [".mp4", [".m4v", ".m4r", ".m4p", ".avi", ".mkv", ".wmv", ".flv", ".3gp"]],
  [".m4a", [".m4b", ".aiff"]],
  [".mov", [".movie", ".qt", ".asf", ".rm", ".rmvb"]],
  [".png", [".ico", ".cur"]],
];

/** Where a name's extension starts: `.tar.gz` and its kind count as one. */
export function extensionAt(name: string) {
  const tar = name.toLowerCase().lastIndexOf(".tar.");
  if (tar >= 0) return tar;
  const dot = name.lastIndexOf(".");
  if (dot > 0) return dot;
}

export function fixed(name: string, rules: [string, string][], defaults: boolean) {
  const at = extensionAt(name);
  if (at == null) return;
  const ext = name.slice(at);
  const lower = ext.toLowerCase();
  const custom = rules.find(([from]) => from.toLowerCase() === lower)?.[1];
  const target =
    custom ?? (defaults ? BUILT_IN.find(([, aliases]) => aliases.includes(lower))?.[0] : undefined);
  if (target && target !== ext) return name.slice(0, at) + target;
}

function dotted(text: string) {
  const value = text.trim();
  return value && !value.startsWith(".") ? "." + value : value;
}

const host = new Host();

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    host.absorb(batch);
  },
  hook({ hook, subject }) {
    if (hook !== "attachment_pre_upload") return "unchanged";
    const rules = settingRows(host, "rules")
      .map((row): [string, string] => [dotted(settingField(row, "from")), dotted(settingField(row, "to"))])
      .filter(([from, to]) => from && to);
    const name = fixed(subject.attachment.name, rules, host.boolean("defaults"));
    return name
      ? {
          changed: {
            attachment: {
              ...subject.attachment,
              name,
            },
          },
        }
      : "unchanged";
  },
});
