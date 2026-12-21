import {
  post,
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
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  base64_encode as base64Encode,
  clone,
  contains,
  equal,
  error as failure,
  extend_from_slice as extendFromSlice,
  failed,
  filter as filterValue,
  get as getField,
  get_mut as getMutableField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  insert,
  integer,
  is_empty as isEmpty,
  items,
  len as lengthOf,
  map as mapValue,
  map_or as mapOr,
  map_or_else as mapOrElse,
  parse as parseInteger,
  reason as answerReason,
  remove,
  replacen,
  retain,
  rsplit_once as rsplitOnce,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
  to_string as toString,
  truncate,
  wrapping_mul as wrappingMul,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import { server_id as serverId } from "../../kit/text";
import * as ui from "../../kit/ui";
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
  const [network, server, channel] = room.split(":");
  if (network === "discord" && channel !== undefined && server !== "@me") return server;
}

/** What leaving `call` plays: the channel's rule, else its server's, else the sounds that are on. `undefined` for silence. */
export function choice(call: Call, rules: Rule[]) {
  return mapOr(
    rules.find((rule) => !rule.server && rule.place === call.room) ??
      rules.find((rule) => rule.server && rule.place === call.server),
    "pool",
    (rule) => asString(rule.sound),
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
    x = wrappingMul(x, 0xff51_afd7_ed55_8ccd);
    x ^= x >> 33;
    at = Math.trunc((x >>> 0) % integer(pool.length));
  }
  return pool[at];
}

/** Whether a file the person picked can be played: a sound, small enough. */
export function playable(name: string, kind: string, bytes: number) {
  const lower = name.toLowerCase();
  const sound = kind.startsWith("audio/") || [".wav", ".ogg", ".mp3"].some((ext) => lower.endsWith(ext));
  if (!sound) return failure(`${name} isn't a WAV, Ogg or MP3 sound`);
  if (bytes > MOST_BYTES)
    return failure(
      `${name} is ${Math.ceil(bytes / 1024)} KB: Yapfast plays a plugin's sound up to ${Math.trunc(MOST_BYTES / 1024)} KB (and 10 seconds), so pick a shorter one`,
    );
}

/** A rule's place as shown: one kept with the speaker sign older versions put before a channel loses it, since its server's icon stands there. */
export function shown(name: string) {
  return stripPrefix(name, "🔊 ") ?? name;
}

export function rulesEmpty(rows: Json[]) {
  rows.push(
    ui.row([
      ui.muted(
        "None yet, so every call plays the sounds that are on. Add a server or a channel to give it its own sound or silence.",
      ),
    ]),
  );
}

export type Sound = {
  key: string;
  name: string;
};

export class Rule {
  place = "";
  name = "";
  server = false;
  sound = "";
  static read(value: Json) {
    const place = asString(getField(value, "place"));
    if (place == null) return;
    return Object.assign(new Rule(), {
      place,
      name: asString(getField(value, "name")) ?? "",
      server: getField(value, "server") === true,
      sound: asString(getField(value, "sound")) ?? "pool",
    });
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
    const room = asString(getField(value, "room"));
    if (room == null) return;
    return Object.assign(new Call(), {
      server: asString(getField(value, "server")) ?? serverOf(room),
      name: asString(getField(value, "name")) ?? "",
      deafened: getField(value, "deafened") === true,
      room,
    });
  }
  dm() {
    return this.server == null;
  }
}

const host = new Host();
let currentCall: Call | undefined;
let currentServers: [string, string][] = [];
/** Server icons by id, from `servers.list`. */
const icons: Record<string, string> = Object.create(null);
const choosing: Record<string, string> = Object.create(null);
/** A file being read in: its body, its name, and the bytes so far. */
let currentReading: [number, string, number[]] | undefined;
/** The call whose leaving `voice_pre_leave` already sounded, so the call ending doesn't play again. */
let sounded: string | undefined;

