import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host } from "../../kit/host";
import { BadgeLook, MemberBadge } from "../../kit/look";
import * as rowsLib from "../../kit/rows";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const TYPES = [
  ["text", "Text", "Text", "accent"],
  ["voice", "Voice", "Voice", "success"],
  ["category", "Category", "Category", "muted"],
  ["announcement", "Announcement", "News", "warning"],
  ["announcement_thread", "Announcement Thread", "News Thread", "accent"],
  ["public_thread", "Public Thread", "Thread", "accent"],
  ["private_thread", "Private Thread", "Private Thread", "accent"],
  ["stage", "Stage", "Stage", "accent"],
  ["directory", "Directory", "Directory", "warning"],
  ["forum", "Forum", "Forum", "accent"],
  ["media", "Media", "Media", "accent"],
  ["nsfw", "NSFW", "NSFW", "danger"],
  ["locked", "Locked", "Locked", "muted"],
  ["rules", "Rules", "Rules", "accent"],
  ["unknown", "Unknown", "Unknown", "muted"],
];
export const TITLES = [
  ["locked", "This channel is locked."],
  ["nsfw", "This channel is marked as NSFW."],
  ["rules", "This channel is the server rules channel."],
];

/** The settings page: one section per badge, its three settings. */
export function sections() {
  let parts = [["Badges", ["one_badge", "follow_theme", "badge_look", "show_tooltip"]]];
  for (const item of h.items(TYPES)) {
    const [key, name] = item;
    parts = h.append(parts, [`${name} badge`, [`show_${key}`, `label_${key}`, `colour_${key}`]]);
  }
  return parts;
}

/** The badge a room's `kind` word names; a word nobody knows is Unknown, no word is none. */
export function kindOf(room: Json) {
  const word = h.replace((h.as_str(h.get(room, "kind")) ?? "").trim().toLowerCase(), [" ", "-"], "_");
  let key;
  const asStrResult = h.as_str(word);
  if (asStrResult === "")
    return h.is_some_and(h.as_array(h.get(room, "voice")), (people) => people.length !== 0)
      ? "voice"
      : undefined;
  if (
    asStrResult === "text" ||
    asStrResult === "guild_text" ||
    asStrResult === "channel" ||
    asStrResult === "rules"
  ) {
    key = "text";
  } else if (asStrResult === "voice" || asStrResult === "guild_voice") {
    key = "voice";
  } else if (asStrResult === "category" || asStrResult === "guild_category") {
    key = "category";
  } else if (
    asStrResult === "announcement" ||
    asStrResult === "news" ||
    asStrResult === "guild_announcement"
  ) {
    key = "announcement";
  } else if (asStrResult === "announcement_thread" || asStrResult === "news_thread") {
    key = "announcement_thread";
  } else if (asStrResult === "thread" || asStrResult === "public_thread") {
    key = "public_thread";
  } else if (asStrResult === "private_thread") {
    key = "private_thread";
  } else if (
    asStrResult === "stage" ||
    asStrResult === "stage_voice" ||
    asStrResult === "guild_stage_voice"
  ) {
    key = "stage";
  } else if (asStrResult === "directory" || asStrResult === "guild_directory") {
    key = "directory";
  } else if (asStrResult === "forum" || asStrResult === "guild_forum") {
    key = "forum";
  } else if (asStrResult === "media" || asStrResult === "guild_media") {
    key = "media";
  } else {
    key = "unknown";
  }
  return h.map(
    TYPES.find((item) => {
      const one = item[0];
      return one === key;
    }),
    (item) => item[0],
  );
}

/** The badges of one channel, in the original's order: the conditions that hold and are on, then its type; with `one` only the first condition, or the type when none holds. */
export function plan(
  locked: boolean,
  nsfw: boolean,
  rules: boolean,
  kind: string | undefined,
  on: (value: string) => boolean,
  one: boolean,
) {
  const conditions = h.collect(
    h.map(
      h.filter(
        h.iter([
          ["locked", locked],
          ["nsfw", nsfw],
          ["rules", rules],
        ] as const),
        (item) => {
          const [key, holds] = item;
          return holds && on(key);
        },
      ),
      (item) => item[0],
    ),
  );
  const typed = h.filter(kind, (key) => on(key));
  if (one) return h.collect(h.iter(h.first(conditions) ?? typed));
  let out = conditions;
  out = h.extended(out, typed);
  return out;
}

/** A room's bare channel id. */
export function bare(id: string) {
  return h.rsplit(id, ":").next() ?? id;
}

export class ChannelBadges {
  host = new Host();
  started = false;

  /** The open server's bare id, and its rules channel's. */
  server = "";
  rules: string | undefined = undefined;
  rules_for = "";

