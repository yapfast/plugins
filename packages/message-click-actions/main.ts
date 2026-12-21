import { register, type Answer, type Batch, type Event, type Json, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bool as asBoolean,
  as_str as asString,
  clamp,
  clone,
  equal,
  filter as filterValue,
  get as getField,
  has as hasField,
  is_alphanumeric as isAlphanumeric,
  is_ascii_digit as isAsciiDigit,
  is_some_and as matchesValue,
  joinText,
  lines,
  map as mapValue,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  trim_end_matches as trimEndMatches,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting, settingField, settingFlag, settingRows } from "../../kit/host";
import { MessageClick } from "../../kit/message";
import * as ui from "../../kit/ui";

export const MOST_EXTRA_EMOJI = 4;
export const REACT_GAP_MS = 300;
export const INTRO =
  'Yapfast already has keys for a message: Alt+Up steps onto one, then R replies, E edits, Delete deletes, C copies, F forwards, P pins, and Up in an empty message box edits your last. This adds the clicks. Bind a key for "Clear the message box" in Settings > Keybinds (BetterDiscord\'s Escape does it).';
export const SECTIONS = [
  ["Double-click", ["double_click_action", "double_click_others_action", "double_click_modifier"]],
  [
    "Click with keys held",
    [
      "single_click_action",
      "single_click_modifier",
      "single_click_others_action",
      "single_click_others_modifier",
      "click_timeout",
    ],
  ],
  ["More click actions", ["extra"]],
  [
    "React and quote",
    ["react_emoji", "add_additional_reacts", "additional_react_emojis", "quote_with_reply"],
  ],
  ["Where and feedback", ["disable_in_dms", "toasts"]],
];

/** The settings as the rules they stand for, in the order they win: the "More click actions" rows first, then the double-click settings, then the held-key click settings. */
export function rules(host: Host) {
  const out: Rule[] = [];
  for (const row of settingRows(host, "extra")) {
    if (!settingFlag(row, "on", true)) continue;
    const selectedAction = Action.parse(settingField(row, "action"));
    if (selectedAction != null) {
      const action = selectedAction;
      out.push(
        Object.assign(new Rule(), {
          clicks: settingField(row, "clicks") === "single" ? 1 : 2,
          keys: Keys.parse(settingField(row, "keys")),
          whose: Whose.parse(settingField(row, "whose")),
          action,
        }),
      );
    }
  }
  const both = (
    nextOut: Rule[],
    clicks: number,
    own: string,
    others: string,
    ownKeys: string,
    othersKeys: string,
  ) => {
    for (const item of [
      [own, ownKeys, "Own"],
      [others, othersKeys, "Others"],
    ]) {
      const action = item[0];
      const keys = item[1];
      const whose = item[2];
      const nextAction = Action.parse(host.string(action));
      if (nextAction != null) {
        nextOut.push(
          Object.assign(new Rule(), {
            clicks,
            keys: Keys.parse(host.string(keys)),
            whose,
            action: nextAction,
          }),
        );
      }
    }
  };
  both(
    out,
    2,
    "double_click_action",
    "double_click_others_action",
    "double_click_modifier",
    "double_click_modifier",
  );
  both(
    out,
    1,
    "single_click_action",
    "single_click_others_action",
    "single_click_modifier",
    "single_click_others_modifier",
  );
  return out;
}

/** What a click does: the first rule that fits. */
export function pick(nextRules: Rule[], click: MessageClick) {
  return nextRules.find((rule) => rule.fits(click))?.action;
}

/** A single click that a double-click rule with the same keys could be the start of: it waits for the second. */
export function waits(nextRules: Rule[], click: MessageClick) {
  return (
    click.clicks < 2 &&
    nextRules.some(
      (rule) => rule.clicks === 2 && equal(rule.keys, Keys.of(click)) && Whose.fits(rule.whose, click.own),
    )
  );
}

/** Whether `click` is the second of two plain clicks on one message with the same keys, `window` ms apart at most. */
export function secondOfTwo(
  last: [string, number, Keys] | undefined,
  click: MessageClick,
  now: number,
  window: number,
) {
  return matchesValue(last, (item) => {
    const message = item[0];
    const at = item[1];
    const keys = item[2];
    return message === click.message && equal(keys, Keys.of(click)) && Math.max(0, now - at) <= window;
  });
}

