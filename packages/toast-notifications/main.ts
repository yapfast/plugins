import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as channelsLib from "./channels";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import { migrate } from "../../kit/settings";
import { Shown, Stack } from "./stack";
import { Lookup, nameIn, readable } from "./tags";
import { discord_id, is_dm, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEEP_MS = 5500;

/** The ids in a comma separated setting. */
export function ids(text: string) {
  return h.unique(
    h.filter(
      h.map(h.split(text, ","), (id) => id.trim()),
      (id) => !h.is_empty(id),
    ),
  );
}

/** The channel id of a room (`discord:<server>:<channel>`). */
export function channelOf(room: string) {
  return h.rsplit(room, ":").next() ?? room;
}

export class Toasts {
  host = new Host();
  stack = new Stack();
  open = "";

  /** Whether Yapfast is in front (until it says otherwise, it is). */
  focused = false;
  waiting: any[] = [];

  /** Notify For, as a list picked by name. */
  notify_for: string[] = [];
  channels = new channelsLib.Channels();

  /** Your friends, for Friend Server Notifications. */
  friends: string[] = [];

  /** The original's Ignore Users, picked by name with their avatars. */
  ignored = peopleLib.Picker.defaults();

  /** Names by bare id, from the authors seen and `people.get`, to read a mention. */
  names: Record<string, string> = Object.create(null);

  /** Minutes the local clock is east of UTC, for a date in a message. */
  offset = 0;

  static defaults() {
    return Object.assign(new Toasts(), {
      host: new Host(),
      stack: new Stack(),
      open: "",
      focused: true,
      waiting: [],
      notify_for: [],
      channels: new channelsLib.Channels(),
      friends: [],
      names: Object.create(null),
      offset: 0,
      ignored: peopleLib.Picker.named("ignored_users")
        .withFixed(false)
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Ignore Users",
            empty_except: "Nobody yet.",
          }),
        ),
    });
  }

  /** A person's Discord id, however Yapfast wrote it. */
  static plain(id: string) {
    return discord_id(id) ?? id;
  }

  askFriends() {
    let entry;
    let answer;
    if (
      this.host.boolean("friends") &&
      ((entry = this.host.ask("people.friends", {}, "friends")), entry != null) &&
      ((answer = entry), true)
    ) {
      this.handleReply("friends", answer);
    }
  }

  /** The settings page: the manifest's rows, Notify For as channels picked by name, then the original's Show Example Notification. */
  page() {
    let rows = [uiLib.row([uiLib.settings_form(["max", "dms", "mentions", "friends"])])];
    rows = h.extended(rows, this.ignored.rows("People to ignore displaying notifications for."));
    rows = h.extended(
      rows,
      this.channels.rows(
        "channels",
        "Notify For",
        "Channels to always receive notifications from.",
        "None yet.",
        this.notify_for,
      ),
    );
    rows.push(uiLib.row([uiLib.settings_form(["when_away"])]));
    rows.push(
      uiLib.row([
        uiLib.setting(
          "Example Button",
          "Show an example toast notification.",
          uiLib.small(uiLib.secondary("example", "Show example")),
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** The open room: the last one selected, or asked for when this instance never heard one. */
  openRoom() {}
  wanted(message: MessageView) {
    if (message.author.own || this.ignored.listed(message.author.id)) return false;
    if (h.equal(message.room, this.open)) return false;
    if (!this.focused && !this.host.boolean("when_away")) return false;
    const direct = is_dm(message.room);
    return (
      (this.host.boolean("dms") && direct) ||
      (this.host.boolean("mentions") && message.mentions_me) ||
      (!direct &&
        this.host.boolean("friends") &&
        h.contains(this.friends, Toasts.plain(message.author.id))) ||
      this.notify_for.some((id) => id === channelOf(message.room))
    );
  }

  show(message: MessageView) {
    const who = message.author.display_name ?? message.author.name;
    const roomName = h.filter(h.clone(this.stack.roomName(message.room)), (item) => !is_dm(message.room));
    let body;
    if (!h.is_empty(message.body)) {
      const lookup = Object.assign(new Lookup(), {
        host: this.host,
        users: this.names,
        server: h.map(room_parts(message.room), (item) => item[0]),
        offset: this.offset,
      });
      body = uiLib.clip(h.replace(readable(message.body, lookup), "\n", " "), 500);
    } else if (!h.is_empty(message.attachments)) {
      body = "Sent a file";
    } else {
      body = "";
    }
    let header;
    const entry = [this.stack.serverOf(message.room), roomName] as const;
    if (entry[0] != null && entry[1] != null) {
      const server = entry[0][0];
      const icon = entry[0][1];
      const name = entry[1];
      header = [h.clone(icon), `${uiLib.clip(server, 32)} › #${uiLib.clip(name, 40)}`];
    } else if (entry[0] == null && entry[1] != null) {
      const name = entry[1];
      header = ["", `#${uiLib.clip(name, 60)}`];
    } else {
      header = undefined;
    }
    const shown = Object.assign(Shown.create(message.author.avatar, who, body), {
      header,
    });
    const most = Math.trunc(h.clamp(integerSetting(this.host, "max"), 1, 5));
    const now = appNowMs();
    this.stack.push(now, shown, message.room, message.id, most);
    this.stack.draw(now, KEEP_MS);
  }

  arrived(message: MessageView) {
    const name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
    if (this.ignored.seen(message.author.id, name, message.author.avatar ?? "")) {
      this.page();
    }
    if (h.len(this.names) < 4000 && !h.is_empty(message.author.id)) {
      h.insert(this.names, Toasts.plain(message.author.id), h.clone(name));
    }
    this.openRoom();
    if (!this.wanted(message)) return;
    this.place(message);
  }

  /** Shows `message` once the names of its server and channel are known, asking for them first. */
  place(message: MessageView) {
    if (!is_dm(message.room) && !this.stack.servers_answered) {
      this.waiting.push(message);
      if (!this.stack.servers_asked) {
        this.stack.servers_asked = true;
        const answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null) {
          this.handleReply("servers", answer);
        }
      }
      return;
    }
    if (is_dm(message.room) || this.stack.roomName(message.room) != null) {
      this.show(message);
      return;
    }
    const room = h.clone(message.room);
    this.waiting.push(message);
    {
      const answer = this.host.ask(
        "rooms.get",
        {
          room,
        },
        `room:${room}`,
      );
      if (answer != null) {
        this.handleReply(`room:${room}`, answer);
      }
    }
  }

  handleReply(tag: string, answer: Answer) {
    {
      const id = h.strip_prefix(tag, "person:");
      if (id != null) {
        const result = (() => {
          if (h.has(answer, "ok")) {
            const found = answer.ok;
            return nameIn(found);
          }
        })();
        if (result != null) {
          h.insert(this.names, id, result);
        }
        return;
      }
    }
    if (tag === "locale") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
      }
      return;
    }
    if (tag === "friends") {
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const people = answer.ok;
        this.friends = h.unique(
          h.map(
            h.filter_map(h.iter(people), (person) => h.as_str(h.get(person, "id"))),
            Toasts.plain,
          ),
        );
      }
      return;
    }
    if (tag === channelsLib.SERVERS_TAG) {
      if (this.channels.serversAnswered(answer)) {
        this.page();
      }
      return;
    }
    if (tag === "servers") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.stack.rememberServers(value);
      }
      this.stack.servers_answered = true;
      for (const item of h.items(h.take(this.waiting, (next) => (this.waiting = next)))) {
        const message = item;
        this.place(message);
      }
      return;
    }
    const stripPrefixResult = h.strip_prefix(tag, "room:");
    if (stripPrefixResult == null) return;
    const room = stripPrefixResult;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      const name = h.as_str(h.get(value, "name"));
      if (name != null) {
        this.stack.rememberRoom(room, name);
      }
    }
    const partitionResult = h.partition(
      h.iter(h.take(this.waiting, (next) => (this.waiting = next))),
      (m: { room: string }) => m.room === room,
    );
    const [ready, rest] = partitionResult;
    this.waiting = rest;
    for (const item of ready) {
      const message = item;
      this.show(message);
    }
  }

  /** The original's example: the account's avatar, a title and a line. */
  example() {
    let avatar;
    const askResult = this.host.ask("account.me", {}, "me");
    if (askResult != null && h.has(askResult, "ok")) {
      const me = askResult.ok;
      avatar = h.as_str(h.get(me, "avatar"));
    } else {
      avatar = undefined;
    }
    const shown = Shown.create(avatar, "Example Notification", "This is an example toast notification!");
    const most = Math.trunc(h.clamp(integerSetting(this.host, "max"), 1, 5));
    const now = appNowMs();
    this.stack.push(now, shown, "", "", most);
    this.stack.draw(now, KEEP_MS);
  }

  activate() {
    try {
      this.host.load(manifest);
      this.notify_for = channelsLib.ids(this.host.string("channels"));
      migrate(this.host, "ignored", "ignored_users", (old: Json) => {
        try {
          const people = ids(h.requireValue(h.as_str(old))).map((id) => ({
            id,
            name: "",
          }));
          return {
            allow: false,
            people,
          };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.ignored.load(this.host);
      this.askFriends();
      const answer = this.host.ask("app.locale", {}, "locale");
      if (answer != null) {
        this.handleReply("locale", answer);
      }
      this.page();
      return;
    } catch (error) {
      return h.propagate(error);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    const friendsChanged = answers.settings.some((key) => key === "friends");
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.ignored.handleResults(tag, answer)) {
        redraw = true;
      } else {
        this.handleReply(tag, answer);
      }
    }
    if (redraw && !touched) {
      this.page();
    }
    if (touched) {
      this.notify_for = channelsLib.ids(this.host.string("channels"));
      if (friendsChanged) {
        this.askFriends();
      }
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.open = event.room ?? "";
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.arrived(message);
      }
    } else if (event.kind === "app_focus") {
      this.focused = h.as_bool(h.get(event.payload, "focused")) ?? true;
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.ignored.refresh(this.host);
        this.channels.refresh(this.host);
        this.askFriends();
        this.page();
      } else if (id === "example") {
        this.example();
      } else if (this.ignored.handleInput(this.host, id, value) || this.ignored.takeRedraw()) {
        this.page();
      } else {
        const taken = h.clone(this.notify_for);
        const changed = this.channels.handleInput("channels", id, value, taken);
        if (changed != null) {
          channelsLib.store(this.host, "channels", changed);
          this.notify_for = changed;
          this.page();
        } else if (this.channels.takeRedraw()) {
          this.page();
        }
      }
    } else if (input.kind === "widget") {
      const id = input.id;
      this.stack.open(id);
    } else if (input.kind === "dismissed") {
      this.stack.clear();
    }
  }
}

const plugin = Toasts.defaults();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
