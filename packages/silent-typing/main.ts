import { register, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Clock, Host, integerSetting, putStored } from "../../kit/host";
import { redecorate } from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import { is_dm, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const BEFORE = [["Hiding my typing", ["hide"]]];
export const AFTER = [
  ["Exceptions", ["after_servers", "after_dms", "in_voice"]],
  ["The button and the menu", ["show_button", "click", "composer_menu", "toast"]],
];

/** The server of a Discord room, none for a DM or a room Yapfast doesn't know. */
export function serverOf(room: string) {
  return h.filter(
    h.map(room_parts(room), (item) => item[0]),
    (server) => server !== "@me",
  );
}

/** Whether the list names the room itself, or its server. */
export function listed(scope: any, room: string) {
  if (h.any(h.iter(scope.channels), (channel) => h.equal(channel.id, room))) return "Channel";
  if (
    h.is_some_and(serverOf(room), (server) =>
      h.any(h.iter(scope.servers), (nextListed) => h.equal(nextListed.id, server)),
    )
  )
    return "Server";
  return "No";
}

export function decide(rules: Rules, room: string) {
  if (!rules.hide)
    return Object.assign(new Verdict(), {
      hidden: false,
      why: "Off",
    });
  if (rules.in_voice && h.equal(rules.voice_room, room))
    return Object.assign(new Verdict(), {
      hidden: false,
      why: "Voice",
    });
  const window = is_dm(room) ? rules.after_dms : rules.after_servers;
  if (
    window > 0 &&
    h.is_some_and(rules.last_sent, (sent) => rules.now < h.saturating_add(sent, window * 1000))
  )
    return Object.assign(new Verdict(), {
      hidden: false,
      why: "Recent",
    });
  return Object.assign(new Verdict(), {
    hidden: rules.scope.covers(room),
    why: {
      variant: "List",
      data: listed(rules.scope, room),
    },
  });
}

/** The button's tooltip, as Equicord's says it: what it does, and where from. */
export function tooltip(verdict: Verdict) {
  const place = (nextListed: string) => {
    if (nextListed === "Channel") return "this channel";
    if (nextListed === "Server") return "this server";
    if (nextListed === "No") return "everywhere else";
  };
  const why = verdict.why;
  if (why === "Off") return "Typing visible (hiding is off)";
  if (why === "Voice") return "Typing visible: you are in this call";
  if (why === "Recent") return "Typing visible for a moment: you just sent a message";
  if (typeof why !== "string" && why?.variant === "List" && verdict.hidden) {
    const nextListed = why.data;
    return `Typing hidden (${nextListed === "No" ? "here" : place(nextListed)})`;
  } else if (typeof why !== "string" && why?.variant === "List") {
    const nextListed = why.data;
    return `Typing visible (${place(nextListed)})`;
  }
}

export class Verdict {
  hidden = false;
  why:
    | "Off"
    | "Voice"
    | "Recent"
    | {
        variant: "List";
        data: string;
      } = "Off";
}

export class Rules {
  hide = false;
  scope = new scopeLib.Scope();
  in_voice = false;
  voice_room: string | undefined = undefined;
  after_servers = 0;
  after_dms = 0;

  /** When the person last sent a message here, in ms. */
  last_sent: number | undefined = undefined;
  now = 0;
}

export class Typing {
  host = new Host();
  picker = scopeLib.Picker.defaults();

  /** The open conversation, and its name as the sidebar shows it. */
  room = "";
  room_name = "";

  /** The call the account is in. */
  voice_room: string | undefined = undefined;

  /** When the person last sent in each conversation, while a window is set. */
  sent: Record<string, number> = Object.create(null);

  /** Conversations sent in whose time is the hook's best guess and gets read properly by the "stamp" timer, outside the 25 ms hook. */
  unstamped: string[] = [];

  /** The time as last read. The two hooks take it from here and ask the app nothing: a late answer from the typing hook lets "is typing..." out. */
  clock = new Clock();

  verdict(room: string, now: number) {
    const rules = Object.assign(new Rules(), {
      hide: this.host.boolean("hide"),
      scope: this.picker.scope,
      in_voice: this.host.boolean("in_voice"),
      voice_room: this.voice_room,
      after_servers: Math.trunc(Math.max(integerSetting(this.host, "after_servers"), 0)),
      after_dms: Math.trunc(Math.max(integerSetting(this.host, "after_dms"), 0)),
      last_sent: h.get(this.sent, room),
      now,
    });
    return decide(rules, room);
  }

  save() {
    const scope = h.clone(this.picker.scope);
    putStored(this.host, this.picker.withName(), scope);
  }

  /** How long typing shows after a send in a conversation, in ms. */
  windowMs(room: string) {
    const seconds = is_dm(room)
      ? integerSetting(this.host, "after_dms")
      : integerSetting(this.host, "after_servers");
    return Math.trunc(Math.max(seconds, 0)) * 1000;
  }

  armWindow(now: number) {
    const next = h.min(
      h.filter(
        h.map(h.iter(this.sent), (item) => {
          const [room, at] = item;
          return h.saturating_add(at, this.windowMs(room));
        }),
        (end) => end > now,
      ),
    );
    {
      if (next != null) {
        h.timers_after(next - now + 25, "window");
      }
    }
  }

  /** The button beside the composer for the open conversation. */
  draw() {
    if (!this.host.boolean("show_button") || this.room.length === 0) {
      uiLib.clear_slot("composer");
      return;
    }
    const verdict = this.verdict(this.room, this.clock.read());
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

  say(words: string, icon: string) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(words, icon);
    }
  }

  /** What the conversation is called in words: `#general`, or the person's name. */
  called(room: string) {
    let name;
    if (room === this.room && this.room_name.length !== 0) {
      name = this.room_name;
    } else {
      const named = this.picker.candidate("channels", room);
      if (named != null) {
        name = h.split(named.name, " \u{b7} ").next() ?? "";
      } else return "this conversation";
    }
    if (is_dm(room) || h.starts_with(name, "#")) return name;
    return `#${name}`;
  }

  /** Hides or shows typing everywhere: the master switch. */
  flipGlobal() {
    const hide = !this.host.boolean("hide");
    this.host.set("hide", hide);
    if (hide) return "Your typing is hidden";
    return "Your typing is shown everywhere";
  }

  /** Flips what the list says about one channel or DM. */
  flipChannel(room: string) {
    const here = this.called(room);
    const listedResult = listed(this.picker.scope, room);
    if (listedResult === "Server") return "Its server is on the list: change it from the server instead.";
    if (listedResult === "Channel") {
      h.retain(this.picker.scope.channels, (channel) => !h.equal(channel.id, room));
    } else if (listedResult === "No") {
      const named = h.otherwise(this.picker.candidate("channels", room), () => ({
        id: room,
        name: h.clone(here),
        icon: "",
      }));
      this.picker.scope.channels.push(named);
    }
    this.save();
    return this.report(room, here);
  }

  /** Flips what the list says about the room's server. */
  flipServer(room: string) {
    const serverOfResult = serverOf(room);
    if (serverOfResult == null) return "Direct messages have no server.";
    const server = serverOfResult;
    const name = h.otherwise(h.clone(h.get(this.picker.server_names, server)), () => "this server");
    if (this.picker.scope.servers.some((nextListed) => h.equal(nextListed.id, server))) {
      h.retain(this.picker.scope.servers, (nextListed) => !h.equal(nextListed.id, server));
    } else {
      const icon = h.clone(h.get(this.picker.server_icons, server)) ?? "";
      this.picker.scope.servers.push({
        id: server,
        name: h.clone(name),
        icon,
      });
    }
    this.save();
    return this.report(room, name);
  }

  /** What a flip did, in words, for the place it was about. */
  report(room: string, place: string) {
    const verdict = this.verdict(room, 0);
    const hidden = this.picker.scope.covers(room);
    const words = hidden ? "hidden" : "shown";
    if (verdict.why === "Off") return `Your typing will be ${words} in ${place}, once hiding is on`;
    return `Your typing is ${words} in ${place}`;
  }

  /** Does one of the three flips; the words to say. */
  flip(kind: string, room: string) {
    if (kind === "global") return this.flipGlobal();
    if (kind === "server") return this.flipServer(room);
    return this.flipChannel(room);
  }

  act(kind: string, room: string) {
    const words = this.flip(kind, room);
    this.say(words, kind === "global" ? "pencil-off" : "pencil");
    redecorate();
    this.page();
    this.draw();
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast stops saying that you're typing, in the places below. Nothing else about your messages changes.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(BEFORE));
    rows.push(uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.rows("Hidden everywhere except what you list, or only in what you list."),
    );
    rows.push(
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
          uiLib.secondary("reset", "Clear the list"),
        ]),
      ]),
    );
    rows = h.extended(rows, formSections(AFTER));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  static labels() {
    return {
      mode: "Hide my typing",
      except: scopeLib.EXCEPT,
      only: scopeLib.ONLY,
      servers: "Servers",
      channels: "Channels, DMs and people",
      empty_except: "None yet, so your typing is hidden everywhere.",
      empty_only: "None yet, so your typing shows everywhere.",
    };
  }

  /** One command: what it did, as the notice says it. */
  run(command: Command) {
    const room = h.otherwise(h.clone(command.room), () => this.room);
    if (command.name === "silenttype") {
      const hide = command.options.value ?? !this.host.boolean("hide");
      this.host.set("hide", hide);
      this.draw();
      return {
        notice: {
          text: hide ? "Silent typing enabled!" : "Silent typing disabled!",
        },
      };
    }
    let said = [];
    const kind = h.as_str(command.options.toggle);
    if (kind != null) {
      said.push(this.flip(kind, room));
    }
    const byDefault = command.options.hidden_by_default;
    if (byDefault != null) {
      this.picker.scope.allow = !byDefault;
      this.save();
      said.push(
        byDefault
          ? "Your typing is hidden everywhere except the list"
          : "Your typing is hidden only where the list says",
      );
    }
    const nextButton = command.options.button;
    if (nextButton != null) {
      this.host.set("show_button", nextButton);
      said.push(nextButton ? "The button is shown" : "The button is hidden");
    }
    const nextMenu = command.options.menu;
    if (nextMenu != null) {
      this.host.set("composer_menu", nextMenu);
      said.push(nextMenu ? "The composer's menu rows are shown" : "The composer's menu rows are hidden");
    }
    if (said.length === 0) {
      const verdict = this.verdict(room, this.clock.read());
      said.push(tooltip(verdict));
    }
    this.page();
    this.draw();
    return {
      notice: {
        text: said.join(". "),
      },
    };
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.picker = scopeLib.Picker.defaults().withLabels(Typing.labels());
    this.picker.load(this.host);
    this.refreshPage();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    this.clock.read();
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.picker.handleResults(tag, answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.page();
      this.draw();
    }
    if (redraw) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    this.clock.see(event.at);
    if (event?.kind === "room_selected") {
      this.clock.read();
      this.room = event.room ?? "";
      const payload = event.payload;
      this.room_name = h.as_str(h.get(payload, "name")) ?? h.as_str(h.get(payload, "room_name")) ?? "";
      this.draw();
    } else if (event?.kind != null && h.to_string(event.kind) === "voice_state") {
      this.voice_room = h.as_str(h.get(event.payload, "room"));
      if (this.host.boolean("in_voice")) {
        this.draw();
      }
    }
  }

  handleHook(hook: Hook) {
    const nextHook = hook.hook;
    if (nextHook === "typing_pre_send") {
      const nextTyping = hook.subject.typing;
      if (nextTyping == null) return "unchanged";
      const now = h.contains_key(this.sent, nextTyping.room) ? this.clock.last() : 0;
      if (this.verdict(nextTyping.room, now).hidden)
        return {
          block: {
            reason: "Hiding that you are typing",
          },
        };
      return "unchanged";
    } else if (nextHook === "message_pre_send") {
      const nextDraft = hook.subject.draft;
      if (nextDraft != null) {
        const window = is_dm(nextDraft.room)
          ? integerSetting(this.host, "after_dms")
          : integerSetting(this.host, "after_servers");
        if (window > 0) {
          h.insert(this.sent, nextDraft.room, this.clock.last());
          this.unstamped.push(nextDraft.room);
          h.timers_after(50, "stamp");
        }
      }
      return "unchanged";
    } else {
      return "unchanged";
    }
  }

  handleTimer(tag: string) {
    if (tag === "stamp") {
      const now = this.clock.read();
      for (const room of h.items(h.take(this.unstamped, (next) => (this.unstamped = next)))) {
        const at = h.get_mut(this.sent, room);
        if (at != null) {
          this.sent[room] = now;
        }
      }
      this.armWindow(now);
      this.draw();
    } else if (tag === "window") {
      const now = this.clock.read();
      h.retain(this.sent, (item, at) => now < h.saturating_add(at, 3_600_000));
      this.armWindow(now);
      this.draw();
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
      const subject = input.subject;
      if (slot === "composer" && id === "toggle") {
        const kind = this.host.string("click");
        const room = subject.length === 0 ? this.room : subject;
        this.act(kind, room);
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          this.refreshPage();
        } else if (id === "reset") {
          this.picker.scope.servers = h.clear(this.picker.scope.servers);
          this.picker.scope.channels = h.clear(this.picker.scope.channels);
          this.save();
          this.page();
          this.draw();
        } else if (this.picker.handleInput(this.host, id, value)) {
          this.page();
          this.draw();
        } else if (this.picker.takeRedraw()) {
          this.page();
        }
      }
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      const room = target.length === 0 ? this.room : target;
      if (action === "global") {
        this.act("global", room);
      } else if (action === "composer_channel" || action === "channel") {
        this.act("channel", room);
      } else if (action === "composer_server") {
        this.act("server", room);
      } else if (action === "server") {
        this.actServerId(target);
      }
    } else if (input.kind === "keybind") {
      const action = input.action;
      if (action === "toggle") {
        this.act("global", this.room);
      } else if (action === "toggle_channel") {
        this.act("channel", this.room);
      } else if (action === "toggle_server") {
        this.act("server", this.room);
      }
    }
  }

  /** A server's menu: its subject is the server's id. A room of it stands in, since a room names its server. */
  actServerId(server: string) {
    this.act("server", `discord:${server}:0`);
  }
}

const plugin = new Typing();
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
