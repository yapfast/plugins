import { register, type Batch, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, settingField, settingRows } from "../../kit/host";

export const BUILT_IN = [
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
  const lower = name.toLowerCase();
  {
    const at = h.rfind(lower, ".tar.");
    if (at != null) return at;
  }
  return h.filter(h.rfind(name, "."), (at) => at > 0);
}

/** The name under the right extension, or `undefined` if it stays. */
export function fixed(name: string, own: [string, string][], defaults: boolean) {
  try {
    const at = h.requireValue(extensionAt(name));
    const splitAtResult = h.split_at(name, at);
    const [stem, ext] = splitAtResult;
    const lower = ext.toLowerCase();
    const target = h.requireValue(
      h.otherwise(
        h.map(
          own.find((item) => {
            const from = item[0];
            return from.toLowerCase() === lower;
          }),
          (item) => {
            const to = item[1];
            return h.as_str(to);
          },
        ),
        () =>
          defaults
            ? h.map(
                BUILT_IN.find((item) => {
                  const olds = item[1];
                  return h.contains(olds, h.as_str(lower));
                }),
                (item) => item[0],
              )
            : undefined,
      ),
    );
    return !h.equal(target, ext) ? `${stem}${target}` : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function dotted(text: string) {
  const nextText = text.trim();
  if (nextText.length === 0 || nextText.startsWith(".")) return nextText;
  return `.${nextText}`;
}

export class Fix {
  host = new Host();

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "attachment_pre_upload" ? hook.subject.attachment : undefined;
    if (filterResult == null) return "unchanged";
    const file = filterResult;
    const own = h.collect(
      h.filter(
        h.map(h.iter(settingRows(this.host, "rules")), (row) => [
          dotted(settingField(row, "from")),
          dotted(settingField(row, "to")),
        ]),
        (item) => {
          const [from, to] = item;
          return from.length !== 0 && to.length !== 0;
        },
      ),
    );
    const fixedResult = fixed(file.name, own, this.host.boolean("defaults"));
    if (fixedResult != null) {
      const name = fixedResult;
      return {
        changed: {
          attachment: Object.assign(h.clone(file), {
            name,
          }),
        },
      };
    } else return "unchanged";
  }
}

const plugin = new Fix();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
