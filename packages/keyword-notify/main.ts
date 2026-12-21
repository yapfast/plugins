import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
  post,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  Pattern,
  and_then as andThen,
  as_str as asString,
  filter as filterValue,
  get as getField,
  has as hasField,
  map_or as mapOr,
  ok as success,
  replace as replaceText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Editor, fromRows, plain } from "./editor";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { migrate } from "../../kit/settings";
import { ToastStack } from "../../kit/toast-stack";
import { discord_id, is_dm } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KEEP_MS = 5500;

/** A message's text as a person reads it: `<@id>` as `@Name` (or `@user`), `<@&id>` as `@role`, `<#id>` as `#channel`, `<:name:id>` as `:name:`, `<t:unix:style>` as a UTC date. */
export function readable(text: string, names: Record<string, string>) {
  return text.replace(/<([^>]{0,64})>/g, (original, token: string) => {
    if (/^@&\d+$/.test(token)) return "@role";
    const user = /^@!?(\d+)$/.exec(token);
    if (user) return "@" + (names[user[1]] ?? "user");
    if (/^#\d+$/.test(token)) return "#channel";
    const emoji = /^a?:([^:]+):\d+$/.exec(token);
    if (emoji) return ":" + emoji[1] + ":";
    if (/^t:\d+(?::|$)/.test(token)) return "a time";
    return original;
  });
}

const host = new Host();
const stack = new ToastStack();
let currentOpen = "";
const waiting: [MessageView, string][] = [];

/** The keywords with their patterns, until the list changes. */

type Matcher = { isMatch(text: string): boolean };
let currentCompiled: [Keyword, Matcher][] | undefined;
const editor = new Editor();

/** Names of authors seen, by snowflake, to read a mention of them. */
const currentNames: Record<string, string> = Object.create(null);

/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentOpen;
}

function keywords() {
  const ids = (
    list: {
      id: string;
    }[],
  ) => list.map((named) => plain(named.id));
  return editor.entries.map((entry) =>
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
function page() {
  const rows = [ui.row([ui.settings_form(["log_size"])])];
  rows.push(...editor.rows());
  rows.push(ui.row([ui.settings_form(["skip_open", "also_system"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function arrived(message: MessageView) {
  const name = message.author.display_name ?? message.author.name;
  editor.seen(message.author.id, name, message.author.avatar ?? "");
  const authorId = discord_id(message.author.id);
  if (authorId != null) {
    const id = authorId;
    if (Object.keys(currentNames).length < 2000) {
      currentNames[id] = name;
    }
  }
  if (message.author.own) return;
  if (host.boolean("skip_open") && message.room === openRoom()) return;
  if (currentCompiled == null) {
    const compiled: [Keyword, Matcher][] = [];
    for (const keyword of keywords()) {
      const pattern = keyword.pattern();
      if (pattern) compiled.push([keyword, pattern]);
    }
    if (compiled.length === 0) return;
    currentCompiled = compiled;
  }
  const match = currentCompiled.find(([keyword, pattern]) =>
    keyword.matchesWith(pattern, message.body, message.room, message.author.id, message.author.bot ?? false),
  );
  if (!match) return;
  const [hit] = match;
  if (is_dm(message.room) || stack.roomName(message.room) != null) {
    show(message, hit.find);
    return;
  }
  const room = message.room;
  waiting.push([message, hit.find]);
  const answer = host.ask(
    "rooms.get",
    {
      room,
    },
    `room:${room}`,
  );
  if (answer != null) {
    handleReply(`room:${room}`, answer);
  }
}

function show(message: MessageView, keyword: string) {
  const who = message.author.display_name ?? message.author.name;
  const roomName = stack.roomName(message.room);
  const place = is_dm(message.room) ? "a DM" : mapOr(roomName, "a channel", (name) => `#${name}`);
  const said = readable(message.body, currentNames);
  const body = ui.clip(replaceText(said, "\n", " "), 140);
  const text = `**${who}** in ${place} said \`${keyword}\`: ${body}`;
  let title;
  const name = filterValue(roomName, (item) => !is_dm(message.room));
  if (name != null) {
    title = `${who} (#${name})`;
  } else {
    title = who;
  }
  const shown = {
    avatar: message.author.avatar,
    title,
    line: body,
  };
  if (host.boolean("also_system")) {
    post("notify.send", {
      text: ui.clip(replaceText(text, ["*", "`"], ""), 300),
    });
  }
  const size = Math.trunc(Math.max(integerSetting(host, "log_size"), 0));
  if (size > 0) {
    const log = getStored(host, "log") ?? [];
    log.push(text);
    const over = Math.max(0, log.length - size);
    log.splice(0, over);
    putStored(host, "log", log);
  }
  const now = appNowMs();
  stack.push(now, shown, message.room, message.id, 3);
  stack.draw(now, KEEP_MS);
}

function handleReply(tag: string, answer: Answer) {
  const roomId = stripPrefix(tag, "room:");
  if (roomId == null) return;
  const room = roomId;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    const name = asString(getField(value, "name"));
    if (name != null) {
      stack.rememberRoom(room, name);
    }
  }
  for (const [message, keyword] of waiting.splice(0)) {
    if (message.room === room) show(message, keyword);
    else waiting.push([message, keyword]);
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (editor.handleResults(tag, answer)) {
      redraw = true;
    } else {
      handleReply(tag, answer);
    }
  }
  if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentOpen = event.room ?? "";
  } else if (event.kind === "message_create") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message != null) {
      arrived(message);
    }
  }
}

function handleInput(input: Input) {
  if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    if (id === "#opened") {
      editor.refresh(host);
      return page();
    }
    const change = editor.handleInput(id, value);
    if (change !== "None")
      if (change === "Redraw") {
        page();
      } else if (change === "Typed") {
        editor.save(host);
        currentCompiled = undefined;
      } else if (change === "Changed") {
        editor.save(host);
        currentCompiled = undefined;
        page();
      }
  } else if (input.kind === "widget") {
    const id = input.id;
    stack.open(id);
  } else if (input.kind === "dismissed") {
    stack.clear();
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

  /** The keyword as a pattern, built once per change of the list; none when it isn't one, which then matches nothing, as the original's. */
  pattern() {
    return success(new Pattern(this.find).caseInsensitive(this.ignore_case).build());
  }

  /** Whether `pattern`, this keyword's, matches `body` said in `room` by `author`, by the original's rules for its two lists. */
  matchesWith(pattern: Matcher, body: string, room: string, author: string, bot: boolean) {
    if (this.find.length === 0) return false;
    const [, server = "", channel = ""] = room.split(":");
    const nextAuthor = plain(author);
    const on = (ids: string[]) =>
      ids.some((id) => id === channel || id === nextAuthor || (id === server && server !== "@me"));
    const [white, black] = [on(this.whitelist), on(this.blacklist)] as const;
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

register({
  activate() {
    host.load(manifest);
    migrate(host, "keywords", "entries", (old: Json) =>
      andThen(fromRows(old), (entries) => success(entries)),
    );
    editor.load(host);
    page();
  },
  command() {
    const log = getStored(host, "log") ?? [];
    if (!log?.length)
      return {
        notice: {
          text: "Nothing has matched your keywords yet.",
        },
      };
    let text = "";
    for (const line of log.slice().reverse()) {
      const nextLine = `- ${line}\n`;
      if (text.length + nextLine.length > 1900) break;
      text += nextLine;
    }
    return {
      notice: {
        text: text.trimEnd(),
      },
    };
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