function availableSounds() {
  const id = host.string("sound_id");
  const name = id.trim().length === 0 ? "Soundboard sound (set its ID)" : `Soundboard sound ${id.trim()}`;
  const out = [
    {
      key: BOARD,
      name,
    },
  ];
  for (const file of items(asArray(getStored(host, "files")) ?? [])) {
    const entry = [asUnsigned(file?.id), asString(file?.name)] as const;
    if (entry[0] != null && entry[1] != null) {
      const [nextId, nextName] = entry;
      out.push({
        key: `f:${nextId}`,
        name: nextName,
      });
    }
  }
  return out;
}

function soundPool() {
  const known = availableSounds().map((sound) => sound.key);
  let pool;
  const keys = getStored(host, "pool");
  if (keys != null && Array.isArray(keys)) {
    pool = keys.map((key) => asString(key)).filter((value) => value != null);
  } else {
    pool = [BOARD];
  }
  return pool.filter((key) => contains(known, key));
}

function onRules() {
  const saved = getStored(host, "rules");
  if (saved != null && Array.isArray(saved)) {
    const rules = saved;
    return rules.map(Rule.read).filter((value) => value != null);
  } else {
    return [];
  }
}

function putRules(rules: Rule[]) {
  const value = rules.map((v) => v.write());
  putStored(host, "rules", value);
}
/** Plays a sound: the soundboard sound into the call while it is still there (`into_call`), a file here. */
function play(key: string, intoCall: boolean) {
  const volume = Math.min(100, Math.max(0, integerSetting(host, "volume")));
  if (key === BOARD) {
    if (intoCall) {
      playBoard();
    }
  } else {
    const id = stripPrefix(key, "f:");
    if (id != null) {
      const bytes = getStored(host, `file.${id}`);
      if (bytes != null) {
        post("audio.play", {
          sound_base64: bytes,
          volume,
        });
      } else {
        ui.toast("Couldn't play that sound: its file is gone, so add it again");
      }
    }
  }
}
/** The soundboard sound the settings name, sent into the call as the original sends it: by its ID and its server's. */
function playBoard() {
  const id = host.string("sound_id").trim();
  if (id.length === 0) return;
  const guild = host.string("sound_guild");
  const nextGuild = serverId(guild.trim());
  const payload: Fields = {
    sound: id,
  };
  if (nextGuild.length !== 0) {
    payload.server = nextGuild;
  }
  const answer = Request.create(SOUNDBOARD_PLAY, payload).call();
  if (refusal(answer) != null) {
    ui.toast("Oops! Something went wrong.");
  }
}
/** The person is leaving `room`, which is still open: the sound goes now, into the call for the soundboard's. */
function onLeaving(room: string) {
  let nextCall;
  const activeCall = currentCall;
  if (activeCall != null && activeCall.room === room) {
    const call = activeCall;
    nextCall = clone(call);
  } else {
    nextCall = Object.assign(new Call(), {
      room,
      server: serverOf(room),
    });
  }
  sounded = nextCall.room;
  leftAs(nextCall, true);
}
/** The call ended, or moved on from `left`, without a leave that sounded already. */
function leftCall(left: Call) {
  const played = sounded;
  sounded = undefined;
  if (played === left.room) return;
  leftAs(left, false);
}

function leftAs(left: Call, intoCall: boolean) {
  if (left.deafened && !host.boolean("deafened")) return;
  if (left.dm() && !host.boolean("dm_calls")) return;
  const selected = choice(left, onRules());
  if (selected === "silent") return;
  let key: string | undefined = selected;
  if (selected === "pool") {
    const turns = host.string("order") === "turns";
    const turn = getStored(host, "turn") ?? 0;
    key = pick(soundPool(), turns, turn, appNowMs());
    if (key != null && turns) putStored(host, "turn", turn + 1);
  } else if (!availableSounds().some((sound) => sound.key === selected)) key = soundPool()[0];
  if (key != null) play(key, intoCall);
}

