import { register, post, type Answer, type Batch, type Event, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bool as asBoolean,
  as_str as asString,
  clamp,
  find as findItem,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  http_HttpResponse_is_success as isSuccess,
  is_alphanumeric as isAlphanumeric,
  is_some_and as matchesValue,
  matches,
  message as eventMessage,
  remove,
  retain,
  timers_after as timersAfter,
  trim_matches as trimMatches,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

export const URL = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.mp3";
export const URL_HD = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.wav";
export const GAP_MS = 300;
export const MOST_BOOMS = 10;

export function countMoyai(text: string) {
  let count = matches(text, "🗿").count();
  let rest = text;
  let start;
  while ((start = rest.indexOf(":")) >= 0) {
    const after = rest.slice(start + 1);
    const match = findItem(after, ":");
    if (match == null) break;
    const end = match;
    const name = after.slice(0, end);
    if (name.length !== 0 && [...name].every((c) => isAlphanumeric(c) || c === "_") && isMoyaiName(name)) {
      count += 1;
      rest = after.slice(end + 1);
    } else {
      rest = after;
    }
  }
  return Math.min(count, MOST_BOOMS);
}

/** Whether an emoji's name is a moyai: the emoji, or `moyai` or `moai` in it. */
export function isMoyaiName(name: string) {
  const nextName = name.toLowerCase();
  return nextName === "🗿" || nextName.includes("moyai") || nextName.includes("moai");
}
const host = new Host();
let open = "";
let last = 0;

/** Whether the window has lost focus, as `app_focus` last said. */
let away = false;

/** The people you blocked, for Ignore Blocked. */
let blocked: string[] = [];

/** Each downloaded recording, by address. */
const sounds: Record<string, { variant: "Bytes"; data: string } | { variant: "Body"; data: string }> =
  Object.create(null);

/** Addresses asked for and not answered yet. */
const currentAsked = new Set<string>();

/** Booms still to play for the messages seen, one every 300 ms. */
let queued: number[] = [];
let waiting = false;

/** Plays the recording for the chosen quality, downloading it first when it isn't here: the original sets an audio element's source each time. */
function boom() {
  if (away && !host.boolean("unfocused")) return;
  const now = appNowMs();
  const gap = Math.trunc(Math.max(integerSetting(host, "cooldown"), 0)) * 1000;
  if (last !== 0 && Math.max(0, now - last) < gap) return;
  last = now;
  play();
}

/** One message's booms: one now, and the rest 300 ms apart, each message on its own. */
function booms(count: number) {
  if (count === 0) return;
  boom();
  if (count > 1) {
    queued.push(count - 1);
    if (!waiting) {
      waiting = true;
      timersAfter(GAP_MS, "boom");
    }
  }
}

/** The recording to play: the chosen quality's. */
function soundUrl() {
  if (host.string("quality") === "HD") return URL_HD;
  return URL;
}

function play() {
  const url = soundUrl();
  const saved = getField(sounds, url);
  if (saved == null) {
    fetch(url);
    return;
  }
  const sound = saved;
  const volume = clamp(integerSetting(host, "volume"), 0, 100);
  if (sound?.variant === "Bytes") {
    const nextSound = sound.data;
    post("audio.play", {
      sound_base64: nextSound,
      volume,
    });
  } else if (sound?.variant === "Body") {
    const body = sound.data;
    const answer = host.ask(
      "audio.play",
      {
        body,
        volume,
      },
      "played",
    );
    if (answer != null) {
      handleReply("played", answer);
    }
  }
}

function fetch(url: string) {
  if (currentAsked.has(url)) return;
  currentAsked.add(url);
  const answer = host.ask("http.fetch", httpGet(url), url);
  if (answer != null) {
    handleReply(url, answer);
  }
}

/** Whether `person` is one you blocked and Ignore Blocked is on. */
function ignored(person: string | undefined) {
  return host.boolean("ignore_blocked") && matchesValue(person, (nextPerson) => blocked.includes(nextPerson));
}

function readBlocked() {
  if (!host.boolean("ignore_blocked")) return;
  const answer = host.ask("people.blocked", {}, "blocked");
  if (answer != null) {
    handleReply("blocked", answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "played") {
    if (!!hasField(answer, "error") && remove(sounds, URL_HD) != null) {
      fetch(URL_HD);
    }
    return;
  }
  if (tag === "blocked") {
    if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
      const people = answer.ok;
      blocked = [
        ...new Set(people.map((person) => asString(getField(person, "id"))).filter((value) => value != null)),
      ];
    }
    return;
  }
  currentAsked.delete(tag);
  if (hasField(answer, "ok") && isSuccess(answer.ok) && Number(getField(answer.ok, "bytes")) > 0) {
    const encoded = asString(getField(answer.ok, "body_base64"));
    const body = getField(answer.ok, "body_id");
    if (encoded != null || body != null) {
      sounds[tag] = encoded != null ? { variant: "Bytes", data: encoded } : { variant: "Body", data: body };
      play();
      return;
    }
  }
  ui.toast("Moyai couldn't download its sound from GitHub");
}

/** The settings page: the original's settings, then the port's own. */
function drawPage() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Moyai", [form(["volume", "unfocused", "ignore_bots", "ignore_blocked"])]);
  rows.push(
    ...ui.group("Added in this port", [form(["messages", "reactions", "own", "open_only", "cooldown"])]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

/** Whether `room` is the open conversation (when Only In The Open One is on). */
function here(room: string | undefined) {
  if (!host.boolean("open_only")) return true;
  return matchesValue(room, (nextRoom) => nextRoom === open);
}

function activate(): undefined {
  host.load(manifest);
  readBlocked();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (answers.settings.some((key) => key === "ignore_blocked")) {
    readBlocked();
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    if (slot === "settings.page" && id === "#opened") {
      drawPage();
    }
  }
}

function handleEvent(event: Event) {
  if (event.kind === "app_focus") {
    away = asBoolean(getField(event.payload, "focused")) === false;
    return;
  }
  if (event.kind === "room_selected") {
    open = event.room ?? "";
  } else if (event.kind === "message_create") {
    const messageValue = eventMessage(event);
    if (messageValue == null) return;
    const message = messageValue;
    if (
      !host.boolean("messages") ||
      !here(event.room) ||
      (message.author.own && !host.boolean("own")) ||
      (message.author.bot && host.boolean("ignore_bots")) ||
      ignored(asString(message.author.id))
    )
      return;
    const count = countMoyai(!message.body_raw?.length ? message.body : message.body_raw);
    booms(count);
  } else if (event.kind === "reaction_add") {
    if (
      !host.boolean("reactions") ||
      !here(event.room) ||
      (event.own && !host.boolean("own")) ||
      ignored(event.author)
    )
      return;
    const payload = event.payload;
    const said = (key: string) =>
      matchesValue(asString(getField(payload, key)), (name) => isMoyaiName(trimMatches(name, ":")));
    if (said("emoji") || said("key")) {
      boom();
    }
  }
}

function handleTimer(tag: string) {
  if (tag !== "boom") return;
  queued = queued.map((left) => left - 1);
  const booming = queued.length;
  retain(queued, (left) => left > 0);
  for (let remaining = booming; remaining > 0; remaining--) {
    boom();
  }
  if (queued.length === 0) {
    waiting = false;
  } else {
    timersAfter(GAP_MS, "boom");
  }
}

function handleCommand(): Reply {
  play();
  return "none";
}

register({
  activate,
  input: handleInput,
  command: handleCommand,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
