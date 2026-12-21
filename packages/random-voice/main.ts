import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, numericSetting } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const SLOT = "account.panel";
export const AFTER_MS = 400;
export const AFTER_TRIES = 30;
export const NO_LIMIT = 99;

export function bare(id: string) {
  return h.discord_server_id(id);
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
    !compares(rules.spaces_op, h.saturating_sub(limit, channel.people.length), rules.spaces) ||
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
  const asStrResult = rules.mode;
  if (asStrResult === "only") return rules.servers.some((s) => bare(s) === server);
  if (asStrResult === "except") return !rules.servers.some((s) => bare(s) === server);
  return true;
}

/** The channels of `rooms` (what `rooms.list` answers) a join may pick, before the AFK test. */
export function candidates(rooms: Json[], rules: Rules, current: string | undefined) {
  try {
    return h.collect(
      h.filter(
        h.filter(
          h.filter_map(h.iter(rooms), (r) => {
            try {
              const room = h.requireValue(
                h.otherwise(h.as_str(h.get(r, "room")), () => h.as_str(h.get(r, "id"))),
              );
              const requireValueResult = h.requireValue(h.discord_room_parts(room));
              const [server, channel] = requireValueResult;
              if (
                server === "@me" ||
                (h.as_bool(h.get(r, "dm")) ?? false) ||
                (h.as_bool(h.get(r, "group")) ?? false)
              )
                return;
              const people = h.collect(
                h.filter_map(h.iter(h.requireValue(h.as_array(h.get(r, "voice")))), (p) => {
                  try {
                    return Object.assign(new Who(), {
                      id: h.requireValue(h.as_str(p?.id)),
                      own: h.as_bool(p?.own) ?? false,
                      muted: h.as_bool(p?.muted) ?? false,
                      deafened: h.as_bool(p?.deafened) ?? false,
                      streaming: h.as_bool(p?.streaming) ?? false,
                      video: h.as_bool(p?.video) ?? false,
                    });
                  } catch (error) {
                    return h.propagate(error);
                  }
                }),
              );
              if (people.length === 0 || people.some((p) => p.own) || h.equal(current, room)) return;
              return Object.assign(new Channel(), {
                room,
                server,
                channel,
                people,
                user_limit: h.filter(
                  h.map(h.as_u64(h.get(r, "user_limit")), (n) => h.integer(n)),
                  (n) => n > 0,
                ),
                stage: h.as_str(h.get(r, "kind")) === "stage",
              });
            } catch (error) {
              return h.propagate(error);
            }
          }),
          (c) => inScope(c.server, rules),
        ),
        (c) => passes(c, rules),
      ),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** The pool a random pick is made from: channels with friends first, when that is wanted and there are some. */
export function pool(found: Channel[], rules: Rules, friends: string[]) {
  if (rules.friends_first) {
    const with_ = found.filter((c) =>
      c.people.some((p) => friends.some((f) => f === h.discord_person_id(p.id))),
    );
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

export class RandomVoice {
  host = new Host();
  friends: string[] = [];

  /** The account's servers: (bare id, name). */
  servers: [string, string][] = [];

  /** A server's AFK channel (bare id), once asked; `undefined` for none. */
  afk: Record<string, string | undefined> = Object.create(null);

  /** A search waiting for AFK channels: what it found, and the servers still to answer. */
  waiting: [Channel[], string[]] | undefined = undefined;

  /** A joined channel's follow-ups, and how many times they were looked for. */
  after: [string, number] | undefined = undefined;

  /** How many others were in the call this account is in, to tell when it emptied. */
  others = 0;
  seed = 0;

  rules() {
    let servers;
    const list = this.host.setting("servers");
    if (list != null && Array.isArray(list)) {
      servers = h.collect(h.filter_map(h.iter(list), (v) => h.as_str(v)));
    } else {
      servers = [];
    }
    return Object.assign(new Rules(), {
      mode: this.host.string("servers_mode"),
      servers,
      op: this.host.string("user_amount_operation"),
      amount: Math.trunc(Math.max(numericSetting(this.host, "user_amount"), 0.0)),
      friends_first: this.host.boolean("prioritize_friends"),
      avoid_afk: this.host.boolean("avoid_afk"),
      video: this.host.boolean("video"),
      stream: this.host.boolean("stream"),
      mute: this.host.boolean("mute"),
      deafen: this.host.boolean("deafen"),
      include: this.host.boolean("include_states"),
      avoid: this.host.boolean("avoid_states"),
      spaces_op: this.host.string("spaces_left_operation"),
      spaces: Math.trunc(Math.max(numericSetting(this.host, "spaces_left"), 0.0)),
      limit_op: this.host.string("vc_limit_operation"),
      limit: Math.trunc(Math.max(numericSetting(this.host, "vc_limit"), 0.0)),
      avoid_stages: this.host.boolean("avoid_stages"),
    });
  }

  withRandom(below: number) {
    if (this.seed === 0) {
      this.seed = appNowMs() | 1;
    }
    this.seed ^= this.seed << 13;
    this.seed ^= this.seed >> 7;
    this.seed ^= this.seed << 17;
    return Math.trunc((this.seed >>> 0) % Math.trunc(Math.max(below, 1)));
  }

  panel() {
    uiLib.set_slot(
      SLOT,
      uiLib.tree([
        uiLib.row([
          uiLib.at_end(uiLib.icon_button("random", "shuffle", "Random Voice")),
          uiLib.at_end(uiLib.icon_button("filters", "settings", "Random Voice filters")),
        ]),
      ]),
    );
  }

  /** The button: look for a channel and join it. */
  joinRandom() {
    const rules = this.rules();
    let current;
    const callResult = Request.create("voice.state", {}).call();
    if (h.has(callResult, "ok") && callResult.ok != null) {
      const v = callResult.ok;
      current = h.as_str(h.get(v, "room"));
    } else {
      current = undefined;
    }
    let nextRooms: Json[];
    const nextCallResult = Request.create("rooms.list", {
      limit: 2000,
    }).call();
    if (h.has(nextCallResult, "ok") && Array.isArray(nextCallResult.ok)) {
      const rooms = nextCallResult.ok;
      nextRooms = rooms;
    } else {
      nextRooms = [];
    }
    const found = candidates(nextRooms, rules, current);
    if (rules.avoid_afk) {
      const missing = h.fold(
        h.filter(
          h.map(h.iter(found), (c) => h.clone(c.server)),
          (s) => !h.contains_key(this.afk, s),
        ),
        [],
        (item, s) => {
          let all = item;
          if (!h.contains(all, s)) {
            all = h.append(all, s);
          }
          return all;
        },
      );
      if (missing.length !== 0) {
        for (const item of h.items(missing)) {
          const server = item;
          const answer = this.host.ask(
            "servers.details",
            {
              server,
            },
            `afk:${server}`,
          );
          if (answer != null) {
            this.afkKnown(server, answer);
          }
        }
        if (missing.some((s) => !h.contains_key(this.afk, s))) {
          this.waiting = [found, missing];
          return;
        }
      }
    }
    this.pick(found, rules);
  }

  afkKnown(server: string, answer: Answer) {
    let afk;
    if (h.has(answer, "ok")) {
      const details = answer.ok;
      afk = h.map(h.as_str(h.get(details, "afk_channel")), (c) => h.rsplit(c, ":").next() ?? c);
    } else {
      afk = undefined;
    }
    h.insert(this.afk, server, afk);
    const takeResult = h.take(this.waiting, (v) => (this.waiting = undefined));
    if (takeResult != null) {
      const [found, servers] = takeResult;
      if (h.all(h.iter(servers), (s) => h.contains_key(this.afk, s))) {
        const rules = this.rules();
        this.pick(found, rules);
      } else {
        this.waiting = [found, servers];
      }
    }
  }

  pick(found: Channel[], rules: Rules) {
    const nextFound = found.filter(
      (c) => !(rules.avoid_afk && h.equal(h.and_then(h.get(this.afk, c.server), h.as_deref), c.channel)),
    );
    const friends = h.clone(this.friends);
    let chosen;
    const nextPool = pool(nextFound, rules, friends);
    if (nextPool.length === 0) {
      chosen = undefined;
    } else {
      const at = this.withRandom(nextPool.length);
      chosen = h.clone(nextPool[at]);
    }
    const entry = chosen;
    if (entry == null) {
      uiLib.toast_icon("Failed to find a voice channel.", "close");
      return;
    }
    const channel = entry;
    const answer = voiceLib.join(channel.room, false).ask(this.host, `join:${channel.room}`);
    if (answer != null) {
      this.joined(channel.room, answer);
    }
  }

  /** Yapfast's answer to the join, at once or later. */
  joined(room: string, answer: Answer) {
    const why = refusal(answer);
    if (why != null) {
      uiLib.toast_icon(`Couldn't join: ${why}`, "close");
    } else {
      if (this.host.boolean("self_deafen")) {
        voiceLib.set_deafened(true);
      } else if (this.host.boolean("self_mute")) {
        voiceLib.set_muted(true);
      }
      if (this.host.boolean("notify_join")) {
        uiLib.toast_icon("Joining a random voice channel", "shuffle");
      }
      if (this.host.boolean("auto_navigate")) {
        Request.create("discord.open_room", {
          room,
        }).post();
      }
      if (this.host.boolean("auto_camera") || this.host.boolean("auto_stream")) {
        this.after = [room, 0];
        h.timers_after(AFTER_MS, "after");
      }
    }
  }

  /** The camera and the share, once the call is joined (the original's `runAfterVoiceJoin`). */
  followUp() {
    const cloneResult = h.clone(this.after);
    if (cloneResult == null) return;
    const [room, tries] = cloneResult;
    const joined = (() => {
      const callResult = Request.create("voice.state", {}).call();
      if (
        h.has(callResult, "ok") &&
        h.equal(h.as_str(h.get(callResult.ok, "room")), h.as_str(room)) &&
        h.as_str(h.get(callResult.ok, "phase")) === "connected"
      ) {
        return true;
      } else {
        return false;
      }
    })();
    if (!joined) {
      if (tries < AFTER_TRIES) {
        this.after = [room, tries + 1];
        h.timers_after(AFTER_MS, "after");
      } else {
        this.after = undefined;
      }
      return;
    }
    this.after = undefined;
    {
      let entry;
      let answer;
      if (
        this.host.boolean("auto_camera") &&
        ((entry = voiceLib.set_camera(true).ask(this.host, "camera")), entry != null) &&
        ((answer = entry), true)
      ) {
        this.followed("camera", answer);
      }
    }
    {
      let entry;
      let answer;
      if (
        this.host.boolean("auto_stream") &&
        ((entry = voiceLib.go_live(undefined, undefined).ask(this.host, "golive")), entry != null) &&
        ((answer = entry), true)
      ) {
        this.followed("golive", answer);
      }
    }
  }

  /** The camera's or the share's answer: a refusal says why. */
  followed(tag: string, answer: Answer) {
    const why = refusal(answer);
    if (why != null) {
      const what = tag === "camera" ? "turn the camera on" : "go live";
      uiLib.toast_icon(`Couldn't ${what}: ${why}`, "close");
    }
  }

  voiceState(payload: Json) {
    const people = h.clone(h.as_array(h.get(payload, "people"))) ?? [];
    const others = h.filter(h.iter(people), (p) => !(h.as_bool(p?.own) ?? false)).count();
    const inCall = h.is_some_and(h.as_str(h.get(payload, "room")), (r) => !h.is_empty(r));
    const emptied = inCall && this.others > 0 && others === 0;
    this.others = inCall ? others : 0;
    if (emptied && this.host.boolean("leave_empty")) {
      uiLib.set_slot(
        "toast",
        uiLib.tree([
          uiLib.row([
            uiLib.list_row("", "Everyone left", "Find another voice channel?", false, [
              uiLib.small(uiLib.primary("again", "Find one")),
            ]),
          ]),
        ]),
      );
    }
  }

  /** The original's right-click menu, as a dialog. */
  dialog() {
    const rules = this.rules();
    let rows = [uiLib.row([uiLib.title("Random Voice")])];
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers")]));
    const modes = ["All servers", "Only these", "All but these"];
    let mode;
    const asStrResult = rules.mode;
    if (asStrResult === "only") {
      mode = modes[1];
    } else if (asStrResult === "except") {
      mode = modes[2];
    } else {
      mode = modes[0];
    }
    rows = h.append(rows, uiLib.row([uiLib.segmented("mode", modes, mode)]));
    if (rules.mode !== "all") {
      for (const item of h.items(this.servers)) {
        const [id, name] = item;
        const on = h.any(h.iter(rules.servers), (s) => bare(s) === id);
        rows = h.append(rows, uiLib.row([uiLib.toggle(`srv:${id}`, uiLib.clip(name, 60), on)]));
      }
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("State filters")]));
    for (const item of h.items([
      ["mute", "Muted"],
      ["deafen", "Deafened"],
      ["video", "Camera"],
      ["stream", "Stream"],
    ])) {
      const [key, label] = item;
      rows = h.append(rows, uiLib.row([uiLib.toggle(`t:${key}`, label, this.host.boolean(key))]));
    }
    rows = h.append(rows, uiLib.row([uiLib.toggle("t:include_states", "Include filters", rules.include)]));
    rows = h.append(rows, uiLib.row([uiLib.toggle("t:avoid_states", "Avoid filters", rules.avoid)]));
    rows = h.append(rows, uiLib.row([uiLib.caption("User amount")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.slider(
          "amount",
          `${rules.amount} user${rules.amount === 1 ? "" : "s"}`,
          rules.amount,
          0.0,
          15.0,
        ),
      ]),
    );
    const ops = ["More than", "Less than", "Equal to"];
    const pick = (op: string) => {
      if (op === "less") return ops[1];
      if (op === "equal") return ops[2];
      return ops[0];
    };
    rows = h.append(rows, uiLib.row([uiLib.segmented("op", ops, pick(rules.op))]));
    rows = h.append(rows, uiLib.row([uiLib.caption("Spaces left")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.slider(
          "spaces",
          `${rules.spaces} space${rules.spaces === 1 ? "" : "s"}`,
          rules.spaces,
          0.0,
          15.0,
        ),
      ]),
    );
    rows = h.append(rows, uiLib.row([uiLib.segmented("spaces_op", ops, pick(rules.spaces_op))]));
    rows = h.append(rows, uiLib.row([uiLib.caption("Voice limit")]));
    rows = h.append(
      rows,
      uiLib.row([uiLib.slider("limit", `limit of ${rules.limit}`, rules.limit, 1.0, 15.0)]),
    );
    rows = h.append(rows, uiLib.row([uiLib.segmented("limit_op", ops, pick(rules.limit_op))]));
    rows = h.append(rows, uiLib.row([uiLib.caption("Join settings")]));
    for (const item of h.items([
      ["auto_camera", "Auto camera"],
      ["auto_stream", "Auto stream"],
      ["self_mute", "Auto mute"],
      ["self_deafen", "Auto deafen"],
      ["leave_empty", "Leave when empty"],
      ["auto_navigate", "Auto navigate"],
      ["prioritize_friends", "Prioritize friends"],
      ["avoid_stages", "Avoid stage"],
      ["avoid_afk", "Avoid AFK"],
    ])) {
      const [key, label] = item;
      rows = h.append(rows, uiLib.row([uiLib.toggle(`t:${key}`, label, this.host.boolean(key))]));
    }
    uiLib.set_slot("dialog", uiLib.tree(rows));
  }

  dialogInput(id: string, value: string) {
    const key = h.strip_prefix(id, "t:");
    if (key != null) {
      this.host.set(key, value === "true");
    } else {
      const server = h.strip_prefix(id, "srv:");
      if (server != null) {
        let list = h.collect(h.map(h.iter(this.rules().servers), (s) => `discord:${bare(s)}`));
        const full = `discord:${server}`;
        if (value === "true") {
          if (!h.contains(list, full)) {
            list = h.append(list, full);
          }
        } else {
          h.retain(list, (s) => !h.equal(s, full));
        }
        this.host.set("servers", list);
      } else if (id === "mode") {
        let mode;
        if (value === "Only these") {
          mode = "only";
        } else if (value === "All but these") {
          mode = "except";
        } else {
          mode = "all";
        }
        this.host.set("servers_mode", mode);
      } else {
        const result = (() => {
          if (id === "op") return "user_amount_operation";
          if (id === "spaces_op") return "spaces_left_operation";
          if (id === "limit_op") return "vc_limit_operation";
        })();
        if (result != null) {
          let op;
          if (value === "Less than") {
            op = "less";
          } else if (value === "Equal to") {
            op = "equal";
          } else {
            op = "more";
          }
          this.host.set(result, op);
        } else {
          const nextResult = (() => {
            if (id === "amount") return "user_amount";
            if (id === "spaces") return "spaces_left";
            if (id === "limit") return "vc_limit";
          })();
          if (nextResult != null) {
            const key = nextResult;
            this.host.set(key, Math.round(h.decimal(value) ?? 0.0));
          }
        }
      }
    }
    this.dialog();
  }

  handleReply(tag: string, answer: Answer) {
    try {
      const server = h.strip_prefix(tag, "afk:");
      if (server != null) return this.afkKnown(server, answer);
      const room = h.strip_prefix(tag, "join:");
      if (room != null) return this.joined(room, answer);
      if (tag === "camera" || tag === "golive") return this.followed(tag, answer);
      const entry = [tag, answer] as const;
      if (entry[0] === "friends" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
        const list = entry[1].ok;
        this.friends = h.collect(
          h.map(
            h.filter_map(h.iter(list), (f) => h.as_str(h.get(f, "id"))),
            (id) => h.discord_person_id(id),
          ),
        );
      } else if (entry[0] === "servers" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
        const list = entry[1].ok;
        this.servers = h.collect(
          h.filter_map(h.iter(list), (s) => {
            try {
              return [
                bare(h.requireValue(h.as_str(h.get(s, "id")))),
                h.requireValue(h.as_str(h.get(s, "name"))),
              ];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        h.sort_by_key(this.servers, (item) => {
          const n = item[1];
          return n.toLowerCase();
        });
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.panel();
    for (const item of h.items([
      ["people.friends", "friends"],
      ["servers.list", "servers"],
    ])) {
      const [method, tag] = item;
      const answer = this.host.ask(method, {}, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  handleResults(ctx: Batch) {
    for (const item of h.items(this.host.absorb(ctx).replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "voice_state") {
      const payload = h.clone(event.payload);
      this.voiceState(payload);
    }
  }

  handleTimer(tag: string) {
    if (tag === "after") {
      this.followUp();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "keybind" && input.action === "random") {
      this.joinRandom();
    } else if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      const entry = [slot, id] as const;
      if (entry[0] === SLOT && entry[1] === "random") {
        this.joinRandom();
      } else if (entry[0] === SLOT && entry[1] === "filters") {
        this.dialog();
      } else if (entry[0] === "toast" && entry[1] === "again") {
        uiLib.clear_slot("toast");
        this.joinRandom();
      } else if (entry[0] === "dialog") {
        this.dialogInput(id, value);
      }
    }
  }
}

const plugin = new RandomVoice();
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
