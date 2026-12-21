import {
  register,
  type Batch,
  type Command,
  type Event,
  type Hook,
  type NotificationPending,
  type ToastPending,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_bool as asBoolean,
  as_str as asString,
  clone,
  equal as deepEqual,
  filter as filterValue,
  has as hasField,
  get as getField,
  retain,
  strip_prefix as stripPrefix,
  timers_after as timersAfter,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, putStored } from "../../kit/host";
import { Labels as ScopeLabels, Picker as ScopePicker } from "../../kit/scope";
import { room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const BEFORE = [
  [
    "Private notifications",
    ["enabled", "level", "when", "sharing_level", "also_camera", "hide_avatar", "other_plugins"],
  ],
];
export const WORDS = [
  [
    "What they say instead",
    ["title_text", "body_text", "title_sender", "body_sender", "title_place", "body_place"],
  ],
];
export const AFTER = [["The button, the menus and the toast", ["show_button", "menus", "toast"]]];
export const LEVELS = ["Show", "Text", "Sender", "Place", "None"];

/** The server of a Discord room, none for a DM or a room Yapfast doesn't know. */
export function serverOf(room: string) {
  return filterValue(room_parts(room)?.[0], (server) => server !== "@me");
}

/** Where a notification came from, as its title says it: Yapfast's title is `Name in #channel (Server)`, `Name in Group` or only `Name` for a DM. */
export function placeOf(title: string, sender: string) {
  if (sender.length === 0) return "";
  return (andThen(stripPrefix(title, sender), (rest) => stripPrefix(rest, " in ")) ?? "").trim();
}

export function fill(template: string, title: string, sender: string, place: string) {
  let out = "";
  let rest = template;
  let at: number;
  const values: Record<string, string> = {
    "{title}": title,
    "{sender}": sender,
    "{place}": place,
  };
  while ((at = rest.indexOf("{")) >= 0) {
    out += rest.slice(0, at);
    const tail = rest.slice(at);
    const token = Object.keys(values).find((key) => tail.startsWith(key));
    const value = token ? values[token] : undefined;
    const len = token?.length ?? 1;
    if (value != null) {
      if (!value?.length && tail.startsWith("{place}")) {
        for (const joiner of [" in ", " from ", " at ", " of "]) {
          if (out.endsWith(joiner)) {
            out = out.slice(0, -joiner.length);
            break;
          }
        }
      }
      out += value;
    } else {
      out += "{";
    }
    rest = rest.slice(at + len);
  }
  out += rest;
  return out.trim();
}

/** The title and words a level shows instead, or `undefined` when the level shows Yapfast's own (or nothing). A template that comes out empty shows a blank line (host-r20 shows an empty title or body as given). */
export function rewritten(level: string, words: Words, title: string, sender: string, place: string) {
  if (!!(level === "Show" || level === "None")) return;
  return [fill(words.title, title, sender, place), fill(words.body, title, sender, place)];
}

/** Whether a level leaves the sender's picture out: the picture gives the sender away. */
export function dropsAvatar(level: string, hideAvatar: boolean) {
  return hideAvatar && LEVELS.indexOf(level) >= 2;
}

export function defaultWords(level: string) {
  if (level === "Text")
    return Object.assign(new Words(), {
      title: "{title}",
      body: "New message from {sender}",
    });
  if (level === "Sender")
    return Object.assign(new Words(), {
      title: "New message in {place}",
      body: "Open Yapfast to read it",
    });
  return Object.assign(new Words(), {
    title: "New message",
    body: "Open Yapfast to read it",
  });
}

/** The level for a notification, given the place's own level if it has one. `undefined`: Yapfast's notification stays as it is. */
export function decide(rules: Rules, own: string | undefined) {
  if (!rules.enabled || (rules.only_sharing && !rules.sharing)) return;
  let nextLevel;
  if (own != null) {
    nextLevel = own;
  } else {
    const shared = filterValue(rules.sharing_level, (item) => rules.sharing);
    if (shared != null) {
      nextLevel = LEVELS.indexOf(shared) > LEVELS.indexOf(rules.level) ? shared : rules.level;
    } else {
      nextLevel = rules.level;
    }
  }
  return nextLevel !== "Show" ? nextLevel : undefined;
}

export class Words {
  title = "";
  body = "";
}

export class Rules {
  enabled = false;
  level = "Show";
  only_sharing = false;
  sharing_level: string | undefined = undefined;
  sharing = false;
}
const currentHost = new Host();

/** One list of places for each level: `ov_show`, `ov_text`, ... */
let lists: ScopePicker[] = [];
let currentView = 0;
let currentRoom = "";
let streaming = false;
let video = false;

/** What was hidden, for the toast, said once the hook is over. */
let currentSaid: string[] = [];

function sharing() {
  return streaming || (currentHost.boolean("also_camera") && video);
}

function readRules() {
  return Object.assign(new Rules(), {
    enabled: currentHost.boolean("enabled"),
    level: Level.parse(currentHost.string("level")) ?? "Text",
    only_sharing: currentHost.string("when") === "sharing",
    sharing_level: Level.parse(currentHost.string("sharing_level")),
    sharing: sharing(),
  });
}

/** The level the person gave this place: the room itself first, then its server. */
function ownLevel(room: string) {
  const channel = lists.findIndex((list) =>
    list.scope.channels.some((entry: { id: string }) => entry.id === room),
  );
  if (channel >= 0) return LEVELS[channel];
  const server = serverOf(room);
  if (server)
    return LEVELS[
      lists.findIndex((list) => list.scope.servers.some((entry: { id: string }) => entry.id === server))
    ];
}

function wordsFor(level: string) {
  const suffix = level === "Text" ? "text" : level === "Sender" ? "sender" : "place";
  const title = `title_${suffix}`,
    body = `body_${suffix}`;
  return Object.assign(new Words(), {
    title: currentHost.string(title),
    body: currentHost.string(body),
  });
}

/** The notification as it should show, or none for "leave it". */
function processAnswer(n: NotificationPending) {
  const level = decide(readRules(), ownLevel(n.room));
  if (level == null) return;
  if (level === "None") {
    if (currentHost.boolean("toast")) {
      currentSaid.push(`Held back a notification from ${n.author_name}`);
    }
    return Object.assign(clone(n), {
      show: false,
    });
  }
  const place = placeOf(n.title ?? "", n.author_name ?? "");
  const result = rewritten(level, wordsFor(level), n.title ?? "", n.author_name ?? "", place);
  if (result == null) return;
  const [title, body] = result;
  if (currentHost.boolean("toast")) {
    currentSaid.push(`Hid ${Level.what(level)} a notification from ${n.author_name}`);
  }
  const avatar = n.avatar && !dropsAvatar(level, currentHost.boolean("hide_avatar"));
  return Object.assign(clone(n), {
    title,
    body,
    avatar,
  });
}

/** Another plugin's toast or notification as it should show (`toast_pre_show`, host-r20), or none for "leave it". */
function answerToast(t: ToastPending) {
  if (!currentHost.boolean("other_plugins")) return;
  const own = !!t.room?.length ? ownLevel(t.room) : undefined;
  const level = decide(readRules(), own);
  if (level == null) return;
  const poster = t.plugin.split(".").at(-1) ?? t.plugin;
  if (level === "None") {
    if (currentHost.boolean("toast")) {
      currentSaid.push(`Held back a toast from ${poster}`);
    }
    return Object.assign(clone(t), {
      show: false,
    });
  }
  const result = rewritten(level, wordsFor(level), t.title ?? "", t.title ?? "", t.from ?? "");
  if (result == null) return;
  const [title, text] = result;
  if (currentHost.boolean("toast")) {
    currentSaid.push(`Hid ${Level.what(level)} a toast from ${poster}`);
  }
  const changed = Object.assign(clone(t), {
    text,
  });
  if (LEVELS.indexOf(level) >= 2) {
    changed.title = title;
    if (dropsAvatar(level, currentHost.boolean("hide_avatar"))) {
      changed.avatar = "";
    }
  }
  if (LEVELS.indexOf(level) >= 3) {
    changed.from = "";
  }
  return changed;
}

function pickerFor(level: string) {
  const at = Math.max(
    0,
    LEVELS.findIndex((l) => l === level),
  );
  return lists[at];
}

function labels(_level: string) {
  return Object.assign(ScopeLabels.defaults(), {
    servers: "Servers",
    channels: "Channels, DMs and people",
    empty_except: "None yet.",
    empty_only: "None yet.",
  });
}

function newLists() {
  lists = LEVELS.map((level) => {
    const picker = ScopePicker.named(Level.list(level)).withLabels(labels(level)).withFixed(true);
    picker.load(currentHost);
    return picker;
  });
}

function save(level: string) {
  const picker = pickerFor(level);
  const entry = [picker.withName(), picker.scope] as const;
  const [name, scope] = entry;
  putStored(currentHost, name, scope);
}

/** A place is on one list at a time: the level just chosen takes it off the others. */
function onlyHere(keep: string) {
  const kept = pickerFor(keep).scope;
  const ids = (
    items: {
      id: string;
    }[],
  ) => items.map((item) => item.id);
  const servers = ids(kept.servers),
    channels = ids(kept.channels);
  for (const level of LEVELS.filter((level) => level !== keep)) {
    const list = pickerFor(level);
    const before = [list.scope.servers.length, list.scope.channels.length];
    retain(list.scope.servers, (n) => !servers.includes(n.id));
    retain(list.scope.channels, (n) => !channels.includes(n.id));
    if (!deepEqual(before, [list.scope.servers.length, list.scope.channels.length])) {
      save(level);
    }
  }
}

/** The name a place is listed under, when any list has loaded it. */
function resolveName(kind: string, id: string, fallback: string) {
  for (const list of lists) {
    const named = list.candidate(kind, id);
    if (named != null) return named;
  }
  const name =
    kind === "servers" ? lists.find((list) => list.server_names[id] != null)?.server_names[id] : undefined;
  const icon =
    kind === "servers" ? (lists.find((list) => list.server_icons[id] != null)?.server_icons[id] ?? "") : "";
  return {
    id,
    name: name ?? fallback,
    icon,
  };
}

/** Gives a place its next level: none, then show, hide the text, ... and back to none. What was said. */
function cycle(kind: string, id: string) {
  const listed = (level: string) => {
    const list =
      lists[
        Math.max(
          0,
          LEVELS.findIndex((l) => l === level),
        )
      ];
    const entries = kind === "servers" ? list.scope.servers : list.scope.channels;
    return entries.some((n: { id: string }) => n.id === id);
  };
  const now = LEVELS.find((level) => listed(level));
  let nextNext;
  if (now == null) {
    nextNext = "Show";
  } else {
    nextNext = LEVELS.find((next) => LEVELS.indexOf(next) > LEVELS.indexOf(now));
  }
  const fallback = kind === "servers" ? "this server" : "this conversation";
  const named = resolveName(kind, id, fallback);
  const name = named.name;
  {
    if (now != null) {
      const list = pickerFor(now);
      if (kind === "servers") {
        retain(list.scope.servers, (n) => n.id !== id);
      } else {
        retain(list.scope.channels, (n) => n.id !== id);
      }
      save(now);
    }
  }
  const level = nextNext;
  if (level != null) {
    const list = pickerFor(level);
    if (kind === "servers") {
      list.scope.servers.push(named);
    } else {
      list.scope.channels.push(named);
    }
    save(level);
    return `Notifications from ${name} will ${Level.says(level)}`;
  } else return `Notifications from ${name} use the level in settings again`;
}

function say(words: string, icon: string) {
  ui.toast_icon(words, icon);
}

/** The level a place with none of its own has right now, or none while notifications show as Yapfast has them. */
function effectiveLevel() {
  return decide(readRules(), undefined);
}

function draw() {
  if (!currentHost.boolean("show_button")) {
    ui.clear_slot("composer");
    return;
  }
  const rules = readRules();
  const effective = effectiveLevel();
  let words;
  if (!rules.enabled) {
    words = "Notifications show everything (private notifications are off)";
  } else if (rules.only_sharing && !rules.sharing) {
    words = "Notifications show everything until you share your screen";
  } else {
    words = `Notifications will ${Level.says(effective ?? "Show")}`;
  }
  const button = ui.icon_button("toggle", "shield", words);
  if (effective == null) {
    button.tone = "danger";
    button.selected = true;
  }
  ui.set_slot("composer", ui.tree([ui.row([button])]));
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "Yapfast asks this plugin before it shows a notification about a message. It changes the words the notification shows; the message itself is never touched, and clicking a notification opens the same conversation.",
      ),
    ]),
  ];
  rows.push(...formSections(BEFORE));
  rows.push(...formSections(WORDS));
  rows.push(ui.row([ui.caption("Preview")]));
  for (const level of ["Text", "Sender", "Place"]) {
    const words = wordsFor(level);
    const rewrittenValue = rewritten(level, words, "Bob in #general (Friends)", "Bob", "#general (Friends)");
    if (rewrittenValue != null) {
      const [title, body] = rewrittenValue;
      rows.push(ui.row([ui.list_row("", title, body, false, [])]));
    }
  }
  rows.push(ui.row([ui.divider()]));
  rows.push(ui.row([ui.caption("Places with their own level")]));
  rows.push(
    ui.row([
      ui.muted(
        "A server, channel or DM below uses its level whatever the level above says. A channel's own level beats its server's. \"When it hides\" still applies.",
      ),
    ]),
  );
  const names = LEVELS.map((level) => Level.short(level));
  rows.push(
    ui.row([
      ui.setting(
        "Show",
        "Pick the level whose list you want to edit.",
        ui.segmented("ov.view", names, Level.short(LEVELS[currentView])),
      ),
    ]),
  );
  for (const [at, level] of LEVELS.entries()) {
    if (at !== currentView) {
      const list = lists[at];
      const entry = [list.scope.servers.length, list.scope.channels.length] as const;
      const [s, c] = entry;
      if (s + c > 0) {
        const count = (n: number, one: string, many: string) => {
          if (n === 1) return `1 ${one}`;
          return `${n} ${many}`;
        };
        rows.push(
          ui.row([
            ui.muted(
              `${Level.short(level)}: ${count(s, "server", "servers")}, ${count(c, "channel or DM", "channels and DMs")}`,
            ),
          ]),
        );
      }
    }
  }
  const level = LEVELS[currentView];
  rows.push(...lists[currentView].rows(`Notifications from the places below will ${Level.says(level)}.`));
  rows.push(
    ui.row([
      ui.setting_with("Start over", "Takes every server, channel and DM off every list.", [
        ui.secondary("reset", "Clear the lists"),
      ]),
    ]),
  );
  rows.push(...formSections(AFTER));
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  const view = currentView;
  const host = currentHost;
  lists[view].refresh(host);
  page();
}

