import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_deref as asDeref,
  as_str as asString,
  as_u64 as asUnsigned,
  clone,
  contains_key as containsKey,
  decimal,
  discord_person_id as discordPersonId,
  discord_room_parts as discordRoomParts,
  discord_server_id as discordServerId,
  filter as filterValue,
  get as getField,
  has as hasField,
  insert,
  integer,
  is_some_and as matchesValue,
  items,
  map as mapValue,
  retain,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
  timers_after as timersAfter,
} from "../../kit/helpers";
import { Host, appNowMs, numericSetting } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as ui from "../../kit/ui";
import {
  go_live as goLive,
  join,
  set_camera as setCamera,
  set_deafened as setDeafened,
  set_muted as setMuted,
} from "../../kit/voice";

export const SLOT = "account.panel";
export const AFTER_MS = 400;
export const AFTER_TRIES = 30;
export const NO_LIMIT = 99;

export function bare(id: string) {
  return discordServerId(id);
}

/** The original's `matchesOperation`: `more` is the channel having more people than the amount. */
export function compares(op: string, people: number, amount: number) {
  if (op === "equal") return people === amount;
  if (op === "less") return people < amount;
  return people > amount;
}

/** The original's `matchesStateFilters`: every state switched on is the person's. */
export function stateMatches(who: Who, rules: Rules) {
  return !(
    (rules.mute && !who.muted) ||
    (rules.deafen && !who.deafened) ||
    (rules.video && !who.video) ||
    (rules.stream && !who.streaming)
  );
}

export function hasStateFilters(rules: Rules) {
  return rules.mute || rules.deafen || rules.video || rules.stream;
}

/** Whether a channel passes the user count and the state filters (`matchesChannelFilters`). */
export function passes(channel: Channel, rules: Rules) {
  const limit = channel.user_limit ?? NO_LIMIT;
  if (
    !compares(rules.spaces_op, Math.max(0, limit - channel.people.length), rules.spaces) ||
    !compares(rules.op, channel.people.length, rules.amount) ||
    !compares(rules.limit_op, limit, rules.limit)
  )
    return false;
  if (rules.avoid_stages && channel.stage) return false;
  if (!hasStateFilters(rules)) return true;
  const any = channel.people.some((who) => stateMatches(who, rules));
  return !(rules.include && !any) && !(rules.avoid && any);
}

export function inScope(server: string, rules: Rules) {
  const mode = rules.mode;
  if (mode === "only") return rules.servers.some((s) => bare(s) === server);
  if (mode === "except") return !rules.servers.some((s) => bare(s) === server);
  return true;
}

/** The channels of `rooms` (what `rooms.list` answers) a join may pick, before the AFK test. */
export function candidates(rooms: Json[], rules: Rules, current: string | undefined): Channel[] {
  return rooms
    .map((r) => {
      const room = asString(getField(r, "room")) ?? asString(getField(r, "id"));
      if (room == null) return;
      const result = discordRoomParts(room);
      if (result == null) return;
      const [server, channel] = result;
      if (
        server === "@me" ||
        (asBoolean(getField(r, "dm")) ?? false) ||
        (asBoolean(getField(r, "group")) ?? false)
      )
        return;
      const people = (asArray(getField(r, "voice")) ?? [])
        .map((p) => {
          const identifier = asString(p?.id);
          if (identifier == null) return;
          return Object.assign(new Who(), {
            id: identifier,
            own: asBoolean(p?.own) ?? false,
            muted: asBoolean(p?.muted) ?? false,
            deafened: asBoolean(p?.deafened) ?? false,
            streaming: asBoolean(p?.streaming) ?? false,
            video: asBoolean(p?.video) ?? false,
          });
        })
        .filter((value) => value != null);
      if (people.length === 0 || people.some((p) => p.own) || current === room) return;
      return Object.assign(new Channel(), {
        room,
        server,
        channel,
        people,
        user_limit: filterValue(
          mapValue(asUnsigned(getField(r, "user_limit")), (n) => integer(n)),
          (n) => n > 0,
        ),
        stage: asString(getField(r, "kind")) === "stage",
      });
    })
    .filter((value) => value != null)
    .filter((c) => inScope(c.server, rules))
    .filter((c) => passes(c, rules));
}

