import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Fields,
  type Hook,
  type Json,
  type Outcome,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, post, putStored, removeStored } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import { server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const BOARD = "s:board";
export const SOUNDBOARD_PLAY = "voice.soundboard_play";
export const MOST_BYTES = 761_856;
export const PIECE = 512 * 1024;

/** A soundboard sound's file, as the soundboard downloads it. */
export function soundFile(id: string) {
  return `https://cdn.discordapp.com/soundboard-sounds/${id}`;
}

/** The server of a Discord channel's room id, `discord:<server>:<channel>`. */
export function serverOf(room: string) {
  try {
    const requireValueResult = h.requireValue(
      h.split_once(h.requireValue(h.strip_prefix(room, "discord:")), ":"),
    );
    const server = requireValueResult[0];
    return server !== "@me" ? server : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** What leaving `call` plays: the channel's rule, else its server's, else the sounds that are on. `undefined` for silence. */
export function choice(call: Call, rules: Rule[]) {
  return h.map_or(
    h.otherwise(
      rules.find((rule) => !rule.server && rule.place === call.room),
      () => rules.find((rule) => rule.server && rule.place === call.server),
    ),
    "pool",
    (rule) => h.as_str(rule.sound),
  );
}

/** One of the pool: at random from `seed`, or the next in turn. */
export function pick(pool: string[], turns: boolean, turn: number, seed: number) {
  if (pool.length === 0) return;
  let at;
  if (turns) {
    at = Math.trunc(turn) % pool.length;
  } else {
    let x = seed ^ 0x9e37_79b9_7f4a_7c15;
    x ^= x >> 33;
    x = h.wrapping_mul(x, 0xff51_afd7_ed55_8ccd);
    x ^= x >> 33;
    at = Math.trunc((x >>> 0) % h.integer(pool.length));
  }
  return h.get(pool, at);
}

/** Whether a file the person picked can be played: a sound, small enough. */
export function playable(name: string, kind: string, bytes: number) {
  const lower = name.toLowerCase();
  const sound = kind.startsWith("audio/") || [".wav", ".ogg", ".mp3"].some((ext) => h.ends_with(lower, ext));
  if (!sound) return h.error(`${name} isn't a WAV, Ogg or MP3 sound`);
  if (bytes > MOST_BYTES)
    return h.error(
      `${name} is ${h.div_ceil(bytes, 1024)} KB: Yapfast plays a plugin's sound up to ${Math.trunc(MOST_BYTES / 1024)} KB (and 10 seconds), so pick a shorter one`,
    );
}

/** A rule's place as shown: one kept with the speaker sign older versions put before a channel loses it, since its server's icon stands there. */
export function shown(name: string) {
  return h.strip_prefix(name, "🔊 ") ?? name;
}

export function rulesEmpty(rows: Json[]) {
  rows = h.append(
    rows,
    uiLib.row([
      uiLib.muted(
        "None yet, so every call plays the sounds that are on. Add a server or a channel to give it its own sound or silence.",
      ),
    ]),
  );
}

export class Sound {
  key = "";
  name = "";
}

export class Rule {
  place = "";
  name = "";
  server = false;
  sound = "";

  static read(value: Json) {
    try {
      return Object.assign(new Rule(), {
        place: h.requireValue(h.as_str(h.get(value, "place"))),
        name: h.as_str(h.get(value, "name")) ?? "",
        server: h.get(value, "server") === true,
        sound: h.as_str(h.get(value, "sound")) ?? "pool",
      });
    } catch (error) {
      return h.propagate(error);
    }
  }

  write() {
    return {
      place: this.place,
      name: this.name,
      server: this.server,
      sound: this.sound,
    };
  }
}

export class Call {
  room = "";
  name = "";
  server: string | undefined = undefined;
  deafened = false;

  static read(value: Json) {
    try {
      const room = h.requireValue(h.as_str(h.get(value, "room")));
      return Object.assign(new Call(), {
        server: h.otherwise(h.as_str(h.get(value, "server")), () => serverOf(room)),
        name: h.as_str(h.get(value, "name")) ?? "",
        deafened: h.get(value, "deafened") === true,
        room,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }

  dm() {
    return this.server == null;
  }
}

export class Exit {
  host = new Host();
  call: Call | undefined = undefined;
  servers: [string, string][] = [];

  /** Server icons by id, from `servers.list`. */
  icons: Record<string, any> = Object.create(null);
  choosing: Record<string, any> = Object.create(null);

  /** A file being read in: its body, its name, and the bytes so far. */
  reading: [number, string, number[]] | undefined = undefined;

  /** The call whose leaving `voice_pre_leave` already sounded, so the call ending doesn't play again. */
  sounded: string | undefined = undefined;

  sounds() {
    const id = this.host.string("sound_id");
    const name = id.trim().length === 0 ? "Soundboard sound (set its ID)" : `Soundboard sound ${id.trim()}`;
    let out = [
      Object.assign(new Sound(), {
        key: BOARD,
        name,
      }),
    ];
    for (const file of h.items(
      h.and_then(getStored(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [],
    )) {
      const entry = [h.as_u64(file?.id), h.as_str(file?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [nextId, nextName] = entry;
        out = h.append(
          out,
          Object.assign(new Sound(), {
            key: `f:${nextId}`,
            name: nextName,
          }),
        );
      }
    }
    return out;
  }

  pool() {
    const known = this.sounds().map((sound) => sound.key);
    let pool;
    const keys = getStored(this.host, "pool");
    if (keys != null && Array.isArray(keys)) {
      pool = h.collect(h.filter_map(h.iter(keys), (key) => h.as_str(key)));
    } else {
      pool = [BOARD];
    }
    return pool.filter((key) => h.contains(known, key));
  }

  rules() {
    const getResult = getStored(this.host, "rules");
    if (getResult != null && Array.isArray(getResult)) {
      const rules = getResult;
      return h.collect(h.filter_map(h.iter(rules), Rule.read));
    } else {
      return [];
    }
  }

  putRules(rules: Rule[]) {
    const value = rules.map((v) => v.write());
    putStored(this.host, "rules", value);
  }

  /** Plays a sound: the soundboard sound into the call while it is still there (`into_call`), a file here. */
  play(key: string, intoCall: boolean) {
    const volume = h.clamp(integerSetting(this.host, "volume"), 0, 100);
    if (key === BOARD) {
      if (intoCall) {
        this.playBoard();
      }
    } else {
      const id = h.strip_prefix(key, "f:");
      if (id != null) {
        const bytes = getStored(this.host, `file.${id}`);
        if (bytes != null) {
          post("audio.play", {
            sound_base64: bytes,
            volume,
          });
        } else {
          uiLib.toast("Couldn't play that sound: its file is gone, so add it again");
        }
      }
    }
  }

  /** The soundboard sound the settings name, sent into the call as the original sends it: by its ID and its server's. */
  playBoard() {
    const id = this.host.string("sound_id").trim();
    if (id.length === 0) return;
    const guild = this.host.string("sound_guild");
    const nextGuild = server_id(guild.trim());
    const payload: Fields = {
      sound: id,
    };
    if (nextGuild.length !== 0) {
      payload.server = nextGuild;
    }
    const answer = Request.create(SOUNDBOARD_PLAY, payload).call();
    if (refusal(answer) != null) {
      uiLib.toast("Oops! Something went wrong.");
    }
  }

  /** The person is leaving `room`, which is still open: the sound goes now, into the call for the soundboard's. */
  leaving(room: string) {
    let nextCall;
    const value15 = this.call;
    if (value15 != null && value15.room === room) {
      const call = value15;
      nextCall = h.clone(call);
    } else {
      nextCall = Object.assign(new Call(), {
        room,
        server: serverOf(room),
      });
    }
    this.sounded = h.clone(nextCall.room);
    this.leftAs(nextCall, true);
  }

  /** The call ended, or moved on from `left`, without a leave that sounded already. */
  left(left: Call) {
    if (
      h.is_some_and(
        h.take(this.sounded, (v) => (this.sounded = undefined)),
        (room) => h.equal(room, left.room),
      )
    )
      return;
    this.leftAs(left, false);
  }

  leftAs(left: Call, intoCall: boolean) {
    if (left.deafened && !this.host.boolean("deafened")) return;
    if (left.dm() && !this.host.boolean("dm_calls")) return;
    const rules = this.rules();
    const known = this.sounds().map((sound) => sound.key);
    let nextKey;
    const choiceResult = choice(left, rules);
    if (choiceResult === "silent") return;
    if (choiceResult === "pool") {
      const pool = this.pool();
      const turns = this.host.string("order") === "turns";
      const turn = getStored(this.host, "turn") ?? 0;
      const cloneResult = h.clone(pick(pool, turns, turn, appNowMs()));
      if (cloneResult == null) return;
      const key = cloneResult;
      if (turns) {
        putStored(this.host, "turn", turn + 1);
      }
      nextKey = key;
    } else if (
      (() => {
        const key = choiceResult;
        return known.some((sound) => h.equal(sound, key));
      })()
    ) {
      const key = choiceResult;
      nextKey = key;
    } else {
      const pool = this.pool();
      const cloneResult = h.clone(h.first(pool));
      if (cloneResult == null) return;
      const key = cloneResult;
      nextKey = key;
    }
    this.play(nextKey, intoCall);
  }

  voice(payload: Json) {
    const now = Call.read(payload);
    if (now != null) {
      if (!now.dm()) {
        this.remember(now);
      }
    }
    const before = h.take(this.call, () => (this.call = h.clone(now)));
    {
      if (now != null) {
        if (
          !h.equal(
            h.map(before, (was) => [was.room, was.deafened]),
            [now.room, now.deafened],
          )
        ) {
          const kept = {
            room: now.room,
            name: now.name,
            server: now.server,
            deafened: now.deafened,
          };
          putStored(this.host, "call", kept);
        }
      } else if (before != null) {
        removeStored(this.host, "call");
      }
    }
    const entry = [before, now] as const;
    if (entry[0] != null && entry[1] == null) {
      const was = entry[0];
      this.left(was);
    } else if (
      entry[0] != null &&
      entry[1] != null &&
      (() => {
        const [was, nextNow] = entry;
        return !h.equal(was.room, nextNow.room) && this.host.boolean("move");
      })()
    ) {
      const [was] = entry;
      this.left(was);
    }
  }

  /** Calls this account has been in, for the channel picker. */
  remember(call: Call) {
    let calls = h.and_then(getStored(this.host, "calls"), (v) => h.clone(h.as_array(v))) ?? [];
    if (h.any(h.iter(calls), (known) => h.equal(known?.id, call.room))) return;
    calls = h.append(calls, {
      id: call.room,
      name: call.name,
      server: call.server,
    });
    if (h.len(calls) > 100) {
      h.remove(calls, 0);
    }
    putStored(this.host, "calls", calls);
  }

  withIcon(server: string) {
    return h.clone(h.get(this.icons, server)) ?? "";
  }

  serverName(id: string) {
    return h.map(
      this.servers.find((item) => {
        const known = item[0];
        return known === id;
      }),
      (item) => {
        const name = item[1];
        return h.clone(name);
      },
    );
  }

  candidates(kind: string) {
    try {
      const taken = this.rules().map((rule) => rule.place);
      const pool =
        kind === "server"
          ? h.clone(this.servers)
          : h.collect(
              h.filter_map(
                h.iter(h.and_then(getStored(this.host, "calls"), (v) => h.clone(h.as_array(v))) ?? []),
                (call) => {
                  try {
                    const id = h.requireValue(h.as_str(call?.id));
                    const name = h.as_str(call?.name) ?? "";
                    let label;
                    const andThenResult = h.and_then(h.as_str(call?.server), (server) =>
                      this.serverName(server),
                    );
                    if (andThenResult != null) {
                      const server = andThenResult;
                      label = `${name} · ${server}`;
                    } else {
                      label = name;
                    }
                    return [id, label];
                  } catch (error) {
                    return h.propagate(error);
                  }
                },
              ),
            );
      const out: [string, string][] = [];
      for (const item of h.items(
        h.filter(h.iter(pool), (nextItem) => {
          const id = nextItem[0];
          return !h.contains(taken, id);
        }),
      )) {
        const [id, label] = item;
        const nextLabel: string = out.some((nextItem) => {
          const l = nextItem[1];
          return h.equal(l, label);
        })
          ? `${label} (${id})`
          : label;
        out.push([id, nextLabel]);
      }
      h.truncate(out, 100);
      return out;
    } catch (error) {
      return h.propagate(error);
    }
  }

  drawPage() {
    const sounds = this.sounds();
    const pool = this.pool();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Plays a soundboard sound into the call when you disconnect from voice, so everyone there hears it. Files you add play on this computer only.",
        ),
      ]),
      uiLib.row([uiLib.settings_form(["sound_guild", "sound_id"])]),
      uiLib.row([uiLib.caption("Sounds")]),
      uiLib.row([uiLib.muted("The ones switched on play when you leave anywhere without a rule below.")]),
    ];
    for (const item of h.items(sounds)) {
      const sound = item;
      const id = h.replace(sound.key, ":", "_");
      let cells = [uiLib.icon_button(`play.${id}`, "play", `Play ${sound.name}`)];
      if (h.starts_with(sound.key, "f:")) {
        cells = h.append(cells, uiLib.small(uiLib.ghost(`drop.${id}`, "Remove")));
      }
      cells = h.append(cells, uiLib.toggle(`pool.${id}`, "", h.contains(pool, sound.key)));
      const description = h.starts_with(sound.key, "f:") ? "Your file" : "";
      rows = h.append(rows, uiLib.row([uiLib.setting_with(sound.name, description, cells)]));
    }
    if (pool.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("None is on, so leaving is silent except where a rule below picks a sound.")]),
      );
    }
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Add a sound file",
          "WAV, Ogg or MP3, up to 744 KB and 10 seconds. Kept in the plugin's storage.",
          uiLib.small(uiLib.secondary("import", "Choose a file…")),
        ),
      ]),
    );
    const rules = this.rules();
    const caption = rules.length === 0 ? "Servers and channels" : `Servers and channels · ${rules.length}`;
    rows = h.append(rows, uiLib.row([uiLib.caption(caption)]));
    let options = ["The sounds that are on", "Silence"];
    options = h.extended(
      options,
      h.map(h.iter(sounds), (sound) => sound.name),
    );
    const labels = h.collect(h.map(h.iter(options), h.as_str));
    if (rules.length === 0) {
      rulesEmpty(rows);
    }
    for (const item of h.items(h.enumerate(h.iter(rules)).take(30))) {
      const [index, rule] = item;
      let chosen;
      const asStrResult = h.as_str(rule.sound);
      if (asStrResult === "pool") {
        chosen = options[0];
      } else if (asStrResult === "silent") {
        chosen = options[1];
      } else {
        const key = asStrResult;
        chosen = h.map_or_else(
          sounds.find((sound) => sound.key === key),
          () => options[0],
          (sound) => h.clone(sound.name),
        );
      }
      const server = rule.server ? h.clone(rule.place) : serverOf(rule.place);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(
            h.map(server, (nextServer) => this.withIcon(nextServer)) ?? "",
            shown(rule.name),
            rule.server ? "Server" : "Voice channel",
            false,
            [uiLib.dropdown(`rule.${index}`, "", labels, chosen), uiLib.ghost(`unrule.${index}`, "Remove")],
          ),
        ]),
      );
    }
    for (const item of h.items([
      ["server", "a server", "Reading your servers…"],
      [
        "channel",
        "a voice channel",
        "Voice channels show up here once you've been in them while the plugin runs.",
      ],
    ])) {
      const kind = item[0];
      const singular = item[1];
      const empty = item[2];
      const candidates = this.candidates(kind);
      if (h.is_empty(candidates)) {
        rows = h.append(rows, uiLib.row([uiLib.muted(empty)]));
        continue;
      }
      const nextOptions = h.collect(
        h.map(h.iter(candidates), (nextItem) => {
          const [id, label] = nextItem;
          const server = kind === "server" ? h.clone(id) : serverOf(id);
          return [h.clone(label), h.map(server, (nextServer) => this.withIcon(nextServer)) ?? ""];
        }),
      );
      const nextLabels = h.collect(
        h.map(h.iter(candidates), (nextItem) => {
          const label = nextItem[1];
          return h.as_str(label);
        }),
      );
      const chosen = h.otherwise(
        h.clone(h.filter(h.get(this.choosing, kind), (c) => h.contains(nextLabels, h.as_str(c)))),
        () => nextLabels[0],
      );
      const description = kind === "channel" ? "A channel's rule comes before its server's." : "";
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with(`Add ${singular}`, description, [
            uiLib.picker_with_icons(`pick.${kind}`, "", nextOptions, chosen),
            uiLib.small(uiLib.secondary(`add.${kind}`, "Add")),
          ]),
        ]),
      );
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("When and how loud")]));
    rows = h.append(
      rows,
      uiLib.row([uiLib.settings_form(["volume", "order", "deafened", "move", "dm_calls"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  pageInput(id: string, value: string) {
    const keyOf = (rest: string) => h.replacen(rest, "_", ":", 1);
    if (id === "#opened") {
      const answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.handleReply("servers", answer);
      }
      this.drawPage();
      return;
    }
    if (id === "import") {
      const answer = this.host.ask(
        "files.open",
        {
          title: "a sound to play when you leave voice",
          extensions: ["wav", "ogg", "mp3"],
        },
        "open",
      );
      if (answer != null) {
        this.handleReply("open", answer);
      }
      return;
    }
    {
      const rest = h.strip_prefix(id, "play.");
      if (rest != null) {
        const key = keyOf(rest);
        if (key === BOARD) {
          this.previewBoard();
        } else {
          this.play(key, false);
        }
        return;
      }
    }
    {
      const rest = h.strip_prefix(id, "pool.");
      if (rest != null) {
        const key = keyOf(rest);
        let pool = this.pool();
        h.retain(pool, (known) => !h.equal(known, key));
        if (value === "true") {
          pool = h.append(pool, key);
        }
        putStored(this.host, "pool", pool);
      } else {
        const rest = h.strip_prefix(id, "drop.");
        if (rest != null) {
          const key = keyOf(rest);
          const n = h.strip_prefix(key, "f:");
          if (n != null) {
            const files = h.and_then(getStored(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
            h.retain(
              files,
              (file) =>
                !h.equal(
                  h.map(h.as_u64(h.get(file, "id")), (nextId) => h.to_string(nextId)),
                  n,
                ),
            );
            putStored(this.host, "files", files);
            removeStored(this.host, `file.${n}`);
            const rules = this.rules();
            for (const item of h.items(h.filter(h.iter(rules), (rule) => h.equal(rule.sound, key)))) {
              const rule = item;
              rule.sound = "pool";
            }
            this.putRules(rules);
          }
        } else {
          const kind = h.strip_prefix(id, "pick.");
          if (kind != null) {
            h.insert(this.choosing, kind, value);
            return;
          } else {
            const kind = h.strip_prefix(id, "add.");
            if (kind != null) {
              const candidates = this.candidates(kind);
              const chosen = h.remove(this.choosing, kind);
              const entry =
                h.find(h.iter(candidates), (item) => {
                  const label = item[1];
                  return h.equal(label, chosen);
                }) ?? h.first(candidates);
              if (entry != null) {
                const [place, label] = entry;
                let rules = this.rules();
                rules = h.append(
                  rules,
                  Object.assign(new Rule(), {
                    place: h.clone(place),
                    name: h.clone(label),
                    server: kind === "server",
                    sound: "silent",
                  }),
                );
                this.putRules(rules);
              }
            } else {
              const andThenResult = h.and_then(h.strip_prefix(id, "unrule."), (n) => h.ok(h.parse(n)));
              if (andThenResult != null) {
                const index = andThenResult;
                const rules = this.rules();
                if (index < rules.length) {
                  h.remove(rules, index);
                  this.putRules(rules);
                }
              } else {
                const nextAndThenResult = h.and_then(h.strip_prefix(id, "rule."), (n) => h.ok(h.parse(n)));
                if (nextAndThenResult != null) {
                  const index = nextAndThenResult;
                  const sounds = this.sounds();
                  let nextSound;
                  if (value === "The sounds that are on") {
                    nextSound = "pool";
                  } else if (value === "Silence") {
                    nextSound = "silent";
                  } else {
                    const name = value;
                    const findResult = sounds.find((sound) => sound.name === name);
                    if (findResult != null) {
                      const sound = findResult;
                      nextSound = h.clone(sound.key);
                    } else return;
                  }
                  const rules = this.rules();
                  const rule = h.get_mut(rules, index);
                  if (rule != null) {
                    rule.sound = nextSound;
                    this.putRules(rules);
                  }
                } else {
                  return;
                }
              }
            }
          }
        }
      }
    }
    this.drawPage();
  }

  /** Preview, as the original's play button: the sound's file from Discord's CDN, at 50, here only. */
  previewBoard() {
    const id = this.host.string("sound_id").trim();
    if (id.length === 0) return;
    const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(soundFile(id)), "preview");
    if (answer != null) {
      this.handleReply("preview", answer);
    }
  }

  readOn() {
    const reading = this.reading;
    if (reading == null) return;
    const body = reading[0];
    const bytes = reading[2];
    const payload = {
      body,
      offset: bytes.length,
      length: PIECE,
    };
    const answer = this.host.ask("http.read", payload, "read");
    if (answer != null) {
      this.handleReply("read", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      const entry = [tag, answer] as const;
      if (entry[0] === "preview" && h.has(entry[1], "ok")) {
        const response = entry[1].ok;
        let played;
        const nextEntry = [
          h.as_str(h.get(response, "body_base64")),
          h.as_u64(h.get(response, "body_id")),
        ] as const;
        if (!h.contains(h.range(200, 300), h.as_u64(h.get(response, "status")) ?? 0)) {
          played = undefined;
        } else if (nextEntry[0] != null) {
          const bytes = nextEntry[0];
          played = {
            sound_base64: bytes,
            volume: 50,
          };
        } else if (nextEntry[0] == null && nextEntry[1] != null) {
          const body = nextEntry[1];
          played = {
            body,
            volume: 50,
          };
        } else {
          played = undefined;
        }
        const payload = played;
        if (payload != null) {
          post("audio.play", payload);
        } else {
          uiLib.toast("Couldn't download that soundboard sound: check its ID");
        }
      } else if (entry[0] === "preview" && (h.has(entry[1], "denied") || h.has(entry[1], "error"))) {
        const reason = h.reason(entry[1]);
        uiLib.toast(`Couldn't download that soundboard sound: ${reason}`);
      } else if (entry[0] === "servers" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
        const servers = entry[1].ok;
        for (const item of h.items(servers)) {
          const server = item;
          const nextEntry = [
            h.as_str(server?.id),
            h.filter(h.as_str(server?.icon), (icon) => h.starts_with(icon, "https://")),
          ] as const;
          if (nextEntry[0] != null && nextEntry[1] != null) {
            const [id, icon] = nextEntry;
            h.insert(this.icons, server_id(id), icon);
          }
        }
        this.servers = h.collect(
          h.filter_map(h.iter(servers), (server) => {
            try {
              const id = h.requireValue(h.as_str(h.get(server, "id")));
              return [server_id(id), h.as_str(h.get(server, "name")) ?? id];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        h.sort_by_key(this.servers, (item) => {
          const name = item[1];
          return name.toLowerCase();
        });
        this.drawPage();
      } else if (entry[0] === "open" && h.has(entry[1], "ok")) {
        const opened = entry[1].ok;
        if (h.get(opened, "opened") !== true) return;
        const nextEntry = [
          h.as_u64(h.get(opened, "body")),
          h.as_str(h.get(opened, "name")) ?? "sound",
        ] as const;
        if (nextEntry[0] == null) return;
        const [body, name] = nextEntry;
        const bytes = h.as_u64(h.get(opened, "bytes")) ?? 0;
        const playableResult = playable(name, h.as_str(h.get(opened, "type")) ?? "", bytes);
        if (h.failed(playableResult)) {
          const why = playableResult.failure;
          post("http.release", {
            body,
          });
          uiLib.toast(`Couldn't add the sound: ${why}`);
          return;
        }
        this.reading = [body, name, []];
        this.readOn();
      } else if (entry[0] === "read" && h.has(entry[1], "ok")) {
        const piece = entry[1].ok;
        const takeResult = h.take(this.reading, (v) => (this.reading = undefined));
        if (takeResult == null) return;
        const body = takeResult[0];
        const name = takeResult[1];
        const got = takeResult[2];
        {
          const data = h.and_then(h.as_str(h.get(piece, "data_base64")), h.base64_decode);
          if (data != null) {
            h.extend_from_slice(got, data);
          }
        }
        if (h.get(piece, "eof") === false && h.integer(h.len(got)) <= MOST_BYTES) {
          this.reading = [body, name, got];
          this.readOn();
          return;
        }
        post("http.release", {
          body,
        });
        if (h.is_empty(got)) {
          uiLib.toast("Couldn't add the sound: the file came back empty");
          return;
        }
        if (h.integer(h.len(got)) > MOST_BYTES) {
          uiLib.toast(`Couldn't add the sound: the file is larger than ${Math.trunc(MOST_BYTES / 1024)} KB`);
          return;
        }
        const data = h.base64_encode(got);
        let files = h.and_then(getStored(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
        const id = h.map_or(
          h.max(h.filter_map(h.iter(files), (file) => h.as_u64(file?.id))),
          1,
          (n) => n + 1,
        );
        putStored(this.host, `file.${id}`, data);
        const nextShown = h.map_or(h.rsplit_once(name, "."), h.as_str(name), (item) => item[0]);
        files = h.append(files, {
          id,
          name: uiLib.clip(nextShown, 40),
        });
        putStored(this.host, "files", files);
        let pool = this.pool();
        pool = h.append(pool, `f:${id}`);
        putStored(this.host, "pool", pool);
        uiLib.toast(`Added ${nextShown} and switched it on`);
        this.drawPage();
      } else if (
        (entry[0] === "open" || entry[0] === "read") &&
        (h.has(entry[1], "denied") || h.has(entry[1], "error"))
      ) {
        const reason = h.reason(entry[1]);
        const takeResult = h.take(this.reading, (v) => (this.reading = undefined));
        if (takeResult != null) {
          const body = takeResult[0];
          post("http.release", {
            body,
          });
        }
        uiLib.toast(`Couldn't open the sound file: ${reason}`);
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    const askResult = this.host.ask("voice.state", {}, "call");
    if (askResult != null && h.has(askResult, "ok")) {
      const call = askResult.ok;
      this.call = Call.read(call);
    }
    if (this.call == null) {
      this.call = h.and_then(getStored(this.host, "call"), Call.read);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      if (tag === "call") {
        if (h.has(answer, "ok")) {
          const call = answer.ok;
          if (this.call == null) {
            this.call = Call.read(call);
          }
        }
        continue;
      }
      this.handleReply(tag, answer);
    }
  }

  handleHook(hook: Hook): Outcome {
    const leaving = "voice_leave" in hook.subject ? hook.subject.voice_leave : undefined;
    if (leaving != null) {
      const room = leaving.room;
      this.leaving(room);
    }
    return "unchanged";
  }

  handleEvent(event: Event) {
    if (event.kind === "voice_state") {
      const payload = h.clone(event.payload);
      this.voice(payload);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        this.pageInput(id, value);
      }
    }
  }
}

const plugin = new Exit();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