/** One command: what it did. */
function run(command: Command) {
  const said = [];
  const nextValue = command.options.value;
  if (nextValue != null) {
    currentHost.set("enabled", nextValue);
    said.push(nextValue ? "Private notifications are on" : "Private notifications are off");
  }
  const level = Level.parse(asString(command.options.level) ?? "");
  if (level != null) {
    currentHost.set("level", Level.withKey(level) ?? "show");
    said.push(`Notifications will ${Level.says(level)}`);
  }
  if (said.length === 0) {
    const on = !currentHost.boolean("enabled");
    currentHost.set("enabled", on);
    said.push(on ? "Private notifications are on" : "Private notifications are off");
  }
  page();
  draw();
  return {
    notice: {
      text: said.join(". "),
    },
  };
}

function toggle() {
  const on = !currentHost.boolean("enabled");
  currentHost.set("enabled", on);
  say(on ? "Private notifications are on" : "Private notifications are off", "bell-off");
  page();
  draw();
}

/** `voice.state`'s object, or a `voice_state` event's payload. */
function voice(state: unknown) {
  streaming = asBoolean(getField(state, "streaming")) ?? false;
  video = asBoolean(getField(state, "video")) ?? false;
}

function activate(): undefined {
  currentHost.load(manifest);
  currentHost.read_all();
  newLists();
  const reply = currentHost.ask("voice.state", {}, "voice");
  if (reply != null && hasField(reply, "ok")) {
    const state = reply.ok;
    voice(state);
  }
  refreshPage();
  draw();
}