/** The pool a random pick is made from: channels with friends first, when that is wanted and there are some. */
export function pool(found: Channel[], rules: Rules, friends: string[]) {
  if (rules.friends_first) {
    const with_ = found.filter((c) => c.people.some((p) => friends.some((f) => f === discordPersonId(p.id))));
    if (with_.length !== 0) return with_;
  }
  return [...found];
}

export class Who {
  id = "";
  own = false;
  muted = false;
  deafened = false;
  streaming = false;
  video = false;
}

export class Channel {
  room = "";

  /** The server's bare id and the channel's. */
  server = "";
  channel = "";
  people: Who[] = [];

  /** Its user limit (host-r20); none when it has none, or the host sends none. */
  user_limit: number | undefined = undefined;

  /** A stage channel (host-r20 `kind`). */
  stage = false;
}

export class Rules {
  mode = "";
  servers: string[] = [];
  op = "";
  amount = 0;
  friends_first = false;
  avoid_afk = false;
  video = false;
  stream = false;
  mute = false;
  deafen = false;
  include = false;
  avoid = false;

  /** Spaces left (the limit less the people in it) and the channel's own limit, each with its comparison. */
  spaces_op = "";
  spaces = 0;
  limit_op = "";
  limit = 0;
  avoid_stages = false;
}
const host = new Host();
let currentFriends: string[] = [];

/** The account's servers: (bare id, name). */
let currentServers: [string, string][] = [];

/** A server's AFK channel (bare id), once asked; `undefined` for none. */
const currentAfk: Record<string, string | undefined> = Object.create(null);

/** A search waiting for AFK channels: what it found, and the servers still to answer. */
let waiting: [Channel[], string[]] | undefined = undefined;

/** A joined channel's follow-ups, and how many times they were looked for. */
let after: [string, number] | undefined = undefined;

/** How many others were in the call this account is in, to tell when it emptied. */
let currentOthers = 0;
let seed = 0;

function readRules() {
  let servers: string[];
  const list = host.setting("servers");
  if (list != null && Array.isArray(list)) {
    servers = list.map((v) => asString(v)).filter((value) => value != null);
  } else {
    servers = [];
  }
  return Object.assign(new Rules(), {
    mode: host.string("servers_mode"),
    servers,
    op: host.string("user_amount_operation"),
    amount: Math.trunc(Math.max(numericSetting(host, "user_amount"), 0.0)),
    friends_first: host.boolean("prioritize_friends"),
    avoid_afk: host.boolean("avoid_afk"),
    video: host.boolean("video"),
    stream: host.boolean("stream"),
    mute: host.boolean("mute"),
    deafen: host.boolean("deafen"),
    include: host.boolean("include_states"),
    avoid: host.boolean("avoid_states"),
    spaces_op: host.string("spaces_left_operation"),
    spaces: Math.trunc(Math.max(numericSetting(host, "spaces_left"), 0.0)),
    limit_op: host.string("vc_limit_operation"),
    limit: Math.trunc(Math.max(numericSetting(host, "vc_limit"), 0.0)),
    avoid_stages: host.boolean("avoid_stages"),
  });
}

function withRandom(below: number) {
  if (seed === 0) {
    seed = appNowMs() | 1;
  }
  seed ^= seed << 13;
  seed ^= seed >> 7;
  seed ^= seed << 17;
  return Math.trunc((seed >>> 0) % Math.trunc(Math.max(below, 1)));
}

function panel() {
  ui.set_slot(
    SLOT,
    ui.tree([
      ui.row([
        ui.at_end(ui.icon_button("random", "shuffle", "Random Voice")),
        ui.at_end(ui.icon_button("filters", "settings", "Random Voice filters")),
      ]),
    ]),
  );
}

