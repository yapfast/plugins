import { post, register, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asString,
  failure,
  isFailure,
  find as findItem,
  getField,
  isAsciiAlphanumeric,
  splitOnce,
  removeField,
  setField,
} from "../../kit/helpers";
import { Host, getStored, putStored, settingField, settingFlag, settingRows } from "../../kit/host";
export function parseArguments(text: string) {
  const entries: [string, string][] = [];
  for (const pair of text.split(";")) {
    const index = pair.indexOf("=");
    if (index < 0) continue;
    entries.push([pair.slice(0, index).trim().toLowerCase(), pair.slice(index + 1).trim()]);
  }
  return entries;
}
export function fill(text: string, given: [string, string][]) {
  let out = "";
  let rest = text;
  while (true) {
    const open = rest.indexOf("{{");
    if (open < 0) break;
    out += rest.slice(0, open);
    const close = findItem(rest.slice(open), "}}");
    if (close == null) {
      out += rest.slice(open);
      rest = "";
      break;
    }
    const inside = rest.slice(open + 2, open + close);
    const [key, fallback] = splitOnce(inside, "=") ?? [inside, undefined];
    const name = key.trim().toLowerCase();
    const value = given.find(([key]) => key === name)?.[1] ?? fallback?.trim();
    if (value == null) return failure(`this tag needs \`${name}\`: /tag args:${name}=…`);
    out += value;
    rest = rest.slice(open + close + 2);
  }
  out += rest;
  return out.replaceAll("\\n", "\n");
}

/** `;;name` replaced by each tag's text, for the inline prefix. */
export function expand(body: string, prefix: string, tags: Record<string, Tag>) {
  if (prefix.length === 0 || !body.includes(prefix)) return body;
  let out = "";
  let rest = body;
  while (true) {
    const at = rest.indexOf(prefix);
    if (at < 0) break;
    out += rest.slice(0, at);
    const after = rest.slice(at + prefix.length);
    const length =
      findItem(after, (c) => !(isAsciiAlphanumeric(c) || c === "-" || c === "_")) ?? after.length;
    const name = after.slice(0, length).toLowerCase();
    const matchedTag = getField(tags, name);
    const match = matchedTag == null ? undefined : fill(matchedTag.text, []);
    if (typeof match === "string") {
      out += match;
    } else {
      out += prefix;
      out += after.slice(0, length);
    }
    rest = after.slice(length);
  }
  out += rest;
  return out;
}
const host = new Host();
let currentRoom = "";
function openRoom() {
  return currentRoom;
}
/** Every tag: the settings' list, then the ones made with `/tag-add`. */
function allTags() {
  const all = Object.create(null);
  for (const row of settingRows(host, "tags")) {
    const name = settingField(row, "name").toLowerCase();
    if (name.length !== 0) {
      all[name] = {
        text: settingField(row, "text"),
        private: settingFlag(row, "private", false),
      };
    }
  }
  const made: Record<string, [string, boolean]> = getStored(host, "made") ?? Object.create(null);
  for (const item of Object.entries(made)) {
    const name = item[0];
    const text = item[1][0];
    const isPrivate = item[1][1];
    all[name] ??= {
      text,
      private: isPrivate,
    };
  }
  return all;
}
function handleResults(batch: Batch) {
  host.absorb(batch);
}
function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}
export type Tag = {
  text: string;
  private: boolean;
};
register({
  activate() {
    host.load(manifest);
  },
  hook(hook: Hook) {
    const match = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (match == null) return "unchanged";
    const draft = match;
    const body = expand(draft.body, host.string("inline"), allTags());
    if (body === draft.body) return "unchanged";
    return {
      changed: {
        draft: {
          ...draft,
          body,
        },
      },
    };
  },
  command(command: Command) {
    const name = (asString(command.options.name) ?? "").trim().toLowerCase();
    const selectedName = command.name;
    if (selectedName === "tag") {
      const tag = removeField(allTags(), name);
      if (tag == null)
        return {
          failed: {
            message: `No tag called \`${name}\`. /tags lists them.`,
          },
        };
      const expanded = fill(tag.text, parseArguments(String(command.options.args ?? "")));
      if (isFailure(expanded)) {
        const why = expanded.failure;
        return {
          failed: {
            message: why,
          },
        };
      }
      if (command.options.private ?? tag.private)
        return {
          notice: {
            text: expanded,
          },
        };
      const room = (command.room || undefined) ?? openRoom();
      if (!room?.length)
        return {
          failed: {
            message: "Open a conversation first.",
          },
        };
      post("messages.send", {
        room,
        body: expanded,
      });
      return "none";
    } else if (selectedName === "tag-add") {
      if (!name?.length || !Array.from(name).every((c) => isAsciiAlphanumeric(c) || c === "-" || c === "_"))
        return {
          failed: {
            message: "A tag's name is letters, digits, - and _.",
          },
        };
      const text = command.options.text;
      if (typeof text !== "string") return "none" as const;
      const made: Record<string, [string, boolean]> = getStored(host, "made") ?? Object.create(null);
      setField(made, name, [text, false]);
      putStored(host, "made", made);
      return {
        notice: {
          text: `Saved the tag \`${name}\`.`,
        },
      };
    } else if (selectedName === "tag-delete") {
      const made: Record<string, [string, boolean]> = getStored(host, "made") ?? Object.create(null);
      if (removeField(made, name) == null)
        return {
          failed: {
            message: `No tag \`${name}\` made with /tag-add; tags in settings are removed there.`,
          },
        };
      putStored(host, "made", made);
      return {
        notice: {
          text: `Removed the tag \`${name}\`.`,
        },
      };
    } else {
      const all = allTags();
      if (Object.keys(all).length === 0)
        return {
          notice: {
            text: "No tags yet: /tag-add makes one.",
          },
        };
      const names = Object.keys(all).map((nextName) => `\`${nextName}\``);
      return {
        notice: {
          text: `Your tags: ${names.join(", ")}`,
        },
      };
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