function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (tag === "voice") {
      if (hasField(answer, "ok")) {
        const state = answer.ok;
        voice(state);
        redraw = true;
      }
      continue;
    }
    for (const list of lists) {
      if (list.handleResults(tag, answer)) {
        redraw = true;
      }
    }
  }
  if (answers.touched()) {
    page();
    draw();
  } else if (redraw) {
    page();
    draw();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  } else if (event.kind != null && String(event.kind) === "voice_state") {
    const before = sharing();
    const payload = event.payload;
    voice(payload);
    if (before !== sharing()) {
      draw();
    }
  }
}

function handleHook(hook: Hook) {
  let outcome;
  if (hook.hook === "notification_pre_show") {
    const notification = processAnswer(hook.subject.notification);
    if (notification) outcome = { changed: { notification } };
  } else if (hook.hook === "toast_pre_show") {
    const toast = answerToast(hook.subject.toast);
    if (toast) outcome = { changed: { toast } };
  }
  if (currentSaid.length) timersAfter(20, "said");
  return outcome ?? "unchanged";
}
function handleTimer(tag: string) {
  if (tag === "said") {
    for (const words of currentSaid.splice(0)) {
      ui.toast_icon(words, "bell-off");
    }
  }
}

function handleCommand(command: Command) {
  return run(command);
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot === "composer" && id === "toggle") {
      toggle();
    } else if (slot === "settings.page") {
      if (id === "#opened") {
        refreshPage();
      } else if (id === "ov.view") {
        const at = foundIndex(LEVELS.findIndex((level) => Level.short(level) === value));
        if (at != null) {
          currentView = at;
          refreshPage();
        }
      } else if (id === "reset") {
        for (const level of LEVELS) {
          const list = pickerFor(level);
          list.scope.servers = [];
          list.scope.channels = [];
          save(level);
        }
        page();
      } else {
        const level = LEVELS[currentView];
        let [host, list] = [currentHost, lists[currentView]];
        if (list.handleInput(host, id, value)) {
          onlyHere(level);
          page();
        } else if (lists[currentView].takeRedraw()) {
          page();
        }
      }
    }
  } else if (input.kind === "menu") {
    const action = input.action;
    const target = input.target;
    if (action === "toggle") {
      toggle();
    } else if (action === "server") {
      const words = cycle("servers", target);
      say(words, "bell-off");
      page();
    } else if (action === "room") {
      const id = target.length === 0 ? currentRoom : target;
      const words = cycle("channels", id);
      say(words, "bell-off");
      page();
    }
  } else if (input.kind === "keybind" && input.action === "toggle") {
    toggle();
  }
}

