import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting, post, settingField, settingFlag, settingRows } from "../../kit/host";
import { MessageClick } from "../../kit/message";
import * as uiLib from "../../kit/ui";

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
  let out = [];
  for (const row of settingRows(host, "extra")) {
    if (!settingFlag(row, "on", true)) continue;
    const parseResult = Action.parse(settingField(row, "action"));
    if (parseResult != null) {
      const action = parseResult;
      out = h.append(
        out,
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
export function pick(nextRules: Rule[], click: any) {
  return h.map(
    nextRules.find((rule) => rule.fits(click)),
    (rule) => rule.action,
  );
}

/** A single click that a double-click rule with the same keys could be the start of: it waits for the second. */
export function waits(nextRules: Rule[], click: any) {
  return (
    click.clicks < 2 &&
    nextRules.some(
      (rule) => rule.clicks === 2 && h.equal(rule.keys, Keys.of(click)) && Whose.fits(rule.whose, click.own),
    )
  );
}

/** Whether `click` is the second of two plain clicks on one message with the same keys, `window` ms apart at most. */
export function secondOfTwo(
  last: [string, number, Keys] | undefined,
  click: any,
  now: number,
  window: number,
) {
  return h.is_some_and(last, (item) => {
    const message = item[0];
    const at = item[1];
    const keys = item[2];
    return message === click.message && h.equal(keys, Keys.of(click)) && h.saturating_sub(now, at) <= window;
  });
}

/** The id Discord knows a message by. */
export function bare(message: string) {
  return h.strip_prefix(message, "d:") ?? message;
}

/** `discord:<guild>:<channel>` as the web address Discord copies. */
export function link(room: string, message: string) {
  try {
    const rest = h.requireValue(h.strip_prefix(room, "discord:"));
    const requireValueResult = h.requireValue(h.split_once(rest, ":"));
    const [guild, channel] = requireValueResult;
    if (h.is_empty(guild) || h.is_empty(channel)) return;
    return `https://discord.com/channels/${guild}/${channel}/${bare(message)}`;
  } catch (error) {
    return h.propagate(error);
  }
}

export function isDm(room: string) {
  return room.startsWith("discord:@me:");
}

/** An emoji as `messages.react` takes it: a character stays, `<:name:id>`, `<a:name:id>` and `:name:id` become `name:id`. */
export function emoji(text: string) {
  const nextText = text.trim();
  if (nextText.length === 0) return;
  const inner = h.trim_end_matches(h.trim_start_matches(nextText, "<"), ">");
  const nextInner = h.strip_prefix(inner, ":") ?? inner;
  let inner13;
  const rest = h.strip_prefix(nextInner, "a:");
  if (rest != null && h.contains(rest, ":")) {
    inner13 = rest;
  } else {
    inner13 = nextInner;
  }
  const splitOnceResult = h.split_once(inner13, ":");
  if (splitOnceResult != null) {
    const [name, id] = splitOnceResult;
    if (
      !h.is_empty(name) &&
      h.all(h.chars(name), (c) => h.is_alphanumeric(c) || c === "_" || c === "-") &&
      !h.is_empty(id) &&
      h.all(h.chars(id), (c) => h.is_ascii_digit(c))
    )
      return `${name}:${id}`;
  }
  return nextText;
}

/** The emoji a React does, the first toggled and the rest added. */
export function reactions(primary: string, more: boolean, extra: string) {
  const nextExtra = more ? extra : "";
  let out = [];
  for (const one of h.items(
    h.chain(
      h.iter_once(primary),
      h.split(nextExtra, (c: string) => h.is_whitespace(c) || c === ","),
    ),
  )) {
    const nextOne = emoji(one);
    if (nextOne != null) {
      if (!h.contains(out, nextOne) && out.length <= MOST_EXTRA_EMOJI) {
        out.push(nextOne);
      }
    }
  }
  return out;
}

/** A message as a quote, each line led by `> `. */
export function quote(body: string) {
  return h.joinText(h.map(h.lines(body), (line) => `> ${line}\n`));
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
    for (const part of h.items(h.split(word, "+"))) {
      const trimResult = part.trim();
      if (trimResult === "ctrl") {
        keys.ctrl = true;
      } else if (trimResult === "shift") {
        keys.shift = true;
      } else if (trimResult === "alt") {
        keys.alt = true;
      } else if (trimResult === "meta") {
        keys.meta = true;
      }
    }
    return keys;
  }

  static of(click: any) {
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

  fits(click: any) {
    return (
      this.clicks === Math.min(click.clicks, 2) &&
      h.equal(this.keys, Keys.of(click)) &&
      Whose.fits(this.whose, click.own)
    );
  }
}

export class MessageClickActions {
  host = new Host();
  room = "";
  jobs: Record<string, any> = Object.create(null);
  count = 0;

  /** A click waiting to see whether a second follows: its id, room, click and action. */
  waiting: [number, string, any, string] | undefined = undefined;

  /** The message last double-clicked and when, so the single release after it is not a click of its own. */
  doubled: [string, number] | undefined = undefined;
  last_click: [string, number, Keys] | undefined = undefined;

  /** Reactions still to add, one every [`REACT_GAP_MS`]. */
  reacting: [string, string, string][] = [];

  page() {
    let rows = [];
    if (h.any(h.iter(rules(this.host)), (rule) => rule.action === "Delete")) {
      rows.push(
        uiLib.row([
          uiLib.toned(
            uiLib.icon_text(
              "trash",
              "A click is set to Delete: the message goes at once, with no question and no undo.",
            ),
            "warning",
          ),
        ]),
      );
    }
    rows.push(uiLib.row([uiLib.muted(INTRO)]));
    rows = h.extended(rows, formSections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  tag() {
    this.count += 1;
    return `job:${this.count}`;
  }

  call(method: string, payload: Json, job: any) {
    const tag = this.tag();
    h.insert(this.jobs, tag, job);
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  say(words: string, icon: string) {
    if (this.host.boolean("toasts")) {
      uiLib.toast_icon(words, icon);
    }
  }

  copy(text: string, words: string) {
    this.call(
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

  handleReply(tag: string, answer: Answer) {
    const removeResult = h.remove(this.jobs, tag);
    if (removeResult == null) return;
    const job = removeResult;
    const entry = [job, answer] as const;
    if (entry[0]?.variant === "Say" && h.has(entry[1], "ok")) {
      const words = entry[0].data[0];
      const icon = entry[0].data[1];
      this.say(words, icon);
    } else if (entry[0]?.variant === "Get" && h.has(entry[1], "ok")) {
      const room = entry[0].room;
      const message = entry[0].message;
      const action = entry[0].action;
      const own = entry[0].own;
      const found = entry[1].ok;
      this.withMessage(room, message, action, own, found);
    } else if (entry[0]?.variant === "Draft") {
      const room = entry[0].room;
      const text = entry[0].text;
      const nextAnswer = entry[1];
      let nextDraft;
      if (h.has(nextAnswer, "ok") && typeof nextAnswer.ok === "string") {
        const draft = nextAnswer.ok;
        nextDraft = draft;
      } else {
        nextDraft = "";
      }
      post("composer.insert", {
        room,
        text: afterDraft(nextDraft, text),
      });
    }
  }

  click(event: Event) {
    const readResult = MessageClick.read(event.payload);
    if (readResult == null) return;
    const click = readResult;
    const filterResult = h.filter(event.room, (room) => room.length !== 0);
    if (filterResult == null) return;
    const room = filterResult;
    if (this.host.boolean("disable_in_dms") && isDm(room)) return;
    const nextRules = rules(this.host);
    const now = event.at;
    const window = Math.trunc(Math.max(integerSetting(this.host, "click_timeout"), 100)) + 200;
    if (click.double()) {
      this.waiting = undefined;
      this.last_click = undefined;
      this.doubled = [h.clone(click.message), now];
      {
        const action = pick(nextRules, click);
        if (action != null) {
          this.run(room, click, action);
        }
      }
      return;
    }
    if (
      h.is_some_and(this.doubled, (item) => {
        const [message, at] = item;
        return message === click.message && h.saturating_sub(now, at) < window;
      })
    )
      return;
    const second = secondOfTwo(this.last_click, click, now, window);
    this.last_click = !second ? [h.clone(click.message), now, Keys.of(click)] : undefined;
    if (second) {
      const twice = Object.assign(h.clone(click), {
        clicks: 2,
      });
      {
        const action = pick(nextRules, twice);
        if (action != null) {
          this.waiting = undefined;
          this.doubled = [h.clone(click.message), now];
          this.run(room, twice, action);
          return;
        }
      }
      this.last_click = [h.clone(click.message), now, Keys.of(click)];
    }
    const pickResult = pick(nextRules, click);
    if (pickResult == null) return;
    const action = pickResult;
    if (waits(nextRules, click)) {
      this.count += 1;
      const id = this.count;
      this.waiting = [id, room, click, action];
      h.timers_after(
        Math.trunc(h.clamp(integerSetting(this.host, "click_timeout"), 100, 1000)),
        `click:${id}`,
      );
    } else {
      this.run(room, click, action);
    }
  }

  run(room: string, click: any, action: string) {
    const message = h.as_str(click.message);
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
      this.react(room, message);
    } else if (action === "Delete") {
      this.call(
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
        this.copy(nextLink, "Link copied");
      }
    } else if (action === "CopyId") {
      this.copy(bare(message), "Message ID copied");
    } else if (
      action === "Pin" ||
      action === "CopyText" ||
      action === "CopyRaw" ||
      action === "CopyUserId" ||
      action === "Quote"
    ) {
      const job = {
        variant: "Get",
        ...{
          room,
          message,
          action,
          own: click.own,
        },
      };
      this.call(
        "messages.get",
        {
          room,
          message,
        },
        job,
      );
    }
  }

  react(room: string, message: string) {
    const list = reactions(
      this.host.string("react_emoji"),
      this.host.boolean("add_additional_reacts"),
      this.host.string("additional_react_emojis"),
    );
    const nextList = h.iter(list);
    const nextResult = nextList.next();
    if (nextResult == null) return;
    const first = nextResult;
    post("messages.react", {
      room,
      message,
      emoji: first,
    });
    const had = this.reacting.length === 0;
    for (const more of h.items(nextList)) {
      h.push_back(this.reacting, [room, message, more]);
    }
    if (had && this.reacting.length !== 0) {
      h.timers_after(REACT_GAP_MS, "react");
    }
  }

  /** The action that needed the message, now that it is here. */
  withMessage(room: string, message: string, action: string, Own: boolean, found: Json) {
    const text = (key: string) => h.as_str(h.get(found, key)) ?? "";
    if (action === "Pin") {
      const pinned = h.as_bool(h.get(found, "pinned")) ?? false;
      const entry = pinned ? ["Message unpinned", "pin-off"] : ["Message pinned", "pin"];
      const [words, icon] = entry;
      this.call(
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
      if (!h.is_empty(body)) {
        this.copy(body, "Text copied");
      }
    } else if (action === "CopyRaw") {
      const raw = text("body_raw");
      const nextRaw = h.is_empty(raw) ? text("body") : raw;
      if (!h.is_empty(nextRaw)) {
        this.copy(nextRaw, "Raw text copied");
      }
    } else if (action === "CopyUserId") {
      const id = h.as_str(h.get(found, "author")?.id) ?? "";
      const nextId = h.rsplit(id, ":").next() ?? id;
      if (!h.is_empty(nextId)) {
        this.copy(nextId, "User ID copied");
      }
    } else if (action === "Quote") {
      const body = text("body");
      const quoted = quote(body);
      if (quoted.length === 0) return;
      if (this.host.boolean("quote_with_reply")) {
        post("discord.start_reply", {
          room,
          message,
        });
      }
      this.call(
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

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.page();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "message_click") {
      this.click(event);
    } else if (kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleTimer(tag: string) {
    if (tag === "react") {
      const popFrontResult = h.pop_front(this.reacting);
      if (popFrontResult != null) {
        const room = popFrontResult[0];
        const message = popFrontResult[1];
        const nextEmoji = popFrontResult[2];
        post("messages.react", {
          room,
          message,
          emoji: nextEmoji,
          add: true,
        });
      }
      if (this.reacting.length !== 0) {
        h.timers_after(REACT_GAP_MS, "react");
      }
    } else {
      const andThenResult = h.and_then(h.strip_prefix(tag, "click:"), (id) => h.ok(h.parse(id)));
      let entry;
      let room;
      let click;
      let action;
      if (andThenResult != null) {
        const id = andThenResult;
        if (
          h.is_some_and(this.waiting, (item) => {
            const waiting = item[0];
            return waiting === id;
          }) &&
          ((entry = h.take(this.waiting, (v) => (this.waiting = undefined))), entry != null) &&
          ((room = entry[1]), true) &&
          ((click = entry[2]), true) &&
          ((action = entry[3]), true)
        ) {
          this.run(room, click, action);
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "keybind" && input.action === "clear_draft" && this.room.length !== 0) {
      post("composer.set_draft", {
        room: this.room,
        body: "",
      });
    }
  }
}

export class Action {
  /** `undefined` for "none" and for anything this build doesn't know. */
  static parse(word: string) {
    return (() => {
      if (word === "reply") return "Reply";
      if (word === "edit") return "Edit";
      if (word === "edit_reply") return "EditReply";
      if (word === "react") return "React";
      if (word === "pin") return "Pin";
      if (word === "delete") return "Delete";
      if (word === "copy_text") return "CopyText";
      if (word === "copy_raw") return "CopyRaw";
      if (word === "copy_link") return "CopyLink";
      if (word === "copy_id") return "CopyId";
      if (word === "copy_user_id") return "CopyUserId";
      if (word === "quote") return "Quote";
    })();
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

const plugin = new MessageClickActions();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