/** The id Discord knows a message by. */
export function bare(message: string) {
  return stripPrefix(message, "d:") ?? message;
}

/** `discord:<guild>:<channel>` as the web address Discord copies. */
export function link(room: string, message: string) {
  const rest = stripPrefix(room, "discord:");
  if (rest == null) return;
  const parts = splitOnce(rest, ":");
  if (parts == null) return;
  const [guild, channel] = parts;
  if (!guild?.length || !channel?.length) return;
  return `https://discord.com/channels/${guild}/${channel}/${bare(message)}`;
}

export function isDm(room: string) {
  return room.startsWith("discord:@me:");
}

/** An emoji as `messages.react` takes it: a character stays, `<:name:id>`, `<a:name:id>` and `:name:id` become `name:id`. */
export function emoji(text: string) {
  const nextText = text.trim();
  if (nextText.length === 0) return;
  const inner = trimEndMatches(trimStartMatches(nextText, "<"), ">");
  const nextInner = stripPrefix(inner, ":") ?? inner;
  const rest = stripPrefix(nextInner, "a:");
  const parts = splitOnce(rest?.includes(":") ? rest : nextInner, ":");
  if (parts != null) {
    const [name, id] = parts;
    if (
      (name?.length ?? 0) > 0 &&
      [...name].every((c) => isAlphanumeric(c) || c === "_" || c === "-") &&
      (id?.length ?? 0) > 0 &&
      [...id].every((c) => isAsciiDigit(c))
    )
      return `${name}:${id}`;
  }
  return nextText;
}

/** The emoji a React does, the first toggled and the rest added. */
export function reactions(primary: string, more: boolean, extra: string) {
  const nextExtra = more ? extra : "";
  const out: string[] = [];
  for (const one of [primary, ...nextExtra.split(/[\s,]/)]) {
    const nextOne = emoji(one);
    if (nextOne != null) {
      if (!out.includes(nextOne) && out.length <= MOST_EXTRA_EMOJI) {
        out.push(nextOne);
      }
    }
  }
  return out;
}

/** A message as a quote, each line led by `> `. */
export function quote(body: string) {
  return joinText(mapValue(lines(body), (line) => `> ${line}\n`));
}

/** `text` as it must be written after `draft`: a quote starts its own line. */
export function afterDraft(draft: string, text: string) {
  if (draft.length === 0 || draft.endsWith("\n")) return text;
  return `\n${text}`;
}

export class Keys {
  ctrl = false;
  shift = false;
  alt = false;
  meta = false;

  /** `"ctrl+shift"`, `"alt"`, `"none"`... */
  static parse(word: string) {
    const keys = new Keys();
    for (const part of word.split("+")) {
      const modifier = part.trim();
      if (modifier === "ctrl") {
        keys.ctrl = true;
      } else if (modifier === "shift") {
        keys.shift = true;
      } else if (modifier === "alt") {
        keys.alt = true;
      } else if (modifier === "meta") {
        keys.meta = true;
      }
    }
    return keys;
  }
  static of(click: MessageClick) {
    return Object.assign(new Keys(), {
      ctrl: click.ctrl,
      shift: click.shift,
      alt: click.alt,
      meta: click.meta,
    });
  }
}

export class Rule {
  clicks = 0;
  keys = new Keys();
  whose = "Any";
  action = "Reply";
  fits(click: MessageClick) {
    return (
      this.clicks === Math.min(click.clicks, 2) &&
      equal(this.keys, Keys.of(click)) &&
      Whose.fits(this.whose, click.own)
    );
  }
}

const currentHost = new Host();
let currentRoom = "";

type Job =
  | { variant: "Say"; data: [string, string] }
  | { variant: "Draft"; room: string; text: string }
  | { variant: "Get"; room: string; message: string; action: string; own: boolean };
const jobs: Record<string, Job> = Object.create(null);
let count = 0;

/** A click waiting to see whether a second follows: its id, room, click and action. */
let currentWaiting: [number, string, MessageClick, string] | undefined = undefined;

/** The message last double-clicked and when, so the single release after it is not a click of its own. */
let doubled: [string, number] | undefined = undefined;
let lastClick: [string, number, Keys] | undefined = undefined;

/** Reactions still to add, one every [`REACT_GAP_MS`]. */
const reacting: [string, string, string][] = [];

