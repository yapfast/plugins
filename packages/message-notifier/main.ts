import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, post, removeStored } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import { migrate } from "../../kit/settings";
import { Shown, Stack } from "./stack";
import { is_dm } from "../../kit/text";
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

export class Notifier {
  host = new Host();
  stack = new Stack();
  open = "";
  waiting: any[] = [];

  /** The original's Users: picked by name with their avatars. */
  users = peopleLib.Picker.defaults();

  static defaults() {
    return Object.assign(new Notifier(), {
      host: new Host(),
      stack: new Stack(),
      open: "",
      waiting: [],
      users: peopleLib.Picker.named("watched")
        .withFixed(true)
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Users",
            empty_only: "Nobody yet. Add someone here or from their menu's Toast me when they message.",
          }),
        ),
    });
  }

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.open;
  }

  /** The settings page: Users, then the port's own switch. */
  page() {
    let rows = this.users.rows("The people whose messages you get a toast for.");
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["also_system"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** The typed Users of older versions, and the people picked from menus, moved into the list once. */
  migrate() {
    try {
      migrate(this.host, "users", "watched", (old: Json) => {
        try {
          const people = ids(h.requireValue(h.as_str(old))).map((id) => ({
            id,
            name: "",
          }));
          return {
            allow: true,
            people,
          };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.users.load(this.host);
      const picked = getStored(this.host, "picked");
      if (picked != null) {
        for (const item of h.items(picked)) {
          const id = item;
          this.users.addFromMenu(this.host, id, "");
        }
        removeStored(this.host, "picked");
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  show(message: MessageView) {
    const who = message.author.display_name ?? message.author.name;
    const roomName = h.filter(h.clone(this.stack.roomName(message.room)), (name) => !h.is_empty(name));
    let place;
    if (is_dm(message.room)) {
      place = h.otherwise(roomName, () => "their dms");
    } else {
      const entry = [this.stack.serverOf(message.room), roomName] as const;
      if (entry[0] != null && entry[1] != null) {
        const server = entry[0][0];
        const name = entry[1];
        place = `${server} › #${name}`;
      } else if (entry[0] == null && entry[1] != null) {
        const name = entry[1];
        place = `#${name}`;
      } else if (entry[0] != null && entry[1] == null) {
        const server = entry[0][0];
        place = h.clone(server);
      } else if (entry[0] == null && entry[1] == null) {
        place = "a channel";
      }
    }
    const title = `${who} sent a message`;
    const line = `Click to jump to ${place}`;
    if (this.host.boolean("also_system")) {
      post("notify.send", {
        text: `${title}\n${line}`,
        room: message.room,
      });
    }
    const shown = Shown.card(message.author.avatar, title, line);
    const now = appNowMs();
    this.stack.push(now, shown, message.room, message.id, 3);
    this.stack.draw(now, KEEP_MS);
  }

  arrived(message: MessageView) {
    const name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
    this.users.seen(message.author.id, name, message.author.avatar ?? "");
    if (message.author.own || !this.users.listed(message.author.id)) return;
    if (h.equal(message.room, this.openRoom())) return;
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

  pick(person: string) {
    let said;
    if (this.users.remove(this.host, person)) {
      said = "No toasts for that person any more";
    } else {
      this.users.addFromMenu(this.host, person, "");
      said = "You'll get a toast when they message";
    }
    uiLib.toast(said);
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.migrate();
    this.page();
  }

  handleResults(ctx: Batch) {
    let redraw = false;
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      if (this.users.handleResults(tag, answer)) {
        redraw = true;
      } else {
        this.handleReply(tag, answer);
      }
    }
    if (redraw) {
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
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "watch") {
      const target = input.target;
      this.pick(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.users.refresh(this.host);
        this.page();
      } else if (this.users.handleInput(this.host, id, value) || this.users.takeRedraw()) {
        this.page();
      }
    } else if (input.kind === "widget") {
      const id = input.id;
      this.stack.open(id);
    } else if (input.kind === "dismissed") {
      this.stack.clear();
    }
  }
}

const plugin = Notifier.defaults();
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
