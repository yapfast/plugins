import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";

export const MOST = 500;

/** A room's bare channel id. */
export function bare(id: string) {
  return h.rsplit(id, ":").next() ?? id;
}

/** Whether two ids name one room (`discord:1:2` and `2` and `discord:1:2`). */
export function same(a: string, b: string) {
  return h.equal(bare(a), bare(b));
}

/** Whether the trigger holds. */
export function active(trigger: string, streaming: boolean, video: boolean, inCall: boolean) {
  if (trigger === "always") return true;
  if (trigger === "call") return inCall;
  if (trigger === "video") return streaming || video;
  return streaming;
}

export class StreamingChannels {
  host = new Host();
  channels: string[] = [];
  categories: string[] = [];

  /** (room, name, category id, category name) of every room Yapfast listed. */
  rooms: [string, string, string, string][] = [];
  streaming = false;
  video = false;
  in_call = false;

  /** The rooms whose row is hidden now, to take the mark back. */
  hidden: string[] = [];

  now() {
    return active(this.host.string("trigger"), this.streaming, this.video, this.in_call);
  }

  markedRoom(room: string) {
    return (
      this.channels.some((one) => same(one, room)) ||
      this.rooms.some((item) => {
        const r = item[0];
        const category = item[2];
        return same(r, room) && category.length !== 0 && this.categories.some((one) => same(one, category));
      })
    );
  }

  nameOf(id: string) {
    for (const item of this.rooms) {
      const room = item[0];
      const name = item[1];
      const category = item[2];
      const categoryName = item[3];
      if (same(room, id) && !h.is_empty(name)) return `#${name}`;
      if (same(category, id) && !h.is_empty(categoryName)) return h.clone(categoryName);
    }
    return id;
  }

  save() {
    const entry = [h.clone(this.channels), h.clone(this.categories)] as const;
    const [channels, categories] = entry;
    putStored(this.host, "channels", channels);
    putStored(this.host, "categories", categories);
  }

  /** Marks the rows that hide now and takes the mark off the rest. */
  rows() {
    const hide = this.now() && this.host.boolean("hide_rows");
    let now = [];
    if (hide) {
      let every = h.clone(this.channels);
      for (const item of this.rooms) {
        const room = item[0];
        const category = item[2];
        if (!h.is_empty(category) && this.categories.some((one) => same(one, category))) {
          every = h.append(every, h.clone(room));
        }
      }
      every.sort();
      h.dedup(every);
      for (const item of h.items(every)) {
        const room = item;
        if (!h.contains(this.hidden, room)) {
          rowsLib.RowMark.room(room).withHidden(true).send();
        }
        now.push(room);
      }
    }
    for (const item of this.hidden) {
      const room = item;
      if (!h.contains(now, room)) {
        rowsLib.clear(room).done();
      }
    }
    this.hidden = now;
  }

  refresh() {
    this.rows();
    redecorate();
    this.page();
  }

