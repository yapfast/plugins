import { register, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, putStored } from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import { room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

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
  return h.filter(
    h.map(room_parts(room), (item) => item[0]),
    (server) => server !== "@me",
  );
}

/** Where a notification came from, as its title says it: Yapfast's title is `Name in #channel (Server)`, `Name in Group` or only `Name` for a DM. */
export function placeOf(title: string, sender: string) {
  if (sender.length === 0) return "";
  return (h.and_then(h.strip_prefix(title, sender), (rest) => h.strip_prefix(rest, " in ")) ?? "").trim();
}

export function fill(template: string, title: string, sender: string, place: string) {
  let out = "";
  let rest = template;
  let entry;
  let at;
  while (((entry = h.find(rest, "{")), entry != null) && ((at = entry), true)) {
    out += rest.slice(0, at);
    const tail = rest.slice(at);
    const result = (() => {
      if (tail.startsWith("{title}")) return [title, 7];
      if (tail.startsWith("{sender}")) return [sender, 8];
      if (tail.startsWith("{place}")) return [place, 7];
      return [undefined, 1];
    })();
    const [value, len] = result;
    if (value != null) {
      if (h.is_empty(value) && tail.startsWith("{place}")) {
        for (const joiner of [" in ", " from ", " at ", " of "]) {
          if (h.ends_with(out, joiner)) {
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
    const shared = h.filter(rules.sharing_level, (item) => rules.sharing);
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

export class Private {
  host = new Host();

  /** One list of places for each level: `ov_show`, `ov_text`, ... */
  lists: any[] = [];
  view = 0;
  room = "";
  streaming = false;
  video = false;

  /** What was hidden, for the toast, said once the hook is over. */
  said: string[] = [];

  sharing() {
    return this.streaming || (this.host.boolean("also_camera") && this.video);
  }

  rules() {
    return Object.assign(new Rules(), {
      enabled: this.host.boolean("enabled"),
      level: Level.parse(this.host.string("level")) ?? "Text",
      only_sharing: this.host.string("when") === "sharing",
      sharing_level: Level.parse(this.host.string("sharing_level")),
      sharing: this.sharing(),
    });
  }

  /** The level the person gave this place: the room itself first, then its server. */
  ownLevel(room: string) {
    try {
      const server = serverOf(room);
      const byRoom = h.find(h.zip(h.iter(LEVELS), this.lists), (item) => {
        const list = item[1];
        return h.any(h.iter(list.scope.channels), (channel) => h.equal(channel.id, room));
      });
      if (byRoom != null) {
        const level = byRoom[0];
        return level;
      }
      const nextServer = h.requireValue(server);
      return h.map(
        h.find(h.zip(h.iter(LEVELS), this.lists), (item) => {
          const list = item[1];
          return h.any(h.iter(list.scope.servers), (listed) => h.equal(listed.id, nextServer));
        }),
        (item) => item[0],
      );
    } catch (error) {
      return h.propagate(error);
    }
  }

  words(level: string) {
    const result = (() => {
      if (level === "Text") return ["title_text", "body_text"];
      if (level === "Sender") return ["title_sender", "body_sender"];
      return ["title_place", "body_place"];
    })();
    const [title, body] = result;
    return Object.assign(new Words(), {
      title: this.host.string(title),
      body: this.host.string(body),
    });
  }

  /** The notification as it should show, or none for "leave it". */
  answer(n: any) {
    try {
      const level = h.requireValue(decide(this.rules(), this.ownLevel(n.room)));
      if (level === "None") {
        if (this.host.boolean("toast")) {
          this.said.push(`Held back a notification from ${n.author_name}`);
        }
        return Object.assign(h.clone(n), {
          show: false,
        });
      }
      const place = placeOf(n.title, n.author_name);
      const requireValueResult = h.requireValue(
        rewritten(level, this.words(level), n.title, n.author_name, place),
      );
      const [title, body] = requireValueResult;
      if (this.host.boolean("toast")) {
        this.said.push(`Hid ${Level.what(level)} a notification from ${n.author_name}`);
      }
      const avatar = n.avatar && !dropsAvatar(level, this.host.boolean("hide_avatar"));
      return Object.assign(h.clone(n), {
        title,
        body,
        avatar,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Another plugin's toast or notification as it should show (`toast_pre_show`, host-r20), or none for "leave it". */
  answerToast(t: any) {
    try {
      if (!this.host.boolean("other_plugins")) return;
      const own = !h.is_empty(t.room) ? this.ownLevel(t.room) : undefined;
      const level = h.requireValue(decide(this.rules(), own));
      const poster = h.rsplit(t.plugin, ".").next() ?? t.plugin;
      if (level === "None") {
        if (this.host.boolean("toast")) {
          this.said.push(`Held back a toast from ${poster}`);
        }
        return Object.assign(h.clone(t), {
          show: false,
        });
      }
      const requireValueResult = h.requireValue(
        rewritten(level, this.words(level), t.title, t.title, t.from),
      );
      const [title, text] = requireValueResult;
      if (this.host.boolean("toast")) {
        this.said.push(`Hid ${Level.what(level)} a toast from ${poster}`);
      }
      const changed = Object.assign(h.clone(t), {
        text,
      });
      if (LEVELS.indexOf(level) >= 2) {
        changed.title = title;
        if (dropsAvatar(level, this.host.boolean("hide_avatar"))) {
          changed.avatar = "";
        }
      }
      if (LEVELS.indexOf(level) >= 3) {
        changed.from = "";
      }
      return changed;
    } catch (error) {
      return h.propagate(error);
    }
  }

  picker(level: string) {
    const at = h.position(h.iter(LEVELS), (l) => l === level) ?? 0;
    return this.lists[at];
  }

  static labels(_level: string) {
    return Object.assign(scopeLib.Labels.defaults(), {
      servers: "Servers",
      channels: "Channels, DMs and people",
      empty_except: "None yet.",
      empty_only: "None yet.",
    });
  }

  newLists() {
    this.lists = LEVELS.map((level) => {
      const picker = scopeLib.Picker.named(Level.list(level))
        .withLabels(Private.labels(level))
        .withFixed(true);
      picker.load(this.host);
      return picker;
    });
  }

  save(level: string) {
    const picker = this.picker(level);
    const entry = [picker.withName(), h.clone(picker.scope)] as const;
    const [name, scope] = entry;
    putStored(this.host, name, scope);
  }

  /** A place is on one list at a time: the level just chosen takes it off the others. */
  onlyHere(keep: string) {
    const result = (() => {
      const list = this.picker(keep);
      return [
        h.collect(h.map(h.iter(list.scope.servers), (n) => h.clone(n.id))),
        h.collect(h.map(h.iter(list.scope.channels), (n) => h.clone(n.id))),
      ];
    })();
    const [servers, channels] = result;
    for (const item of h.items(h.filter(h.iter(LEVELS), (level) => level !== keep))) {
      const level = item;
      const list = this.picker(level);
      const before = [h.len(list.scope.servers), h.len(list.scope.channels)];
      h.retain(list.scope.servers, (n) => !h.contains(servers, n.id));
      h.retain(list.scope.channels, (n) => !h.contains(channels, n.id));
      if (!h.equal(before, [h.len(list.scope.servers), h.len(list.scope.channels)])) {
        this.save(level);
      }
    }
  }

  /** The name a place is listed under, when any list has loaded it. */
  named(kind: string, id: string, fallback: string) {
    for (const list of this.lists) {
      const named = list.candidate(kind, id);
      if (named != null) return named;
    }
    const name =
      kind === "servers"
        ? h.find_map(h.iter(this.lists), (l) => h.clone(h.get(l.server_names, id)))
        : undefined;
    const icon =
      kind === "servers"
        ? (h.find_map(h.iter(this.lists), (l) => h.clone(h.get(l.server_icons, id))) ?? "")
        : "";
    return {
      id,
      name: h.otherwise(name, () => fallback),
      icon,
    };
  }

  /** Gives a place its next level: none, then show, hide the text, ... and back to none. What was said. */
  cycle(kind: string, id: string) {
    const listed = (level: string, this_: Private) => {
      const list = this_.lists[h.position(h.iter(LEVELS), (l) => l === level) ?? 0];
      const entries = kind === "servers" ? list.scope.servers : list.scope.channels;
      return h.any(h.iter(entries), (n) => h.equal(n.id, id));
    };
    const now = LEVELS.find((level) => listed(level, this));
    let nextNext;
    if (now == null) {
      nextNext = "Show";
    } else {
      nextNext = LEVELS.find((next) => LEVELS.indexOf(next) > LEVELS.indexOf(now));
    }
    const fallback = kind === "servers" ? "this server" : "this conversation";
    const named = this.named(kind, id, fallback);
    const name = h.clone(named.name);
    {
      if (now != null) {
        const list = this.picker(now);
        if (kind === "servers") {
          h.retain(list.scope.servers, (n) => !h.equal(n.id, id));
        } else {
          h.retain(list.scope.channels, (n) => !h.equal(n.id, id));
        }
        this.save(now);
      }
    }
    const entry = nextNext;
    if (entry != null) {
      const level = entry;
      const list = this.picker(level);
      if (kind === "servers") {
        list.scope.servers = h.append(list.scope.servers, named);
      } else {
        list.scope.channels = h.append(list.scope.channels, named);
      }
      this.save(level);
      return `Notifications from ${name} will ${Level.says(level)}`;
    } else return `Notifications from ${name} use the level in settings again`;
  }

  say(words: string, icon: string) {
    uiLib.toast_icon(words, icon);
  }

  /** The level a place with none of its own has right now, or none while notifications show as Yapfast has them. */
  effective() {
    return decide(this.rules(), undefined);
  }

  draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }
    const rules = this.rules();
    const effective = this.effective();
    let words;
    if (!rules.enabled) {
      words = "Notifications show everything (private notifications are off)";
    } else if (rules.only_sharing && !rules.sharing) {
      words = "Notifications show everything until you share your screen";
    } else {
      words = `Notifications will ${Level.says(effective ?? "Show")}`;
    }
    const button = uiLib.icon_button("toggle", "shield", words);
    if (effective == null) {
      button.tone = "danger";
      button.selected = true;
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast asks this plugin before it shows a notification about a message. It changes the words the notification shows; the message itself is never touched, and clicking a notification opens the same conversation.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(BEFORE));
    rows = h.extended(rows, formSections(WORDS));
    rows.push(uiLib.row([uiLib.caption("Preview")]));
    for (const item of ["Text", "Sender", "Place"]) {
      const level = item;
      const words = this.words(level);
      const rewrittenResult = rewritten(
        level,
        words,
        "Bob in #general (Friends)",
        "Bob",
        "#general (Friends)",
      );
      if (rewrittenResult != null) {
        const [title, body] = rewrittenResult;
        rows.push(uiLib.row([uiLib.list_row("", title, body, false, [])]));
      }
    }
    rows.push(uiLib.row([uiLib.divider()]));
    rows.push(uiLib.row([uiLib.caption("Places with their own level")]));
    rows.push(
      uiLib.row([
        uiLib.muted(
          "A server, channel or DM below uses its level whatever the level above says. A channel's own level beats its server's. \"When it hides\" still applies.",
        ),
      ]),
    );
    const names = LEVELS.map((level) => Level.short(level));
    rows.push(
      uiLib.row([
        uiLib.setting(
          "Show",
          "Pick the level whose list you want to edit.",
          uiLib.segmented("ov.view", names, Level.short(LEVELS[this.view])),
        ),
      ]),
    );
    for (const item of h.items(h.enumerate(h.iter(LEVELS)))) {
      const [at, level] = item;
      if (!h.equal(at, this.view)) {
        const list = this.lists[at];
        const entry = [h.len(list.scope.servers), h.len(list.scope.channels)] as const;
        const [s, c] = entry;
        if (s + c > 0) {
          const count = (n: number, one: string, many: string) => {
            if (n === 1) return `1 ${one}`;
            return `${n} ${many}`;
          };
          rows.push(
            uiLib.row([
              uiLib.muted(
                `${Level.short(level)}: ${count(s, "server", "servers")}, ${count(c, "channel or DM", "channels and DMs")}`,
              ),
            ]),
          );
        }
      }
    }
    const level = LEVELS[this.view];
    rows = h.extended(
      rows,
      this.lists[this.view].rows(`Notifications from the places below will ${Level.says(level)}.`),
    );
    rows.push(
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off every list.", [
          uiLib.secondary("reset", "Clear the lists"),
        ]),
      ]),
    );
    rows = h.extended(rows, formSections(AFTER));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    const view = this.view;
    const host = this.host;
    this.lists[view].refresh(host);
    this.page();
  }

  /** One command: what it did. */
  run(command: Command) {
    let said = [];
    const nextValue = command.options.value;
    if (nextValue != null) {
      this.host.set("enabled", nextValue);
      said.push(nextValue ? "Private notifications are on" : "Private notifications are off");
    }
    const andThenResult = Level.parse(h.as_str(command.options.level) ?? "");
    if (andThenResult != null) {
      const level = andThenResult;
      this.host.set("level", Level.withKey(level) ?? "show");
      said.push(`Notifications will ${Level.says(level)}`);
    }
    if (said.length === 0) {
      const on = !this.host.boolean("enabled");
      this.host.set("enabled", on);
      said.push(on ? "Private notifications are on" : "Private notifications are off");
    }
    this.page();
    this.draw();
    return {
      notice: {
        text: said.join(". "),
      },
    };
  }

  toggle() {
    const on = !this.host.boolean("enabled");
    this.host.set("enabled", on);
    this.say(on ? "Private notifications are on" : "Private notifications are off", "bell-off");
    this.page();
    this.draw();
  }

  /** `voice.state`'s object, or a `voice_state` event's payload. */
  voice(state: any) {
    this.streaming = h.as_bool(state?.streaming) ?? false;
    this.video = h.as_bool(state?.video) ?? false;
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.newLists();
    const askResult = this.host.ask("voice.state", {}, "voice");
    if (askResult != null && h.has(askResult, "ok")) {
      const state = askResult.ok;
      this.voice(state);
    }
    this.refreshPage();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "voice") {
        if (h.has(answer, "ok")) {
          const state = answer.ok;
          this.voice(state);
          redraw = true;
        }
        continue;
      }
      for (const list of this.lists) {
        if (list.handleResults(tag, answer)) {
          redraw = true;
        }
      }
    }
    if (answers.touched()) {
      this.page();
      this.draw();
    } else if (redraw) {
      this.page();
      this.draw();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    } else if (event?.kind != null && h.to_string(event.kind) === "voice_state") {
      const before = this.sharing();
      const payload = h.clone(event.payload);
      this.voice(payload);
      if (before !== this.sharing()) {
        this.draw();
      }
    }
  }

  handleHook(hook: Hook) {
    let outcome;
    const nextHook = hook.hook;
    if (nextHook === "notification_pre_show") {
      outcome = h.map(
        h.and_then(hook.subject.notification, (n) => this.answer(n)),
        (notification) => ({
          changed: {
            notification,
          },
        }),
      );
    } else if (nextHook === "toast_pre_show") {
      outcome = h.map(
        h.and_then(hook.subject.toast, (t) => this.answerToast(t)),
        (toast) => ({
          changed: {
            toast,
          },
        }),
      );
    } else {
      outcome = undefined;
    }
    if (this.said.length !== 0) {
      h.timers_after(20, "said");
    }
    return h.otherwise(outcome, () => "unchanged");
  }

  handleTimer(tag: string) {
    if (tag === "said") {
      for (const words of h.items(h.take(this.said, (next) => (this.said = next)))) {
        uiLib.toast_icon(words, "bell-off");
      }
    }
  }

  handleCommand(command: Command) {
    return this.run(command);
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "composer" && id === "toggle") {
        this.toggle();
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          this.refreshPage();
        } else if (id === "ov.view") {
          const at = h.position(h.iter(LEVELS), (level) => h.equal(Level.short(level), value));
          if (at != null) {
            this.view = at;
            this.refreshPage();
          }
        } else if (id === "reset") {
          for (const item of LEVELS) {
            const level = item;
            const list = this.picker(level);
            list.scope.servers = h.clear(list.scope.servers);
            list.scope.channels = h.clear(list.scope.channels);
            this.save(level);
          }
          this.page();
        } else {
          const level = LEVELS[this.view];
          let [host, list] = [this.host, this.lists[this.view]];
          if (list.handleInput(host, id, value)) {
            this.onlyHere(level);
            this.page();
          } else if (this.lists[this.view].takeRedraw()) {
            this.page();
          }
        }
      }
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "toggle") {
        this.toggle();
      } else if (action === "server") {
        const words = this.cycle("servers", target);
        this.say(words, "bell-off");
        this.page();
      } else if (action === "room") {
        const id = target.length === 0 ? this.room : target;
        const words = this.cycle("channels", id);
        this.say(words, "bell-off");
        this.page();
      }
    } else if (input.kind === "keybind" && input.action === "toggle") {
      this.toggle();
    }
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

const plugin = new Private();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