  /** The rooms carrying a mark now. */
  marked: string[] = [];

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    const answer = this.host.ask("rooms.selected", {}, "selected");
    if (answer != null) {
      this.handleReply("selected", answer);
    }
    this.refresh();
  }

  page() {
    const parts = sections();
    const borrowed = parts.map((item) => {
      const [title, keys] = item;
      return [h.as_str(title), h.collect(h.map(h.iter(keys), h.as_str))];
    });
    const slices = borrowed.map((item) => {
      const [title, keys] = item;
      return [title, keys];
    });
    showForm(
      "Each channel's kind, NSFW, lock and the server's rules channel come from Yapfast; Category and Directory badges have no row to go on, and archived threads aren't listed.",
      slices,
    );
  }

  on(key: string) {
    return this.host.boolean(`show_${key}`);
  }

  badge(key: string) {
    try {
      const requireValueResult = h.requireValue(
        TYPES.find((item) => {
          const one = item[0];
          return one === key;
        }),
      );
      const default_ = requireValueResult[2];
      const tone = requireValueResult[3];
      const label = this.host.string(`label_${key}`);
      const words = label.trim().length === 0 ? default_ : label.trim();
      let badge = MemberBadge.create(words, tone);
      let entry;
      let colour;
      if (
        !this.host.boolean("follow_theme") &&
        ((entry = uiLib.hex_colour(this.host.string(`colour_${key}`))), entry != null) &&
        ((colour = entry), true)
      ) {
        badge = badge.withColour(colour);
      }
      const look = BadgeLook.parse(this.host.string("badge_look"));
      if (look != null) {
        badge = badge.withLook(look);
      }
      return badge;
    } catch (error) {
      return h.propagate(error);
    }
  }

  readRules() {
    if (this.server.length === 0 || this.rules_for === this.server) return;
    this.rules_for = this.server;
    this.rules = undefined;
    const tag = `about:${this.server}`;
    const answer = this.host.ask(
      "servers.details",
      {
        server: this.server,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** An answer, at once or later. */
  handleReply(tag: string, answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const list = answer.ok;
    if (tag === "selected") {
      this.server = h.and_then(h.as_str(h.get(list, "server")), discord_id) ?? "";
    } else if (tag === "rooms") {
      if (Array.isArray(list)) {
        this.apply(list);
      }
    } else if (h.equal(h.strip_prefix(tag, "about:"), this.server)) {
      this.rules = h.map(h.as_str(h.get(list, "rules_channel")), (id) => bare(id));
      this.roomsAgain();
    }
  }

  roomsAgain() {
    const answer = this.host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      this.handleReply("rooms", answer);
    }
  }

  /** Marks every channel of the open server, and takes the marks of the rooms that went. */
  refresh() {
    this.readRules();
    this.roomsAgain();
  }

  apply(rooms: Json[]) {
    const one = this.host.boolean("one_badge");
    const tooltips = this.host.boolean("show_tooltip");
    const now: string[] = [];
    for (const item of h.items(rooms)) {
      const room = item;
      const asStrResult = h.as_str(room?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      const here = h.equal(h.and_then(h.as_str(room?.server), discord_id), this.server);
      if (!here || (h.as_bool(room?.dm) ?? false) || (h.as_bool(room?.category) ?? false)) continue;
      const locked = (h.as_bool(room?.locked) ?? false) || (h.as_bool(room?.archived) ?? false);
      const nsfw = h.as_bool(room?.nsfw) ?? false;
      const rules = h.equal(this.rules, bare(id));
      const keys = plan(locked, nsfw, rules, kindOf(room), (key) => this.on(key), one);
      if (keys.length === 0) continue;
      let mark = rowsLib.RowMark.room(id);
      let lines = [];
      for (const nextItem of h.items(keys)) {
        const key = nextItem;
        const badgeResult = this.badge(key);
        if (badgeResult != null) {
          const badge = badgeResult;
          mark = mark.badge(badge);
        }
        const title = h.map_or_else(
          TITLES.find((arg26) => {
            const nextOne = arg26[0];
            return nextOne === key;
          }),
          () => this.host.string(`label_${key}`),
          (arg25) => arg25[1],
        );
        lines.push(title);
      }
      if (tooltips) {
        mark = mark.withTooltip(lines.join("\n"));
      }
      mark.send();
      h.insert(now, id);
    }
    for (const gone of h.items(h.difference(this.marked, now))) {
      rowsLib.clear(gone).call();
    }
    this.marked = now;
  }

  activate() {
    this.start();
    this.page();
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (answers.touched()) {
      this.refresh();
    }
  }

  handleEvent(event: Event) {
    this.start();
    if (event?.kind === "room_selected") {
      const server = h.and_then(h.as_str(h.get(event.payload, "server")), discord_id) ?? "";
      if (!h.is_empty(server) && !h.equal(server, this.server)) {
        this.server = server;
      }
      this.refresh();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        this.page();
      }
    }
  }
}

const plugin = new ChannelBadges();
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
