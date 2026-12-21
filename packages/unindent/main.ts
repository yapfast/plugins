import { register, type Batch, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";

/** The lines of one block's body without their shared leading spaces. */
export function unindent(body: string, tabs: boolean) {
  const nextBody = tabs ? h.replace(body, "\t", "    ") : body;
  const shared =
    h.min(
      h.map(
        h.filter(h.lines(nextBody), (line) => !h.is_empty(line.trim())),
        (line) => h.len(line) - h.len(h.trim_start_matches(line, " ")),
      ),
    ) ?? 0;
  if (shared === 0) return nextBody;
  return h
    .collect(
      h.map(h.split(nextBody, "\n"), (line) => {
        if (h.len(line) >= shared && h.all(h.bytes(line.slice(0, shared)), (b) => b === " ".charCodeAt(0)))
          return line.slice(shared);
        return h.trim_start_matches(line, " ");
      }),
    )
    .join("\n");
}

/** `text` with every multi-line fenced block unindented; `undefined` if none changed. */
export function apply(text: string, tabs: boolean, trimBlank: boolean) {
  let out = "";
  let rest = text;
  let entry;
  let open;
  while (((entry = h.find(rest, "```")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 3);
    const findResult = h.find(after, "```");
    if (findResult == null) {
      out += rest.slice(open);
      rest = "";
      break;
    }
    const close = findResult;
    const inner = after.slice(0, close);
    const splitOnceResult = h.split_once(inner, "\n");
    if (splitOnceResult != null) {
      const [language, body] = splitOnceResult;
      const result = (() => {
        const rsplitOnceResult = h.rsplit_once(body, "\n");
        if (
          rsplitOnceResult != null &&
          (() => {
            const [, last] = rsplitOnceResult;
            return h.is_empty(last.trim());
          })()
        ) {
          const [head] = rsplitOnceResult;
          return [head, "\n"];
        } else {
          return [body, ""];
        }
      })();
      const [nextBody, tail] = result;
      let fixed = unindent(nextBody, tabs);
      if (trimBlank) {
        fixed = h.trim_matches(fixed, (c: string) => c === "\n" || c === "\r");
      }
      out += "```";
      out += language;
      out += "\n";
      out += fixed;
      out += tail;
    } else {
      out += "```";
      out += inner;
    }
    out += "```";
    rest = after.slice(close + 3);
  }
  out += rest;
  return out !== text ? out : undefined;
}

export class Unindent {
  host = new Host();

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleHook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = true;
    } else if (nextHook === "message_pre_edit") {
      wanted = this.host.boolean("edits");
    } else {
      wanted = false;
    }
    const filterResult = wanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const applyResult = apply(draft.body, this.host.boolean("tabs"), this.host.boolean("trim_blank"));
    if (applyResult != null) {
      const body = applyResult;
      return {
        changed: {
          draft: Object.assign(h.clone(draft), {
            body,
          }),
        },
      };
    } else return "unchanged";
  }
}

const plugin = new Unindent();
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
