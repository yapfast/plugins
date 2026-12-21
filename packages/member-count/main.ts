import { register, type Answer, type Batch, type Event, type Row, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asArray,
  asString,
  asUnsigned,
  clamp,
  equal,
  getField,
  hasField,
  increment,
  integerValue,
  isEmpty,
  stripPrefix,
  stripSuffix,
  addUnique,
  removeField,
  removeValue,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { PlaceMark, clear, clearList } from "../../kit/rail";
import { discordId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const REFRESH = "refresh";
export const PUMP = "pump";
export const ONLINE = "online";
export const VOICE = "voice";
export const PER_TICK = 5;
export const TICK_MS = 400;
export const SECTIONS = [
  ["Where it shows", ["tooltip", "menu_row", "rail_badge"]],
  [
    "What it counts",
    ["show_online", "show_total", "voice_activity", "tooltip_voice", "count_idle", "count_dnd"],
  ],
  ["Numbers", ["number_style", "refresh_seconds"]],
];

/** `12,345` (every locale the original's `Intl.NumberFormat` could pick shares the grouping the host's default English does) or `12.3K`. */
export function number(n: number, style: string) {
  if (style === "compact" && n >= 1000) {
    const [value, unit] =
      n >= 1_000_000_000
        ? ([n / 1e9, "B"] as const)
        : n >= 1_000_000
          ? ([n / 1e6, "M"] as const)
          : ([n / 1e3, "K"] as const);
    const text = value < 10.0 ? `${Number(value).toFixed(1)}` : `${Number(value).toFixed(0)}`;
    return `${stripSuffix(text, ".0") ?? text}${unit}`;
  }
  const digits = String(n);
  let out = "";
  for (const [i, c] of [...digits].entries()) {
    if (i > 0 && (digits.length - i) % 3 === 0) {
      out += ",";
    }
    out += c;
  }
  return out;
}

/** Whether a presence counts as online under the two switches. */
export function counts(presence: string, idle: boolean, dnd: boolean) {
  if (presence === "online") return true;
  if (presence === "idle") return idle;
  if (presence === "dnd") return dnd;
  return false;
}
const host = new Host();
let started = false;
let servers: [string, string][] = [];
let askedServers = false;
const totals: Record<string, number> = Object.create(null);

/** Bare id -> how many of its member list were online when last read. */
const currentOnline: Record<string, number> = Object.create(null);

/** Bare id -> people in its voice channels. */
let voice: Record<string, number> = Object.create(null);
const queue: string[] = [];
const asked: string[] = [];
let pumping = false;

/** The server the dialog shows. */
let currentShown: string | undefined = undefined;

/** What each tile was last given, so a same mark isn't sent twice. */
let marks: Record<string, PlaceMark> = Object.create(null);
function getStyle() {
  return host.string("number_style");
}
function fmt(n: number) {
  return number(n, getStyle());
}
function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.readAll();
  readServers();
  readOnline();
  readVoice();
  post("timers.after", {
    tag: REFRESH,
    interval_ms: Number(refresh()) * 1000,
  });
}
function refresh() {
  return Math.trunc(clamp(integerSetting(host, "refresh_seconds"), 15, 600));
}

/** Whether a total is wanted for the tiles. */
function wantsTotals() {
  return (host.boolean("tooltip") && host.boolean("show_total")) || host.string("rail_badge") === "total";
}
function readServers() {
  if (askedServers) return;
  askedServers = true;
  const answer = host.ask("servers.list", {}, "servers");
  if (answer != null) {
    handleReply("servers", answer);
  }
}
function readDetails(id: string) {
  const tag = `about:${id}`;
  const answer = host.ask(
    "servers.details",
    {
      server: id,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function readOnline() {
  const answer = host.ask("people.members", {}, ONLINE);
  if (answer != null) {
    handleReply(ONLINE, answer);
  }
}
function readVoice() {
  const answer = host.ask("rooms.list", {}, VOICE);
  if (answer != null) {
    handleReply(VOICE, answer);
  }
}
function pumpOn() {
  if (!pumping && queue.length !== 0) {
    pumping = true;
    post("timers.after", {
      tag: PUMP,
      interval_ms: 0,
    });
  }
}
function queueTotals() {
  if (!wantsTotals()) return;
  const ids = servers.map(([id]) => id);
  for (const id of ids) {
    if (!Object.hasOwn(totals, id) && addUnique(asked, id)) {
      queue.push(id);
    }
  }
  pumpOn();
}
function handleReply(tag: string, answer: Answer) {
  if (!hasField(answer, "ok")) return;
  const value = answer.ok;
  if (tag === "servers") {
    if (Array.isArray(value)) {
      const list = value;
      servers = list
        .map((one): [string, string] | undefined => {
          const rawId = asString(getField(one, "id"));
          const id = rawId == null ? undefined : discordId(rawId);
          if (id == null) return;
          return [id, asString(getField(one, "name")) ?? ""];
        })
        .filter((value) => value != null);
      queueTotals();
      draw();
    }
  } else if (tag === ONLINE) {
    if (Array.isArray(value)) {
      const list = value;
      const [idle, dnd] = [host.boolean("count_idle"), host.boolean("count_dnd")] as const;
      let server = undefined;
      let count = 0;
      for (const one of list) {
        if (!one || typeof one !== "object" || Array.isArray(one)) continue;
        const rawServer = asString(one?.server);
        const id = rawServer == null ? undefined : discordId(rawServer);
        if (id != null) {
          server = id;
        }
        if (counts(asString(one?.presence) ?? "offline", idle, dnd)) {
          count += 1;
        }
      }
      const nextServer = server;
      if (nextServer != null) {
        currentOnline[nextServer] = count;
        draw();
      }
    }
  } else if (tag === VOICE) {
    if (Array.isArray(value)) {
      const list = value;
      const now = Object.create(null);
      for (const room of list) {
        if (!room || typeof room !== "object" || Array.isArray(room)) continue;
        const server = asString(room?.server);
        const resolved = server == null ? undefined : discordId(server);
        if (resolved != null) {
          const server = resolved;
          const rawVoice = asArray(room?.voice);
          const here = integerValue(rawVoice == null ? 0 : rawVoice.length);
          increment(now, server, here);
        }
      }
      voice = now;
      draw();
    }
  } else {
    const id = stripPrefix(tag, "about:");
    if (id != null) {
      const count = asUnsigned(getField(value, "member_count"));
      if (count != null) {
        totals[id] = count;
        draw();
      }
    }
  }
}

/** The counts of one server as words, the order the original's widget has them. */
function lines(id: string, dialog: boolean) {
  const out: string[] = [];
  if (host.boolean("show_online")) {
    const online = currentOnline[id] == null ? "?" : fmt(currentOnline[id]);
    out.push(dialog ? `${online} online in this channel` : `${online} online`);
  }
  const total = totals[id];
  if (host.boolean("show_total") && total != null) {
    out.push(dialog ? `${fmt(total)} total server members` : `${fmt(total)} members`);
  }
  const inVoice = voice[id] ?? 0;
  const wantsVoice = dialog ? host.boolean("voice_activity") : host.boolean("tooltip_voice");
  if (wantsVoice && inVoice > 0) {
    out.push(dialog ? `${fmt(inVoice)} members in voice` : `${fmt(inVoice)} in voice`);
  }
  return out;
}
function markOf(id: string) {
  let mark = PlaceMark.server(id);
  if (host.boolean("tooltip")) {
    mark = mark.withTooltip(lines(id, false).join("\n"));
  }
  const badge = host.string("rail_badge");
  if (badge === "total" && totals[id] != null)
    mark = mark.badge(MemberBadge.create(fmt(totals[id]), "normal"));
  if (badge === "online" && currentOnline[id] != null)
    mark = mark.badge(MemberBadge.create(fmt(currentOnline[id]), "success"));
  if (badge === "voice" && voice[id] > 0) mark = mark.badge(MemberBadge.create(fmt(voice[id]), "accent"));
  return mark;
}

/** Gives every tile its mark, and the dialog its numbers. */
function draw() {
  const ids = servers.map(([id]) => id);
  for (const id of ids) {
    const mark = markOf(id);
    if (isEmpty(mark)) {
      if (removeField(marks, id) != null) {
        clear("Server", id).call();
      }
      continue;
    }
    if (!equal(marks[id], mark)) {
      mark.send();
      marks[id] = mark;
    }
  }
  drawDialog();
}
function nameOf(id: string) {
  return servers.find(([one]) => one === id)?.[1] ?? "This server";
}
function drawDialog() {
  const shown = currentShown;
  if (shown == null) return;
  const online = currentOnline[shown] == null ? "?" : fmt(currentOnline[shown]);
  const rows = [ui.row([ui.title("Member count")]), ui.row([ui.muted(nameOf(shown))])];
  const line = (nextRows: Row[], icon: string, nextNumber: string, tone: string, words: string) => {
    const rest = (stripPrefix(words, nextNumber) ?? words).trim();
    nextRows.push(
      ui.row([ui.glyph(icon, tone), ui.toned(ui.text(`**${nextNumber}**`), tone), ui.muted(rest)]),
    );
  };
  if (host.boolean("show_online")) {
    line(rows, "users", online, "success", `${online} online in this channel`);
  }
  if (host.boolean("show_total")) {
    const total = totals[shown];
    if (total != null) {
      line(rows, "users", fmt(total), "muted", `${fmt(total)} total server members`);
    } else {
      rows.push(ui.row([ui.spinner("Reading the member count")]));
    }
  }
  const inVoice = voice[shown] ?? 0;
  if (host.boolean("voice_activity") && inVoice > 0) {
    line(rows, "headphones", fmt(inVoice), "muted", `${fmt(inVoice)} members in voice`);
  }
  if (currentOnline[shown] == null && host.boolean("show_online")) {
    rows.push(
      ui.row([ui.muted("Open this server to count who is online: Yapfast reads that from its member list.")]),
    );
  }
  ui.dialog(ui.tree(rows));
}
function open(target: string) {
  const id = discordId(target) ?? target;
  currentShown = id;
  readServers();
  readVoice();
  if (!Object.hasOwn(totals, id)) {
    readDetails(id);
  }
  drawDialog();
}
function pump() {
  for (let remaining = PER_TICK; remaining > 0; remaining--) {
    const id = queue.shift();
    if (id == null) break;
    readDetails(id);
  }
  if (queue.length === 0) {
    pumping = false;
  } else {
    post("timers.after", {
      tag: PUMP,
      interval_ms: TICK_MS,
    });
  }
}

/** A setting changed: what the tiles should hold may have. */
function settingsChanged() {
  queueTotals();
  marks = Object.create(null);
  clearList("Server").call();
  readOnline();
  draw();
}
function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (answers.touched()) {
    settingsChanged();
  }
}
function handleEvent(event: Event) {
  start();
  const kind = event.kind;
  if (kind === "room_selected") {
    readOnline();
    post("timers.after", {
      tag: ONLINE,
      interval_ms: 2000,
    });
  } else if (kind === "presence") {
    post("timers.after", {
      tag: ONLINE,
      interval_ms: 3000,
    });
  } else if (kind === "voice_join" || kind === "voice_leave") {
    post("timers.after", {
      tag: VOICE,
      interval_ms: 1000,
    });
  }
}
function handleTimer(tag: string) {
  if (tag === REFRESH) {
    readOnline();
    readVoice();
    for (const item of servers.slice()) {
      const id = item[0];
      delete totals[id];
      removeValue(asked, id);
    }
    queueTotals();
    post("timers.after", {
      tag: REFRESH,
      interval_ms: Number(refresh()) * 1000,
    });
  } else if (tag === PUMP) {
    pump();
  } else if (tag === ONLINE) {
    readOnline();
  } else if (tag === VOICE) {
    readVoice();
  }
}
register({
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "menu" && input.action === "count") {
      const target = input.target;
      open(target);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentShown = undefined;
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      showForm(
        "Yapfast shows these counts on a server's tile and in its menu: it has no member list header for a plugin to draw in.",
        SECTIONS,
      );
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
