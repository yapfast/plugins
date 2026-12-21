import { post, register, type Answer, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  call_send as callHost,
  failed,
  filter as filterValue,
  get as getField,
  has as hasField,
  integer,
  map as mapValue,
  map_or as mapOr,
  nth,
  otherwise,
  split as splitText,
  split_once as splitOnce,
  splitn,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { person_id as personId } from "../../kit/text";
import * as ui from "../../kit/ui";

/** The id of the message a history page's end names: the first page's first message, the newest page's last. */
export function pick(page: Json, which: string) {
  const list = asArray(page);
  if (list == null) return;
  const message = which === "First" ? list[0] : which === "Last" ? list.at(-1) : undefined;
  if (message == null) return;
  return asString(message?.id) || undefined;
}

/** A search answer's hit: `hits` come newest first. */
export function pickHit(answer: Json, which: string) {
  const hits = asArray(getField(answer, "hits"));
  if (hits == null) return;
  const hit = which === "First" ? hits.at(-1) : which === "Last" ? hits[0] : undefined;
  if (hit == null) return;
  return asString(hit?.message) || undefined;
}

const host = new Host();

function jump(room: string, message: string) {
  post("messages.jump_to", {
    room,
    message,
  });
}
/** The conversation a menu row is about: the room itself for a channel, thread or group chat, the open conversation for a DM's person and for the header. */
function roomOf(ctx: Input, target: string) {
  if (target.startsWith("discord:")) return target;
  return otherwise(ctx.room, () => {
    const response = callHost("rooms.selected");
    if (!failed(response) && hasField(response, "ok")) {
      const view = response.ok;
      return view?.id;
    } else {
      return;
    }
  });
}

function go(room: string, which: string) {
  let payload;
  if (which === "First") {
    payload = {
      room,
      after: "0",
      limit: 1,
    };
  } else {
    payload = {
      room,
      limit: 1,
    };
  }
  const tag = `${which === "First" ? "first" : "last"}:${room}`;
  const answer = host.ask("messages.history", payload, tag);
  if (answer != null) {
    arrived(tag, answer);
  }
}
/** Someone's first or last message in `room`, by Discord's search. */
function goPerson(room: string, message: string, which: string) {
  let author;
  const response = callHost("messages.get", {
    room,
    message,
  });
  if (!failed(response) && hasField(response, "ok")) {
    const view = response.ok;
    author = mapValue(view?.author?.id, (id) => personId(id));
  } else {
    author = undefined;
  }
  const candidate = filterValue(author, (id) => id.length !== 0);
  if (candidate == null) return ui.toast("Couldn't tell who wrote that message");
  const tag = `person:${which === "First" ? "first" : "last"}:${candidate}:${room}`;
  const answer = host.ask(
    "messages.search",
    {
      place: room,
      query: `from:${candidate}`,
    },
    tag,
  );
  if (answer != null) {
    arrived(tag, answer);
  }
}

function arrived(tag: string, answer: Answer) {
  const [kind, rest] = splitOnce(tag, ":") ?? [tag, ""];
  if (!(answer !== "unsupported" && "ok" in answer))
    return ui.toast("Couldn't reach Discord for that message");
  const value = answer.ok;
  if (kind === "first" || kind === "last") {
    const which = kind === "first" ? "First" : "Last";
    const messageId = pick(value, which);
    if (messageId != null) {
      const message = messageId;
      jump(rest, message);
    } else {
      ui.toast("There are no messages here");
    }
  } else if (kind === "person") {
    const parts = splitn(rest, 3, ":");
    const which = parts.next() === "first" ? "First" : "Last";
    parts.next();
    const room = parts.next() ?? "";
    const total = asUnsigned(getField(value, "total")) ?? 0;
    if (total === 0) return ui.toast("No messages found from this person in this conversation");
    if (
      which === "First" &&
      total > mapOr(asArray(getField(value, "hits")), 0, (hits) => integer(hits.length))
    ) {
      const author = nth(splitText(tag, ":"), 2) ?? "";
      const again = `personend:${author}:${room}`;
      const nextAnswer = host.ask(
        "messages.search",
        {
          place: room,
          query: `from:${author}`,
          offset: total - 1,
        },
        again,
      );
      if (nextAnswer != null) {
        arrived(again, nextAnswer);
      }
      return;
    }
    const hitId = pickHit(value, which);
    if (hitId != null) {
      const message = hitId;
      jump(room, message);
    } else {
      ui.toast("No messages found from this person in this conversation");
    }
  } else if (kind === "personend") {
    const room = splitOnce(rest, ":")?.[1] ?? "";
    const hitId = pickHit(value, "First");
    if (hitId != null) {
      const message = hitId;
      jump(room, message);
    } else {
      ui.toast("No messages found from this person in this conversation");
    }
  }
}

register({
  activate() {
    host.load(manifest);
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "first" || action === "last") {
        const room = roomOf(input, target);
        if (room != null) {
          go(room, action === "first" ? "First" : "Last");
        }
      } else if (action === "first-user" || action === "last-user") {
        const room = roomOf(input, "");
        if (room != null) {
          goPerson(room, target, action === "first-user" ? "First" : "Last");
        }
      }
    } else if (input.kind === "keybind" && (input.action === "first" || input.action === "last")) {
      const action = input.action;
      const room = roomOf(input, "");
      if (room != null) {
        go(room, action === "first" ? "First" : "Last");
      }
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    for (const [tag, answer] of answers.replies) {
      arrived(tag, answer);
    }
  },
});