/** The button: look for a channel and join it. */
function joinRandom() {
  const rules = readRules();
  let current;
  const reply = Request.create("voice.state", {}).call();
  if (hasField(reply, "ok") && reply.ok != null) {
    const v = reply.ok;
    current = asString(getField(v, "room"));
  } else {
    current = undefined;
  }
  let nextRooms: Json[];
  const nextReply = Request.create("rooms.list", {
    limit: 2000,
  }).call();
  if (hasField(nextReply, "ok") && Array.isArray(nextReply.ok)) {
    const rooms = nextReply.ok;
    nextRooms = rooms;
  } else {
    nextRooms = [];
  }
  const found = candidates(nextRooms, rules, current);
  if (rules.avoid_afk) {
    const missing = [
      ...new Set(found.map((c) => c.server).filter((server) => !Object.hasOwn(currentAfk, server))),
    ];
    if (missing.length !== 0) {
      for (const server of items(missing)) {
        const answer = host.ask(
          "servers.details",
          {
            server,
          },
          `afk:${server}`,
        );
        if (answer != null) {
          afkKnown(server, answer);
        }
      }
      if (missing.some((s) => !containsKey(currentAfk, s))) {
        waiting = [found, missing];
        return;
      }
    }
  }
  pickChannel(found, rules);
}

function afkKnown(server: string, answer: Answer) {
  let afk;
  if (hasField(answer, "ok")) {
    const details = answer.ok;
    afk = mapValue(asString(getField(details, "afk_channel")), (c) => c.split(":").at(-1) ?? c);
  } else {
    afk = undefined;
  }
  insert(currentAfk, server, afk);
  const pending = waiting;
  waiting = undefined;
  if (pending != null) {
    const [found, servers] = pending;
    if (servers.every((s) => containsKey(currentAfk, s))) {
      const rules = readRules();
      pickChannel(found, rules);
    } else {
      waiting = [found, servers];
    }
  }
}

function pickChannel(found: Channel[], rules: Rules) {
  const nextFound = found.filter(
    (c) => !(rules.avoid_afk && andThen(getField(currentAfk, c.server), asDeref) === c.channel),
  );
  const friends = currentFriends;
  let chosen;
  const nextPool = pool(nextFound, rules, friends);
  if (nextPool.length === 0) {
    chosen = undefined;
  } else {
    const at = withRandom(nextPool.length);
    chosen = clone(nextPool[at]);
  }
  const entry = chosen;
  if (entry == null) {
    ui.toast_icon("Failed to find a voice channel.", "close");
    return;
  }
  const channel = entry;
  const answer = join(channel.room, false).ask(host, `join:${channel.room}`);
  if (answer != null) {
    joinedChannel(channel.room, answer);
  }
}

/** Yapfast's answer to the join, at once or later. */
function joinedChannel(room: string, answer: Answer) {
  const why = refusal(answer);
  if (why != null) {
    ui.toast_icon(`Couldn't join: ${why}`, "close");
  } else {
    if (host.boolean("self_deafen")) {
      setDeafened(true);
    } else if (host.boolean("self_mute")) {
      setMuted(true);
    }
    if (host.boolean("notify_join")) {
      ui.toast_icon("Joining a random voice channel", "shuffle");
    }
    if (host.boolean("auto_navigate")) {
      Request.create("discord.open_room", {
        room,
      }).post();
    }
    if (host.boolean("auto_camera") || host.boolean("auto_stream")) {
      after = [room, 0];
      timersAfter(AFTER_MS, "after");
    }
  }
}

/** The camera and the share, once the call is joined (the original's `runAfterVoiceJoin`). */
function followUp() {
  const saved = clone(after);
  if (saved == null) return;
  const [room, tries] = saved;
  const state = Request.create("voice.state", {}).call();
  const joined =
    hasField(state, "ok") &&
    getField(state.ok, "room") === room &&
    getField(state.ok, "phase") === "connected";
  if (!joined) {
    if (tries < AFTER_TRIES) {
      after = [room, tries + 1];
      timersAfter(AFTER_MS, "after");
    } else {
      after = undefined;
    }
    return;
  }
  after = undefined;
  if (host.boolean("auto_camera")) {
    const answer = setCamera(true).ask(host, "camera");
    if (answer) followed("camera", answer);
  }
  if (host.boolean("auto_stream")) {
    const answer = goLive(undefined, undefined).ask(host, "golive");
    if (answer) followed("golive", answer);
  }
}

