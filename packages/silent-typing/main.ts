import { register, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  saturating_add as saturatingAdd,
  get as getField,
  clone,
  timers_after as after,
  split as splitText,
  retain,
  otherwise,
  as_str as asString,
  to_string as toString,
  contains_key as hasKey,
  insert,
  items,
  take,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Clock, Host, integerSetting, putStored } from "../../kit/host";
import { redecorate } from "../../kit/index";
import { Scope, Picker, EXCEPT, ONLY } from "../../kit/scope";
import { is_dm as isDm, room_parts as roomParts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const BEFORE = [["Hiding my typing", ["hide"]]];
export const AFTER = [
  ["Exceptions", ["after_servers", "after_dms", "in_voice"]],
  ["The button and the menu", ["show_button", "click", "composer_menu", "toast"]],
];

/** The server of a Discord room, none for a DM or a room Yapfast doesn't know. */
export function serverOf(room: string) {
  const server = roomParts(room)?.[0];
  return server === "@me" ? undefined : server;
}
function listed(scope: Scope, room: string) {
  if (scope.channels.some((channel) => channel.id === room)) return "Channel";
  const server = serverOf(room);
  if (server != null && scope.servers.some((item) => item.id === server)) return "Server";
  return "No";
}
type Verdict = { hidden: boolean; why: "Off" | "Voice" | "Recent" | "Channel" | "Server" | "No" };
function tooltip({ hidden, why }: Verdict) {
  if (why === "Off") return "Typing visible (hiding is off)";
  if (why === "Voice") return "Typing visible: you are in this call";
  if (why === "Recent") return "Typing visible for a moment: you just sent a message";
  const place =
    why === "Channel"
      ? "this channel"
      : why === "Server"
        ? "this server"
        : hidden
          ? "here"
          : "everywhere else";
  return `Typing ${hidden ? "hidden" : "visible"} (${place})`;
}
const host = new Host();
let picker = Picker.defaults();

/** The open conversation, and its name as the sidebar shows it. */
let currentRoom = "";
let roomName = "";

/** The call the account is in. */
let voiceRoom: string | undefined;

/** When the person last sent in each conversation, while a window is set. */
const currentSent: Record<string, number> = Object.create(null);

/** Conversations sent in whose time is the hook's best guess and gets read properly by the "stamp" timer, outside the 25 ms hook. */
let unstamped: string[] = [];

/** The time as last read. The two hooks take it from here and ask the app nothing: a late answer from the typing hook lets "is typing..." out. */
const clock = new Clock();

function getVerdict(room: string, now: number): Verdict {
  if (!host.boolean("hide")) return { hidden: false, why: "Off" };
  if (host.boolean("in_voice") && room === voiceRoom) return { hidden: false, why: "Voice" };
  const sent = currentSent[room];
  if (sent != null) {
    const duration = windowMs(room);
    if (duration > 0 && now < sent + duration) return { hidden: false, why: "Recent" };
  }
  return { hidden: picker.scope.covers(room), why: listed(picker.scope, room) };
}

function save() {
  const scope = clone(picker.scope);
  putStored(host, picker.withName(), scope);
}

/** How long typing shows after a send in a conversation, in ms. */
function windowMs(room: string) {
  const seconds = isDm(room) ? integerSetting(host, "after_dms") : integerSetting(host, "after_servers");
  return Math.trunc(Math.max(seconds, 0)) * 1000;
}

function armWindow(now: number) {
  let next = Infinity;
  for (const [room, sent] of Object.entries(currentSent)) {
    const end = sent + windowMs(room);
    if (end > now && end < next) next = end;
  }
  if (Number.isFinite(next)) after(next - now + 25, "window");
}

/** The button beside the composer for the open conversation. */
function draw() {
  if (!host.boolean("show_button") || currentRoom.length === 0) {
    uiLib.clear_slot("composer");
    return;
  }
  const verdict = getVerdict(currentRoom, clock.read());
  let button;
  if (verdict.hidden) {
    const struck = uiLib.icon_button("toggle", "pencil-off", tooltip(verdict));
    struck.tone = "danger";
    struck.selected = true;
    button = struck;
  } else {
    button = uiLib.icon_button("toggle", "pencil", tooltip(verdict));
  }
  uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
}

function say(words: string, icon: string) {
  if (host.boolean("toast")) {
    uiLib.toast_icon(words, icon);
  }
}

/** What the conversation is called in words: `#general`, or the person's name. */
function called(room: string) {
  let name;
  if (room === currentRoom && roomName.length !== 0) {
    name = roomName;
  } else {
    const named = picker.candidate("channels", room);
    if (named != null) {
      name = splitText(named.name, " \u{b7} ").next() ?? "";
    } else return "this conversation";
  }
  if (isDm(room) || name.startsWith("#")) return name;
  return `#${name}`;
}

/** Hides or shows typing everywhere: the master switch. */
function flipGlobal() {
  const hide = !host.boolean("hide");
  host.set("hide", hide);
  if (hide) return "Your typing is hidden";
  return "Your typing is shown everywhere";
}

/** Flips what the list says about one channel or DM. */
function flipChannel(room: string) {
  const here = called(room);
  const listedPlace = listed(picker.scope, room);
  if (listedPlace === "Server") return "Its server is on the list: change it from the server instead.";
  if (listedPlace === "Channel") {
    retain(picker.scope.channels, (channel) => channel.id !== room);
  } else if (listedPlace === "No") {
    const named = otherwise(picker.candidate("channels", room), () => ({
      id: room,
      name: clone(here),
      icon: "",
    }));
    picker.scope.channels.push(named);
  }
  save();
  return report(room, here);
}

/** Flips what the list says about the room's server. */
function flipServer(room: string) {
  const server = serverOf(room);
  if (server == null) return "Direct messages have no server.";
  const name = clone(getField(picker.server_names, server)) ?? "this server";
  if (picker.scope.servers.some((nextListed) => nextListed.id === server)) {
    retain(picker.scope.servers, (nextListed) => nextListed.id !== server);
  } else {
    const icon = clone(getField(picker.server_icons, server)) ?? "";
    picker.scope.servers.push({
      id: server,
      name: name,
      icon,
    });
  }
  save();
  return report(room, name);
}

/** What a flip did, in words, for the place it was about. */
function report(room: string, place: string) {
  const verdict = getVerdict(room, 0);
  const hidden = picker.scope.covers(room);
  const words = hidden ? "hidden" : "shown";
  if (verdict.why === "Off") return `Your typing will be ${words} in ${place}, once hiding is on`;
  return `Your typing is ${words} in ${place}`;
}

/** Does one of the three flips; the words to say. */
function flip(kind: string, room: string) {
  if (kind === "global") return flipGlobal();
  if (kind === "server") return flipServer(room);
  return flipChannel(room);
}

function act(kind: string, room: string) {
  const words = flip(kind, room);
  say(words, kind === "global" ? "pencil-off" : "pencil");
  redecorate();
  page();
  draw();
}

function page() {
  const rows = [
    uiLib.row([
      uiLib.muted(
        "Yapfast stops saying that you're typing, in the places below. Nothing else about your messages changes.",
      ),
    ]),
  ];
  rows.push(...formSections(BEFORE));
  rows.push(uiLib.row([uiLib.caption("Where")]));
  rows.push(...picker.rows("Hidden everywhere except what you list, or only in what you list."));
  rows.push(
    uiLib.row([
      uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
        uiLib.secondary("reset", "Clear the list"),
      ]),
    ]),
  );
  rows.push(...formSections(AFTER));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function refreshPage() {
  picker.refresh(host);
  page();
}

