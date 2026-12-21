import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  rsplit,
  equal,
  clone,
  dedup,
  items,
  contains,
  hydrate,
  has as hasField,
  split_once as splitOnce,
  parse as parseInteger,
  remove,
} from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { RowMark, clear } from "../../kit/rows";
import * as uiLib from "../../kit/ui";

export const MOST = 500;

/** A room's bare channel id. */
export function bare(id: string) {
  return rsplit(id, ":").next() ?? id;
}

/** Whether two ids name one room (`discord:1:2` and `2` and `discord:1:2`). */
export function same(a: string, b: string) {
  return equal(bare(a), bare(b));
}

/** Whether the trigger holds. */
export function active(trigger: string, streaming: boolean, video: boolean, inCall: boolean) {
  if (trigger === "always") return true;
  if (trigger === "call") return inCall;
  if (trigger === "video") return streaming || video;
  return streaming;
}
const host = new Host();
let currentChannels: string[] = [];
let currentCategories: string[] = [];

/** (room, name, category id, category name) of every room Yapfast listed. */
let rooms: [string, string, string, string][] = [];
let currentStreaming = false;
let currentVideo = false;
let currentInCall = false;

/** The rooms whose row is hidden now, to take the mark back. */
let hidden: string[] = [];

function getNow() {
  return active(host.string("trigger"), currentStreaming, currentVideo, currentInCall);
}

function markedRoom(room: string) {
  return (
    currentChannels.some((one) => same(one, room)) ||
    rooms.some((item) => {
      const r = item[0];
      const category = item[2];
      return same(r, room) && category.length !== 0 && currentCategories.some((one) => same(one, category));
    })
  );
}

function nameOf(id: string) {
  for (const item of rooms) {
    const room = item[0];
    const name = item[1];
    const category = item[2];
    const categoryName = item[3];
    if (same(room, id) && name.length !== 0) return `#${name}`;
    if (same(category, id) && categoryName.length !== 0) return categoryName;
  }
  return id;
}

function save() {
  const [channels, categories] = [clone(currentChannels), clone(currentCategories)] as const;
  putStored(host, "channels", channels);
  putStored(host, "categories", categories);
}

/** Marks the rows that hide now and takes the mark off the rest. */
function getRows() {
  const hide = getNow() && host.boolean("hide_rows");
  const now = [];
  if (hide) {
    const every = clone(currentChannels);
    for (const item of rooms) {
      const room = item[0];
      const category = item[2];
      if (category.length !== 0 && currentCategories.some((one) => same(one, category))) {
        every.push(room);
      }
    }
    every.sort();
    dedup(every);
    for (const room of items(every)) {
      if (!contains(hidden, room)) {
        RowMark.room(room).withHidden(true).send();
      }
      now.push(room);
    }
  }
  for (const room of hidden) {
    if (!now.includes(room)) {
      clear(room).done();
    }
  }
  hidden = now;
}

function refresh() {
  getRows();
  redecorate();
  page();
}

function readRooms(answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer) || !Array.isArray(answer.ok)) return;
  rooms = [];
  for (const item of answer.ok) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const room = typeof item.room === "string" ? item.room : item.id;
    if (typeof room !== "string") continue;
    const text = (key: string) => (typeof item[key] === "string" ? item[key] : "");
    rooms.push([room, text("name"), text("category_id"), text("category_name")]);
  }
}

function readVoice(value: Json) {
  const voice = value && typeof value === "object" && !Array.isArray(value) ? value : undefined;
  currentStreaming = voice?.streaming === true;
  currentVideo = voice?.video === true;
  currentInCall = !!voice;
}

function toggle(list: string[], id: string) {
  const index = list.findIndex((one) => same(one, id));
  if (index >= 0) {
    list.splice(index, 1);
    return false;
  }
  if (list.length >= MOST) return false;
  list.push(id);
  return true;
}

function page() {
  const rows = [
    uiLib.row([
      uiLib.muted(
        "Marked channels and categories hide while the trigger below holds. Mark one from its right-click menu. Messages already on your screen are folded away; a hidden channel you have open stays open.",
      ),
    ]),
    uiLib.row([uiLib.settings_form([])]),
    uiLib.row([uiLib.caption("Streaming channels")]),
  ];
  if (currentChannels.length === 0) {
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
  for (const [index, id] of currentChannels.entries()) {
    rows.push(
      uiLib.row([uiLib.list_row("", nameOf(id), "", false, [uiLib.ghost(`channel.${index}`, "Unmark")])]),
    );
  }
  rows.push(uiLib.row([uiLib.caption("Streaming categories")]));
  if (currentCategories.length === 0) {
    rows.push(
      uiLib.row([
        uiLib.muted("No category is marked. Right-click a category and choose Streaming category."),
      ]),
    );
  }
  for (const [index, id] of currentCategories.entries()) {
    rows.push(
      uiLib.row([uiLib.list_row("", nameOf(id), "", false, [uiLib.ghost(`category.${index}`, "Unmark")])]),
    );
  }
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function mark(category: boolean, target: string) {
  const list = category ? currentCategories : currentChannels;
  const on = toggle(list, target);
  save();
  if (host.boolean("toast")) {
    const noun = category ? "category" : "channel";
    uiLib.toast_icon(`${on ? "Marked" : "Unmarked"} ${noun} ${nameOf(target)}`, "eye-off");
  }
  refresh();
}

function decorate(request: DecorateRequest) {
  if (!getNow() || !host.boolean("hide_messages") || !markedRoom(request.room)) return;
  if (host.boolean("placeholder")) return Decoration.hidden_with_placeholder().intoAnswer();
  return Object.assign(new Decoration(), {
    hide: true,
  }).intoAnswer();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === "rooms") readRooms(answer);
    if (tag === "voice" && answer !== "unsupported" && "ok" in answer) readVoice(answer.ok);
  }
  if (answers.touched() || answers.replies.length !== 0) {
    refresh();
  }
}

function handleEvent(event: Event) {
  const kind = event.kind;
  if (kind === "voice_state") {
    const before = [currentStreaming, currentVideo, currentInCall];
    readVoice(event.payload);
    if (!equal(before, [currentStreaming, currentVideo, currentInCall])) {
      refresh();
    }
  } else if (kind === "room_selected") {
    const answer = host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      readRooms(answer);
      refresh();
    }
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    currentChannels = getStored(host, "channels") ?? [];
    currentCategories = getStored(host, "categories") ?? [];
    const answer = host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      readRooms(answer);
    }
    const reply = host.ask("voice.state", {}, "voice");
    if (reply != null && hasField(reply, "ok")) {
      const value = reply.ok;
      readVoice(value);
    }
    refresh();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "mark_channel") {
      const target = input.target;
      mark(false, target);
    } else if (input.kind === "menu" && input.action === "mark_category") {
      const target = input.target;
      mark(true, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const parts = splitOnce(id, ".");
      if (parts == null) return;
      const [list, index] = parts;
      const parsed = parseInteger(index);
      if (parsed == null) return;
      if (list === "channel" && parsed < currentChannels.length) {
        remove(currentChannels, parsed);
      } else if (list === "category" && parsed < currentCategories.length) {
        remove(currentCategories, parsed);
      } else {
        return;
      }
      save();
      refresh();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
