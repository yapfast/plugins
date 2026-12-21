import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";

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
  return h.is_some_and(h.as_object(platforms), (clients) =>
    h.any(h.filter_map(h.values(clients), h.as_str), (status) => counts(status, idle, dnd)),
  );
}

export class ServerListIndicators {
  host = new Host();
  friends: string[] = [];

  /** Friends counted online so far in this read, and the chunks still to answer. */
  online = 0;
  waiting = 0;

  /** The count of the last finished read, if there was one. */
  online_now: number | undefined = undefined;
  servers: number | undefined = undefined;
  shown: [string, Json][] = [];

  wants(which: string) {
    const asStrResult = this.host.string("mode");
    if (asStrResult === "both") return true;
    if (asStrResult === "server") return which === SERVERS;
    return which === FRIENDS;
  }

  draw() {
    let now: [string, Json][] = [];
    for (const item of h.items([
      [FRIENDS, this.online_now, "online", "Friends online"],
      [SERVERS, this.servers, "servers", "Servers"],
    ])) {
      const which = item[0];
      const count = item[1];
      const noun = item[2];
      const label = item[3];
      let nextMark;
      if (this.wants(which)) {
        const words = h.map_or_else(
          count,
          () => label,
          (n) => `${n} ${noun}`,
        );
        let mark = railLib.PlaceMark.rail_item(which).withName(words).withTooltip(words);
        {
          if (count != null) {
            mark = mark.badge(
              MemberBadge.create(h.to_string(count), h.equal(which, FRIENDS) ? "success" : "accent"),
            );
          }
        }
        nextMark = mark;
      } else {
        nextMark = railLib.PlaceMark.rail_item(which).withHidden(true);
      }
      now.push([which, h.clone(nextMark.request().payload)]);
      if (
        !this.shown.some((nextItem) => {
          const [w, p] = nextItem;
          return w === which && h.equal(p, nextMark.request().payload);
        })
      ) {
        nextMark.send();
      }
    }
    this.shown = now;
  }

  /** Starts a read: friends first, then their status in chunks, and the server count. */
  read() {
    if (this.wants(SERVERS)) {
      const answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.handleReply("servers", answer);
      }
    }
    if (this.wants(FRIENDS)) {
      const answer = this.host.ask("people.friends", {}, "friends");
      if (answer != null) {
        this.handleReply("friends", answer);
      }
    }
    h.timers_after(Number(this.refresh()) * 1000, REFRESH);
  }

  refresh() {
    return Math.trunc(h.clamp(integerSetting(this.host, "refresh_seconds"), 15, 600));
  }

  handleReply(tag: string, answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const list = answer.ok;
    if (tag === "servers") {
      this.servers = list.length;
      this.draw();
    } else if (tag === "friends") {
      this.friends = h.collect(h.filter_map(h.iter(list), (one) => h.as_str(h.get(one, "id"))));
      this.online = 0;
      this.waiting = 0;
      const chunks = h.collect(h.map(h.chunks(this.friends, CHUNK), h.clone));
      if (chunks.length === 0) {
        this.online_now = 0;
        this.draw();
      }
      for (const item of h.items(h.enumerate(h.iter(chunks)))) {
        const [index, people] = item;
        this.waiting += 1;
        const nextAnswer = this.host.ask(
          "people.platforms",
          {
            people,
          },
          `platforms.${index}`,
        );
        if (nextAnswer != null) {
          this.handleReply(`platforms.${index}`, nextAnswer);
        }
      }
    } else if (tag.startsWith("platforms.")) {
      const entry = [this.host.boolean("count_idle"), this.host.boolean("count_dnd")] as const;
      const [idle, dnd] = entry;
      this.online += h
        .filter(h.iter(list), (one) => personOnline(h.get(one, "platforms"), idle, dnd))
        .count();
      this.waiting = h.saturating_sub(this.waiting, 1);
      if (this.waiting === 0) {
        this.online_now = this.online;
        this.draw();
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.draw();
    this.read();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (answers.touched()) {
      this.draw();
      this.read();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      if (action === FRIENDS || action === SERVERS) {
        this.read();
      }
    }
  }

  handleTimer(tag: string) {
    if (tag === REFRESH) {
      this.read();
    }
  }
}

const plugin = new ServerListIndicators();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
