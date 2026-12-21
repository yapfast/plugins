import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Editor, fromRows, plain } from "./editor";
import { Host, appNowMs, getStored, integerSetting, post, putStored } from "../../kit/host";
import { migrate } from "../../kit/settings";
import { Shown, Stack } from "./stack";
import { discord_id, is_dm } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEEP_MS = 5500;

/** A message's text as a person reads it: `<@id>` as `@Name` (or `@user`), `<@&id>` as `@role`, `<#id>` as `#channel`, `<:name:id>` as `:name:`, `<t:unix:style>` as a UTC date. */
export function readable(text: string, names: any) {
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
        } else {
          const stamp = h.strip_prefix(inside, "t:");
          if (stamp != null) {
            replaced = h.map(
              h.filter(h.split(stamp, ":").next(), (unix) => digits(unix)),
              (item) => "a time",
            );
          } else {
            replaced = undefined;
          }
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

export class Keywords {
  host = new Host();
  stack = new Stack();
  open = "";
  waiting: [any, string][] = [];

  /** The keywords with their patterns, until the list changes. */
  compiled: [Keyword, any][] | undefined = undefined;
  editor = new Editor();

  /** Names of authors seen, by snowflake, to read a mention of them. */
  names: Record<string, any> = Object.create(null);

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.open;
  }

  keywords() {
    const ids = (
      list: {
        id: string;
      }[],
    ) => list.map((named) => plain(named.id));
    return this.editor.entries.map((entry) =>
      Object.assign(new Keyword(), {
        find: entry.find,
        ignore_case: entry.ignore_case,
        ignore_bots: entry.ignore_bots,
        whitelist: ids(entry.whitelist),
        blacklist: ids(entry.blacklist),
        whitelist_first: entry.whitelist_first,
      }),
    );
  }

  /** The settings page: Amount To Keep, the Keywords editor, then the port's own rows. */
  page() {
    let rows = [uiLib.row([uiLib.settings_form(["log_size"])])];
    rows = h.extended(rows, this.editor.rows());
    rows.push(uiLib.row([uiLib.settings_form(["skip_open", "also_system"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  arrived(message: MessageView) {
    const name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
    this.editor.seen(message.author.id, name, message.author.avatar ?? "");
    const discordIdResult = discord_id(message.author.id);
    if (discordIdResult != null) {
      const id = discordIdResult;
      if (h.len(this.names) < 2000) {
        h.insert(this.names, id, h.clone(name));
      }
    }
    if (message.author.own) return;
    if (this.host.boolean("skip_open") && h.equal(message.room, this.openRoom())) return;
    if (this.compiled == null) {
      const compiled = h.collect(
        h.filter_map(h.iter(this.keywords()), (k) => h.map(k.pattern(), (p) => [k, p])),
      );
      if (compiled.length === 0) return;
      this.compiled = compiled;
    }
    const mapResult = h.map(
      h.find(
        h.filter(h.iter(this.compiled), (v) => v != null),
        (item) => {
          const [keyword, pattern] = item;
          return keyword.matchesWith(
            pattern,
            message.body,
            message.room,
            message.author.id,
            message.author.bot ?? false,
          );
        },
      ),
      (item) => {
        const keyword = item[0];
        return h.clone(keyword);
      },
    );
    if (mapResult == null) return;
    const hit = mapResult;
    if (is_dm(message.room) || this.stack.roomName(message.room) != null) {
      this.show(message, hit.find);
      return;
    }
    const room = h.clone(message.room);
    this.waiting.push([message, hit.find]);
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

  show(message: MessageView, keyword: string) {
    const who = message.author.display_name ?? message.author.name;
    const roomName = h.clone(this.stack.roomName(message.room));
    const place = is_dm(message.room) ? "a DM" : h.map_or(roomName, "a channel", (name) => `#${name}`);
    const said = readable(message.body, this.names);
    const body = uiLib.clip(h.replace(said, "\n", " "), 140);
    const text = `**${who}** in ${place} said \`${keyword}\`: ${body}`;
    let title;
    const filterResult = h.filter(roomName, (item) => !is_dm(message.room));
    if (filterResult != null) {
      const name = filterResult;
      title = `${who} (#${name})`;
    } else {
      title = who;
    }
    const shown = Shown.create(message.author.avatar, title, body);
    if (this.host.boolean("also_system")) {
      post("notify.send", {
        text: uiLib.clip(h.replace(text, ["*", "`"], ""), 300),
      });
    }
    const size = Math.trunc(Math.max(integerSetting(this.host, "log_size"), 0));
    if (size > 0) {
      let log = getStored(this.host, "log") ?? [];
      log = h.append(log, text);
      const over = h.saturating_sub(h.len(log), size);
      h.drain(log, h.range(0, over));
      putStored(this.host, "log", log);
    }
    const now = appNowMs();
    this.stack.push(now, shown, message.room, message.id, 3);
    this.stack.draw(now, KEEP_MS);
  }

  handleReply(tag: string, answer: Answer) {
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
      (item) => {
        const m = item[0];
        return h.equal(m.room, room);
      },
    );
    const [ready, rest] = partitionResult;
    this.waiting = rest;
    for (const item of ready) {
      const [message, keyword] = item;
      this.show(message, keyword);
    }
  }

  activate() {
    this.host.load(manifest);
    migrate(this.host, "keywords", "entries", (old: Json) =>
      h.and_then(fromRows(old), (entries) => h.ok(entries)),
    );
    this.editor.load(this.host);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.editor.handleResults(tag, answer)) {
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

  handleCommand() {
    const log = getStored(this.host, "log") ?? [];
    if (h.is_empty(log))
      return {
        notice: {
          text: "Nothing has matched your keywords yet.",
        },
      };
    let text = "";
    for (const line of h.items(h.rev(h.iter(log)))) {
      const nextLine = `- ${line}\n`;
      if (text.length + nextLine.length > 1900) break;
      text += nextLine;
    }
    return {
      notice: {
        text: text.trimEnd(),
      },
    };
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.editor.refresh(this.host);
        return this.page();
      }
      const inputResult = this.editor.handleInput(id, value);
      if (inputResult !== "None")
        if (inputResult === "Redraw") {
          this.page();
        } else if (inputResult === "Typed") {
          this.editor.save(this.host);
          this.compiled = undefined;
        } else if (inputResult === "Changed") {
          this.editor.save(this.host);
          this.compiled = undefined;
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

export class Keyword {
  /** A regular expression, as the original takes every keyword. */
  find = "";
  ignore_case = false;
  ignore_bots = false;

  /** Channel, user or server IDs. */
  whitelist: string[] = [];
  blacklist: string[] = [];

  /** The whitelist wins when a message is on both. */
  whitelist_first = false;

  /** Whether the keyword matches `body`, said in `room` (`discord:<server>:<channel>`) by `author`. */
  matches(body: string, room: string, author: string, bot: boolean) {
    return h.is_some_and(this.pattern(), (pattern) => this.matchesWith(pattern, body, room, author, bot));
  }

  /** The keyword as a pattern, built once per change of the list; none when it isn't one, which then matches nothing, as the original's. */
  pattern() {
    return h.ok(new h.Pattern(this.find).caseInsensitive(this.ignore_case).build());
  }

  /** Whether `pattern`, this keyword's, matches `body` said in `room` by `author`, by the original's rules for its two lists. */
  matchesWith(pattern: any, body: string, room: string, author: string, bot: boolean) {
    if (this.find.length === 0) return false;
    const parts = h.skip(h.split(room, ":"), 1);
    const entry = [parts.next() ?? "", parts.next() ?? ""] as const;
    const [server, channel] = entry;
    const nextAuthor = plain(author);
    const on = (ids: string[]) =>
      ids.some((id) => id === channel || id === nextAuthor || (id === server && server !== "@me"));
    const nextEntry = [on(this.whitelist), on(this.blacklist)] as const;
    const [white, black] = nextEntry;
    if (white && black) {
      if (!this.whitelist_first) return false;
    } else if ((this.whitelist.length !== 0 && !white) || black) return false;
    if (
      bot &&
      this.ignore_bots &&
      (this.whitelist.length === 0 || !this.whitelist.some((id) => id === nextAuthor))
    )
      return false;
    return pattern.isMatch(body);
  }
}

const plugin = new Keywords();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