export class Level {
  static parse(text: string) {
    if (text === "show" || text === "full") return "Show";
    if (text === "text") return "Text";
    if (text === "sender") return "Sender";
    if (text === "place") return "Place";
    if (text === "none") return "None";
  }

  /** The name a list is stored under and the value a setting holds. */
  static withKey(kind: string) {
    if (kind === "Show") return "show";
    if (kind === "Text") return "text";
    if (kind === "Sender") return "sender";
    if (kind === "Place") return "place";
    if (kind === "None") return "none";
  }

  /** The words for the segmented control over the lists. */
  static short(kind: string) {
    if (kind === "Show") return "Show all";
    if (kind === "Text") return "Hide text";
    if (kind === "Sender") return "Hide sender";
    if (kind === "Place") return "Hide all";
    if (kind === "None") return "Don't show";
  }

  /** What was hidden, after "Hid". */
  static what(kind: string) {
    if (kind === "Text") return "the message of";
    if (kind === "Sender") return "the message and sender of";
    return "everything about";
  }

  /** What the level does, in a sentence's middle. */
  static says(kind: string) {
    if (kind === "Show") return "show everything";
    if (kind === "Text") return "hide the message text";
    if (kind === "Sender") return "hide the text and who sent it";
    if (kind === "Place") return "hide everything, even the server and channel";
    if (kind === "None") return "not show the notification";
  }
  static list(kind: string) {
    return `ov_${Level.withKey(kind)}`;
  }
}

register({
  activate,
  hook: handleHook,
  command: handleCommand,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});

function foundIndex(index: number) {
  return index < 0 ? undefined : index;
}