function page() {
  const rows = [];
  if (rules(currentHost).some((rule) => rule.action === "Delete")) {
    rows.push(
      ui.row([
        ui.toned(
          ui.icon_text(
            "trash",
            "A click is set to Delete: the message goes at once, with no question and no undo.",
          ),
          "warning",
        ),
      ]),
    );
  }
  rows.push(ui.row([ui.muted(INTRO)]));
  rows.push(...formSections(SECTIONS));
  ui.set_slot("settings.page", ui.tree(rows));
}

function getTag() {
  count += 1;
  return `job:${count}`;
}

function call(method: string, payload: Json, job: Job) {
  const tag = getTag();
  jobs[tag] = job;
  const answer = currentHost.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function say(words: string, icon: string) {
  if (currentHost.boolean("toasts")) {
    ui.toast_icon(words, icon);
  }
}

function copy(text: string, words: string) {
  call(
    "clipboard.write",
    {
      text,
    },
    {
      variant: "Say",
      data: [words, "copy"],
    },
  );
}

function handleReply(tag: string, answer: Answer) {
  const job = jobs[tag];
  if (!job) return;
  delete jobs[tag];
  if (job.variant === "Draft") {
    const draft = hasField(answer, "ok") && typeof answer.ok === "string" ? answer.ok : "";
    post("composer.insert", { room: job.room, text: afterDraft(draft, job.text) });
    return;
  }
  if (!hasField(answer, "ok")) return;
  if (job.variant === "Say") say(...job.data);
  else withMessage(job.room, job.message, job.action, job.own, answer.ok);
}

function getClick(event: Event) {
  const click = MessageClick.read(event.payload);
  if (click == null) return;
  const selectedRoom = filterValue(event.room, (room) => room.length !== 0);
  if (selectedRoom == null) return;
  const room = selectedRoom;
  if (currentHost.boolean("disable_in_dms") && isDm(room)) return;
  const nextRules = rules(currentHost);
  const now = event.at;
  const window = Math.trunc(Math.max(integerSetting(currentHost, "click_timeout"), 100)) + 200;
  if (click.double()) {
    currentWaiting = undefined;
    lastClick = undefined;
    doubled = [click.message, now];
    {
      const action = pick(nextRules, click);
      if (action != null) {
        run(room, click, action);
      }
    }
    return;
  }
  if (matchesValue(doubled, ([message, at]) => message === click.message && Math.max(0, now - at) < window))
    return;
  const second = secondOfTwo(lastClick, click, now, window);
  lastClick = !second ? [click.message, now, Keys.of(click)] : undefined;
  if (second) {
    const twice = Object.assign(clone(click), {
      clicks: 2,
    });
    {
      const action = pick(nextRules, twice);
      if (action != null) {
        currentWaiting = undefined;
        doubled = [click.message, now];
        run(room, twice, action);
        return;
      }
    }
    lastClick = [click.message, now, Keys.of(click)];
  }
  const action = pick(nextRules, click);
  if (action == null) return;
  if (waits(nextRules, click)) {
    count += 1;
    const id = count;
    currentWaiting = [id, room, click, action];
    post("timers.after", {
      tag: `click:${id}`,
      interval_ms: Math.trunc(clamp(integerSetting(currentHost, "click_timeout"), 100, 1000)),
    });
  } else {
    run(room, click, action);
  }
}

function run(room: string, click: MessageClick, action: string) {
  const message = asString(click.message);
  if (action === "Reply") {
    post("discord.start_reply", {
      room,
      message,
    });
  } else if (action === "Edit") {
    if (click.own) {
      post("discord.start_edit", {
        room,
        message,
      });
    }
  } else if (action === "EditReply") {
    const method = click.own ? "discord.start_edit" : "discord.start_reply";
    post(method, {
      room,
      message,
    });
  } else if (action === "React") {
    react(room, message);
  } else if (action === "Delete") {
    call(
      "messages.delete",
      {
        room,
        message,
      },
      {
        variant: "Say",
        data: ["Message deleted", "trash"],
      },
    );
  } else if (action === "CopyLink") {
    const nextLink = link(room, message);
    if (nextLink != null) {
      copy(nextLink, "Link copied");
    }
  } else if (action === "CopyId") {
    copy(bare(message), "Message ID copied");
  } else if (
    action === "Pin" ||
    action === "CopyText" ||
    action === "CopyRaw" ||
    action === "CopyUserId" ||
    action === "Quote"
  ) {
    const job: Job = { variant: "Get", room, message, action, own: click.own };
    call(
      "messages.get",
      {
        room,
        message,
      },
      job,
    );
  }
}

function react(room: string, message: string) {
  const list = reactions(
    currentHost.string("react_emoji"),
    currentHost.boolean("add_additional_reacts"),
    currentHost.string("additional_react_emojis"),
  );
  const [first, ...rest] = list;
  if (first == null) return;
  post("messages.react", {
    room,
    message,
    emoji: first,
  });
  const had = reacting.length === 0;
  for (const more of rest) {
    reacting.push([room, message, more]);
  }
  if (had && reacting.length !== 0) {
    post("timers.after", {
      tag: "react",
      interval_ms: REACT_GAP_MS,
    });
  }
}

/** The action that needed the message, now that it is here. */
function withMessage(room: string, message: string, action: string, Own: boolean, found: Json) {
  const text = (key: string) => asString(getField(found, key)) ?? "";
  if (action === "Pin") {
    const pinned = asBoolean(getField(found, "pinned")) ?? false;
    const [words, icon] = pinned ? ["Message unpinned", "pin-off"] : ["Message pinned", "pin"];
    call(
      "messages.pin",
      {
        room,
        message,
        pinned: !pinned,
      },
      {
        variant: "Say",
        data: [words, icon],
      },
    );
  } else if (action === "CopyText") {
    const body = text("body");
    if ((body?.length ?? 0) > 0) {
      copy(body, "Text copied");
    }
  } else if (action === "CopyRaw") {
    const raw = text("body_raw");
    const nextRaw = !raw?.length ? text("body") : raw;
    if ((nextRaw?.length ?? 0) > 0) {
      copy(nextRaw, "Raw text copied");
    }
  } else if (action === "CopyUserId") {
    const id = asString(getField(found, "author")?.id) ?? "";
    const nextId = id.slice(id.lastIndexOf(":") + 1);
    if ((nextId?.length ?? 0) > 0) {
      copy(nextId, "User ID copied");
    }
  } else if (action === "Quote") {
    const body = text("body");
    const quoted = quote(body);
    if (quoted.length === 0) return;
    if (currentHost.boolean("quote_with_reply")) {
      post("discord.start_reply", {
        room,
        message,
      });
    }
    call(
      "composer.get_draft",
      {
        room,
      },
      {
        variant: "Draft",
        room,
        text: quoted,
      },
    );
  }
}

function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  if (answers.touched()) {
    page();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  const kind = event.kind;
  if (kind === "message_click") {
    getClick(event);
  } else if (kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

function handleTimer(tag: string) {
  if (tag === "react") {
    const next = reacting.shift();
    if (next) {
      const [room, message, emoji] = next;
      post("messages.react", {
        room,
        message,
        emoji,
        add: true,
      });
    }
    if (reacting.length)
      post("timers.after", {
        tag: "react",
        interval_ms: REACT_GAP_MS,
      });
    return;
  }
  if (!currentWaiting || tag !== "click:" + currentWaiting[0]) return;
  const [, room, click, action] = currentWaiting;
  currentWaiting = undefined;
  run(room, click, action);
}

export class Action {
  /** `undefined` for "none" and for anything this build doesn't know. */
  static parse(word: string) {
    const actions: Record<string, string> = {
      reply: "Reply",
      edit: "Edit",
      edit_reply: "EditReply",
      react: "React",
      pin: "Pin",
      delete: "Delete",
      copy_text: "CopyText",
      copy_raw: "CopyRaw",
      copy_link: "CopyLink",
      copy_id: "CopyId",
      copy_user_id: "CopyUserId",
      quote: "Quote",
    };
    return Object.hasOwn(actions, word) ? actions[word] : undefined;
  }
}

export class Whose {
  static parse(word: string) {
    if (word === "own") return "Own";
    if (word === "others") return "Others";
    return "Any";
  }
  static fits(kind: string, own: boolean) {
    if (kind === "Any") return true;
    if (kind === "Own") return own;
    if (kind === "Others") return !own;
  }
}

register({
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
    page();
  },
  input(input: Input) {
    if (input.kind === "keybind" && input.action === "clear_draft" && currentRoom.length !== 0) {
      post("composer.set_draft", {
        room: currentRoom,
        body: "",
      });
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
