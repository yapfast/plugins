import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const SLOT = "account.panel";
export const AFTER_MS = 400;
export const AFTER_TRIES = 30;
export const NO_LIMIT = 99;
export function bare(id) {
  return h.discord_server_id(id);
}
export function compares(op, people, amount) {
  const value1 = op;
  if (value1 === "equal") {
    return h.equal(people, amount);
  } else if (value1 === "less") {
    return people < amount;
  } else {
    return people > amount;
  }
}
export function state_matches(who, rules) {
  return !(
    (rules.mute && !who.muted) ||
    (rules.deafen && !who.deafened) ||
    (rules.video && !who.video) ||
    (rules.stream && !who.streaming)
  );
}
export function has_state_filters(rules) {
  return rules.mute || rules.deafen || rules.video || rules.stream;
}
export function passes(channel, rules) {
  let limit = channel.user_limit ?? NO_LIMIT;
  if (
    !compares(rules.spaces_op, h.saturating_sub(limit, h.len(channel.people)), rules.spaces) ||
    !compares(rules.op, h.len(channel.people), rules.amount) ||
    !compares(rules.limit_op, limit, rules.limit)
  ) {
    return false;
  }

  if (rules.avoid_stages && channel.stage) {
    return false;
  }

  if (!has_state_filters(rules)) {
    return true;
  }

  let any = h.any(h.iter(channel.people), (who) => state_matches(who, rules));
  return !(rules.include && !any) && !(rules.avoid && any);
}
export function in_scope(server, rules) {
  const value2 = h.as_str(rules.mode);
  if (value2 === "only") {
    return h.any(h.iter(rules.servers), (s) => h.equal(bare(s), server));
  } else if (value2 === "except") {
    return !h.any(h.iter(rules.servers), (s) => h.equal(bare(s), server));
  } else {
    return true;
  }
}
export function candidates(rooms, rules, current) {
  try {
    return h.collect(
      h.filter(
        h.filter(
          h.filter_map(h.iter(rooms), (r) => {
            try {
              let room = h.requireValue(h.otherwise(h.as_str(r?.["room"]), () => h.as_str(r?.["id"])));
              let value3 = h.requireValue(h.discord_room_parts(room));
              let server = value3[0];
              let channel = value3[1];
              if (
                h.equal(server, "@me") ||
                (h.as_bool(r?.["dm"]) ?? false) ||
                (h.as_bool(r?.["group"]) ?? false)
              ) {
                return undefined;
              }

              let people = h.collect(
                h.filter_map(h.iter(h.requireValue(h.as_array(r?.["voice"]))), (p) => {
                  try {
                    return Object.assign(new Who(), {
                      id: h.requireValue(h.as_str(p?.["id"])),
                      own: h.as_bool(p?.["own"]) ?? false,
                      muted: h.as_bool(p?.["muted"]) ?? false,
                      deafened: h.as_bool(p?.["deafened"]) ?? false,
                      streaming: h.as_bool(p?.["streaming"]) ?? false,
                      video: h.as_bool(p?.["video"]) ?? false,
                    });
                  } catch (error) {
                    return h.propagate(error);
                  }
                }),
              );
              if (h.is_empty(people) || h.any(h.iter(people), (p) => p.own) || h.equal(current, room)) {
                return undefined;
              }

              return Object.assign(new Channel(), {
                room: room,
                server: server,
                channel: channel,
                people: people,
                user_limit: h.filter(
                  h.map(h.as_u64(r?.["user_limit"]), (n) => h.integer(n)),
                  (n) => n > 0,
                ),
                stage: h.equal(h.as_str(r?.["kind"]), "stage"),
              });
            } catch (error) {
              return h.propagate(error);
            }
          }),
          (c) => in_scope(c.server, rules),
        ),
        (c) => passes(c, rules),
      ),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function pool(found, rules, friends) {
  if (rules.friends_first) {
    let with_ = h.collect(
      h.filter(h.iter(found), (c) =>
        h.any(h.iter(c.people), (p) => h.any(h.iter(friends), (f) => h.equal(f, h.discord_person_id(p.id)))),
      ),
    );
    if (!h.is_empty(with_)) {
      return with_;
    }
  }

  return h.collect(h.iter(found));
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
  server = "";
  channel = "";
  people = [];
  user_limit = undefined;
  stage = false;
}
export class Rules {
  mode = "";
  servers = [];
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
  spaces_op = "";
  spaces = 0;
  limit_op = "";
  limit = 0;
  avoid_stages = false;
}
export class RandomVoice {
  host = new hostLib.Host();
  friends = [];
  servers = [];
  afk = Object.create(null);
  waiting = undefined;
  after = undefined;
  others = 0;
  seed = 0;
  $rules() {
    let servers4;
    {
      const value5 = this.host.setting("servers");
      if (value5 != null && Array.isArray(value5)) {
        let list = value5;
        servers4 = h.collect(h.filter_map(h.iter(list), (v) => h.map(h.as_str(v), h.to_owned)));
      } else {
        servers4 = [];
      }
    }
    return Object.assign(new Rules(), {
      mode: this.host.string("servers_mode"),
      servers: servers4,
      op: this.host.string("user_amount_operation"),
      amount: h.integer(Math.max(hostLib.number(this.host, "user_amount"), 0.0)),
      friends_first: this.host.boolean("prioritize_friends"),
      avoid_afk: this.host.boolean("avoid_afk"),
      video: this.host.boolean("video"),
      stream: this.host.boolean("stream"),
      mute: this.host.boolean("mute"),
      deafen: this.host.boolean("deafen"),
      include: this.host.boolean("include_states"),
      avoid: this.host.boolean("avoid_states"),
      spaces_op: this.host.string("spaces_left_operation"),
      spaces: h.integer(Math.max(hostLib.number(this.host, "spaces_left"), 0.0)),
      limit_op: this.host.string("vc_limit_operation"),
      limit: h.integer(Math.max(hostLib.number(this.host, "vc_limit"), 0.0)),
      avoid_stages: this.host.boolean("avoid_stages"),
    });
  }
  $random(below) {
    if (h.equal(this.seed, 0)) {
      this.seed = hostLib.now_ms() | 1;
    }

    this.seed ^= this.seed << 13;
    this.seed ^= this.seed >> 7;
    this.seed ^= this.seed << 17;
    return h.integer((this.seed >>> 0) % h.integer(Math.max(below, 1)));
  }
  $panel() {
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
  $join_random() {
    let rules = this.$rules();
    let current6;
    {
      const value7 = requestLib.Request.new_("voice.state", {}).$call();
      if (
        h.has(value7, "ok") &&
        (() => {
          let v = value7.ok;
          return !(v == null);
        })()
      ) {
        let v = value7.ok;
        current6 = h.map(h.as_str(v?.["room"]), h.to_owned);
      } else {
        current6 = undefined;
      }
    }
    let rooms8;
    {
      const value9 = requestLib.Request.new_("rooms.list", { limit: 2000 }).$call();
      if (h.has(value9, "ok") && Array.isArray(value9.ok)) {
        let rooms = value9.ok;
        rooms8 = rooms;
      } else {
        rooms8 = [];
      }
    }
    let found = candidates(rooms8, rules, current6);
    if (rules.avoid_afk) {
      let missing = h.fold(
        h.filter(
          h.map(h.iter(found), (c) => h.clone(c.server)),
          (s) => !h.contains_key(this.afk, s),
        ),
        [],
        (arg10, s) => {
          let all = arg10;
          if (!h.contains(all, s)) {
            all = h.append(all, s);
          }

          return all;
        },
      );
      if (!h.is_empty(missing)) {
        for (const item11 of h.items(missing)) {
          let server = item11;
          {
            let answer = this.host.ask("servers.details", { server: server }, `afk:${server}`);
            if (answer != null) {
              this.$afk_known(server, answer);
            }
          }
        }
        if (h.any(h.iter(missing), (s) => !h.contains_key(this.afk, s))) {
          this.waiting = [found, missing];
          return;
        }
      }
    }

    this.$pick(found, rules);
  }
  $afk_known(server, answer) {
    let afk13;
    {
      const value14 = answer;
      if (h.has(value14, "ok")) {
        let details = value14.ok;
        afk13 = h.map(h.as_str(details?.["afk_channel"]), (c) => h.rsplit(c, ":").next() ?? c);
      } else {
        afk13 = undefined;
      }
    }
    h.insert(this.afk, server, afk13);
    {
      let value15;
      let found;
      let servers;
      if (
        ((value15 = h.take(this.waiting, (v) => (this.waiting = undefined))), value15 != null) &&
        ((found = value15[0]), true) &&
        ((servers = value15[1]), true)
      ) {
        if (h.all(h.iter(servers), (s) => h.contains_key(this.afk, s))) {
          let rules = this.$rules();
          this.$pick(found, rules);
        } else {
          this.waiting = [found, servers];
        }
      }
    }
  }
  $pick(found, rules) {
    let found16 = h.collect(
      h.filter(
        h.iter(found),
        (c) =>
          !(
            rules.avoid_afk && h.equal(h.and_then(h.get(this.afk, c.server), h.as_deref), h.as_str(c.channel))
          ),
      ),
    );
    let friends = h.clone(this.friends);
    let chosen17;
    {
      let pool18 = pool(found16, rules, friends);
      if (h.is_empty(pool18)) {
        chosen17 = undefined;
      } else {
        let at = this.$random(h.len(pool18));
        chosen17 = h.clone(pool18[at]);
      }
    }
    let value19 = chosen17;
    if (!(value19 != null)) {
      uiLib.toast_icon("Failed to find a voice channel.", "close");
      return;
    }
    let channel = value19;
    {
      let answer = voiceLib.join(channel.room, false).$ask(this.host, `join:${channel.room}`);
      if (answer != null) {
        this.$joined(channel.room, answer);
      }
    }
  }
  $joined(room, answer) {
    const value21 = requestLib.refusal(answer);
    if (value21 != null) {
      let why = value21;
      uiLib.toast_icon(`Couldn't join: ${why}`, "close");
    } else if (value21 == null) {
      if (this.host.boolean("self_deafen")) {
        voiceLib.set_deafened(true);
      } else {
        if (this.host.boolean("self_mute")) {
          voiceLib.set_muted(true);
        }
      }

      if (this.host.boolean("notify_join")) {
        uiLib.toast_icon("Joining a random voice channel", "shuffle");
      }

      if (this.host.boolean("auto_navigate")) {
        requestLib.Request.new_("discord.open_room", { room: room }).$post();
      }

      if (this.host.boolean("auto_camera") || this.host.boolean("auto_stream")) {
        this.after = [room, 0];
        h.timers_after(AFTER_MS, "after");
      }
    }
  }
  $follow_up() {
    let value22 = h.clone(this.after);
    if (!(value22 != null)) {
      return;
    }
    let room = value22[0];
    let tries = value22[1];
    let joined = (() => {
      const value23 = requestLib.Request.new_("voice.state", {}).$call();
      if (
        h.has(value23, "ok") &&
        (() => {
          let v = value23.ok;
          return (
            h.equal(h.as_str(v?.["room"]), h.as_str(room)) && h.equal(h.as_str(v?.["phase"]), "connected")
          );
        })()
      ) {
        let v = value23.ok;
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
      let value24;
      let answer;
      if (
        this.host.boolean("auto_camera") &&
        ((value24 = voiceLib.set_camera(true).$ask(this.host, "camera")), value24 != null) &&
        ((answer = value24), true)
      ) {
        this.$followed("camera", answer);
      }
    }
    {
      let value25;
      let answer;
      if (
        this.host.boolean("auto_stream") &&
        ((value25 = voiceLib.go_live(undefined, undefined).$ask(this.host, "golive")), value25 != null) &&
        ((answer = value25), true)
      ) {
        this.$followed("golive", answer);
      }
    }
  }
  $followed(tag, answer) {
    let why = requestLib.refusal(answer);
    if (why != null) {
      let what27;
      if (h.equal(tag, "camera")) {
        what27 = "turn the camera on";
      } else {
        what27 = "go live";
      }

      uiLib.toast_icon(`Couldn't ${what27}: ${why}`, "close");
    }
  }
  $voice_state(payload) {
    let people = h.clone(h.as_array(payload?.["people"])) ?? [];
    let others = h.filter(h.iter(people), (p) => !(h.as_bool(p?.["own"]) ?? false)).count();
    let in_call = h.is_some_and(h.as_str(payload?.["room"]), (r) => !h.is_empty(r));
    let emptied = in_call && this.others > 0 && h.equal(others, 0);
    this.others = (() => {
      if (in_call) {
        return others;
      } else {
        return 0;
      }
    })();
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
  $dialog() {
    let rules = this.$rules();
    let rows = [uiLib.row([uiLib.title("Random Voice")])];
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers")]));
    let modes = ["All servers", "Only these", "All but these"];
    let mode28;
    {
      const value29 = h.as_str(rules.mode);
      if (value29 === "only") {
        mode28 = modes[1];
      } else if (value29 === "except") {
        mode28 = modes[2];
      } else {
        mode28 = modes[0];
      }
    }
    rows = h.append(rows, uiLib.row([uiLib.segmented("mode", modes, mode28)]));
    if (!h.equal(rules.mode, "all")) {
      for (const item30 of h.items(this.servers)) {
        let id = item30[0];
        let name = item30[1];
        let on = h.any(h.iter(rules.servers), (s) => h.equal(bare(s), id));
        rows = h.append(rows, uiLib.row([uiLib.toggle(`srv:${id}`, uiLib.clip(name, 60), on)]));
      }
    }

    rows = h.append(rows, uiLib.row([uiLib.caption("State filters")]));
    for (const item31 of h.items([
      ["mute", "Muted"],
      ["deafen", "Deafened"],
      ["video", "Camera"],
      ["stream", "Stream"],
    ])) {
      let key = item31[0];
      let label = item31[1];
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
          `${rules.amount} user${(() => {
            if (h.equal(rules.amount, 1)) {
              return "";
            } else {
              return "s";
            }
          })()}`,
          rules.amount,
          0.0,
          15.0,
        ),
      ]),
    );
    let ops = ["More than", "Less than", "Equal to"];
    let pick = (op) => {
      const value32 = op;
      if (value32 === "less") {
        return ops[1];
      } else if (value32 === "equal") {
        return ops[2];
      } else {
        return ops[0];
      }
    };
    rows = h.append(rows, uiLib.row([uiLib.segmented("op", ops, pick(rules.op))]));
    rows = h.append(rows, uiLib.row([uiLib.caption("Spaces left")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.slider(
          "spaces",
          `${rules.spaces} space${(() => {
            if (h.equal(rules.spaces, 1)) {
              return "";
            } else {
              return "s";
            }
          })()}`,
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
    for (const item33 of h.items([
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
      let key = item33[0];
      let label = item33[1];
      rows = h.append(rows, uiLib.row([uiLib.toggle(`t:${key}`, label, this.host.boolean(key))]));
    }
    uiLib.set_slot("dialog", uiLib.tree(rows));
  }
  $dialog_input(id, value) {
    {
      let key = h.strip_prefix(id, "t:");
      if (key != null) {
        this.host.set(key, h.equal(value, "true"));
      } else {
        let server = h.strip_prefix(id, "srv:");
        if (server != null) {
          let list = h.collect(h.map(h.iter(this.$rules().servers), (s) => `discord:${bare(s)}`));
          let full = `discord:${server}`;
          if (h.equal(value, "true")) {
            if (!h.contains(list, full)) {
              list = h.append(list, full);
            }
          } else {
            h.retain(list, (s) => !h.equal(s, full));
          }

          this.host.set("servers", list);
        } else {
          if (h.equal(id, "mode")) {
            let mode36;
            {
              const value37 = value;
              if (value37 === "Only these") {
                mode36 = "only";
              } else if (value37 === "All but these") {
                mode36 = "except";
              } else {
                mode36 = "all";
              }
            }
            this.host.set("servers_mode", mode36);
          } else {
            let value38;
            let key;
            if (
              ((value38 = (() => {
                const value39 = id;
                if (value39 === "op") {
                  return "user_amount_operation";
                } else if (value39 === "spaces_op") {
                  return "spaces_left_operation";
                } else if (value39 === "limit_op") {
                  return "vc_limit_operation";
                } else {
                  return undefined;
                }
              })()),
              value38 != null) &&
              ((key = value38), true)
            ) {
              let op40;
              {
                const value41 = value;
                if (value41 === "Less than") {
                  op40 = "less";
                } else if (value41 === "Equal to") {
                  op40 = "equal";
                } else {
                  op40 = "more";
                }
              }
              this.host.set(key, op40);
            } else {
              let value42;
              let key;
              if (
                ((value42 = (() => {
                  const value43 = id;
                  if (value43 === "amount") {
                    return "user_amount";
                  } else if (value43 === "spaces") {
                    return "spaces_left";
                  } else if (value43 === "limit") {
                    return "vc_limit";
                  } else {
                    return undefined;
                  }
                })()),
                value42 != null) &&
                ((key = value42), true)
              ) {
                this.host.set(key, Math.round(h.decimal(value) ?? 0.0));
              }
            }
          }
        }
      }
    }
    this.$dialog();
  }
  $reply(tag, answer) {
    try {
      {
        let server = h.strip_prefix(tag, "afk:");
        if (server != null) {
          return this.$afk_known(server, answer);
        }
      }
      {
        let room = h.strip_prefix(tag, "join:");
        if (room != null) {
          return this.$joined(room, answer);
        }
      }
      if (h.equal(tag, "camera") || h.equal(tag, "golive")) {
        return this.$followed(tag, answer);
      }

      {
        const value46 = [tag, answer];
        if (value46[0] === "friends" && h.has(value46[1], "ok") && Array.isArray(value46[1].ok)) {
          let list = value46[1].ok;

          this.friends = h.collect(
            h.map(
              h.filter_map(h.iter(list), (f) => h.as_str(f?.["id"])),
              (id) => h.discord_person_id(id),
            ),
          );
        } else if (value46[0] === "servers" && h.has(value46[1], "ok") && Array.isArray(value46[1].ok)) {
          let list = value46[1].ok;

          this.servers = h.collect(
            h.filter_map(h.iter(list), (s) => {
              try {
                return [bare(h.requireValue(h.as_str(s?.["id"]))), h.requireValue(h.as_str(s?.["name"]))];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          h.sort_by_key(this.servers, (arg47) => {
            let n = arg47[1];
            return n.toLowerCase();
          });
        } else {
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$panel();
    for (const item48 of h.items([
      ["people.friends", "friends"],
      ["servers.list", "servers"],
    ])) {
      let method = item48[0];
      let tag = item48[1];
      {
        let answer = this.host.ask(method, {}, tag);
        if (answer != null) {
          this.$reply(tag, answer);
        }
      }
    }
    return undefined;
  }
  $answered(ctx) {
    for (const item50 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item50[0];
      let answer = item50[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "voice_state")) {
      let payload = h.clone(event.payload);
      this.$voice_state(payload);
    }

    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "after")) {
      this.$follow_up();
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value51 = input;
    if (
      value51?.kind === "keybind" &&
      (() => {
        let action = value51.action;
        return h.equal(action, "random");
      })()
    ) {
      let action = value51.action;
      this.$join_random();
    } else if (value51?.kind === "widget") {
      let slot = value51.slot;
      let id = value51.id;
      let value = value51.value;
      {
        const value52 = [h.as_str(slot), h.as_str(id)];
        if (value52[0] === SLOT && value52[1] === "random") {
          this.$join_random();
        } else if (value52[0] === SLOT && value52[1] === "filters") {
          this.$dialog();
        } else if (value52[0] === "toast" && value52[1] === "again") {
          uiLib.clear_slot("toast");
          this.$join_random();
        } else if (value52[0] === "dialog") {
          this.$dialog_input(id, value);
        } else {
        }
      }
    } else {
    }
  }
}
const plugin = new RandomVoice();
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
