import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as messageLib from "../../kit/message";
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
export function rules(host) {
  let out = [];
  for (const item1 of h.items(hostLib.rows(host, "extra"))) {
    let row = item1;
    if (!hostLib.flag(row, "on", true)) {
      continue;
    }

    {
      let value2;
      let action;
      if (
        ((value2 = Action.parse(hostLib.field(row, "action"))), value2 != null) &&
        ((action = value2), true)
      ) {
        out = h.append(
          out,
          Object.assign(new Rule(), {
            clicks: (() => {
              if (h.equal(hostLib.field(row, "clicks"), "single")) {
                return 1;
              } else {
                return 2;
              }
            })(),
            keys: Keys.parse(hostLib.field(row, "keys")),
            whose: Whose.parse(hostLib.field(row, "whose")),
            action: action,
          }),
        );
      }
    }
  }
  let both = (out3, clicks, own, others, own_keys, others_keys) => {
    for (const item4 of h.items([
      [own, own_keys, "Own"],
      [others, others_keys, "Others"],
    ])) {
      let action = item4[0];
      let keys = item4[1];
      let whose = item4[2];
      {
        let action6 = Action.parse(host.string(action));
        if (action6 != null) {
          out3 = h.append(
            out3,
            Object.assign(new Rule(), {
              clicks: clicks,
              keys: Keys.parse(host.string(keys)),
              whose: whose,
              action: action6,
            }),
          );
        }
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
export function pick(rules7, click) {
  return h.map(
    h.find(h.iter(rules7), (rule) => rule.$fits(click)),
    (rule) => rule.action,
  );
}
export function waits(rules8, click) {
  return (
    click.clicks < 2 &&
    h.any(
      h.iter(rules8),
      (rule) =>
        h.equal(rule.clicks, 2) &&
        h.equal(rule.keys, Keys.of(click)) &&
        Whose.prototype.$fits.call(rule.whose, click.own),
    )
  );
}
export function second_of_two(last, click, now, window) {
  return h.is_some_and(last, (arg9) => {
    let message = arg9[0];
    let at = arg9[1];
    let keys = arg9[2];
    return (
      h.equal(message, click.message) && h.equal(keys, Keys.of(click)) && h.saturating_sub(now, at) <= window
    );
  });
}
export function bare(message) {
  return h.strip_prefix(message, "d:") ?? message;
}
export function link(room, message) {
  try {
    let rest = h.requireValue(h.strip_prefix(room, "discord:"));
    let value10 = h.requireValue(h.split_once(rest, ":"));
    let guild = value10[0];
    let channel = value10[1];
    if (h.is_empty(guild) || h.is_empty(channel)) {
      return undefined;
    }

    return `https://discord.com/channels/${guild}/${channel}/${bare(message)}`;
  } catch (error) {
    return h.propagate(error);
  }
}
export function is_dm(room) {
  return h.starts_with(room, "discord:@me:");
}
export function emoji(text) {
  let text11 = text.trim();
  if (h.is_empty(text11)) {
    return undefined;
  }

  let inner = h.trim_end_matches(h.trim_start_matches(text11, "<"), ">");
  let inner12 = h.strip_prefix(inner, ":") ?? inner;
  let inner13;
  {
    const value14 = h.strip_prefix(inner12, "a:");
    if (
      value14 != null &&
      (() => {
        let rest = value14;
        return h.contains(rest, ":");
      })()
    ) {
      let rest = value14;
      inner13 = rest;
    } else {
      inner13 = inner12;
    }
  }
  {
    let value15;
    let name;
    let id;
    if (
      ((value15 = h.split_once(inner13, ":")), value15 != null) &&
      ((name = value15[0]), true) &&
      ((id = value15[1]), true) &&
      !h.is_empty(name) &&
      h.all(h.chars(name), (c) => h.is_alphanumeric(c) || h.equal(c, "_") || h.equal(c, "-")) &&
      !h.is_empty(id) &&
      h.all(h.chars(id), (c) => h.is_ascii_digit(c))
    ) {
      return `${name}:${id}`;
    }
  }
  return text11;
}
export function reactions(primary, more, extra) {
  let extra16;
  if (more) {
    extra16 = extra;
  } else {
    extra16 = "";
  }

  let out = [];
  for (const item17 of h.items(
    h.chain(
      h.iter_once(primary),
      h.split(extra16, (c) => h.is_whitespace(c) || h.equal(c, ",")),
    ),
  )) {
    let one = item17;
    {
      let value18;
      let one19;
      if (
        ((value18 = emoji(one)), value18 != null) &&
        ((one19 = value18), true) &&
        !h.contains(out, one19) &&
        h.len(out) <= MOST_EXTRA_EMOJI
      ) {
        out = h.append(out, one19);
      }
    }
  }
  return out;
}
export function quote(body) {
  return h.joinText(h.map(h.lines(body), (line) => `> ${line}\n`));
}
export function after_draft(draft, text) {
  if (h.is_empty(draft) || h.ends_with(draft, "\n")) {
    return text;
  } else {
    return `\n${text}`;
  }
}
export class Keys {
  ctrl = false;
  shift = false;
  alt = false;
  meta = false;
  static parse(word) {
    let keys = new Keys();
    for (const item20 of h.items(h.split(word, "+"))) {
      let part = item20;
      {
        const value21 = part.trim();
        if (value21 === "ctrl") {
          keys.ctrl = true;
        } else if (value21 === "shift") {
          keys.shift = true;
        } else if (value21 === "alt") {
          keys.alt = true;
        } else if (value21 === "meta") {
          keys.meta = true;
        } else {
        }
      }
    }
    return keys;
  }
  static of(click) {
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
  $fits(click) {
    return (
      h.equal(this.clicks, Math.min(click.clicks, 2)) &&
      h.equal(this.keys, Keys.of(click)) &&
      Whose.prototype.$fits.call(this.whose, click.own)
    );
  }
}
export class MessageClickActions {
  host = new hostLib.Host();
  room = "";
  jobs = Object.create(null);
  count = 0;
  waiting = undefined;
  doubled = undefined;
  last_click = undefined;
  reacting = [];
  $page() {
    let rows = [];
    if (h.any(h.iter(rules(this.host)), (rule) => h.equal(rule.action, "Delete"))) {
      rows = h.append(
        rows,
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

    rows = h.append(rows, uiLib.row([uiLib.muted(INTRO)]));
    rows = h.extended(rows, formLib.sections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $tag() {
    this.count += 1;
    return `job:${this.count}`;
  }
  $call(method, payload, job) {
    let tag = this.$tag();
    h.insert(this.jobs, h.clone(tag), job);
    {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $say(words, icon) {
    if (this.host.boolean("toasts")) {
      uiLib.toast_icon(words, icon);
    }
  }
  $copy(text, words) {
    this.$call("clipboard.write", { text: text }, { variant: "Say", data: [words, "copy"] });
  }
  $reply(tag, answer) {
    let value23 = h.remove(this.jobs, tag);
    if (!(value23 != null)) {
      return;
    }
    let job = value23;
    {
      const value24 = [job, answer];
      if (value24[0]?.variant === "Say" && h.has(value24[1], "ok")) {
        let words = value24[0].data[0];
        let icon = value24[0].data[1];
        this.$say(words, icon);
      } else if (value24[0]?.variant === "Get" && h.has(value24[1], "ok")) {
        let room = value24[0].room;
        let message = value24[0].message;
        let action = value24[0].action;
        let own = value24[0].own;
        let found = value24[1].ok;
        this.$with_message(room, message, action, own, found);
      } else if (value24[0]?.variant === "Draft") {
        let room = value24[0].room;
        let text = value24[0].text;
        let answer25 = value24[1];
        {
          let draft26;
          {
            const value27 = answer25;
            if (h.has(value27, "ok") && typeof value27.ok === "string") {
              let draft = value27.ok;
              draft26 = draft;
            } else {
              draft26 = "";
            }
          }
          hostLib.post("composer.insert", { room: room, text: after_draft(draft26, text) });
        }
      } else {
      }
    }
  }
  $click(event) {
    let value28 = messageLib.MessageClick.read(event.payload);
    if (!(value28 != null)) {
      return;
    }
    let click = value28;
    let value29 = h.map(
      h.filter(event.room, (room) => !h.is_empty(room)),
      h.to_owned,
    );
    if (!(value29 != null)) {
      return;
    }
    let room = value29;
    if (this.host.boolean("disable_in_dms") && is_dm(room)) {
      return;
    }

    let rules30 = rules(this.host);
    let now = event.at;
    let window = h.integer(Math.max(hostLib.integer(this.host, "click_timeout"), 100)) + 200;
    if (click.$double()) {
      this.waiting = undefined;
      this.last_click = undefined;
      this.doubled = [h.clone(click.message), now];
      {
        let action = pick(rules30, click);
        if (action != null) {
          this.$run(room, click, action);
        }
      }
      return;
    }

    if (
      h.is_some_and(this.doubled, (arg32) => {
        let message = arg32[0];
        let at = arg32[1];
        return h.equal(message, click.message) && h.saturating_sub(now, at) < window;
      })
    ) {
      return;
    }

    let second = second_of_two(this.last_click, click, now, window);
    this.last_click = !second ? (() => [h.clone(click.message), now, Keys.of(click)])() : undefined;
    if (second) {
      let twice = Object.assign(h.clone(click), { clicks: 2 });
      {
        let action = pick(rules30, twice);
        if (action != null) {
          this.waiting = undefined;
          this.doubled = [h.clone(click.message), now];
          this.$run(room, twice, action);
          return;
        }
      }
      this.last_click = [h.clone(click.message), now, Keys.of(click)];
    }

    let value34 = pick(rules30, click);
    if (!(value34 != null)) {
      return;
    }
    let action = value34;
    if (waits(rules30, click)) {
      this.count += 1;
      let id = this.count;
      this.waiting = [id, room, click, action];
      h.timers_after(
        h.integer(h.clamp(hostLib.integer(this.host, "click_timeout"), 100, 1000)),
        `click:${id}`,
      );
    } else {
      this.$run(room, click, action);
    }
  }
  $run(room, click, action) {
    let message = h.as_str(click.message);
    {
      const value35 = action;
      if (value35 === "Reply") {
        hostLib.post("discord.start_reply", { room: room, message: message });
      } else if (value35 === "Edit") {
        if (click.own) {
          hostLib.post("discord.start_edit", { room: room, message: message });
        }
      } else if (value35 === "EditReply") {
        let method36;
        if (click.own) {
          method36 = "discord.start_edit";
        } else {
          method36 = "discord.start_reply";
        }

        hostLib.post(method36, { room: room, message: message });
      } else if (value35 === "React") {
        this.$react(room, message);
      } else if (value35 === "Delete") {
        this.$call(
          "messages.delete",
          { room: room, message: message },
          { variant: "Say", data: ["Message deleted", "trash"] },
        );
      } else if (value35 === "CopyLink") {
        let link38 = link(room, message);
        if (link38 != null) {
          this.$copy(link38, "Link copied");
        }
      } else if (value35 === "CopyId") {
        this.$copy(bare(message), "Message ID copied");
      } else if (
        value35 === "Pin" ||
        value35 === "CopyText" ||
        value35 === "CopyRaw" ||
        value35 === "CopyUserId" ||
        value35 === "Quote"
      ) {
        let job = { variant: "Get", ...{ room: room, message: message, action: action, own: click.own } };
        this.$call("messages.get", { room: room, message: message }, job);
      }
    }
  }
  $react(room, message) {
    let list = reactions(
      this.host.string("react_emoji"),
      this.host.boolean("add_additional_reacts"),
      this.host.string("additional_react_emojis"),
    );
    let list39 = h.iter(list);
    let value40 = list39.next();
    if (!(value40 != null)) {
      return;
    }
    let first = value40;
    hostLib.post("messages.react", { room: room, message: message, emoji: first });
    let had = h.is_empty(this.reacting);
    for (const item41 of h.items(list39)) {
      let more = item41;
      h.push_back(this.reacting, [room, message, more]);
    }
    if (had && !h.is_empty(this.reacting)) {
      h.timers_after(REACT_GAP_MS, "react");
    }
  }
  $with_message(room, message, action, _own, found) {
    let text = (key) => h.as_str(found[key]) ?? "";
    {
      const value42 = action;
      if (value42 === "Pin") {
        let pinned = h.as_bool(found?.["pinned"]) ?? false;
        let value43 = (() => {
          if (pinned) {
            return ["Message unpinned", "pin-off"];
          } else {
            return ["Message pinned", "pin"];
          }
        })();
        let words = value43[0];
        let icon = value43[1];
        this.$call(
          "messages.pin",
          { room: room, message: message, pinned: !pinned },
          { variant: "Say", data: [words, icon] },
        );
      } else if (value42 === "CopyText") {
        let body = text("body");
        if (!h.is_empty(body)) {
          this.$copy(body, "Text copied");
        }
      } else if (value42 === "CopyRaw") {
        let raw = text("body_raw");
        let raw44;
        if (h.is_empty(raw)) {
          raw44 = text("body");
        } else {
          raw44 = raw;
        }

        if (!h.is_empty(raw44)) {
          this.$copy(raw44, "Raw text copied");
        }
      } else if (value42 === "CopyUserId") {
        let id = h.as_str(found?.["author"]?.["id"]) ?? "";
        let id45 = h.rsplit(id, ":").next() ?? id;
        if (!h.is_empty(id45)) {
          this.$copy(id45, "User ID copied");
        }
      } else if (value42 === "Quote") {
        let body = text("body");
        let quoted = quote(body);
        if (h.is_empty(quoted)) {
          return;
        }

        if (this.host.boolean("quote_with_reply")) {
          hostLib.post("discord.start_reply", { room: room, message: message });
        }

        this.$call(
          "composer.get_draft",
          { room: room },
          { variant: "Draft", ...{ room: room, text: quoted } },
        );
      } else {
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$page();
    }

    for (const item46 of h.items(answers.replies)) {
      let tag = item46[0];
      let answer = item46[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      const value47 = h.as_str(event.kind);
      if (value47 === "message_click") {
        this.$click(event);
      } else if (value47 === "room_selected") {
        this.room = event.room ?? "";
      } else {
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "react")) {
      {
        let value48;
        let room;
        let message;
        let emoji49;
        if (
          ((value48 = h.pop_front(this.reacting)), value48 != null) &&
          ((room = value48[0]), true) &&
          ((message = value48[1]), true) &&
          ((emoji49 = value48[2]), true)
        ) {
          hostLib.post("messages.react", { room: room, message: message, emoji: emoji49, add: true });
        }
      }
      if (!h.is_empty(this.reacting)) {
        h.timers_after(REACT_GAP_MS, "react");
      }
    } else {
      let value50;
      let id;
      let value52;
      let room;
      let click;
      let action;
      if (
        ((value50 = h.and_then(h.strip_prefix(tag, "click:"), (id) => h.ok(h.parse(id)))), value50 != null) &&
        ((id = value50), true) &&
        h.is_some_and(this.waiting, (arg51) => {
          let waiting = arg51[0];
          return h.equal(waiting, id);
        }) &&
        ((value52 = h.take(this.waiting, (v) => (this.waiting = undefined))), value52 != null) &&
        ((room = value52[1]), true) &&
        ((click = value52[2]), true) &&
        ((action = value52[3]), true)
      ) {
        this.$run(room, click, action);
      }
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value53 = input;
    if (
      value53?.kind === "keybind" &&
      (() => {
        let action = value53.action;
        return h.equal(action, "clear_draft") && !h.is_empty(this.room);
      })()
    ) {
      let action = value53.action;

      hostLib.post("composer.set_draft", { room: this.room, body: "" });
    } else {
    }
  }
}
export class Action {
  static parse(word) {
    return (() => {
      const value54 = word;
      if (value54 === "reply") {
        return "Reply";
      } else if (value54 === "edit") {
        return "Edit";
      } else if (value54 === "edit_reply") {
        return "EditReply";
      } else if (value54 === "react") {
        return "React";
      } else if (value54 === "pin") {
        return "Pin";
      } else if (value54 === "delete") {
        return "Delete";
      } else if (value54 === "copy_text") {
        return "CopyText";
      } else if (value54 === "copy_raw") {
        return "CopyRaw";
      } else if (value54 === "copy_link") {
        return "CopyLink";
      } else if (value54 === "copy_id") {
        return "CopyId";
      } else if (value54 === "copy_user_id") {
        return "CopyUserId";
      } else if (value54 === "quote") {
        return "Quote";
      } else {
        return undefined;
      }
    })();
  }
}
export class Whose {
  static parse(word) {
    const value55 = word;
    if (value55 === "own") {
      return "Own";
    } else if (value55 === "others") {
      return "Others";
    } else {
      return "Any";
    }
  }
  $fits(own) {
    const value56 = this;
    if (value56 === "Any") {
      return true;
    } else if (value56 === "Own") {
      return own;
    } else if (value56 === "Others") {
      return !own;
    }
  }
}
const plugin = new MessageClickActions();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
