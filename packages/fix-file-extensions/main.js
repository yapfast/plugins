import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
export const BUILT_IN = [
  [".ogg", [".ogv", ".oga", ".ogx", ".ogm", ".spx", ".aac", ".wma"]],
  [".jpg", [".jpe", ".jif", ".jfi", ".pjpeg", ".pjp", ".bmp", ".tiff", ".tif"]],
  [".svg", [".svgz", ".ai", ".eps"]],
  [".mp4", [".m4v", ".m4r", ".m4p", ".avi", ".mkv", ".wmv", ".flv", ".3gp"]],
  [".m4a", [".m4b", ".aiff"]],
  [".mov", [".movie", ".qt", ".asf", ".rm", ".rmvb"]],
  [".png", [".ico", ".cur"]],
];
export function extension_at(name) {
  let lower = name.toLowerCase();
  {
    let at = h.rfind(lower, ".tar.");
    if (at != null) {
      return at;
    }
  }
  return h.filter(h.rfind(name, "."), (at) => at > 0);
}
export function fixed(name, own, defaults) {
  try {
    let at = h.requireValue(extension_at(name));
    let value2 = h.split_at(name, at);
    let stem = value2[0];
    let ext = value2[1];
    let lower = ext.toLowerCase();
    let target = h.requireValue(
      h.otherwise(
        h.map(
          h.find(h.iter(own), (arg6) => {
            let from = arg6[0];
            return h.equal(from.toLowerCase(), lower);
          }),
          (arg5) => {
            let to = arg5[1];
            return h.as_str(to);
          },
        ),
        () =>
          defaults
            ? (() =>
                h.map(
                  h.find(h.iter(BUILT_IN), (arg4) => {
                    let olds = arg4[1];
                    return h.contains(olds, h.as_str(lower));
                  }),
                  (arg3) => {
                    let new_ = arg3[0];
                    return new_;
                  },
                ))()
            : undefined,
      ),
    );
    return !h.equal(target, ext) ? (() => `${stem}${target}`)() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function dotted(text) {
  let text7 = text.trim();
  if (h.is_empty(text7) || h.starts_with(text7, ".")) {
    return text7;
  } else {
    return `.${text7}`;
  }
}
export class Fix {
  host = new hostLib.Host();
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $hook(_ctx, hook) {
    let value9 = h.filter(hook.subject.attachment, (arg8) => h.equal(hook.hook, "attachment_pre_upload"));
    if (!(value9 != null)) {
      return "unchanged";
    }
    let file = value9;
    let own = h.collect(
      h.filter(
        h.map(h.iter(hostLib.rows(this.host, "rules")), (row) => [
          dotted(hostLib.field(row, "from")),
          dotted(hostLib.field(row, "to")),
        ]),
        (arg10) => {
          let from = arg10[0];
          let to = arg10[1];
          return !h.is_empty(from) && !h.is_empty(to);
        },
      ),
    );
    {
      const value11 = fixed(file.name, own, this.host.boolean("defaults"));
      if (value11 != null) {
        let name = value11;
        return { changed: { attachment: Object.assign(h.clone(file), { name: name }) } };
      } else if (value11 == null) {
        return "unchanged";
      }
    }
  }
}
const plugin = new Fix();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