function voice(payload: Json) {
  const before = currentCall;
  const now = Call.read(payload);
  currentCall = now;
  if (now) {
    if (!now.dm()) remember(now);
    if (before?.room !== now.room || before?.deafened !== now.deafened) putStored(host, "call", now);
  } else if (before) removeStored(host, "call");
  if (before && (!now || (before.room !== now.room && host.boolean("move")))) leftCall(before);
}

function remember(call: Call) {
  const saved = getStored(host, "calls");
  const calls = Array.isArray(saved) ? saved : [];
  if (calls.some((known) => known?.id === call.room)) return;
  calls.push({
    id: call.room,
    name: call.name,
    server: call.server,
  });
  if (calls.length > 100) calls.shift();
  putStored(host, "calls", calls);
}

function withIcon(server: string) {
  return icons[server] ?? "";
}

function serverName(id: string) {
  return currentServers.find(([known]) => known === id)?.[1];
}

function candidatesFor(kind: string) {
  const taken = onRules().map((rule) => rule.place);
  const pool: [string, string][] = [];
  if (kind === "server") pool.push(...currentServers);
  else
    for (const call of asArray(getStored(host, "calls")) ?? []) {
      if (typeof call?.id !== "string") continue;
      const name = asString(call.name) ?? "";
      const server = typeof call.server === "string" ? serverName(call.server) : undefined;
      pool.push([call.id, server != null ? `${name} · ${server}` : name]);
    }
  const out: [string, string][] = [];
  for (const [id, label] of pool.filter((nextItem) => {
    const id = nextItem[0];
    return !contains(taken, id);
  })) {
    const nextLabel: string = out.some((nextItem) => {
      const l = nextItem[1];
      return l === label;
    })
      ? `${label} (${id})`
      : label;
    out.push([id, nextLabel]);
  }
  truncate(out, 100);
  return out;
}