function labels() {
  return {
    mode: "Hide my typing",
    except: EXCEPT,
    only: ONLY,
    servers: "Servers",
    channels: "Channels, DMs and people",
    empty_except: "None yet, so your typing is hidden everywhere.",
    empty_only: "None yet, so your typing shows everywhere.",
  };
}

/** One command: what it did, as the notice says it. */
function run(command: Command) {
  const room = command.room ?? currentRoom;
  if (command.name === "silenttype") {
    const hide = command.options.value ?? !host.boolean("hide");
    host.set("hide", hide);
    draw();
    return {
      notice: {
        text: hide ? "Silent typing enabled!" : "Silent typing disabled!",
      },
    };
  }
  const said = [];
  const kind = asString(command.options.toggle);
  if (kind != null) {
    said.push(flip(kind, room));
  }
  const byDefault = command.options.hidden_by_default;
  if (byDefault != null) {
    picker.scope.allow = !byDefault;
    save();
    said.push(
      byDefault
        ? "Your typing is hidden everywhere except the list"
        : "Your typing is hidden only where the list says",
    );
  }
  const nextButton = command.options.button;
  if (nextButton != null) {
    host.set("show_button", nextButton);
    said.push(nextButton ? "The button is shown" : "The button is hidden");
  }
  const nextMenu = command.options.menu;
  if (nextMenu != null) {
    host.set("composer_menu", nextMenu);
    said.push(nextMenu ? "The composer's menu rows are shown" : "The composer's menu rows are hidden");
  }
  if (said.length === 0) {
    const verdict = getVerdict(room, clock.read());
    said.push(tooltip(verdict));
  }
  page();
  draw();
  return {
    notice: {
      text: said.join(". "),
    },
  };
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  clock.read();
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (picker.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (answers.touched()) {
    page();
    draw();
  }
  if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  clock.see(event.at);
  if (event?.kind === "room_selected") {
    clock.read();
    currentRoom = event.room ?? "";
    const payload = event.payload;
    roomName = asString(getField(payload, "name")) ?? asString(getField(payload, "room_name")) ?? "";
    draw();
  } else if (event?.kind != null && toString(event.kind) === "voice_state") {
    voiceRoom = asString(getField(event.payload, "room"));
    if (host.boolean("in_voice")) {
      draw();
    }
  }
}

function handleHook(hook: Hook) {
  const nextHook = hook.hook;
  if (nextHook === "typing_pre_send") {
    const nextTyping = hook.subject.typing;
    if (nextTyping == null) return "unchanged";
    const now = hasKey(currentSent, nextTyping.room) ? clock.last() : 0;
    if (getVerdict(nextTyping.room, now).hidden)
      return {
        block: {
          reason: "Hiding that you are typing",
        },
      };
    return "unchanged";
  } else if (nextHook === "message_pre_send") {
    const nextDraft = hook.subject.draft;
    if (nextDraft != null) {
      const window = isDm(nextDraft.room)
        ? integerSetting(host, "after_dms")
        : integerSetting(host, "after_servers");
      if (window > 0) {
        insert(currentSent, nextDraft.room, clock.last());
        unstamped.push(nextDraft.room);
        after(50, "stamp");
      }
    }
    return "unchanged";
  } else {
    return "unchanged";
  }
}

function handleTimer(tag: string) {
  if (tag === "stamp") {
    const now = clock.read();
    for (const room of items(take(unstamped, (next) => (unstamped = next)))) {
      const at = getField(currentSent, room);
      if (at != null) {
        currentSent[room] = now;
      }
    }
    armWindow(now);
    draw();
  } else if (tag === "window") {
    const now = clock.read();
    retain(currentSent, (item, at) => now < saturatingAdd(at, 3_600_000));
    armWindow(now);
    draw();
  }
}

function handleCommand(command: Command) {
  return run(command);
}

/** A server's menu: its subject is the server's id. A room of it stands in, since a room names its server. */
function actServerId(server: string) {
  act("server", `discord:${server}:0`);
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    picker = Picker.defaults().withLabels(labels());
    picker.load(host);
    refreshPage();
    draw();
  },
  hook: handleHook,
  command: handleCommand,
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      const subject = input.subject;
      if (slot === "composer" && id === "toggle") {
        const kind = host.string("click");
        const room = subject.length === 0 ? currentRoom : subject;
        act(kind, room);
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          refreshPage();
        } else if (id === "reset") {
          picker.scope.servers = [];
          picker.scope.channels = [];
          save();
          page();
          draw();
        } else if (picker.handleInput(host, id, value)) {
          page();
          draw();
        } else if (picker.takeRedraw()) {
          page();
        }
      }
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      const room = target.length === 0 ? currentRoom : target;
      if (action === "global") {
        act("global", room);
      } else if (action === "composer_channel" || action === "channel") {
        act("channel", room);
      } else if (action === "composer_server") {
        act("server", room);
      } else if (action === "server") {
        actServerId(target);
      }
    } else if (input.kind === "keybind") {
      const action = input.action;
      if (action === "toggle") {
        act("global", currentRoom);
      } else if (action === "toggle_channel") {
        act("channel", currentRoom);
      } else if (action === "toggle_server") {
        act("server", currentRoom);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
