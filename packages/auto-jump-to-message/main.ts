import {
  post,
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_bool as asBoolean,
  as_i64 as asInteger,
  as_str as asString,
  error as failure,
  get as getField,
  has as hasField,
  is_err as isErr,
  is_string as isString,
  iter as sequence,
  message as messageFromEvent,
  position as findPosition,
  remove,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { Picker, SERVERS_TAG } from "../../kit/scope";
import { Lookup, nameIn, readable } from "./tags";
import { discord_id as discordId, is_dm as isDm, room_parts as roomParts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KEPT = 64;

/** Whether a message is offered, and why not when it isn't. */
export function offered(
  message: MessageView,
  rules: Rules,
  now: Now,
  muted: Muted,
  last: number | undefined,
) {
  if (message.author.own) return failure("your own");
  if (rules.skip_bots && (message.author.bot || message.webhook)) return failure("a bot");
  const dm = isDm(message.room);
  if (rules.which !== "all" && !(dm || message.mentions_me)) return failure("nothing you'd be told about");
  if (!now.focused && !rules.when_away) return failure("Yapfast's own notification covers it");
  if (now.open === message.room) return failure("already open");
  if (rules.skip_muted && muted.holds(message.room)) return failure("muted");
  if (last != null) {
    if (Math.max(0, now.at - last) < rules.quiet_secs * 1000) return failure("offered a moment ago");
  }
}

/** The offer's words: who, where, and what they said when asked. */
export function words(message: MessageView, place: string, preview: boolean, names: Lookup) {
  const name = (message.author.display_name || undefined) ?? message.author.name;
  const who = place.length === 0 ? name : `${name} in ${place}`;
  const said = readable(message.body, names).trim().replace(/\s+/gu, " ");
  if (preview && said.length !== 0) return `${who}: ${ui.clip(said, 140)}`;
  return `New message from ${who}.`;
}

export type Rules = {
  /** `notify`: mentions of you and DMs; `all`: every message. */ which: string /** Also offer while Yapfast isn't in front (its own notification covers that). */;
  when_away: boolean;
  skip_muted: boolean;
  skip_bots: boolean /** Seconds one conversation stays quiet after an offer. */;
  quiet_secs: number;
};

export type Now = {
  focused: boolean /** The conversation on screen. */;
  open: string;
  at: number;
};

export class Muted {
  servers: string[] = [];
  channels: string[] = [];
  static of(answer: Json) {
    const muted = new Muted();
    for (const server of asArray(answer) ?? []) {
      const id = asString(server?.id);
      if (id == null) continue;
      if (server?.muted === true) {
        muted.servers.push(id);
      }
      for (const channel of (asArray(server?.muted_channels) ?? [])
        .map(asString)
        .filter((value) => value != null)) {
        muted.channels.push(channel);
      }
    }
    return muted;
  }
  holds(room: string) {
    const parts = roomParts(room);
    if (parts == null) return false;
    const [server, channel] = parts;
    return this.servers.some((muted) => muted === server) || this.channels.some((muted) => muted === channel);
  }
}

const host = new Host();
const picker = Picker.defaults();
let focused = false;
let open = "";
let currentMuted = new Muted();
/** Each offer by its id: the room and message a click goes to. */
const offers: [string, string, string][] = [];
/** When each conversation was last offered. */
const currentLast: Record<string, number> = Object.create(null);
let next = 0;
/** Names by bare id, from the authors seen and `people.get`, to read a mention. */
const currentNames: Record<string, string> = Object.create(null);
/** Minutes the local clock is east of UTC, for a date in a message. */
let offset = 0;

function readRules(): Rules {
  return {
    which: host.string("which"),
    when_away: host.boolean("when_away"),
    skip_muted: host.boolean("muted"),
    skip_bots: host.boolean("bots"),
    quiet_secs: Math.trunc(Math.max(integerSetting(host, "quiet"), 0)),
  };
}

function askMuted() {
  const answer = host.ask("servers.list", {}, SERVERS_TAG);
  if (answer != null) {
    servers(answer);
  }
}

function servers(answer: Answer) {
  if (answer !== "unsupported" && "ok" in answer) {
    const list = answer.ok;
    currentMuted = Muted.of(list);
  }
  picker.serversAnswered(answer);
}

function locale(answer: Answer) {
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
  }
}

function findPlace(room: string) {
  if (isDm(room)) return "";
  const reply = host.ask(
    "rooms.get",
    {
      room,
    },
    "room",
  );
  if (reply != null && hasField(reply, "ok") && isString(getField(reply.ok, "name"))) {
    const found = reply.ok;
    return `#${asString(getField(found, "name")) ?? ""}`;
  } else {
    return "";
  }
}

function onOffer(message: MessageView) {
  const now: Now = {
    focused,
    open,
    at: message.at > 0 ? message.at : appNowMs(),
  };
  if (!picker.scope.covers(message.room)) return;
  if (isErr(offered(message, readRules(), now, currentMuted, getField(currentLast, message.room)))) return;
  currentLast[message.room] = now.at;
  next += 1;
  const id = `jump-${next}`;
  const place = findPlace(message.room);
  const author = discordId(message.author.id) ?? message.author.id;
  const shownAs = (message.author.display_name || undefined) ?? message.author.name;
  if (!!author?.length && Object.keys(currentNames).length < 4000) {
    currentNames[author] = shownAs;
  }
  const preview = host.boolean("preview");
  const lookup = new Lookup(host, currentNames, roomParts(message.room)?.[0], offset);
  const text = words(message, place, preview, lookup);
  ui.toast_full(text, "message", message.room, id);
  offers.push([id, message.room, message.id]);
  if (offers.length > KEPT) {
    remove(offers, 0);
  }
}
/** The person clicked an offer: Yapfast has opened its conversation, and the click lets this plugin show the message. */
function clicked(id: string) {
  const index = findPosition(sequence(offers), (item) => {
    const offer = item[0];
    return offer === id;
  });
  if (index == null) return;
  const removed = offers.splice(index, 1)[0];
  const room = removed[1];
  const message = removed[2];
  open = room;
  if (host.boolean("jump") && !!message?.length) {
    post("messages.jump_to", {
      room,
      message,
    });
  }
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "While you're in Yapfast, a new message you'd be told about in another conversation puts up a toast; one click on it opens the conversation and shows the message. Yapfast itself sends the desktop notification when you're away (Settings > Notifications). A plugin can open a conversation only right after you did something for it, so it can't jump there by itself.",
      ),
    ]),
  ];
  rows.push(
    ...ui.group("Which messages", [
      ui.row([ui.settings_form(["which", "muted", "bots", "quiet", "when_away"])]),
    ]),
  );
  rows.push(...ui.group("The offer", [ui.row([ui.settings_form(["preview", "jump"])])]));
  rows.push(...picker.rows("Offer messages from"));
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  picker.refresh(host);
  page();
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    if (tag === "locale") {
      locale(answer);
    } else {
      const id = stripPrefix(tag, "person:");
      if (id != null) {
        if (answer !== "unsupported" && "ok" in answer) {
          const found = answer.ok;
          const name = nameIn(found);
          if (name != null) {
            currentNames[id] = name;
          }
        }
      } else if (tag === SERVERS_TAG) {
        servers(answer);
        page();
      }
    }
  }
  if (answers.touched()) {
    page();
  }
}

function handleTimer(tag: string) {
  if (tag === "mutes") {
    askMuted();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "message_create") {
    const message = messageFromEvent(event);
    if (message != null) {
      onOffer(message);
    }
  } else if (event.kind === "room_selected") {
    open = event.room ?? "";
  } else {
    const kind = event.kind;
    if (kind === "app_focus") {
      focused = asBoolean(getField(event.payload, "focused")) ?? true;
    } else if (kind === "server_join" || kind === "server_remove") {
      askMuted();
    }
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    picker.load(host);
    focused = true;
    askMuted();
    const answer = host.ask("app.locale", {}, "locale");
    if (answer != null) {
      locale(answer);
    }
    post("timers.every", {
      interval_ms: 300_000,
      tag: "mutes",
    });
    refreshPage();
  },
  input(input: Input) {
    if (input.kind === "clicked") {
      const id = input.id;
      clicked(id);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const { id, value } = input;
      if (id === "#opened") {
        refreshPage();
      } else if (picker.handleInput(host, id, value) || picker.takeRedraw()) {
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
