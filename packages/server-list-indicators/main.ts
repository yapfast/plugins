import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  is_some_and as matchesValue,
  as_object as asObject,
  as_str as asString,
  to_string as toString,
  equal,
  clone,
  timers_after as after,
  clamp,
  get as getField,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { PlaceMark } from "../../kit/rail";

export const REFRESH = "refresh";
export const FRIENDS = "friends";
export const SERVERS = "servers";
export const CHUNK = 200;

/** Whether one client status counts as online under the settings. */
export function counts(status: string, idle: boolean, dnd: boolean) {
  if (status === "online") return true;
  if (status === "idle") return idle;
  if (status === "dnd") return dnd;
  return false;
}

export function personOnline(platforms: Json, idle: boolean, dnd: boolean) {
  return matchesValue(asObject(platforms), (clients) =>
    Object.values(clients)
      .map(asString)
      .filter((value) => value != null)
      .some((status) => counts(status, idle, dnd)),
  );
}
const host = new Host();

/** Friends counted online so far in this read, and the chunks still to answer. */
let online = 0;
let waiting = 0;

/** The count of the last finished read, if there was one. */
let onlineNow: number | undefined;
let servers: number | undefined;
let shown: [string, object | null][] = [];

function wants(which: string) {
  const mode = host.string("mode");
  if (mode === "both") return true;
  if (mode === "server") return which === SERVERS;
  return which === FRIENDS;
}

function draw() {
  const now: [string, object | null][] = [];
  for (const [which, count, noun, label] of [
    [FRIENDS, onlineNow, "online", "Friends online"],
    [SERVERS, servers, "servers", "Servers"],
  ] as const) {
    let nextMark;
    if (wants(which)) {
      const words = count == null ? label : `${count} ${noun}`;
      let mark = PlaceMark.rail_item(which).withName(words).withTooltip(words);
      {
        if (count != null) {
          mark = mark.badge(
            MemberBadge.create(toString(count), equal(which, FRIENDS) ? "success" : "accent"),
          );
        }
      }
      nextMark = mark;
    } else {
      nextMark = PlaceMark.rail_item(which).withHidden(true);
    }
    now.push([which, clone(nextMark.request().payload)]);
    if (!shown.some(([w, p]) => w === which && equal(p, nextMark.request().payload))) {
      nextMark.send();
    }
  }
  shown = now;
}

/** Starts a read: friends first, then their status in chunks, and the server count. */
function read() {
  if (wants(SERVERS)) {
    const answer = host.ask("servers.list", {}, "servers");
    if (answer != null) {
      handleReply("servers", answer);
    }
  }
  if (wants(FRIENDS)) {
    const answer = host.ask("people.friends", {}, "friends");
    if (answer != null) {
      handleReply("friends", answer);
    }
  }
  after(Number(refresh()) * 1000, REFRESH);
}

function refresh() {
  return Math.trunc(clamp(integerSetting(host, "refresh_seconds"), 15, 600));
}

function handleReply(tag: string, answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return;
  const list = answer.ok;
  if (tag === "servers") {
    servers = list.length;
    draw();
  } else if (tag === "friends") {
    const friends = list.map((one) => asString(getField(one, "id"))).filter((value) => value != null);
    online = 0;
    waiting = 0;
    if (!friends.length) {
      onlineNow = 0;
      draw();
    }
    for (let start = 0; start < friends.length; start += CHUNK) {
      const people = friends.slice(start, start + CHUNK);
      const index = start / CHUNK;
      waiting++;
      const nextAnswer = host.ask(
        "people.platforms",
        {
          people,
        },
        `platforms.${index}`,
      );
      if (nextAnswer != null) {
        handleReply(`platforms.${index}`, nextAnswer);
      }
    }
  } else if (tag.startsWith("platforms.")) {
    const [idle, dnd] = [host.boolean("count_idle"), host.boolean("count_dnd")] as const;
    online += list.filter((one) => personOnline(getField(one, "platforms"), idle, dnd)).length;
    waiting = Math.max(0, waiting - 1);
    if (waiting === 0) {
      onlineNow = online;
      draw();
    }
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (answers.touched()) {
    draw();
    read();
  }
}

function handleTimer(tag: string) {
  if (tag === REFRESH) {
    read();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    draw();
    read();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      if (action === FRIENDS || action === SERVERS) {
        read();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