/** The camera's or the share's answer: a refusal says why. */
function followed(tag: string, answer: Answer) {
  const why = refusal(answer);
  if (why != null) {
    const what = tag === "camera" ? "turn the camera on" : "go live";
    ui.toast_icon(`Couldn't ${what}: ${why}`, "close");
  }
}

function voiceState(payload: Json) {
  const people = asArray(getField(payload, "people")) ?? [];
  const others = people.filter((p) => !(asBoolean(p?.own) ?? false)).length;
  const inCall = matchesValue(asString(getField(payload, "room")), (r) => !!r?.length);
  const emptied = inCall && currentOthers > 0 && others === 0;
  currentOthers = inCall ? others : 0;
  if (emptied && host.boolean("leave_empty")) {
    ui.set_slot(
      "toast",
      ui.tree([
        ui.row([
          ui.list_row("", "Everyone left", "Find another voice channel?", false, [
            ui.small(ui.primary("again", "Find one")),
          ]),
        ]),
      ]),
    );
  }
}

/** The original's right-click menu, as a dialog. */
function dialog() {
  const rules = readRules();
  const rows = [ui.row([ui.title("Random Voice")])];
  rows.push(ui.row([ui.caption("Servers")]));
  const modes = ["All servers", "Only these", "All but these"];
  let mode;
  const textValue = rules.mode;
  if (textValue === "only") {
    mode = modes[1];
  } else if (textValue === "except") {
    mode = modes[2];
  } else {
    mode = modes[0];
  }
  rows.push(ui.row([ui.segmented("mode", modes, mode)]));
  if (rules.mode !== "all") {
    for (const [id, name] of currentServers) {
      const on = rules.servers.some((s) => bare(s) === id);
      rows.push(ui.row([ui.toggle(`srv:${id}`, ui.clip(name, 60), on)]));
    }
  }
  rows.push(ui.row([ui.caption("State filters")]));
  for (const [key, label] of [
    ["mute", "Muted"],
    ["deafen", "Deafened"],
    ["video", "Camera"],
    ["stream", "Stream"],
  ]) {
    rows.push(ui.row([ui.toggle(`t:${key}`, label, host.boolean(key))]));
  }
  rows.push(ui.row([ui.toggle("t:include_states", "Include filters", rules.include)]));
  rows.push(ui.row([ui.toggle("t:avoid_states", "Avoid filters", rules.avoid)]));
  rows.push(ui.row([ui.caption("User amount")]));
  rows.push(
    ui.row([
      ui.slider("amount", `${rules.amount} user${rules.amount === 1 ? "" : "s"}`, rules.amount, 0.0, 15.0),
    ]),
  );
  const ops = ["More than", "Less than", "Equal to"];
  const pick = (op: string) => {
    if (op === "less") return ops[1];
    if (op === "equal") return ops[2];
    return ops[0];
  };
  rows.push(ui.row([ui.segmented("op", ops, pick(rules.op))]));
  rows.push(ui.row([ui.caption("Spaces left")]));
  rows.push(
    ui.row([
      ui.slider("spaces", `${rules.spaces} space${rules.spaces === 1 ? "" : "s"}`, rules.spaces, 0.0, 15.0),
    ]),
  );
  rows.push(ui.row([ui.segmented("spaces_op", ops, pick(rules.spaces_op))]));
  rows.push(ui.row([ui.caption("Voice limit")]));
  rows.push(ui.row([ui.slider("limit", `limit of ${rules.limit}`, rules.limit, 1.0, 15.0)]));
  rows.push(ui.row([ui.segmented("limit_op", ops, pick(rules.limit_op))]));
  rows.push(ui.row([ui.caption("Join settings")]));
  for (const [key, label] of [
    ["auto_camera", "Auto camera"],
    ["auto_stream", "Auto stream"],
    ["self_mute", "Auto mute"],
    ["self_deafen", "Auto deafen"],
    ["leave_empty", "Leave when empty"],
    ["auto_navigate", "Auto navigate"],
    ["prioritize_friends", "Prioritize friends"],
    ["avoid_stages", "Avoid stage"],
    ["avoid_afk", "Avoid AFK"],
  ]) {
    rows.push(ui.row([ui.toggle(`t:${key}`, label, host.boolean(key))]));
  }
  ui.set_slot("dialog", ui.tree(rows));
}

