import { register, type Answer, type Batch, type Command, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bool as asBoolean,
  as_str as asString,
  call_send as callHost,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  err,
  error as failure,
  failed as kitFailed,
  get as getField,
  has as hasField,
  reason as answerReason,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { server_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const SERVERS = "read.servers";
export const ROOMS = "read.rooms";

/** The servers to mark, in the list's order. */
export function pick(servers: Server[], planMode: string, off: string[], only: string[], muted: boolean) {
  return servers
    .filter((server) => muted || !server.muted)
    .filter((server) => {
      if (planMode === "leave_out") return !off.includes(server.id);
      if (planMode === "only") return only.includes(server.id);
      return true;
    })
    .map((server) => server.id);
}

/** A picker's ids (`discord:<server>`) as plain server ids. */
export function serverIds(value: Json | undefined) {
  let all: string[];
  if (value != null && Array.isArray(value)) {
    all = value.map((item) => asString(item)).filter((value) => value != null);
  } else if (value != null && typeof value === "string" && value.length !== 0) {
    const one = value;
    all = [one];
  } else {
    all = [];
  }
  return all.map((id) => server_id(id));
}

export function serversOf(answer: Answer) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return;
  const servers = answer.ok;
  return servers
    .map((server) => {
      const identifier = asString(getField(server, "id"));
      if (identifier == null) return;
      return Object.assign(new Server(), {
        id: identifier,
        muted: asBoolean(getField(server, "muted")) ?? false,
      });
    })
    .filter((value) => value != null);
}

/** The direct messages and group chats of `rooms.list`. */
export function directMessages(answer: Answer) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return;
  const rooms = answer.ok;
  return rooms
    .filter((room) => getField(room, "dm") === true)
    .map((room) => asString(getField(room, "id")))
    .filter((value) => value != null);
}

/** `1 server`, `3 servers`. */
export function count(n: number, one: string, many: string) {
  if (n === 1) return `1 ${one}`;
  return `${n} ${many}`;
}

/** Marks each room read; how many were asked, or why the first refusal came. */
export function mark(rooms: string[]) {
  let done = 0;
  for (const room of rooms) {
    const callSendValue = callHost("discord.mark_read", {
      room,
    });
    if (!kitFailed(callSendValue) && hasField(callSendValue, "denied")) {
      const reason = answerReason(callSendValue);
      return failure(reason);
    } else if (!kitFailed(callSendValue) && hasField(callSendValue, "error")) {
      const message = answerReason(callSendValue);
      return failure(message);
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
const host = new Host();
let currentRun: Run | undefined = undefined;

/** A plan held back while the confirmation dialog is open. */
let asking: Plan | undefined = undefined;

function makePlan(what: string) {
  const text = what.trim().toLowerCase();
  const all = text === "all" || text === "both";
  const serverOnly = text === "server" || text === "servers";
  const dmOnly = text === "dm" || text === "dms";
  const servers = all || serverOnly || (!dmOnly && host.boolean("servers"));
  const dms = all || dmOnly || (!serverOnly && host.boolean("dms"));
  return Object.assign(new Plan(), {
    servers,
    dms,
    muted: host.boolean("muted") || eqIgnoreAsciiCase(what.trim(), "all"),
    mode: host.string("scope_mode"),
    off: serverIds(host.setting("servers_off")),
    only: serverIds(host.setting("servers_only")),
    report: host.boolean("report"),
  });
}

/** A press: the confirmation first when asked for. */
function press(what: string) {
  const plan = makePlan(what);
  if (host.boolean("confirm")) {
    asking = plan;
    ui.dialog(
      ui.tree([
        ui.row([ui.title("Mark everything read?")]),
        ui.row([ui.text("Servers and conversations with unread messages lose their unread marks.")]),
        ui.dialog_buttons(["ask.cancel", "Cancel"], ["ask.ok", "Mark read"], "primary"),
      ]),
    );
  } else {
    start(plan);
  }
}

/** Asks for the lists the plan needs; marks once they are in. */
function start(plan: Plan) {
  if (!plan.servers && !plan.dms) {
    if (plan.report) {
      ui.toast_icon("Nothing to mark: turn on Servers or Direct messages", "bell-off");
    }
    return;
  }
  let [wantServers, wantRooms] = [plan.servers, plan.dms];
  currentRun = Object.assign(new Run(), {
    plan,
    servers: undefined,
    rooms: undefined,
  });
  if (wantServers) {
    const reply = host.ask("servers.list", {}, SERVERS);
    if (reply) listed(SERVERS, reply);
  }
  if (wantRooms) {
    const reply = host.ask("rooms.list", {}, ROOMS);
    if (reply) listed(ROOMS, reply);
  }
}

/** A list arrived (at once or later); marks when every one is here. */
function listed(tag: string, answer: Answer) {
  const nextRun = currentRun;
  if (nextRun == null) return;
  if (tag === SERVERS) {
    const list = serversOf(answer);
    if (list != null) {
      nextRun.servers = list;
    } else return failed(answer);
  } else {
    const list = directMessages(answer);
    if (list != null) {
      nextRun.rooms = list;
    } else return failed(answer);
  }
  if ((nextRun.plan.servers && nextRun.servers == null) || (nextRun.plan.dms && nextRun.rooms == null))
    return;
  currentRun = undefined;
  const { plan } = nextRun;
  const ids = pick(nextRun.servers ?? [], plan.mode, plan.off, plan.only, plan.muted);
  const rooms = nextRun.rooms ?? [];
  const servers = mark(ids);
  const chats = mark(rooms);
  if (!plan.report) return;
  if (typeof servers !== "number" || typeof chats !== "number") {
    const reason = kitFailed(servers) ? servers.failure : err(chats);
    ui.toast_icon("Couldn't mark everything read: " + reason, "bell-off");
    return;
  }
  const marked = [];
  if (servers) marked.push(count(servers, "server", "servers"));
  if (chats) marked.push(count(chats, "conversation", "conversations"));
  ui.toast_icon(marked.length ? "Marked " + marked.join(" and ") + " read" : "Nothing to mark", "check");
}

function failed(answer: Answer) {
  let reason;
  if (hasField(answer, "error") || hasField(answer, "denied")) {
    const message = answerReason(answer);
    reason = message;
  } else {
    reason = "Yapfast didn't answer";
  }
  const run = currentRun;
  currentRun = undefined;
  if (run != null) {
    if (run.plan.report) {
      ui.toast_icon(`Couldn't mark everything read: ${reason}`, "bell-off");
    }
  }
}

function activate(): undefined {
  host.load(manifest);
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === SERVERS || tag === ROOMS) {
      listed(tag, answer);
    }
  }
}

function handleCommand(command: Command): Reply {
  const what = asString(command.options.what) ?? "";
  press(what);
  return "none";
}

function handleInput(input: Input): undefined {
  if (input.kind === "menu" && input.action === "read_all") {
    press("");
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    if (id === "ask.ok") {
      ui.clear_slot("dialog");
      const plan = asking;
      asking = undefined;
      if (plan != null) {
        start(plan);
      }
    } else if (id === "ask.cancel") {
      ui.clear_slot("dialog");
      asking = undefined;
    }
  }
}

register({
  activate,
  command: handleCommand,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
