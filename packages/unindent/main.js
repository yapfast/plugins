import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
export function unindent(body, tabs) {
  let body1;
  if (tabs) {
    body1 = h.replace(body, "\t", "    ");
  } else {
    body1 = body;
  }

  let shared =
    h.min(
      h.map(
        h.filter(h.lines(body1), (line) => !h.is_empty(line.trim())),
        (line) => h.len(line) - h.len(h.trim_start_matches(line, " ")),
      ),
    ) ?? 0;
  if (h.equal(shared, 0)) {
    return body1;
  }

  return h
    .collect(
      h.map(h.split(body1, "\n"), (line) => {
        if (
          h.len(line) >= shared &&
          h.all(h.bytes(line.slice(0, shared)), (b) => h.equal(b, " ".charCodeAt(0)))
        ) {
          return line.slice(shared, undefined);
        } else {
          return h.trim_start_matches(line, " ");
        }
      }),
    )
    .join("\n");
}
export function apply(text, tabs, trim_blank) {
  let out = "";
  let rest = text;
  {
    let value2;
    let open;
    while (((value2 = h.find(rest, "```")), value2 != null) && ((open = value2), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 3, undefined);
      let value3 = h.find(after, "```");
      if (!(value3 != null)) {
        out += rest.slice(open, undefined);
        rest = "";
        break;
      }
      let close = value3;
      let inner = after.slice(0, close);
      {
        const value4 = h.split_once(inner, "\n");
        if (value4 != null) {
          let language = value4[0];
          let body = value4[1];
          {
            let value6 = (() => {
              const value5 = h.rsplit_once(body, "\n");
              if (
                value5 != null &&
                (() => {
                  let head = value5[0];
                  let last = value5[1];
                  return h.is_empty(last.trim());
                })()
              ) {
                let head = value5[0];
                let last = value5[1];
                return [head, "\n"];
              } else {
                return [body, ""];
              }
            })();
            let body7 = value6[0];
            let tail = value6[1];
            let fixed = unindent(body7, tabs);
            if (trim_blank) {
              fixed = h.trim_matches(fixed, (c) => h.equal(c, "\n") || h.equal(c, "\r"));
            }

            out += "```";
            out += language;
            out = h.append(out, "\n");
            out += fixed;
            out += tail;
          }
        } else if (value4 == null) {
          out += "```";
          out += inner;
        }
      }
      out += "```";
      rest = after.slice(close + 3, undefined);
    }
  }
  out += rest;
  return !h.equal(out, text) ? out : undefined;
}
export class Unindent {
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
    let wanted8;
    {
      const value9 = hook.hook;
      if (value9 === "message_pre_send") {
        wanted8 = true;
      } else if (value9 === "message_pre_edit") {
        wanted8 = this.host.boolean("edits");
      } else {
        wanted8 = false;
      }
    }
    let value11 = h.filter(hook.subject.draft, (arg10) => wanted8);
    if (!(value11 != null)) {
      return "unchanged";
    }
    let draft = value11;
    {
      const value12 = apply(draft.body, this.host.boolean("tabs"), this.host.boolean("trim_blank"));
      if (value12 != null) {
        let body = value12;
        return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
      } else if (value12 == null) {
        return "unchanged";
      }
    }
  }
}
const plugin = new Unindent();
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