function dialogInput(id: string, value: string) {
  const key = stripPrefix(id, "t:");
  if (key != null) {
    host.set(key, value === "true");
  } else {
    const server = stripPrefix(id, "srv:");
    if (server != null) {
      const list = readRules().servers.map((s) => `discord:${bare(s)}`);
      const full = `discord:${server}`;
      if (value === "true") {
        if (!list.includes(full)) {
          list.push(full);
        }
      } else {
        retain(list, (s) => s !== full);
      }
      host.set("servers", list);
    } else if (id === "mode") {
      let mode;
      if (value === "Only these") {
        mode = "only";
      } else if (value === "All but these") {
        mode = "except";
      } else {
        mode = "all";
      }
      host.set("servers_mode", mode);
    } else {
      const operations: Record<string, string> = {
        op: "user_amount_operation",
        spaces_op: "spaces_left_operation",
        limit_op: "vc_limit_operation",
      };
      const counts: Record<string, string> = {
        amount: "user_amount",
        spaces: "spaces_left",
        limit: "vc_limit",
      };
      if (Object.hasOwn(operations, id))
        host.set(operations[id], value === "Less than" ? "less" : value === "Equal to" ? "equal" : "more");
      else if (Object.hasOwn(counts, id)) host.set(counts[id], Math.round(decimal(value) ?? 0));
    }
  }
  dialog();
}

function handleReply(tag: string, answer: Answer) {
  const server = stripPrefix(tag, "afk:");
  if (server != null) return afkKnown(server, answer);
  const room = stripPrefix(tag, "join:");
  if (room != null) return joinedChannel(room, answer);
  if (tag === "camera" || tag === "golive") return followed(tag, answer);
  if (tag === "friends" && hasField(answer, "ok") && Array.isArray(answer.ok)) {
    const list = answer.ok;
    currentFriends = list
      .map((f) => asString(getField(f, "id")))
      .filter((value) => value != null)
      .map((id) => discordPersonId(id));
  } else if (tag === "servers" && hasField(answer, "ok") && Array.isArray(answer.ok)) {
    const list = answer.ok;
    currentServers = list
      .map((s): [string, string] | undefined => {
        const identifier = asString(getField(s, "id"));
        if (identifier == null) return;
        const displayName = asString(getField(s, "name"));
        if (displayName == null) return;
        return [bare(identifier), displayName];
      })
      .filter((value) => value != null);
    sortByKey(currentServers, (item) => {
      const n = item[1];
      return n.toLowerCase();
    });
  }
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  panel();
  for (const [method, tag] of [
    ["people.friends", "friends"],
    ["servers.list", "servers"],
  ]) {
    const answer = host.ask(method, {}, tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}

function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "voice_state") {
    const payload = event.payload;
    voiceState(payload);
  }
}

function handleTimer(tag: string) {
  if (tag === "after") {
    followUp();
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "keybind" && input.action === "random") {
    joinRandom();
  } else if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot === SLOT && id === "random") {
      joinRandom();
    } else if (slot === SLOT && id === "filters") {
      dialog();
    } else if (slot === "toast" && id === "again") {
      ui.clear_slot("toast");
      joinRandom();
    } else if (slot === "dialog") {
      dialogInput(id, value);
    }
  }
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