function drawPage() {
  const sounds = availableSounds();
  const pool = soundPool();
  const rows = [
    ui.row([
      ui.muted(
        "Plays a soundboard sound into the call when you disconnect from voice, so everyone there hears it. Files you add play on this computer only.",
      ),
    ]),
    ui.row([ui.settings_form(["sound_guild", "sound_id"])]),
    ui.row([ui.caption("Sounds")]),
    ui.row([ui.muted("The ones switched on play when you leave anywhere without a rule below.")]),
  ];
  for (const sound of sounds) {
    const id = sound.key.replaceAll(":", "_");
    const cells = [ui.icon_button(`play.${id}`, "play", `Play ${sound.name}`)];
    if (sound.key.startsWith("f:")) {
      cells.push(ui.small(ui.ghost(`drop.${id}`, "Remove")));
    }
    cells.push(ui.toggle(`pool.${id}`, "", contains(pool, sound.key)));
    const description = sound.key.startsWith("f:") ? "Your file" : "";
    rows.push(ui.row([ui.setting_with(sound.name, description, cells)]));
  }
  if (pool.length === 0) {
    rows.push(
      ui.row([ui.muted("None is on, so leaving is silent except where a rule below picks a sound.")]),
    );
  }
  rows.push(
    ui.row([
      ui.setting(
        "Add a sound file",
        "WAV, Ogg or MP3, up to 744 KB and 10 seconds. Kept in the plugin's storage.",
        ui.small(ui.secondary("import", "Choose a file…")),
      ),
    ]),
  );
  const rules = onRules();
  const caption = rules.length === 0 ? "Servers and channels" : `Servers and channels · ${rules.length}`;
  rows.push(ui.row([ui.caption(caption)]));
  const options = ["The sounds that are on", "Silence"];
  options.push(...sounds.map((sound) => sound.name));
  const labels = options;
  if (rules.length === 0) {
    rulesEmpty(rows);
  }
  for (const [index, rule] of [...rules.entries()].slice(0, 30)) {
    let chosen;
    const mode = asString(rule.sound);
    if (mode === "pool") {
      chosen = options[0];
    } else if (mode === "silent") {
      chosen = options[1];
    } else {
      const key = mode;
      chosen = mapOrElse(
        sounds.find((sound) => sound.key === key),
        () => options[0],
        (sound) => sound.name,
      );
    }
    const server = rule.server ? rule.place : serverOf(rule.place);
    rows.push(
      ui.row([
        ui.list_row(
          mapValue(server, (nextServer) => withIcon(nextServer)) ?? "",
          shown(rule.name),
          rule.server ? "Server" : "Voice channel",
          false,
          [ui.dropdown(`rule.${index}`, "", labels, chosen), ui.ghost(`unrule.${index}`, "Remove")],
        ),
      ]),
    );
  }
  for (const item of [
    ["server", "a server", "Reading your servers…"],
    [
      "channel",
      "a voice channel",
      "Voice channels show up here once you've been in them while the plugin runs.",
    ],
  ]) {
    const kind = item[0];
    const singular = item[1];
    const empty = item[2];
    const candidates = candidatesFor(kind);
    if (isEmpty(candidates)) {
      rows.push(ui.row([ui.muted(empty)]));
      continue;
    }
    const nextOptions = candidates.map(([id, label]) => {
      const server = kind === "server" ? id : serverOf(id);
      return [label, mapValue(server, (nextServer) => withIcon(nextServer)) ?? ""];
    });
    const nextLabels = candidates.map((nextItem) => {
      const label = nextItem[1];
      return asString(label);
    });
    const chosen =
      filterValue(getField(choosing, kind), (c) => contains(nextLabels, asString(c))) ?? nextLabels[0];
    const description = kind === "channel" ? "A channel's rule comes before its server's." : "";
    rows.push(
      ui.row([
        ui.setting_with(`Add ${singular}`, description, [
          ui.picker_with_icons(`pick.${kind}`, "", nextOptions, chosen),
          ui.small(ui.secondary(`add.${kind}`, "Add")),
        ]),
      ]),
    );
  }
  rows.push(ui.row([ui.caption("When and how loud")]));
  rows.push(ui.row([ui.settings_form(["volume", "order", "deafened", "move", "dm_calls"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function pageInput(id: string, value: string) {
  const keyOf = (rest: string) => replacen(rest, "_", ":", 1);
  if (id === "#opened") {
    const answer = host.ask("servers.list", {}, "servers");
    if (answer != null) {
      handleReply("servers", answer);
    }
    drawPage();
    return;
  }
  if (id === "import") {
    const answer = host.ask(
      "files.open",
      {
        title: "a sound to play when you leave voice",
        extensions: ["wav", "ogg", "mp3"],
      },
      "open",
    );
    if (answer != null) {
      handleReply("open", answer);
    }
    return;
  }
  {
    const rest = stripPrefix(id, "play.");
    if (rest != null) {
      const key = keyOf(rest);
      if (key === BOARD) {
        previewBoard();
      } else {
        play(key, false);
      }
      return;
    }
  }
  {
    const rest = stripPrefix(id, "pool.");
    if (rest != null) {
      const key = keyOf(rest);
      const pool = soundPool();
      retain(pool, (known) => known !== key);
      if (value === "true") {
        pool.push(key);
      }
      putStored(host, "pool", pool);
    } else {
      const rest = stripPrefix(id, "drop.");
      if (rest != null) {
        const key = keyOf(rest);
        const n = stripPrefix(key, "f:");
        if (n != null) {
          const files = asArray(getStored(host, "files")) ?? [];
          retain(
            files,
            (file) =>
              !equal(
                mapValue(asUnsigned(file?.id), (nextId) => toString(nextId)),
                n,
              ),
          );
          putStored(host, "files", files);
          removeStored(host, `file.${n}`);
          const rules = onRules();
          for (const rule of rules.filter((rule) => rule.sound === key)) {
            rule.sound = "pool";
          }
          putRules(rules);
        }
      } else {
        const kind = stripPrefix(id, "pick.");
        if (kind != null) {
          insert(choosing, kind, value);
          return;
        } else {
          const kind = stripPrefix(id, "add.");
          if (kind != null) {
            const candidates = candidatesFor(kind);
            const chosen = remove(choosing, kind);
            const entry =
              candidates.find((item) => {
                const label = item[1];
                return label === chosen;
              }) ?? candidates?.[0];
            if (entry != null) {
              const [place, label] = entry;
              const rules = onRules();
              rules.push(
                Object.assign(new Rule(), {
                  place,
                  name: label,
                  server: kind === "server",
                  sound: "silent",
                }),
              );
              putRules(rules);
            }
          } else {
            const match = parseInteger(stripPrefix(id, "unrule."));
            if (match != null) {
              const index = match;
              const rules = onRules();
              if (index < rules.length) {
                remove(rules, index);
                putRules(rules);
              }
            } else {
              const selection = parseInteger(stripPrefix(id, "rule."));
              if (selection != null) {
                const index = selection;
                const sounds = availableSounds();
                let nextSound;
                if (value === "The sounds that are on") {
                  nextSound = "pool";
                } else if (value === "Silence") {
                  nextSound = "silent";
                } else {
                  const name = value;
                  const found = sounds.find((sound) => sound.name === name);
                  if (found != null) {
                    const sound = found;
                    nextSound = sound.key;
                  } else return;
                }
                const rules = onRules();
                const rule = getMutableField(rules, index);
                if (rule != null) {
                  rule.sound = nextSound;
                  putRules(rules);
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
  drawPage();
}
/** Preview, as the original's play button: the sound's file from Discord's CDN, at 50, here only. */
function previewBoard() {
  const id = host.string("sound_id").trim();
  if (id.length === 0) return;
  const answer = host.ask("http.fetch", httpGet(soundFile(id)), "preview");
  if (answer != null) {
    handleReply("preview", answer);
  }
}

function readOn() {
  const reading = currentReading;
  if (reading == null) return;
  const body = reading[0];
  const bytes = reading[2];
  const payload = {
    body,
    offset: bytes.length,
    length: PIECE,
  };
  const answer = host.ask("http.read", payload, "read");
  if (answer != null) {
    handleReply("read", answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "preview" && hasField(answer, "ok")) {
    const response = answer.ok;
    const bytes = asString(getField(response, "body_base64"));
    const body = asUnsigned(getField(response, "body_id"));
    const status = asUnsigned(getField(response, "status")) ?? 0;
    if (status < 200 || status >= 300 || (bytes == null && body == null)) {
      ui.toast("Couldn't download that soundboard sound: check its ID");
      return;
    }
    if (bytes != null) post("audio.play", { sound_base64: bytes, volume: 50 });
    else post("audio.play", { body, volume: 50 });
  } else if (tag === "preview" && (hasField(answer, "denied") || hasField(answer, "error"))) {
    const reason = answerReason(answer);
    ui.toast(`Couldn't download that soundboard sound: ${reason}`);
  } else if (tag === "servers" && hasField(answer, "ok") && Array.isArray(answer.ok)) {
    const servers = answer.ok;
    for (const server of items(servers)) {
      const nextEntry = [
        asString(server?.id),
        filterValue(asString(server?.icon), (icon) => icon.startsWith("https://")),
      ] as const;
      if (nextEntry[0] != null && nextEntry[1] != null) {
        const [id, icon] = nextEntry;
        insert(icons, serverId(id), icon);
      }
    }
    currentServers = servers
      .map((server): [string, string] | undefined => {
        const id = asString(getField(server, "id"));
        if (id == null) return;
        return [serverId(id), asString(getField(server, "name")) ?? id];
      })
      .filter((value) => value != null);
    sortByKey(currentServers, (item) => {
      const name = item[1];
      return name.toLowerCase();
    });
    drawPage();
  } else if (tag === "open" && hasField(answer, "ok")) {
    const opened = answer.ok;
    if (getField(opened, "opened") !== true) return;
    const nextEntry = [
      asUnsigned(getField(opened, "body")),
      asString(getField(opened, "name")) ?? "sound",
    ] as const;
    if (nextEntry[0] == null) return;
    const [body, name] = nextEntry;
    const bytes = asUnsigned(getField(opened, "bytes")) ?? 0;
    const playableResult = playable(name, asString(getField(opened, "type")) ?? "", bytes);
    if (failed(playableResult)) {
      const why = playableResult.failure;
      post("http.release", {
        body,
      });
      ui.toast(`Couldn't add the sound: ${why}`);
      return;
    }
    currentReading = [body, name, []];
    readOn();
  } else if (tag === "read" && hasField(answer, "ok")) {
    const piece = answer.ok;
    const pending = currentReading;
    currentReading = undefined;
    if (pending == null) return;
    const body = pending[0];
    const name = pending[1];
    const got = pending[2];
    {
      const data = andThen(asString(getField(piece, "data_base64")), base64Decode);
      if (data != null) {
        extendFromSlice(got, data);
      }
    }
    if (getField(piece, "eof") === false && integer(lengthOf(got)) <= MOST_BYTES) {
      currentReading = [body, name, got];
      readOn();
      return;
    }
    post("http.release", {
      body,
    });
    if (isEmpty(got)) {
      ui.toast("Couldn't add the sound: the file came back empty");
      return;
    }
    if (integer(lengthOf(got)) > MOST_BYTES) {
      ui.toast(`Couldn't add the sound: the file is larger than ${Math.trunc(MOST_BYTES / 1024)} KB`);
      return;
    }
    const data = base64Encode(got);
    const files = asArray(getStored(host, "files")) ?? [];
    let id = 1;
    for (const file of files) if (Number.isInteger(file?.id) && file.id >= id) id = file.id + 1;
    putStored(host, `file.${id}`, data);
    const nextShown = mapOr(rsplitOnce(name, "."), asString(name), (item) => item[0]);
    files.push({
      id,
      name: ui.clip(nextShown, 40),
    });
    putStored(host, "files", files);
    const pool = soundPool();
    pool.push(`f:${id}`);
    putStored(host, "pool", pool);
    ui.toast(`Added ${nextShown} and switched it on`);
    drawPage();
  } else if (
    (tag === "open" || tag === "read") &&
    (hasField(answer, "denied") || hasField(answer, "error"))
  ) {
    const reason = answerReason(answer);
    const pending = currentReading;
    currentReading = undefined;
    if (pending != null) {
      const body = pending[0];
      post("http.release", {
        body,
      });
    }
    ui.toast(`Couldn't open the sound file: ${reason}`);
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === "call") {
      if (answer !== "unsupported" && "ok" in answer) {
        const call = answer.ok;
        if (currentCall == null) {
          currentCall = Call.read(call);
        }
      }
      continue;
    }
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "voice_state") {
    const payload = event.payload;
    voice(payload);
  }
}

register({
  activate() {
    host.load(manifest);
    const reply = host.ask("voice.state", {}, "call");
    if (reply != null && hasField(reply, "ok")) {
      const call = reply.ok;
      currentCall = Call.read(call);
    }
    if (currentCall == null) {
      currentCall = andThen(getStored(host, "call"), Call.read);
    }
  },
  hook(hook: Hook): Outcome {
    const leaving = "voice_leave" in hook.subject ? hook.subject.voice_leave : undefined;
    if (leaving != null) {
      const room = leaving.room;
      onLeaving(room);
    }
    return "unchanged";
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        pageInput(id, value);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
