import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as besideLib from "../../kit/beside";
import { Host, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEPT = "kept";
export const HISTORY = "history";

/** The room to step back to: the newest of `history` that is neither what shows beside nor the open conversation (which cannot sit beside itself). */
export function previous(history: string[], beside: string | undefined, open: string) {
  return h.find(
    h.map(h.rev(h.iter(history)), h.as_str),
    (room) => !h.equal(room, beside) && !h.equal(room, open),
  );
}

/** `history` with `room` as its newest, kept to `most`. */
export function remember(history: string[], room: string, most: number) {
  h.retain(history, (one) => one !== room);
  history.push(room);
  const extra = h.saturating_sub(history.length, Math.max(most, 2));
  h.drain(history, h.range(0, extra));
}

/** Whether a Discord room can sit beside a conversation at all. */
export function sitsBeside(room: string) {
  return room.startsWith("discord:");
}

/** The direct message that is with a person known by `names`: a one-to-one DM whose name is one of them. */
export function dmOf(rooms: Json, names: string[]) {
  try {
    const wanted = h.collect(
      h.filter(
        h.map(h.iter(names), (name) => name.trim().toLowerCase()),
        (name) => name.length !== 0,
      ),
    );
    return h.find_map(h.iter(h.requireValue(h.as_array(rooms))), (room) => {
      try {
        const direct = (h.as_bool(room?.dm) ?? false) && !(h.as_bool(room?.group) ?? false);
        const name = h.requireValue(h.as_str(room?.name)).trim().toLowerCase();
        return direct && h.contains(wanted, name) ? h.as_str(room?.id) : undefined;
      } catch (error) {
        return h.propagate(error);
      }
    });
  } catch (error) {
    return h.propagate(error);
  }
}

export class SidebarChat {
  host = new Host();

  /** The conversation that is open. */
  open = "";

  /** What shows beside it now, when a plugin put it there. */
  beside: string | undefined = undefined;

  /** Rooms that were beside, oldest first, the one beside now last. */
  history: string[] = [];
  me = "";
  restored = false;

  most() {
    return Math.trunc(h.clamp(integerSetting(this.host, "history_size"), 2, 30));
  }

  say(words: string) {
    if (this.host.boolean("say_refusals")) {
      uiLib.toast(words);
    }
  }

  show(room: string) {
    if (room.length === 0) return;
    if (!sitsBeside(room) || room === this.open || !besideLib.open(room).done()) {
      this.say("That conversation can't open in the sidebar");
    }
  }

  /** Opens your direct message with a person: found by the person's names among the DM rows. */
  showPerson(person: string) {
    if (person === this.me) return;
    let names = [];
    const askResult = this.host.ask(
      "people.get",
      {
        person,
      },
      "person",
    );
    if (askResult != null && h.has(askResult, "ok")) {
      const one = askResult.ok;
      for (const key of ["display_name", "name", "username"]) {
        const name = h.as_str(h.get(one, key));
        if (name != null) {
          names.push(name);
        }
      }
    }
    let rooms;
    const nextAskResult = this.host.ask("rooms.list", {}, "rooms");
    if (nextAskResult != null && h.has(nextAskResult, "ok")) {
      const list = nextAskResult.ok;
      rooms = list;
    } else {
      rooms = null;
    }
    const room = dmOf(rooms, names);
    if (room != null) {
      this.show(room);
    } else {
      this.say("No direct message with that person is in your list");
    }
  }

  stepBack() {
    const room = previous(this.history, this.beside, this.open);
    if (room != null) {
      this.show(room);
    } else {
      this.say("No earlier sidebar chat to open");
    }
  }

  withKept() {
    return h.filter(getStored(this.host, KEPT), (room) => !h.is_empty(room));
  }

  /** The kept room opens once after start, when a conversation is open. */
  restore() {
    if (this.restored || this.open.length === 0) return;
    this.restored = true;
    if (!this.host.boolean("persist_sidebar")) {
      removeStored(this.host, KEPT);
      return;
    }
    const filterResult = h.filter(this.withKept(), (room) => !h.equal(room, this.open));
    if (filterResult != null) {
      const room = filterResult;
      if (!besideLib.open(room).done()) {
        removeStored(this.host, KEPT);
      }
    }
  }

  besideChanged(change: any) {
    this.beside = h.filter(h.clone(change.room), (item) => change.split);
    const cloneResult = h.clone(this.beside);
    if (cloneResult != null) {
      const room = cloneResult;
      const most = this.most();
      remember(this.history, room, most);
      putStored(this.host, HISTORY, this.history);
      if (this.host.boolean("persist_sidebar")) {
        putStored(this.host, KEPT, room);
      }
    } else if (cloneResult == null && this.restored) {
      removeStored(this.host, KEPT);
    } else if (cloneResult == null) {
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.history = getStored(this.host, HISTORY) ?? [];
    const askResult = this.host.ask("account.me", {}, "me");
    if (askResult != null && h.has(askResult, "ok")) {
      const me = askResult.ok;
      this.me = h.as_str(h.get(me, "id")) ?? "";
    }
    const nextAskResult = this.host.ask("rooms.selected", {}, "selected");
    if (nextAskResult != null && h.has(nextAskResult, "ok")) {
      const room = nextAskResult.ok;
      this.open = h.as_str(h.get(room, "id")) ?? "";
    }
    this.restore();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, reply] = item;
      let entry;
      let room;
      if (tag === "selected" && ((entry = reply), h.has(entry, "ok")) && ((room = entry.ok), true)) {
        this.open = h.as_str(h.get(room, "id")) ?? "";
        this.restore();
      }
    }
    if (answers.touched() && !this.host.boolean("persist_sidebar")) {
      removeStored(this.host, KEPT);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.open = event.room ?? "";
      this.restore();
    } else if (
      event?.kind != null &&
      (() => {
        const kind = event.kind;
        if (typeof kind === "string" && kind === "beside_change") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      const change = besideLib.BesideChange.read(event.payload);
      if (change != null) {
        this.besideChanged(change);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "open") {
      const target = input.target;
      this.show(target);
    } else if (input.kind === "menu" && input.action === "user") {
      const target = input.target;
      const person = discord_id(target) ?? target;
      this.showPerson(person);
    } else if (input.kind === "keybind" && input.action === "previous") {
      this.stepBack();
    } else if (input.kind === "keybind" && input.action === "close") {
      besideLib.close().call();
    }
  }
}

const plugin = new SidebarChat();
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
