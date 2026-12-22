import { post, register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asString,
  clone,
  discordRoom,
  equal,
  message as getMessage,
  parseInteger,
  filterInPlace,
  startsWith,
  stripPrefix,
  after as timersAfter,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { PlaceMark } from "../../kit/rail";
import { clear, RowMark } from "../../kit/rows";
import * as ui from "../../kit/ui";
export const ACTION = "ghosts";
export const KEY = "ghosts";
export const EXPIRE = "expire";
export const DM_PREFIX = "discord:@me:";
export const MOST = 200;

/** "Ada", "Ada, Bo", "6 Ghosted Users": the original's tooltip. */
export function tooltip(names: string[]) {
  const n = names.length;
  if (n === 0) return "No Ghosted Users";
  if (n >= 1 && n <= 5) return names.join(", ");
  return `${n} Ghosted Users`;
}

/** "5 min ago", "3 hours ago", "2 days ago". */
export function ago(now: number, at: number) {
  const minutes = Math.trunc(Math.max(0, now - at) / 60_000);
  if (minutes < 60) return Math.max(1, minutes) + " min ago";
  const unit = minutes < 1440 ? "hour" : "day";
  const n = Math.floor(minutes / (unit === "hour" ? 60 : 1440));
  const plural = n === 1 ? "" : "s";
  return `${n} ${unit}${plural} ago`;
}

/** Whether the DM is a group chat (`rooms.get`'s `group`). */
export function isGroup(room: string) {
  const view = discordRoom(room);
  return view != null && "group" in view && view.group;
}
export function channel(room: string) {
  return room.split(":").reverse()[0] ?? room;
}
export type Ghost = {
  room: string;
  person: string;
  name: string;
  avatar: string;
  /** The message's own id, so an edit can change the question mark. */
  message: string;
  at: number;
  question: boolean;
};
const host = new Host();
let ghosts: Ghost[] = [];
let loaded = false;
/** What the button last said, so an unchanged state sends nothing. */
let shown: object | null | undefined;
/** The DM rows badged now (`ui.mark_row`), to take back the ones no longer waiting. */
let badged: string[] = [];
function load() {
  if (!loaded) {
    ghosts = getStored(host, KEY) ?? [];
    loaded = true;
  }
}
function save() {
  putStored(host, KEY, ghosts);
}
function withLimit() {
  return parseInteger(host.string("max_inactive")) ?? 0;
}
function exempt(person: string) {
  const configured = host.setting("exempt_people");
  if (configured != null && Array.isArray(configured)) {
    const list = configured;
    return list
      .map(asString)
      .filter((value) => value != null)
      .some((one) => one === person);
  } else if (configured != null && typeof configured === "string") {
    const one = configured;
    return one === person;
  } else {
    return false;
  }
}
/** Drops the ghosts too old to count; true when some went. */
function expire(now: number) {
  const limit = withLimit();
  if (limit === 0 || now === 0) return false;
  const before = ghosts.length;
  filterInPlace(ghosts, (ghost) => Math.max(0, now - ghost.at) <= limit);
  return ghosts.length !== before;
}
function onMark() {
  if (ghosts.length === 0 || !host.boolean("show_indicator"))
    return PlaceMark.rail_item(ACTION).withHidden(true);
  let mark = PlaceMark.rail_item(ACTION)
    .withIcon(host.string("icon"))
    .withUnread(host.boolean("question_dot") && ghosts.some((g) => g.question));
  if (host.boolean("badge") && ghosts.length !== 0) {
    mark = mark.badge(MemberBadge.create(String(ghosts.length), "accent"));
  }
  const names = ghosts.map((g) => g.name);
  const words =
    host.boolean("tooltip_names") || names.length === 0 ? tooltip(names) : `${names.length} Ghosted Users`;
  return mark.withTooltip(ui.clip(words, 190));
}
function draw() {
  const mark = onMark();
  const now = clone(mark.request().payload);
  if (equal(shown, now)) return;
  mark.send();
  shown = now;
}
/** A hidden-eye badge on each waiting DM's row (host-r19: `ui.mark_row` reaches DM rows), and back off the rest. */
function markRows() {
  const wanted = host.boolean("dm_marks") ? ghosts.map((ghost) => [ghost.room, ghost.question] as const) : [];
  for (const room of badged.splice(0)) {
    if (!wanted.some(([nextWanted]) => nextWanted === room)) {
      clear(room).done();
    }
  }
  for (const [room, question] of wanted) {
    const tone = question ? "accent" : "muted";
    if (
      RowMark.room(room)
        .badge(MemberBadge.create("", tone).withIcon("eye-off"))
        .withTooltip(question ? "Waiting on you, and it asks something" : "Waiting on you")
        .send()
    ) {
      badged.push(room);
    }
  }
}
/** Something changed: save, redraw, and keep the age timer going. */
function changed() {
  save();
  draw();
  markRows();
  arm();
}
function arm() {
  if (withLimit() > 0 && ghosts.length !== 0) {
    timersAfter(60_000, EXPIRE);
  }
}
function remove(room: string) {
  const before = ghosts.length;
  filterInPlace(ghosts, (ghost) => ghost.room !== room);
  return ghosts.length !== before;
}
function withMessage(event: Event, edited: boolean) {
  const room = event.room != null && startsWith(event.room, DM_PREFIX) ? event.room : undefined;
  if (room == null) return;
  const message = getMessage(event);
  if (message == null) return;
  load();
  const group = !edited && host.boolean("exclude_groups") && isGroup(room);
  if (edited) {
    const question = message.body.includes("?");
    const found = ghosts.find((g) => g.room === room && g.message === message.id && g.question !== question);
    if (found != null) {
      const ghost = found;
      ghost.question = question;
      changed();
    }
    return;
  }
  let gone;
  if (event.own || message.author.own) {
    gone = remove(room);
  } else if (group || (host.boolean("ignore_bots") && message.author.bot) || exempt(message.author.id)) {
    gone = remove(room);
  } else {
    const ghost: Ghost = {
      room,
      person: message.author.id,
      name: (message.author.display_name || undefined) ?? message.author.name,
      avatar: message.author.avatar ?? "",
      message: message.id,
      at: message.at > 0 ? message.at : event.at,
      question: message.body.includes("?"),
    };
    remove(room);
    ghosts.push(ghost);
    if (ghosts.length > MOST) {
      ghosts.shift();
    }
    gone = true;
  }
  if (gone) {
    const now = event.at;
    expire(now);
    changed();
  }
}
function hiddenRows() {
  const now = appNowMs();
  if (expire(now)) {
    changed();
  }
  const rows = [ui.row([ui.title(`Ghosted Users (${ghosts.length})`)])];
  if (ghosts.length === 0) {
    rows.push(
      ui.row([ui.emptyState("smile", "No ghosts here!", "Every DM you have heard from has your answer.")]),
    );
    rows.push(ui.dialogButtons(undefined, ["close", "Close"], "primary"));
  } else {
    for (const ghost of ghosts) {
      const id = channel(ghost.room);
      const sub = ghost.question ? `Asked something, ${ago(now, ghost.at)}` : ago(now, ghost.at);
      rows.push(
        ui.row([
          ui.listRow(ghost.avatar, ghost.name, sub, true, [
            ui.button(`open.${id}`, "Open"),
            ui.ghost(`clear.${id}`, "Clear"),
          ]),
        ]),
      );
    }
    rows.push(ui.dialogButtons(["close", "Close"], ["clear_all", "Clear all"], "primary"));
  }
  ui.dialog(ui.tree(rows));
}
function roomOf(id: string) {
  return ghosts.find((g) => channel(g.room) === id)?.room;
}
function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    load();
    expire(appNowMs());
    shown = undefined;
    draw();
  }
}
function handleEvent(event: Event) {
  const kind = event.kind;
  if (kind === "message_create") {
    withMessage(event, false);
  } else if (kind === "message_update") {
    withMessage(event, true);
  }
}
function handleTimer(tag: string) {
  if (tag === EXPIRE) {
    load();
    if (expire(appNowMs())) {
      save();
      draw();
    }
    arm();
  }
}
register({
  activate() {
    host.load(manifest);
    host.readAll();
    load();
    if (expire(appNowMs())) {
      save();
    }
    draw();
    arm();
  },
  input(input: Input) {
    load();
    if (input.kind === "menu" && input.action === ACTION) {
      hiddenRows();
    } else if (input.kind === "menu" && input.action === "unghost") {
      const target = input.target;
      if (remove(target)) {
        changed();
        ui.toastIcon("Unghosted", "eye");
      } else {
        ui.toastIcon("Nobody is waiting on this conversation", "smile");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "close") {
        ui.clearSlot("dialog");
      } else if (id === "clear_all") {
        ghosts = [];
        changed();
        hiddenRows();
      } else {
        const nextChannel = stripPrefix(id, "clear.");
        if (nextChannel != null) {
          const room = roomOf(nextChannel);
          if (room != null) {
            remove(room);
            changed();
          }
          hiddenRows();
        } else {
          const channelId = stripPrefix(id, "open.");
          if (channelId != null) {
            const entry = roomOf(channelId);
            if (entry != null) {
              const room = entry;
              ui.clearSlot("dialog");
              post("discord.open_room", {
                room,
              });
            }
          }
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
