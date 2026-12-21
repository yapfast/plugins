import { post, register, type Answer, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host } from "../../kit/host";
import { isMessage, message as eventMessage } from "../../kit/helpers";

type Substitution = {
  find: string;
  replace: string;
  flags: string;
};

type OwnMessage = {
  id: string;
  body: string;
  files: boolean;
};
const host = new Host();
const histories = new Map<string, OwnMessage[]>();
let currentRoom = "";

// Keep escapes until we know whether this is a literal or a regular expression.

function parse(text: string): Substitution | undefined {
  const source = text.trim();
  const separator = source[1];
  if (source[0] !== "s" || !separator || !"/|$#@!".includes(separator)) return;
  let start = 2;
  let find: string | undefined;
  for (let i = start; i < source.length; i++) {
    if (source[i] === "\\") {
      i++;
      continue;
    }
    if (source[i] !== separator) continue;
    if (find === undefined) {
      find = source.slice(start, i);
      start = i + 1;
      continue;
    }
    const flags = source.slice(i + 1);
    if (/^[rgmisudyv]*$/.test(flags))
      return {
        find,
        replace: source.slice(start, i),
        flags,
      };
    return;
  }
  if (find !== undefined)
    return {
      find,
      replace: source.slice(start),
      flags: "",
    };
}

function literal(text: string) {
  return text.replace(/\\([*?+/])/g, "$1");
}

function apply({ find, replace, flags }: Substitution, body: string) {
  const global = flags.includes("g");
  if (flags.includes("r") === host.boolean("regex_by_default")) {
    const needle = literal(find);
    if (!needle) return body;
    const value = literal(replace);
    return global ? body.replaceAll(needle, () => value) : body.replace(needle, () => value);
  }
  if (find.length > 65536)
    return {
      failure: "that regular expression doesn't compile: Pattern too long",
    };
  const ignoreCase = find.startsWith("(?i)") || flags.includes("i");
  const modes =
    (global ? "g" : "") +
    (ignoreCase ? "i" : "") +
    (flags.includes("m") ? "m" : "") +
    (flags.includes("s") ? "s" : "");
  try {
    return body.replace(new RegExp(find.replace(/^\(\?i\)/, ""), modes), replace);
  } catch (error) {
    return {
      failure: `that regular expression doesn't compile: ${error}`,
    };
  }
}

function remember(message: MessageView) {
  if (!message.author.own || message.deleted) return;
  const { room, id, attachments } = message;
  const items = histories.get(room) ?? [];
  const own = {
    id,
    body: message.body_raw || message.body,
    files: !!attachments?.length,
  };
  const index = items.findIndex((item) => item.id === id);
  if (index >= 0) items[index] = own;
  else {
    items.push(own);
    if (items.length > 30) items.shift();
  }
  histories.set(room, items);
}

function edit(room: string, expression: Substitution, replyTo?: string) {
  const items = histories.get(room) ?? [];
  const index = replyTo == null ? items.length - 1 : items.findIndex((item) => item.id === replyTo);
  const own = items[index];
  if (!own)
    return {
      failure: replyTo == null ? "no recent message of yours to edit" : "you can only edit your own messages",
    };
  const body = apply(expression, own.body);
  if (typeof body !== "string") return body;
  if (body === own.body) return "Nothing to change";
  if (!body.trim() && !own.files) {
    post("messages.delete", {
      room,
      message: own.id,
    });
    items.splice(index, 1);
    return "Deleted your message";
  }
  post("messages.edit", {
    room,
    message: own.id,
    body,
  });
  own.body = body;
  return "Edited your message";
}

function history(answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer) || !Array.isArray(answer.ok)) return;
  const messages = answer.ok.filter(isMessage);
  messages.sort((a, b) => a.at - b.at);
  for (const message of messages) remember(message);
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    for (const [tag, answer] of host.absorb(batch).replies) if (tag.startsWith("history:")) history(answer);
    for (const event of batch.events) {
      if (event.kind === "room_selected") {
        currentRoom = event.room ?? "";
        if (!currentRoom) continue;
        const reply = host.ask(
          "messages.history",
          {
            room: currentRoom,
            limit: 50,
          },
          `history:${currentRoom}`,
        );
        if (reply) history(reply);
      } else if (event.kind === "message_create" || event.kind === "message_update") {
        const message = eventMessage(event);
        if (message) remember(message);
      } else if (event.kind === "message_delete" && event.room) {
        const list = histories.get(event.room);
        if (!("id" in event.payload)) continue;
        const id = event.payload.id;
        if (list && typeof id === "string")
          histories.set(
            event.room,
            list.filter((item) => !id.endsWith(item.id)),
          );
      }
    }
  },
  hook(hook) {
    if (hook.hook !== "message_pre_send") return "unchanged";
    const { room, reply_to: replyTo, body } = hook.subject.draft;
    const expression = parse(body);
    if (!expression) return "unchanged";
    const result = edit(room, expression, replyTo);
    return {
      block: {
        reason: typeof result === "string" ? result : result.failure,
      },
    };
  },
  command({ room, options }) {
    if (typeof options.expression !== "string")
      return {
        failed: {
          message: "that isn't s/find/replace/",
        },
      };
    const expression = parse(options.expression);
    if (!expression)
      return {
        failed: {
          message: "that isn't s/find/replace/",
        },
      };
    const result = edit(room || currentRoom, expression);
    return typeof result === "string"
      ? {
          notice: {
            text: result,
          },
        }
      : {
          failed: {
            message: result.failure,
          },
        };
  },
});
