import {
  register,
  type Answer,
  type Batch,
  type Command,
  type Event,
  type Json,
  type MessageView,
  type Row,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Config, MOST_KEPT } from "./config";
import { Host, appNowMs, getStored, post, putStored, removeStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { discord_id, room_parts, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SEEN = 3000;
export const EDITED = 1000;
export const LISTS = [
  ["servers", "Guilds"],
  ["channels", "Channels"],
  ["dms", "DMs"],
  ["people", "Users"],
];
export const GONE = 2000;

/** Discord's raw text (`<@id>`, `<:name:id>`, `<t:..>`, which is what a live message holds) as the words a person reads; a mention reads as the name seen for that id, else `@user`. */
export function readable(text: string, names: Record<string, string>) {
  let out = "";
  let rest = text;
  let entry;
  let open;
  while (((entry = h.find(rest, "<")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const filterResult = h.filter(h.find(after, ">"), (close) => close <= 64);
    if (filterResult == null) {
      out += "<";
      rest = after;
      continue;
    }
    const close = filterResult;
    const inside = after.slice(0, close);
    const digits = (s: string) => s.length !== 0 && /^[0-9]*$/.test(s);
    let replaced;
    if (h.is_some_and(h.strip_prefix(inside, "@&"), digits)) {
      replaced = "@role";
    } else {
      const nextFilterResult = h.filter(
        h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
        (id) => digits(id),
      );
      if (nextFilterResult != null) {
        const id = nextFilterResult;
        replaced = h.map_or_else(
          h.get(names, id),
          () => "@user",
          (name) => `@${name}`,
        );
      } else if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
        replaced = "#channel";
      } else {
        const emoji = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"));
        if (emoji != null) {
          replaced = h.map(
            h.filter(h.split_once(emoji, ":"), (item) => {
              const [name, id] = item;
              return !h.is_empty(name) && digits(id);
            }),
            (item) => {
              const name = item[0];
              return `:${name}:`;
            },
          );
        } else if (
          h.is_some_and(
            h.and_then(h.strip_prefix(inside, "t:"), (s) => h.split(s, ":").next()),
            digits,
          )
        ) {
          replaced = "a time";
        } else {
          replaced = undefined;
        }
      }
    }
    const words = replaced;
    if (words != null) {
      out += words;
    } else {
      out += "<";
      out += inside;
      out += ">";
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}

export function plainWords(text: string) {
  return readable(text, Object.create(null));
}

/** A server's best name: the one Yapfast gave in a `server_join`, or else its first channels', as "#general, #memes +3". */
export function serverLabel(rooms: Json[], server: string) {
  const names = h.collect(
    h.filter_map(
      h.filter(h.iter(rooms), (room) => h.equal(h.get(room, "server"), server)),
      (room) => h.as_str(h.get(room, "name")),
    ),
  );
  const lenResult = names.length;
  if (lenResult === 0) return `Server ${server}`;
  if (lenResult === 1 || lenResult === 2) return `Server · ${names.map((name) => `#${name}`).join(", ")}`;
  const more = lenResult;
  return `Server · #${names[0]}, #${names[1]} +${more - 2}`;
}

/** One line of the text export. */
export function line(entry: Entry) {
  const files = entry.said.files.length === 0 ? "" : ` with files ${h.format(entry.said.files, "?")}`;
  const asStrResult = entry.kind;
  if (asStrResult === "edited")
    return `[${entry.when}] ${entry.said.name} in ${entry.said.room} edited: ${h.format(entry.said.body, "?")} -> ${h.format(entry.now, "?")}`;
  return `[${entry.when}] ${entry.said.name} in ${entry.said.room} deleted: ${h.format(entry.said.body, "?")}${files}`;
}

/** Drops entries past `keep` and older than `minutes`, except the ones in `spare` (Preserve Current Channel's open conversation) from the latter. */
export function trim(log: Entry[], keep: number, minutes: number, now: number, spare: string | undefined) {
  if (minutes > 0 && now > 0) {
    const oldest = h.saturating_sub(now, Math.trunc(minutes) * 60_000);
    h.retain(log, (entry) => entry.when >= oldest || h.equal(spare, entry.said.room));
  }
  const over = h.saturating_sub(log.length, Math.max(keep, 1));
  h.drain(log, h.range(0, over));
}

/** `YYYY-MM-DD HH:MM` in UTC for Unix milliseconds. */
export function whenText(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const entry = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const [days, rest] = entry;
  const z = Math.trunc(days) + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${h.format(year, "04")}-${h.format(month, "02")}-${h.format(day, "02")} ${h.format(Math.trunc(rest / 3600), "02")}:${h.format(Math.trunc((rest % 3600) / 60), "02")}`;
}
export const TABS = ["Deleted", "Edited", "Ghost Pinged"];

/** Whether `entry` belongs on `tab`. */
export function onTab(entry: Entry, tab: string) {
  if (tab === "Deleted") return entry.kind === "deleted";
  if (tab === "Edited") return entry.kind === "edited";
  return entry.kind === "deleted" && entry.ghost;
}

/** Whether `entry` says `filter` or is by that name. */
export function matches(entry: Entry, filter: string) {
  const nextFilter = filter.trim().toLowerCase();
  return (
    nextFilter.length === 0 ||
    h.contains(entry.said.body.toLowerCase(), nextFilter) ||
    h.contains(entry.said.name.toLowerCase(), nextFilter) ||
    h.contains(entry.now.toLowerCase(), nextFilter)
  );
}

/** Rows and cells a tree's part counts for, as Yapfast caps them. */
export function nodes(value: Json): number {
  if (h.object(value)) {
    const map = value;
    const own = Number(h.contains_key(map, "kind") || h.contains_key(map, "cells"));
    return own + h.sum(h.map(h.values(map), nodes));
  } else if (Array.isArray(value)) {
    return h.sum(h.map(h.iter(value), nodes));
  } else {
    return 0;
  }
}

/** The log window, as MessageLoggerEnhanced's: the Deleted, Edited and Ghost Pinged tabs and Filter Messages over the messages, and Sort, Clear visible logs and Clear all logs under them. */
export function logTree(log: Entry[], view: LogView) {
  let rows: Row[] = [];
  let budget = 232;
  let panes = [];
  for (const tab of h.items(TABS)) {
    const order = h.collect(
      h.filter(h.enumerate(h.iter(log)), (nextItem) => {
        const entry = nextItem[1];
        return onTab(entry, tab) && matches(entry, view.filter);
      }),
    );
    if (view.newest) {
      order.reverse();
    }
    const sort = uiLib.small(
      uiLib.secondary("sort", view.newest ? "Sort Oldest First" : "Sort Newest First"),
    );
    let pane = [uiLib.row([uiLib.fill(uiLib.input("filter", "Filter Messages", view.filter)), sort])];
    budget = h.saturating_sub(budget, 2);
    if (log.length === 0) {
      pane = h.append(pane, uiLib.row([uiLib.empty_state("", "Empty eh", "")]));
    } else if (order.length === 0) {
      const others = TABS.filter((other) => other !== tab);
      pane = h.append(
        pane,
        uiLib.row([uiLib.empty_state("", `No results in ${tab}.`, `Maybe try ${others[0]} or ${others[1]}`)]),
      );
    }
    let drawn = 0;
    for (const nextItem of h.items(h.iter(order).take(view.shown))) {
      const [index, entry] = nextItem;
      let part = [];
      const avatar = h.map(h.get(view.avatars, entry.said.author), h.as_str) ?? "";
      const place = view.place(entry.said.room);
      part.push(uiLib.row([uiLib.list_row(avatar, entry.said.name, whenText(entry.when), true, [])]));
      part.push(uiLib.row([uiLib.text(plainWords(entry.said.body))]));
      if (!h.is_empty(place)) {
        const result = (() => {
          const nextEntry = [h.as_str(entry.kind), entry.ghost] as const;
          if (nextEntry[1] === true) return ["Ghost pinged in", "danger"];
          if (nextEntry[0] === "edited") return ["Edited in", undefined];
          return ["Deleted in", "danger"];
        })();
        const [verb, tone] = result;
        const words = `${verb} ${place}`;
        part = h.append(
          part,
          uiLib.row([
            (() => {
              if (tone != null) {
                return uiLib.toned(uiLib.text(words), tone);
              } else return uiLib.muted(words);
            })(),
          ]),
        );
      }
      if (entry.kind === "edited") {
        part.push(uiLib.row([uiLib.muted(`Now: ${plainWords(entry.now)}`)]));
      }
      for (const item24 of h.items(
        h.enumerate(
          h.zip(
            h.iter(entry.said.files),
            h.iter(entry.said.files.map((_: unknown, i: number) => entry.kept?.[i])),
          ),
        ),
      )) {
        const number = item24[0];
        const name = item24[1][0];
        const key = item24[1][1];
        part.push(
          uiLib.row([
            key != null
              ? uiLib.list_row("", name, "", false, [uiLib.ghost(`save.${index}.${number}`, "Save")])
              : uiLib.list_row("", name, "Not kept", false, []),
          ]),
        );
      }
      const cost = h.sum(h.map(h.iter(part), nodes));
      if (cost > budget) break;
      budget -= cost;
      pane = h.extended(pane, part);
      drawn += 1;
    }
    if (drawn < order.length && budget >= 2) {
      budget -= 2;
      pane = h.append(pane, uiLib.row([uiLib.small(uiLib.secondary("more", "Load more"))]));
    }
    panes = h.append(panes, {
      label: tab,
      rows: pane,
    });
  }
  rows = h.append(
    rows,
    uiLib.row([
      {
        kind: "tabs",
        id: "tab",
        tabs: panes,
      },
    ]),
  );
  const visible = h.filter(h.iter(log), (entry) => matches(entry, view.filter)).count();
  rows = h.append(
    rows,
    uiLib.end_buttons([
      uiLib.enabled(uiLib.danger("clear.visible", "Clear visible logs"), visible > 0),
      uiLib.danger("clear.all", "Clear all logs"),
    ]),
  );
  return uiLib.tree(rows);
}

export class Said {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.webhook) delete result.webhook;
    return result;
  }
  room = "";
  author = "";
  name = "";
  body = "";
  at = 0;
  bot = false;
  webhook = false;
  files: string[] = [];

  /** Its files' `media` addresses, which `media.get` reads. */
  media: string[] = [];
  mentions_me = false;

  /** Sent by this account (a delete event of a message Yapfast didn't hold carries no `own`). */
  own = false;

  /** The author's avatar, for the log's rows. */
  avatar = "";

  static of(message: MessageView) {
    return Object.assign(new Said(), {
      room: h.clone(message.room),
      author: h.clone(message.author.id),
      name: h.clone(message.author.display_name) ?? h.clone(message.author.name),
      body: h.clone(message.body),
      at: message.at,
      bot: message.author.bot,
      webhook: message.webhook,
      files: h.collect(h.map(h.iter(message.attachments), (file) => h.clone(file.name))),
      media: h.collect(h.map(h.iter(message.attachments), (file) => h.clone(file.media))),
      mentions_me: message.mentions_me,
      own: message.author.own,
      avatar: h.clone(message.author.avatar) ?? "",
    });
  }
}

export class Gone {
  id = "";
  room = "";
  cleared = false;
}

export class Entry {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.ghost) delete result.ghost;
    return result;
  }
  kind = "";
  message = "";
  said = new Said();

  /** For an edit, what it says now. */
  now = "";
  when = 0;

  /** Storage keys of the files kept from it, beside `said.files`. */
  kept: (string | undefined)[] = [];

  /** A deleted message that mentioned you: a ghost ping. */
  ghost = false;
}

export class LogView {
  filter = "";
  newest = false;
  shown = 0;
  avatars: Record<string, string> = Object.create(null);
  place: any = undefined;
}

export class Logger {
  host = new Host();
  config: any = undefined;

  /** The deleted rows Yapfast keeps, as stored under `gone`. */
  gone: Gone[] | undefined = undefined;
  seen: Record<string, Said> = Object.create(null);
  order: string[] = [];

  /** People seen, for the people picker. */
  names: Record<string, string> = Object.create(null);

  /** People's avatars, from their messages. */
  avatars: Record<string, string> = Object.create(null);

  /** Servers' names, from `server_join` and `servers.list`. */
  server_names: Record<string, string> = Object.create(null);

  /** Servers' icons, from `servers.list`. */
  server_icons: Record<string, string> = Object.create(null);

  /** Whether `servers.list` was asked. */
  servers_asked = false;

  /** Whether each room is age-restricted, as asked. */
  nsfw: Record<string, boolean> = Object.create(null);

  /** Deleted rows the person opened up, when deleted rows are collapsed. */
  opened: string[] = [];

  /** The picker's current choice in each list, by its label. */
  choosing: Record<string, string> = Object.create(null);

  /** Each list's candidates, label to entry, as last drawn. */
  candidates: Record<string, [string, any][]> = Object.create(null);

  /** The log window's Filter Messages. */
  filter = "";

  /** How many of each tab's messages the log window shows. */
  shown = 0;

  /** Which Clear the open "Clear logs" alert asks about. */
  confirming: string | undefined = undefined;

  /** Muted servers, and muted channels by their own id, as `servers.list` last said (Ignore Muted Guilds / Channels). */
  muted_servers: string[] = [];
  muted_channels: string[] = [];

  /** People you blocked, as `people.blocked` said (Ignore Blocked Users). */
  blocked: string[] = [];

  /** An Import logs file being read: its body and the bytes so far. */
  reading: [number, number[]] | undefined = undefined;

  withConfig() {
    if (this.config == null) {
      const config = h.restore(Config.defaults(), getStored(this.host, "config"));
      if (config.migrate()) {
        putStored(this.host, "config", config);
      }
      this.config = config;
    }
    return this.config;
  }

  change(edit: (config: Config) => void) {
    const config = h.clone(this.withConfig());
    edit(config);
    putStored(this.host, "config", config);
    this.config = config;
  }

  ignored(said: Said, own: boolean) {
    const config = h.clone(this.withConfig());
    const entry = room_parts(said.room) ?? ["", said.room];
    const [server, channel] = entry;
    const wanted =
      config.scope.wanted(said.room, said.author) ||
      // Enhanced's Always Log Current Channel: the open conversation is
      // logged though the allowlist doesn't name it.
      (config.scope.allow && config.current && h.equal(this.selected(), said.room));
    return (
      (own && config.own) ||
      (said.bot && config.bots) ||
      (said.webhook && config.webhooks) ||
      (config.blocked && h.contains(this.blocked, said.author)) ||
      (config.muted_servers && h.contains(this.muted_servers, server)) ||
      (config.muted_channels && h.contains(this.muted_channels, channel)) ||
      !wanted ||
      (config.nsfw && this.isNsfw(said.room))
    );
  }

  /** Asks who you blocked, for Ignore Blocked Users. */
  askBlocked() {
    let entry;
    let answer;
    if (
      this.withConfig().blocked &&
      ((entry = this.host.ask("people.blocked", {}, "blocked")), entry != null) &&
      ((answer = entry), true)
    ) {
      this.blockedAnswered(answer);
    }
  }

  /** The conversation on screen, when Yapfast says it at once. */
  selected() {
    try {
      const requireValueResult = h.requireValue(this.host.ask("rooms.selected", {}, "selected"));
      if (h.has(requireValueResult, "ok")) {
        const room = requireValueResult.ok;
        return h.as_str(h.get(room, "id"));
      } else {
        return;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  isNsfw(room: string) {
    const known = h.get(this.nsfw, room);
    if (known != null) return known;
    const nsfw = (() => {
      const askResult = this.host.ask(
        "rooms.get",
        {
          room,
        },
        "room",
      );
      if (askResult != null && h.has(askResult, "ok") && h.get(askResult.ok, "nsfw") === true) {
        return true;
      } else {
        return false;
      }
    })();
    h.insert(this.nsfw, room, nsfw);
    return nsfw;
  }

  remember(id: string, said: Said) {
    if (said.author.length !== 0 && said.name.length !== 0) {
      h.insert(this.names, said.author, said.name);
    }
    if (said.author.length !== 0 && said.avatar.startsWith("https://")) {
      h.insert(this.avatars, said.author, said.avatar);
    }
    if (h.insert(this.seen, id, said) == null) {
      h.push_back(this.order, id);
      while (this.order.length > SEEN) {
        const old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.seen, old);
        }
      }
    }
  }

  withLog(entry: Entry) {
    const config = h.clone(this.withConfig());
    if (!config.save) return;
    let log = getStored(this.host, "log") ?? [];
    log = h.append(log, entry);
    this.trimAndPut(log);
  }

  /** The log cut to the Message Limit and the Time Based Cleanup, stored. */
  trimAndPut(log: Entry[]) {
    const config = h.clone(this.withConfig());
    const spare = config.preserve_current && config.minutes > 0 ? this.selected() : undefined;
    trim(log, config.most(), config.minutes, appNowMs(), spare);
    putStored(this.host, "log", log);
  }

  /** Keeps a deleted message's files, each up to the size set, the oldest going first past the total. */
  keepFiles(message: string, said: Said) {
    const config = h.clone(this.withConfig());
    if (!config.attachments || !config.save)
      return Array.from(
        {
          length: said.files.length,
        },
        () => undefined,
      );
    let index = getStored(this.host, "files") ?? [];
    let kept = [];
    for (const item of h.items(h.enumerate(h.zip(h.iter(said.files), said.media)))) {
      const number = item[0];
      const name = item[1][0];
      const media = item[1][1];
      if (!config.keepsFile(name)) {
        kept = h.append(kept, undefined);
        continue;
      }
      const answer = this.host.ask(
        "media.get",
        {
          url: media,
        },
        "media",
      );
      if (!(answer != null && h.has(answer, "ok"))) {
        kept = h.append(kept, undefined);
        continue;
      }
      const file = answer.ok;
      const bytes = h.as_u64(h.get(file, "bytes")) ?? h.MAX;
      if (bytes > h.integer(config.file_kb) * 1024 || h.as_str(h.get(file, "bytes_base64")) == null) {
        kept = h.append(kept, undefined);
        continue;
      }
      const key = `file:${message}:${number}`;
      putStored(this.host, key, {
        name,
        bytes_base64: h.get(file, "bytes_base64"),
      });
      index = h.append(index, [key, bytes]);
      kept = h.append(kept, key);
    }
    const total = h.integer(config.files_total_kb) * 1024;
    while (h.sum(h.map(h.iter(index), (item) => item[1])) > total && !h.is_empty(index)) {
      const removeResult = h.remove(index, 0);
      const old = removeResult[0];
      removeStored(this.host, old);
    }
    putStored(this.host, "files", index);
    return kept;
  }

  versions(message: string) {
    const edits = getStored(this.host, "edits") ?? Object.create(null);
    return h.clone(h.get(edits, message)) ?? [];
  }

  /** Tells Yapfast how kept deleted messages look; a build without the call answers `unsupported`, and the look applies once it has it. */
  applyLook() {
    const look = h.clone(this.withConfig().look);
    post("messages.retain_style", {
      red_text: look.red_text,
      red_ground: look.red_ground,
      strike: look.strike,
      faded: look.faded,
      tag: look.tag,
    });
  }

  /** Where a logged message was, as MessageLoggerEnhanced's "Show Where Message Is From": its channel and server, or that it was a DM. */
  placeOf(room: string) {
    const roomPartsResult = room_parts(room);
    if (roomPartsResult == null) return "";
    const server = roomPartsResult[0];
    if (server === "@me") return "DM";
    const channel = h.map(
      h.and_then(h.get(this.candidates, "channels"), (all) =>
        h.find(h.iter(all), (item) => {
          const entry = item[1];
          return h.equal(entry.id, room);
        }),
      ),
      (item) => {
        const label = item[0];
        return h.clone(label);
      },
    );
    const serverName = h.clone(h.get(this.server_names, server));
    const nextEntry = [channel, serverName] as const;
    if (nextEntry[0] != null && nextEntry[1] != null) {
      const [nextChannel, nextServer] = nextEntry;
      return `${nextChannel} (${nextServer})`;
    } else if (nextEntry[0] != null && nextEntry[1] == null) {
      const nextChannel = nextEntry[0];
      return nextChannel;
    } else if (nextEntry[0] == null && nextEntry[1] != null) {
      const nextServer = nextEntry[1];
      return nextServer;
    } else if (nextEntry[0] == null && nextEntry[1] == null) return "";
  }

  openLog(search: string) {
    this.filter = search;
    this.shown = this.pageSize();
    this.drawLog();
  }

  /** Enhanced's Messages To Display At Once In Logs: what a tab shows first and Load more adds (the window's tree cap cuts it shorter). */
  pageSize() {
    return h.clamp(h.integer(this.withConfig().page_size), 1, 1000);
  }

  drawLog() {
    const log = getStored(this.host, "log") ?? [];
    const newest = h.is_none_or(this.config, (config) => config.newest_first);
    const whereFrom = h.is_some_and(this.config, (config) => config.where_from);
    const place = (room: string) => {
      if (whereFrom) return this.placeOf(room);
      return "";
    };
    const view = Object.assign(new LogView(), {
      filter: this.filter,
      newest,
      shown: this.shown,
      avatars: this.avatars,
      place,
    });
    uiLib.dialog(logTree(log, view));
  }

  /** MessageLoggerEnhanced's "Clear logs" alert, before anything is cleared. */
  confirmClear(what: string) {
    const log = getStored(this.host, "log") ?? [];
    let body;
    if (what === "visible") {
      body = `Are you sure you want to clear ${h.filter(h.iter(log), (entry) => matches(entry, this.filter)).count()} logs`;
    } else if (what === "all") {
      body = "Are you sure you want to clear all the logs";
    } else {
      body = "Are you sure you want to clear all logs?";
    }
    this.confirming = what;
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Clear logs")]),
        uiLib.row([uiLib.text(plainWords(body))]),
        uiLib.dialog_buttons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger"),
      ]),
    );
  }

  /** The alert's Clear: the logs it named go, and the window it came from shows again. */
  clearConfirmed() {
    const takeResult = h.take(this.confirming, (v) => (this.confirming = undefined));
    if (takeResult == null) return;
    const what = takeResult;
    const asStrResult = h.as_str(what);
    if (asStrResult === "visible") {
      const filter = this.filter;
      this.forget(
        (entry: Entry) => matches(entry, filter),
        (item: unknown) => false,
      );
      this.drawLog();
    } else if (asStrResult === "all") {
      this.clearAll();
      this.drawLog();
    } else {
      this.clearAll();
      uiLib.clear_slot("dialog");
      uiLib.toast("Cleared Logs");
    }
  }

  withGone() {
    if (this.gone == null) {
      this.gone = getStored(this.host, "gone") ?? [];
    }
    return this.gone;
  }

  noteGone(id: string, room: string) {
    let gone = this.withGone();
    if (h.any(h.iter(gone), (g) => g.id === id)) return;
    gone = h.append(
      gone,
      Object.assign(new Gone(), {
        id,
        room,
        cleared: false,
      }),
    );
    const over = h.saturating_sub(h.len(gone), GONE);
    h.drain(gone, h.range(0, over));
    const all = h.clone(gone);
    putStored(this.host, "gone", all);
  }

  forget(drop: (entry: Entry) => boolean, hide: (gone: Gone) => boolean) {
    const log = getStored(this.host, "log") ?? [];
    const partitionResult = h.partition(h.iter(log), (entry: Entry) => drop(entry));
    const [removed, kept] = partitionResult;
    const touched = h.unique(h.map(h.iter(removed), (entry) => h.clone(entry.message)));
    if (removed.length !== 0) {
      putStored(this.host, "log", kept);
      const edits = getStored(this.host, "edits") ?? Object.create(null);
      const files = getStored(this.host, "files") ?? [];
      for (const item of h.items(removed)) {
        h.remove(edits, item.message);
        for (const key of h.items(h.flatten(h.iter(item.kept)))) {
          removeStored(this.host, key);
          h.retain(files, (arg53) => {
            const name = arg53[0];
            return !h.equal(name, key);
          });
        }
      }
      putStored(this.host, "edits", edits);
      putStored(this.host, "files", files);
    }
    let changed = false;
    for (const item of h.items(h.filter(h.iter(removed), (entry) => entry.kind === "deleted"))) {
      if (!h.any(h.iter(this.withGone()), (g) => g.id === item.message)) {
        const room = h.clone(item.said.room);
        h.append(
          this.withGone(),
          Object.assign(new Gone(), {
            id: h.clone(item.message),
            room,
            cleared: false,
          }),
        );
      }
      const id = h.clone(item.message);
      const findResult = h.find(h.iter(this.withGone()), (g) => g.id === id && !g.cleared);
      if (findResult != null) {
        const g = findResult;
        g.cleared = true;
        changed = true;
      }
    }
    for (const item of h.items(h.filter(h.iter(this.withGone()), (g) => !g.cleared))) {
      const g = item;
      if (hide(g)) {
        g.cleared = true;
        h.insert(touched, h.clone(g.id));
        changed = true;
      }
    }
    if (changed) {
      const all = h.clone(this.withGone());
      putStored(this.host, "gone", all);
      redecorate();
    }
    return touched.length;
  }

  /** Message Logger's "Clear message history" on one message. */
  clearMessage(message: string) {
    const hadEdits = !h.is_empty(this.versions(message));
    const touched = this.forget(
      (entry: Entry) => entry.message === message,
      (g: Gone) => g.id === message,
    );
    if (touched === 0 && hadEdits) {
      const edits = getStored(this.host, "edits") ?? Object.create(null);
      h.remove(edits, message);
      putStored(this.host, "edits", edits);
    }
    redecorate();
    uiLib.toast(
      touched > 0 || hadEdits ? "Cleared this message's history" : "Nothing was logged for this message",
    );
  }

  /** Message Logger's "Clear message log" on a conversation's menu. */
  clearRoom(room: string) {
    const touched = this.forget(
      (entry: Entry) => entry.said.room === room,
      (g: Gone) => g.room === room,
    );
    uiLib.toast(`Cleared the message log: ${touched} message${touched === 1 ? "" : "s"}`);
  }

  clearAll() {
    this.forget(
      (item: unknown) => true,
      (item: unknown) => true,
    );
    removeStored(this.host, "log");
    removeStored(this.host, "edits");
  }

  export() {
    const log = getStored(this.host, "log") ?? [];
    const jsonWanted = h.is_some_and(this.config, (config) => config.export === "json");
    const entry = jsonWanted
      ? ["message-log.json", h.json_to_string_pretty(log) ?? ""]
      : ["message-log.txt", h.collect(h.map(h.iter(log), line)).join("\n")];
    const [name, text] = entry;
    post("files.save", {
      name,
      text,
    });
  }

  /** Adds `entry` to a list, or takes it away. */
  scopeEdit(list: string, entry: any, add: boolean) {
    this.change((config) => {
      let items = config.scope.listMut(list);
      if (items != null) {
        h.retain(items, (item) => item.id !== entry.id);
        if (add) {
          items = h.append(items, entry);
        }
      }
    });
  }

  /** A context menu's "Log or stop logging this": the target goes on its list, or comes off it, and the toast says which way it went. (The older "Don't log this" / "Log this" actions still work.) */
  menuScope(action: string, target: string): void {
    let toggled;
    if (action === "toggle-server") {
      toggled = ["servers", "server"];
    } else if (action === "toggle-channel") {
      toggled = ["channels", "channel"];
    } else if (action === "toggle-dm") {
      toggled = ["dms", "dm"];
    } else if (action === "toggle-person") {
      toggled = ["people", "person"];
    } else {
      toggled = undefined;
    }
    const nextTarget = action.endsWith("server") ? server_id(target) : target;
    const nextEntry = toggled;
    if (nextEntry != null) {
      const [list, kind] = nextEntry;
      const scope = this.withConfig().scope;
      const listed = h.any(h.iter(scope.list(list)), (entry) => h.equal(entry.id, nextTarget));
      const loggedNow = listed === scope.allow;
      const nextAction = `${loggedNow ? "skip" : "log"}-${kind}`;
      return this.menuScope(nextAction, nextTarget);
    }
    const result = (() => {
      if (action === "skip-server") return [false, "servers"] as const;
      if (action === "log-server") return [true, "servers"] as const;
      if (action === "skip-channel") return [false, "channels"] as const;
      if (action === "log-channel") return [true, "channels"] as const;
      if (action === "skip-dm") return [false, "dms"] as const;
      if (action === "log-dm") return [true, "dms"] as const;
      if (action === "skip-person") return [false, "people"] as const;
      if (action === "log-person") return [true, "people"] as const;
    })();
    if (!result) return;
    const [logIt, list] = result;
    const allow = this.withConfig().scope.allow;
    const add = logIt === allow;
    const name = this.nameOf(list, nextTarget);
    let icon;
    if (list === "people") {
      icon = h.clone(h.get(this.avatars, nextTarget)) ?? "";
    } else if (list === "servers") {
      icon = h.clone(h.get(this.server_icons, nextTarget)) ?? "";
    } else {
      icon = "";
    }
    this.scopeEdit(
      list,
      {
        id: nextTarget,
        name,
        ...(icon
          ? {
              icon,
            }
          : {}),
      },
      add,
    );
    uiLib.toast(logIt ? `Logging ${name} from now on` : `Left ${name} out of the log`);
    this.drawPage();
  }

  nameOf(list: string, id: string) {
    if (list === "people") {
      {
        const name = h.get(this.names, id);
        if (name != null) return h.clone(name);
      }
      const askResult = this.host.ask(
        "people.get",
        {
          person: id,
        },
        "person",
      );
      if (askResult != null && h.has(askResult, "ok") && askResult.ok != null) {
        const person = askResult.ok;
        return h.as_str(h.get(person, "display_name")) ?? h.as_str(h.get(person, "name")) ?? id;
      } else {
        return `User ${id}`;
      }
    } else if (list === "servers") {
      const rooms = this.withRooms();
      return h.otherwise(h.clone(h.get(this.server_names, id)), () => serverLabel(rooms, id));
    } else {
      const askResult = this.host.ask(
        "rooms.get",
        {
          room: id,
        },
        "room",
      );
      if (askResult != null && h.has(askResult, "ok") && askResult.ok != null) {
        const room = askResult.ok;
        const name = h.as_str(h.get(room, "name")) ?? id;
        if (list === "channels") return `#${name}`;
        return name;
      } else {
        return id;
      }
    }
  }

  withRooms() {
    const askResult = this.host.ask(
      "rooms.list",
      {
        limit: 400,
      },
      "rooms",
    );
    if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
      const rooms = askResult.ok;
      return rooms;
    } else {
      return [];
    }
  }

  /** What each list's picker offers: the servers and channels of the sidebar, its DMs and groups, and the people this plugin has seen. */
  refreshCandidates() {
    if (!this.servers_asked) {
      this.servers_asked = true;
      const answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.serversAnswered(answer);
      }
    }
    const rooms = this.withRooms();
    let servers = [];
    let channels = [];
    let dms = [];
    for (const room of h.items(rooms)) {
      const id = h.as_str(room?.id) ?? "";
      const name = h.as_str(room?.name) ?? "";
      if (room?.dm === true) {
        dms = h.append(dms, [
          h.clone(name),
          {
            id,
            name,
            icon: "",
          },
        ]);
      } else {
        const asStrResult = h.as_str(room?.server);
        if (asStrResult != null) {
          const server = asStrResult;
          const icon = h.clone(h.get(this.server_icons, server)) ?? "";
          if (
            !h.any(h.iter(servers), (nextItem) => {
              const entry = nextItem[1];
              return h.equal(entry.id, server);
            })
          ) {
            const label = h.otherwise(h.clone(h.get(this.server_names, server)), () =>
              serverLabel(rooms, server),
            );
            servers = h.append(servers, [
              h.clone(label),
              {
                id: server,
                name: label,
                icon: h.clone(icon),
              },
            ]);
          }
          const label = `#${name}`;
          channels = h.append(channels, [
            label,
            {
              id,
              name: label,
              icon,
            },
          ]);
        }
      }
    }
    const people = h.collect(
      h.map(h.iter(this.names), (item) => {
        const [id, name] = item;
        return [
          name,
          {
            id,
            name,
            icon: h.clone(h.get(this.avatars, id)) ?? "",
          },
        ];
      }),
    );
    h.sort_by(people, (a, b) => h.cmp(a[0].toLowerCase(), b[0].toLowerCase()));
    for (const list of h.items([servers, channels, dms, people])) {
      h.truncate(list, 64);
    }
    this.candidates = h.std_collections_HashMap_from([
      ["servers", servers],
      ["channels", channels],
      ["dms", dms],
      ["people", people],
    ]);
  }

  /** `servers.list`'s answer: each server's name and icon. */
  serversAnswered(answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return false;
    const servers = answer.ok;
    this.muted_servers = h.clear(this.muted_servers);
    this.muted_channels = h.clear(this.muted_channels);
    for (const server of h.items(servers)) {
      const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        h.insert(this.server_names, id, name);
        const filterResult = h.filter(h.as_str(server?.icon), (icon) => h.starts_with(icon, "https://"));
        if (filterResult != null) {
          const icon = filterResult;
          h.insert(this.server_icons, id, icon);
        }
        if (server?.muted === true) {
          h.insert(this.muted_servers, id);
        }
        for (const channel of h.items(h.filter_map(h.iter(h.as_array(server?.muted_channels)), h.as_str))) {
          h.insert(this.muted_channels, channel);
        }
      }
    }
    return true;
  }

  /** `people.blocked`'s answer: who Ignore Blocked Users leaves out. */
  blockedAnswered(answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const people = answer.ok;
    this.blocked = h.unique(
      h.map(
        h.filter_map(h.iter(people), (person) => h.as_str(h.get(person, "id"))),
        (id) => discord_id(id) ?? id,
      ),
    );
  }

  /** Enhanced's Import logs: a file this plugin's Export logs wrote as JSON, its entries added to the log (ones already there are skipped). */
  importReply(tag: string, answer: Answer) {
    let nextEntry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      nextEntry = h.clone(value);
    } else if (h.has(answer, "pending")) {
      return;
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      this.reading = undefined;
      return uiLib.toast(`Couldn't import the logs: ${reason}`);
    } else {
      this.reading = undefined;
      return uiLib.toast("Couldn't import the logs: this Yapfast can't open files for plugins");
    }
    if (tag === "import.opened") {
      const filterResult = h.filter(h.as_u64(nextEntry?.body), (item) => nextEntry?.opened === true);
      if (filterResult == null) return;
      const body = filterResult;
      this.reading = [body, []];
      return this.readMore();
    }
    const takeResult = h.take(this.reading, (v) => (this.reading = undefined));
    if (takeResult == null) return;
    const [body, bytes] = takeResult;
    const piece = h.and_then(h.as_str(nextEntry?.data_base64), h.base64_decode) ?? "";
    h.extend_from_slice(bytes, piece);
    if (nextEntry?.eof !== true && !h.is_empty(piece)) {
      this.reading = [body, bytes];
      return this.readMore();
    }
    post("http.release", {
      body,
    });
    const jsonFromSliceResult = h.json_from_slice(bytes);
    if (h.failed(jsonFromSliceResult))
      return uiLib.toast("Couldn't import the logs: the file isn't a JSON log Export logs wrote");
    const found = jsonFromSliceResult;
    let log = getStored(this.host, "log") ?? [];
    const before = h.len(log);
    for (const item of h.items(found)) {
      if (
        !h.any(
          h.iter(log),
          (known) =>
            h.equal(known.kind, item.kind) &&
            h.equal(known.message, item.message) &&
            h.equal(known.when, item.when),
        )
      ) {
        log = h.append(
          log,
          Object.assign(item, {
            kept: [],
          }),
        );
      }
    }
    const added = h.len(log) - before;
    h.sort_by_key(log, (entry) => entry.when);
    this.trimAndPut(log);
    uiLib.toast(`Imported ${added} logs`);
  }

  readMore() {
    const reading = this.reading;
    if (reading == null) return;
    const [body, bytes] = reading;
    const payload = {
      body,
      offset: bytes.length,
      length: 512 * 1024,
    };
    const answer = this.host.ask("http.read", payload, "import.read");
    if (answer != null) {
      this.importReply("import.read", answer);
    }
  }

  /** The picture a listed entry shows: what it was picked with, or what is known of it now. */
  iconOf(list: string, entry: any) {
    if (!h.is_empty(entry.icon)) return h.clone(entry.icon);
    if (list === "servers") return h.clone(h.get(this.server_icons, entry.id)) ?? "";
    if (list === "people") return h.clone(h.get(this.avatars, entry.id)) ?? "";
    if (list === "channels")
      return (
        h.and_then(room_parts(entry.id), (item) => {
          const server = item[0];
          return h.clone(h.get(this.server_icons, server));
        }) ?? ""
      );
    return "";
  }

  drawPage() {
    this.refreshCandidates();
    const config = h.clone(this.withConfig());
    const number = (id: string, value: string, min: number, max: number, step: number) => ({
      kind: "number",
      id,
      text: "",
      value: h.to_string(value),
      min,
      max,
      step,
    });
    const switch_ = (id: string, label: string, on: boolean, description: string) =>
      uiLib.row([uiLib.switch_(id, label, description, on)]);
    const style = config.look.red_ground && !config.look.red_text ? "Red overlay" : "Red text";
    const edits = ["Inline", "A line under it", "A card", "Only in the menu"];
    let editsShown;
    const asStrResult = h.as_str(config.show_edits);
    if (asStrResult === "inline") {
      editsShown = edits[0];
    } else if (asStrResult === "card") {
      editsShown = edits[2];
    } else if (asStrResult === "menu") {
      editsShown = edits[3];
    } else {
      editsShown = edits[1];
    }
    let rows = [
      uiLib.row([uiLib.caption("Deleted and edited")]),
      uiLib.row([
        uiLib.setting(
          "Delete Style",
          "The style of deleted messages",
          uiLib.dropdown("delete_style", "", ["Red text", "Red overlay"], style),
        ),
      ]),
      switch_("deletes", "Log Deletes", config.deletes, "Whether to log deleted messages"),
      switch_(
        "collapse",
        "Collapse Deleted",
        config.collapse,
        "Whether to collapse deleted messages, similar to blocked messages",
      ),
      switch_("edits", "Log Edits", config.edits, "Whether to log edited messages"),
      switch_(
        "attachments",
        "Log Deleted Attachments",
        config.attachments,
        "Whether to log deleted attachments",
      ),
      uiLib.row([
        uiLib.setting(
          "Inline Edits",
          "Whether to display edit history as part of message content, and how",
          uiLib.dropdown("show_edits", "", edits, editsShown),
        ),
      ]),
      switch_("bots", "Ignore Bots", config.bots, "Whether to ignore messages by bots"),
      switch_("own", "Ignore Self", config.own, "Whether to ignore messages by yourself"),
      uiLib.row([
        uiLib.enabled(
          uiLib.switch_(
            "own_edits",
            "Ignore Self Edits",
            "Whether to ignore edits by yourself",
            config.own_edits || config.own,
          ),
          !config.own,
        ),
      ]),
    ];
    rows = h.append(rows, uiLib.row([uiLib.caption("What is logged")]));
    rows = h.extended(rows, [
      switch_("webhooks", "Ignore Webhooks", config.webhooks, "Whether to ignore messages by webhooks"),
      switch_(
        "blocked",
        "Ignore Blocked Users",
        config.blocked,
        "Whether to ignore messages by people you blocked",
      ),
      switch_(
        "muted_servers",
        "Ignore Muted Guilds",
        config.muted_servers,
        "Messages in muted guilds will not be logged. Whitelisted users/channels in muted guilds will still be logged.",
      ),
      switch_(
        "muted_channels",
        "Ignore Muted Channels",
        config.muted_channels,
        "Messages in muted channels will not be logged. Whitelisted users/channels in muted guilds will still be logged.",
      ),
      switch_(
        "nsfw",
        "Ignore NSFW Channels",
        config.nsfw,
        "Whether to ignore messages in age-restricted channels",
      ),
    ]);
    const modes = ["Everything except what's listed", "Only what's listed"];
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting("Log", "", uiLib.segmented("mode", modes, modes[Number(config.scope.allow)])),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted("Right-click a server, channel, conversation or person for Don't log this or Log this."),
      ]),
    );
    if (config.scope.allow) {
      rows = h.append(
        rows,
        switch_("always_dms", "Always Log Direct Messages", config.scope.always_dms, "Always log DMs"),
      );
      rows = h.append(
        rows,
        switch_(
          "current",
          "Always Log Current Channel",
          config.current,
          "Always log current selected channel.",
        ),
      );
    }
    let unpicked = false;
    for (const item of h.items(LISTS)) {
      const [list, title] = item;
      const entries = config.scope.list(list);
      const offered = h.is_some_and(h.get(this.candidates, list), (all) => !h.is_empty(all));
      if (h.is_empty(entries) && !offered) {
        unpicked = true;
        continue;
      }
      const nextTitle = config.scope.allow ? `Whitelisted ${title}` : `Ignore ${title}`;
      const caption = h.is_empty(entries) ? nextTitle : `${nextTitle} · ${h.len(entries)}`;
      rows = h.append(rows, uiLib.row([uiLib.caption(caption)]));
      for (const nextItem of h.items(h.enumerate(h.iter(entries)))) {
        const [index, entry] = nextItem;
        const icon = this.iconOf(list, entry);
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.list_row(icon, entry.name, "", list !== "servers" && list !== "channels", [
              uiLib.ghost(`remove.${list}.${index}`, "Remove"),
            ]),
          ]),
        );
      }
      const options =
        h.map(h.get(this.candidates, list), (all) =>
          h.collect(
            h.map(h.iter(all), (nextItem) => {
              const [label, entry] = nextItem;
              return [h.clone(label), h.clone(entry.icon)];
            }),
          ),
        ) ?? [];
      if (h.is_empty(options)) {
        rows = h.append(rows, uiLib.row([uiLib.muted("Nothing more to add.")]));
      } else {
        const chosen = h.otherwise(h.clone(h.get(this.choosing, list)), () => h.clone(options[0][0]));
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting_with("", "", [
              uiLib.picker_with_icons(`pick.${list}`, "", options, chosen),
              uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
            ]),
          ]),
        );
      }
    }
    if (unpicked) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "inbox",
            "Nothing to pick yet",
            "Servers and channels show up here once they load, and people once they write while Message Logger runs. Or right-click one.",
          ),
        ]),
      );
    }
    rows = h.extended(
      rows,
      uiLib.group("Saved logs", [
        switch_("save", "Save Messages", config.save, "Whether to save the deleted and edited messages."),
        uiLib.row([
          uiLib.setting(
            "Message Limit",
            "Maximum number of messages to save. Older messages are deleted when the limit is reached. 0 means there is no limit",
            number("keep", config.keep, 0, MOST_KEPT, 10),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Time Based Cleanup Minutes",
            "Automatically remove logged messages older than this many minutes. Set to 0 to disable time-based cleanup.",
            number("minutes", config.minutes, 0, 5_256_000, 60),
          ),
        ]),
        uiLib.row([
          uiLib.enabled(
            uiLib.switch_(
              "preserve_current",
              "Preserve Current Channel",
              "When enabled, messages in your currently selected channel are not affected by time-based cleanup.",
              config.preserve_current,
            ),
            config.minutes > 0,
          ),
        ]),
        switch_(
          "clear_on_start",
          "Clear Logs On Restart",
          config.clear_on_start,
          "Clear logs when Yapfast restarts.",
        ),
        uiLib.row([
          uiLib.setting(
            "Attachment Size Limit In Kilobytes",
            "Maximum size of an attachment in kilobytes to save. Attachments larger than this size will not be saved.",
            number("file_kb", config.file_kb, 16, 700, 16),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Attachment Storage Limit In Kilobytes",
            "All saved attachments together. The oldest go first past this.",
            number("files_total_kb", config.files_total_kb, 256, 15360, 256),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Attachment File Extensions",
            "Comma separated list of file extensions to save. Attachments with file extensions not in this list will not be saved. Empty saves every kind.",
            uiLib.input("extensions", "png,jpg,gif", config.extensions),
          ),
        ]),
        switch_("newest_first", "Sort Newest", config.newest_first, "Sort logs by newest."),
        switch_(
          "where_from",
          "Show Where Message Is From",
          config.where_from,
          "Show message channel/author name and server name",
        ),
        uiLib.row([
          uiLib.setting(
            "Messages To Display At Once In Logs",
            "Number of messages to display at once in logs & number of messages to load when loading more messages in logs.",
            number("page_size", config.page_size, 1, 1000, 5),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Export Format",
            "The file Export logs writes. Import logs reads a JSON one.",
            uiLib.segmented("export_as", ["Text", "JSON"], config.export === "json" ? "JSON" : "Text"),
          ),
        ]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Deleted look", [
        switch_(
          "strike",
          "Strikethrough Deleted",
          config.look.strike,
          "Draw deleted messages struck through",
        ),
        switch_("faded", "Fade Deleted", config.look.faded, "Draw deleted messages faded"),
        switch_("tag", "Deleted Tag", config.look.tag, "Mark deleted messages with a deleted tag"),
        uiLib.row([
          uiLib.setting(
            "Edits Shown",
            "How many earlier versions an edited message shows",
            number("max_edits", config.max_edits, 1, 50, 1),
          ),
        ]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Notifications", [
        switch_(
          "ghost_pings",
          "Ghost Ping Notifications",
          config.ghost_pings,
          "Notify you when a message that mentioned you is deleted",
        ),
        switch_(
          "toast_deletes",
          "Toast On Delete",
          config.toast_deletes,
          "Show a toast for each deleted message",
        ),
        switch_("toast_edits", "Toast On Edit", config.toast_edits, "Show a toast for each edited message"),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.end_buttons([
        uiLib.secondary("export", "Export logs"),
        uiLib.secondary("import", "Import logs"),
        uiLib.secondary("clear", "Clear logs"),
        uiLib.primary("open", "Open logs"),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  pageInput(id: string, value: string): void {
    const radios: [string, string[]][] = [
      ["show_edits", ["Inline", "A line under it", "A card", "Only in the menu"]],
      ["export_as", ["Text", "JSON"]],
    ];
    const rsplitOnceResult = h.rsplit_once(id, ".");
    let nextEntry;
    let options: string[] | undefined;
    let value109;
    let option;
    if (rsplitOnceResult != null) {
      const [name, index] = rsplitOnceResult;
      if (
        ((nextEntry = radios.find((item) => {
          const n = item[0];
          return h.equal(n, name);
        })),
        nextEntry != null) &&
        ((options = nextEntry[1]), true) &&
        ((value109 = h.and_then(h.ok(h.parse(index)), (i) => h.get(options, i))), value109 != null) &&
        ((option = value109), true)
      ) {
        const nextOption = option;
        return this.pageInput(name, nextOption);
      }
    }
    const on = value === "true";
    const number = h.map(h.ok(h.decimal(value.trim())), (n) => Math.trunc(Math.max(Math.round(n), 0.0)));
    if (id === "deletes") {
      this.change((c) => (c.deletes = on));
    } else if (id === "edits") {
      this.change((c) => (c.edits = on));
    } else if (id === "bots") {
      this.change((c) => (c.bots = on));
    } else if (id === "own") {
      this.change((c) => (c.own = on));
    } else if (id === "#opened") {
      this.servers_asked = false;
      this.askBlocked();
    } else if (id === "own_edits") {
      this.change((c) => (c.own_edits = on));
    } else if (id === "save") {
      this.change((c) => (c.save = on));
    } else if (id === "webhooks") {
      this.change((c) => (c.webhooks = on));
    } else if (id === "blocked") {
      this.change((c) => (c.blocked = on));
      this.askBlocked();
    } else if (id === "muted_servers") {
      this.change((c) => (c.muted_servers = on));
    } else if (id === "muted_channels") {
      this.change((c) => (c.muted_channels = on));
    } else if (id === "current") {
      this.change((c) => (c.current = on));
    } else if (id === "preserve_current") {
      this.change((c) => (c.preserve_current = on));
    } else if (id === "clear_on_start") {
      this.change((c) => (c.clear_on_start = on));
    } else if (id === "toast_edits") {
      this.change((c) => (c.toast_edits = on));
    } else if (id === "where_from") {
      this.change((c) => (c.where_from = on));
    } else if (id === "extensions") {
      const typed = h.joinText(h.chars(value).take(400));
      this.change((c) => (c.extensions = typed));
      return;
    } else if (id === "nsfw") {
      this.change((c) => (c.nsfw = on));
    } else if (id === "ghost_pings") {
      this.change((c) => (c.ghost_pings = on));
    } else if (id === "toast_deletes") {
      this.change((c) => (c.toast_deletes = on));
    } else if (id === "collapse") {
      this.change((c) => (c.collapse = on));
      redecorate();
    } else if (id === "always_dms") {
      this.change((c) => (c.scope.always_dms = on));
    } else if (id === "attachments") {
      this.change((c) => (c.attachments = on));
    } else if (id === "newest_first") {
      this.change((c) => (c.newest_first = on));
    } else if (
      id === "red_text" ||
      id === "red_ground" ||
      id === "strike" ||
      id === "faded" ||
      id === "tag"
    ) {
      this.change((c) => {
        if (id === "red_text") return (c.look.red_text = on);
        if (id === "red_ground") return (c.look.red_ground = on);
        if (id === "strike") return (c.look.strike = on);
        if (id === "faded") return (c.look.faded = on);
        return (c.look.tag = on);
      });
      this.applyLook();
    } else if (id === "mode") {
      this.change((c) => (c.scope.allow = value.startsWith("Only")));
    } else if (id === "delete_style") {
      const overlay = value === "Red overlay";
      this.change((c) => {
        c.look.red_text = !overlay;
        c.look.red_ground = overlay;
      });
      this.applyLook();
    } else if (id === "mode.block") {
      this.change((c) => (c.scope.allow = false));
    } else if (id === "mode.allow") {
      this.change((c) => (c.scope.allow = true));
    } else if (id === "show_edits") {
      let mode;
      if (value === "Inline") {
        mode = "inline";
      } else if (value === "A card") {
        mode = "card";
      } else if (value === "Only in the menu") {
        mode = "menu";
      } else {
        mode = "line";
      }
      this.change((c) => (c.show_edits = mode));
      redecorate();
    } else if (id === "export_as") {
      this.change((c) => (c.export = value === "JSON" ? "json" : "text"));
    } else if (
      id === "max_edits" ||
      id === "file_kb" ||
      id === "files_total_kb" ||
      id === "keep" ||
      id === "minutes" ||
      id === "page_size"
    ) {
      if (number == null) return;
      this.change((c) => {
        if (id === "max_edits") return (c.max_edits = h.clamp(number, 1, 50));
        if (id === "file_kb") return (c.file_kb = h.clamp(number, 16, 700));
        if (id === "files_total_kb") return (c.files_total_kb = h.clamp(number, 256, 15360));
        if (id === "keep") return (c.keep = Math.min(number, MOST_KEPT));
        if (id === "page_size") return (c.page_size = h.clamp(number, 1, 1000));
        return (c.minutes = Math.min(number, 5_256_000));
      });
    } else if (id === "import") {
      const answer = this.host.ask(
        "files.open",
        {
          title: "Import logs",
          extensions: ["json"],
        },
        "import.opened",
      );
      if (answer != null) {
        this.importReply("import.opened", answer);
      }
      return;
    } else if (id === "open") {
      this.openLog("");
      return;
    } else if (id === "export") {
      this.export();
      return;
    } else if (id === "clear") {
      this.confirmClear("page");
      return;
    } else {
      {
        const list = h.strip_prefix(id, "pick.");
        if (list != null) {
          h.insert(this.choosing, list, value);
          return;
        }
      }
      {
        const list = h.strip_prefix(id, "add.");
        if (list != null) {
          const cloneResult = h.clone(h.get(this.candidates, list));
          if (cloneResult == null) return;
          const candidates = cloneResult;
          const label = h.otherwise(h.clone(h.get(this.choosing, list)), () =>
            h.map(h.first(candidates), (item) => {
              const label = item[0];
              return h.clone(label);
            }),
          );
          const findResult = h.find(h.iter(candidates), (item) => {
            const l = item[0];
            return h.equal(l, label);
          });
          if (findResult != null) {
            const entry = findResult[1];
            this.scopeEdit(list, entry, true);
          }
        } else {
          const rest = h.strip_prefix(id, "remove.");
          if (rest != null) {
            const splitOnceResult = h.split_once(rest, ".");
            if (splitOnceResult == null) return;
            const [list, index] = splitOnceResult;
            const parseResult = h.parse(index);
            if (parseResult == null) return;
            this.change((c) => {
              const items = c.scope.listMut(list);
              if (items != null) {
                if (parseResult < items.length) {
                  h.remove(items, parseResult);
                }
              }
            });
          } else {
            return;
          }
        }
      }
    }
    this.drawPage();
  }

  decorate(request: DecorateRequest) {
    try {
      if (h.any(h.iter(this.withGone()), (g) => g.cleared && g.id === request.message))
        return {
          hide: true,
        };
      const config = h.clone(this.withConfig());
      if (config.collapse && !h.contains(this.opened, request.message)) {
        const log = getStored(this.host, "log") ?? [];
        const findResult = h.find(
          h.rev(h.iter(log)),
          (entry) => entry.kind === "deleted" && h.equal(entry.message, request.message),
        );
        if (findResult != null) {
          const tree = uiLib.tree([
            uiLib.row([
              uiLib.muted(`A deleted message from ${findResult.said.name}`),
              uiLib.link("show-deleted", "Show"),
            ]),
          ]);
          return {
            hide: true,
            tree,
          };
        }
      }
      if (config.show_edits === "menu") return;
      const versions = this.versions(request.message);
      const shown = h.collect(h.rev(h.iter(versions)).take(Math.trunc(Math.max(config.max_edits, 1))));
      const last = h.requireValue(h.first(shown));
      const asStrResult = h.as_str(config.show_edits);
      if (asStrResult === "card") {
        const rows = h.chain(
          h.iter_once(uiLib.row([uiLib.caption("Earlier versions")])),
          h.map(h.iter(shown), (body) => uiLib.row([uiLib.text(plainWords(body))])),
        );
        return Decoration.card(uiLib.tree(rows)).intoAnswer();
      } else if (asStrResult === "inline") {
        const chain = h.collect(h.map(h.rev(h.iter(shown)), (body) => `${plainWords(body)} (edited)`));
        return Decoration.annotation(chain.join("\n"), "muted").intoAnswer();
      } else {
        return Decoration.annotation(`Before the edit: ${plainWords(last)}`, "muted").intoAnswer();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    if (this.withConfig().clear_on_start) {
      this.clearAll();
    }
    this.applyLook();
    this.askBlocked();
    this.drawPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "servers") {
        redraw = this.serversAnswered(answer) || redraw;
      } else if (asStrResult === "blocked") {
        this.blockedAnswered(answer);
      } else if (asStrResult === "import.opened" || asStrResult === "import.read") {
        this.importReply(tag, answer);
      }
    }
    if (redraw) {
      this.drawPage();
    }
  }

  handleEvent(event: Event) {
    const own = event.own;
    {
      let entry;
      let server;
      let name;
      if (
        event.kind === "server_join" &&
        ((entry = [h.as_str(h.get(event.payload, "server")), h.as_str(h.get(event.payload, "name"))]),
        entry[0] != null && entry[1] != null) &&
        ((server = entry[0]), true) &&
        ((name = entry[1]), true)
      ) {
        h.insert(this.server_names, server, name);
      }
    }
    if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        const said = Said.of(message);
        this.remember(message.id, said);
      }
    } else if (event?.kind === "message_update") {
      const messageResult = h.message(event);
      if (messageResult == null) return;
      const message = messageResult;
      const cloneResult = h.clone(h.get(this.seen, message.id));
      if (cloneResult == null) {
        this.remember(h.clone(message.id), Said.of(message));
        return;
      }
      const before = cloneResult;
      if (
        !message.edited ||
        h.equal(before.body, message.body) ||
        !this.withConfig().edits ||
        (own && this.withConfig().own_edits) ||
        this.ignored(before, own)
      )
        return;
      if (this.withConfig().toast_edits) {
        uiLib.toast(`${before.name} edited: ${uiLib.clip(readable(message.body, this.names), 120)}`);
      }
      const edits = getStored(this.host, "edits") ?? Object.create(null);
      h.append(h.entry(edits, h.clone(message.id)).orDefault(), h.clone(before.body));
      while (h.len(edits) > EDITED) {
        const first = h.keys(edits).next();
        if (first != null) {
          h.remove(edits, first);
        }
      }
      putStored(this.host, "edits", edits);
      this.withLog(
        Object.assign(new Entry(), {
          kind: "edited",
          message: h.clone(message.id),
          said: h.clone(before),
          now: h.clone(message.body),
          when: event.at,
          kept: [],
          ghost: false,
        }),
      );
      h.insert(
        this.seen,
        h.clone(message.id),
        Object.assign(before, {
          body: message.body,
        }),
      );
    } else if (event?.kind === "message_delete") {
      const id = h.as_str(h.get(event.payload, "id")) ?? "";
      const room = event.room ?? "";
      this.noteGone(id, room);
      const given = h.map(h.ok(h.clone(h.get(event.payload, "message"))), (message) => Said.of(message));
      const otherwiseResult = h.otherwise(given, () => h.clone(h.get(this.seen, id)));
      if (otherwiseResult == null) return;
      const said = otherwiseResult;
      const nextOwn = own || said.own;
      const config = h.clone(this.withConfig());
      if (config.ghost_pings && said.mentions_me && !nextOwn) {
        post("notify.send", {
          text: `Ghost ping: ${said.name} deleted a message that mentioned you: ${uiLib.clip(readable(said.body, this.names), 200)}`,
        });
      }
      if (!config.deletes || this.ignored(said, nextOwn)) return;
      if (config.toast_deletes) {
        uiLib.toast(`${said.name} deleted: ${uiLib.clip(readable(said.body, this.names), 120)}`);
      }
      const kept = this.keepFiles(id, said);
      const ghost = said.mentions_me && !nextOwn;
      this.withLog(
        Object.assign(new Entry(), {
          kind: "deleted",
          message: id,
          said,
          now: "",
          when: event.at,
          kept,
          ghost,
        }),
      );
    }
  }

  handleCommand(command: Command) {
    if (command.name === "logger-clear") {
      this.clearAll();
      return {
        notice: {
          text: "Cleared the message log",
        },
      };
    }
    this.withConfig();
    this.openLog(h.as_str(command.options.search) ?? "");
    return "none";
  }

  handleInput(input: Input) {
    if (input.kind === "dismissed" && input.slot === "dialog") {
      this.confirming = undefined;
    } else if (input.kind === "menu" && input.action === "history") {
      const target = input.target;
      let versions = this.versions(target);
      const now = h.get(this.seen, target);
      if (now != null) {
        versions = h.append(versions, h.clone(now.body));
      }
      const last = h.len(versions);
      const first = h.saturating_sub(last, 8);
      const panes = h.collect(
        h.map(h.skip(h.enumerate(h.iter(versions)), first), (item) => {
          const [index, body] = item;
          const label =
            h.equal(index + 1, last) && h.contains_key(this.seen, target)
              ? "Current"
              : `Version ${index + 1}`;
          return {
            label,
            rows: [uiLib.row([uiLib.text(plainWords(body))])],
          };
        }),
      );
      let rows = [uiLib.row([uiLib.title("Message edit history")])];
      if (panes.length < 2) {
        rows = h.append(rows, uiLib.row([uiLib.muted("No earlier versions of this message were logged.")]));
        rows = h.extended(
          rows,
          h.map(h.iter(versions), (body) => uiLib.row([uiLib.text(plainWords(body))])),
        );
      } else {
        rows = h.append(
          rows,
          uiLib.row([
            {
              kind: "tabs",
              id: "versions",
              tabs: panes,
            },
          ]),
        );
      }
      uiLib.dialog(uiLib.tree(rows));
    } else if (input.kind === "menu" && input.action === "clear-history") {
      const target = input.target;
      this.clearMessage(target);
    } else if (input.kind === "menu" && input.action === "clear-log") {
      const target = input.target;
      this.clearRoom(target);
    } else if (input.kind === "menu" && input.action === "open-logs") {
      this.withConfig();
      this.openLog("");
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.menuScope(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    } else if (input.kind === "widget" && input.slot === "message" && input.id === "show-deleted") {
      const subject = input.subject;
      h.insert(this.opened, subject);
      redecorate();
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "export") return this.export();
      if (id === "filter") {
        this.filter = value;
        return this.drawLog();
      } else if (id === "more") {
        this.shown += this.pageSize();
        return this.drawLog();
      } else if (id === "sort") {
        this.change((c) => (c.newest_first = !c.newest_first));
        return this.drawLog();
      } else if (id === "clear.visible") {
        return this.confirmClear("visible");
      } else if (id === "clear.all") {
        return this.confirmClear("all");
      } else if (id === "clear.confirm") {
        return this.clearConfirmed();
      } else if (id === "clear.cancel") {
        if (h.take(this.confirming, (v) => (this.confirming = undefined)) === "page") {
          uiLib.clear_slot("dialog");
        } else {
          this.drawLog();
        }
        return;
      }
      const rest = h.strip_prefix(id, "save.");
      if (rest != null) {
        const log = getStored(this.host, "log") ?? [];
        const parts = h.split(rest, ".");
        const nextEntry = [
          h.and_then(parts.next(), (n) => h.ok(h.parse(n))),
          h.and_then(parts.next(), (n) => h.ok(h.parse(n))),
        ] as const;
        if (!(nextEntry[0] != null && nextEntry[1] != null)) return;
        const [index, number] = nextEntry;
        const cloneResult = h.clone(h.and_then(h.get(log, index), (entry) => h.get(entry.kept, number)));
        if (cloneResult == null) return;
        const key = cloneResult;
        const file = getStored(this.host, key);
        if (file != null) {
          post("files.save", {
            name: file?.name,
            bytes_base64: file?.bytes_base64,
          });
        }
      }
    }
  }
}

const plugin = new Logger();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
