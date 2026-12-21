import { register, type Answer, type Batch, type Command, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SERVERS = "read.servers";
export const ROOMS = "read.rooms";

/** The servers to mark, in the list's order. */
export function pick(servers: Server[], planMode: string, off: string[], only: string[], muted: boolean) {
  return h.collect(
    h.map(
      h.filter(
        h.filter(h.iter(servers), (server) => muted || !server.muted),
        (server) => {
          if (planMode === "leave_out") return !h.contains(off, server.id);
          if (planMode === "only") return h.contains(only, server.id);
          return true;
        },
      ),
      (server) => server.id,
    ),
  );
}

/** A picker's ids (`discord:<server>`) as plain server ids. */
export function serverIds(value: Json | undefined) {
  let all;
  if (value != null && Array.isArray(value)) {
    all = h.collect(h.filter_map(h.iter(value), (item) => h.as_str(item)));
  } else if (value != null && typeof value === "string" && value.length !== 0) {
    const one = value;
    all = [one];
  } else {
    all = [];
  }
  return all.map((id) => server_id(id));
}

export function serversOf(answer: Answer) {
  try {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const servers = answer.ok;
    return h.collect(
      h.filter_map(h.iter(servers), (server) => {
        try {
          return Object.assign(new Server(), {
            id: h.requireValue(h.as_str(h.get(server, "id"))),
            muted: h.as_bool(h.get(server, "muted")) ?? false,
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** The direct messages and group chats of `rooms.list`. */
export function directMessages(answer: Answer) {
  if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
  const rooms = answer.ok;
  return h.collect(
    h.filter_map(
      h.filter(h.iter(rooms), (room) => h.get(room, "dm") === true),
      (room) => h.as_str(h.get(room, "id")),
    ),
  );
}

/** `1 server`, `3 servers`. */
export function count(n: number, one: string, many: string) {
  if (n === 1) return `1 ${one}`;
  return `${n} ${many}`;
}

/** Marks each room read; how many were asked, or why the first refusal came. */
export function mark(rooms: string[]) {
  let done = 0;
  for (const item of rooms) {
    const room = item;
    const callSendResult = h.call_send("discord.mark_read", {
      room,
    });
    if (!h.failed(callSendResult) && h.has(callSendResult, "denied")) {
      const reason = h.reason(callSendResult);
      return h.error(reason);
    } else if (!h.failed(callSendResult) && h.has(callSendResult, "error")) {
      const message = h.reason(callSendResult);
      return h.error(message);
    } else {
      done += 1;
    }
  }
  return done;
}

export class Server {
  id = "";
  muted = false;
}

export class Plan {
  servers = false;
  muted = false;
  dms = false;
  mode = "";
  off: string[] = [];
  only: string[] = [];
  report = false;
}

export class Run {
  plan = new Plan();
  servers: Server[] | undefined = undefined;
  rooms: string[] | undefined = undefined;
}

export class ReadAll {
  host = new Host();
  run: Run | undefined = undefined;

  /** A plan held back while the confirmation dialog is open. */
  asking: Plan | undefined = undefined;

  plan(what: string) {
    const result = (() => {
      const asStrResult = what.trim().toLowerCase();
      if (asStrResult === "servers" || asStrResult === "server") return [true, false];
      if (asStrResult === "dms" || asStrResult === "dm") return [false, true];
      if (asStrResult === "all" || asStrResult === "both") return [true, true];
      return [this.host.boolean("servers"), this.host.boolean("dms")];
    })();
    const [servers, dms] = result;
    return Object.assign(new Plan(), {
      servers,
      dms,
      muted: this.host.boolean("muted") || h.eq_ignore_ascii_case(what.trim(), "all"),
      mode: this.host.string("scope_mode"),
      off: serverIds(this.host.setting("servers_off")),
      only: serverIds(this.host.setting("servers_only")),
      report: this.host.boolean("report"),
    });
  }

  /** A press: the confirmation first when asked for. */
  press(what: string) {
    const plan = this.plan(what);
    if (this.host.boolean("confirm")) {
      this.asking = plan;
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Mark everything read?")]),
          uiLib.row([uiLib.text("Servers and conversations with unread messages lose their unread marks.")]),
          uiLib.dialog_buttons(["ask.cancel", "Cancel"], ["ask.ok", "Mark read"], "primary"),
        ]),
      );
    } else {
      this.start(plan);
    }
  }

  /** Asks for the lists the plan needs; marks once they are in. */
  start(plan: Plan) {
    if (!plan.servers && !plan.dms) {
      if (plan.report) {
        uiLib.toast_icon("Nothing to mark: turn on Servers or Direct messages", "bell-off");
      }
      return;
    }
    let [wantServers, wantRooms] = [plan.servers, plan.dms];
    this.run = Object.assign(new Run(), {
      plan,
      servers: undefined,
      rooms: undefined,
    });
    {
      let entry;
      let answer;
      if (
        wantServers &&
        ((entry = this.host.ask("servers.list", {}, SERVERS)), entry != null) &&
        ((answer = entry), true)
      ) {
        this.listed(SERVERS, answer);
      }
    }
    {
      let entry;
      let answer;
      if (
        wantRooms &&
        ((entry = this.host.ask("rooms.list", {}, ROOMS)), entry != null) &&
        ((answer = entry), true)
      ) {
        this.listed(ROOMS, answer);
      }
    }
  }

  /** A list arrived (at once or later); marks when every one is here. */
  listed(tag: string, answer: Answer) {
    const nextRun = this.run;
    if (nextRun == null) return;
    if (tag === SERVERS) {
      const serversOfResult = serversOf(answer);
      if (serversOfResult != null) {
        const list = serversOfResult;
        nextRun.servers = list;
      } else return this.failed(answer);
    } else {
      const directMessagesResult = directMessages(answer);
      if (directMessagesResult != null) {
        const list = directMessagesResult;
        nextRun.rooms = list;
      } else return this.failed(answer);
    }
    if ((nextRun.plan.servers && nextRun.servers == null) || (nextRun.plan.dms && nextRun.rooms == null))
      return;
    const takeResult = h.take(this.run, (v) => (this.run = undefined));
    if (takeResult == null) return;
    const run18 = takeResult;
    const ids =
      h.map(run18.servers, (list) =>
        pick(list, run18.plan.mode, run18.plan.off, run18.plan.only, run18.plan.muted),
      ) ?? "";
    const rooms = run18.rooms ?? "";
    const servers = mark(ids);
    const chats = mark(rooms);
    if (!run18.plan.report) return;
    if (typeof servers !== "number" || typeof chats !== "number") {
      const reason = h.failed(servers) ? servers.failure : h.err(chats);
      uiLib.toast_icon("Couldn't mark everything read: " + reason, "bell-off");
      return;
    }
    const marked = [];
    if (servers) marked.push(count(servers, "server", "servers"));
    if (chats) marked.push(count(chats, "conversation", "conversations"));
    uiLib.toast_icon(marked.length ? "Marked " + marked.join(" and ") + " read" : "Nothing to mark", "check");
  }

  failed(answer: Answer) {
    let reason;
    if (h.has(answer, "error") || h.has(answer, "denied")) {
      const message = h.reason(answer);
      reason = h.clone(message);
    } else {
      reason = "Yapfast didn't answer";
    }
    const takeResult = h.take(this.run, (v) => (this.run = undefined));
    if (takeResult != null) {
      const run = takeResult;
      if (run.plan.report) {
        uiLib.toast_icon(`Couldn't mark everything read: ${reason}`, "bell-off");
      }
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.equal(tag, SERVERS) || h.equal(tag, ROOMS)) {
        this.listed(tag, answer);
      }
    }
  }

  handleCommand(command: Command): Reply {
    const what = h.as_str(command.options.what) ?? "";
    this.press(what);
    return "none";
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "read_all") {
      this.press("");
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "ask.ok") {
        uiLib.clear_slot("dialog");
        const plan = h.take(this.asking, (v) => (this.asking = undefined));
        if (plan != null) {
          this.start(plan);
        }
      } else if (id === "ask.cancel") {
        uiLib.clear_slot("dialog");
        this.asking = undefined;
      }
    }
  }
}

const plugin = new ReadAll();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