  readRooms(answer: Answer) {
    try {
      if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
      const list = answer.ok;
      this.rooms = h.collect(
        h.filter_map(h.iter(list), (one) => {
          try {
            const room = h.requireValue(
              h.otherwise(h.as_str(h.get(one, "room")), () => h.as_str(h.get(one, "id"))),
            );
            const text = (key: string) => h.as_str(h.get(one, key)) ?? "";
            return [room, text("name"), text("category_id"), text("category_name")];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }

  readVoice(value: Json) {
    this.streaming = h.as_bool(h.get(value, "streaming")) ?? false;
    this.video = h.as_bool(h.get(value, "video")) ?? false;
    this.in_call = h.is_object(value);
  }

  static toggle(list: string[], id: string) {
    const at = h.position(h.iter(list), (one) => same(one, id));
    if (at != null) {
      h.remove(list, at);
      return false;
    } else if (at == null && list.length < MOST) {
      list.push(id);
      return true;
    } else if (at == null) return false;
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Marked channels and categories hide while the trigger below holds. Mark one from its right-click menu. Messages already on your screen are folded away; a hidden channel you have open stays open.",
        ),
      ]),
      uiLib.row([uiLib.settings_form([])]),
      uiLib.row([uiLib.caption("Streaming channels")]),
    ];
    if (this.channels.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "eye-off",
            "No channel is marked",
            "Right-click a channel and choose Streaming channel.",
          ),
        ]),
      );
    }
    for (const item of h.items(h.enumerate(h.iter(this.channels)))) {
      const [index, id] = item;
      rows.push(
        uiLib.row([
          uiLib.list_row("", this.nameOf(id), "", false, [uiLib.ghost(`channel.${index}`, "Unmark")]),
        ]),
      );
    }
    rows.push(uiLib.row([uiLib.caption("Streaming categories")]));
    if (this.categories.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.muted("No category is marked. Right-click a category and choose Streaming category."),
        ]),
      );
    }
    for (const item of h.items(h.enumerate(h.iter(this.categories)))) {
      const [index, id] = item;
      rows.push(
        uiLib.row([
          uiLib.list_row("", this.nameOf(id), "", false, [uiLib.ghost(`category.${index}`, "Unmark")]),
        ]),
      );
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  mark(category: boolean, target: string) {
    const list = category ? this.categories : this.channels;
    const on = StreamingChannels.toggle(list, target);
    this.save();
    if (this.host.boolean("toast")) {
      const noun = category ? "category" : "channel";
      uiLib.toast_icon(`${on ? "Marked" : "Unmarked"} ${noun} ${this.nameOf(target)}`, "eye-off");
    }
    this.refresh();
  }

  decorate(request: DecorateRequest) {
    if (!this.now() || !this.host.boolean("hide_messages") || !this.markedRoom(request.room)) return;
    if (this.host.boolean("placeholder")) return Decoration.hidden_with_placeholder().intoAnswer();
    return Object.assign(new Decoration(), {
      hide: true,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.channels = getStored(this.host, "channels") ?? [];
    this.categories = getStored(this.host, "categories") ?? [];
    const answer = this.host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      this.readRooms(answer);
    }
    const askResult = this.host.ask("voice.state", {}, "voice");
    if (askResult != null && h.has(askResult, "ok")) {
      const value = askResult.ok;
      this.readVoice(value);
    }
    this.refresh();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const entry = [h.as_str(tag), answer] as const;
      if (entry[0] === "rooms") {
        const nextAnswer = entry[1];
        this.readRooms(nextAnswer);
      } else if (entry[0] === "voice" && h.has(entry[1], "ok")) {
        const value = entry[1].ok;
        this.readVoice(value);
      }
    }
    if (answers.touched() || answers.replies.length !== 0) {
      this.refresh();
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "voice_state") {
      const before = [this.streaming, this.video, this.in_call];
      this.readVoice(event.payload);
      if (!h.equal(before, [this.streaming, this.video, this.in_call])) {
        this.refresh();
      }
    } else if (kind === "room_selected") {
      const answer = this.host.ask("rooms.list", {}, "rooms");
      if (answer != null) {
        this.readRooms(answer);
        this.refresh();
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "mark_channel") {
      const target = input.target;
      this.mark(false, target);
    } else if (input.kind === "menu" && input.action === "mark_category") {
      const target = input.target;
      this.mark(true, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const splitOnceResult = h.split_once(id, ".");
      if (splitOnceResult == null) return;
      const [list, index] = splitOnceResult;
      const parseResult = h.parse(index);
      if (parseResult == null) return;
      if (list === "channel" && parseResult < this.channels.length) {
        h.remove(this.channels, parseResult);
      } else if (list === "category" && parseResult < this.categories.length) {
        h.remove(this.categories, parseResult);
      } else {
        return;
      }
      this.save();
      this.refresh();
    }
  }
}

const plugin = new StreamingChannels();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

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
