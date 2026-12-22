import { ensureOwn } from "../../kit/collections";
import { call, register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asArray,
  asBoolean,
  asString,
  clamp,
  equal,
  getField,
  parseInteger,
  filterInPlace,
  trimEndMatches,
} from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";
import { MAX_PERCENT, setVolume, volume as voiceVolume } from "../../kit/voice";
export const NORMAL = 100;
export const STREAM_NORMAL = 54;

/** The slider value that is nothing chosen. */
export function normal(stream: boolean) {
  if (stream) return STREAM_NORMAL;
  return NORMAL;
}

/** Whether two slider readings are the same volume (the host rounds). */
export function same(a: number, b: number) {
  return Math.abs(a - b) <= 1;
}

/** A person id without a `discord:` prefix. */
export function bare(id: string) {
  return id.split(":").reverse()[0] ?? id;
}

/** What a field's text says, as a volume Yapfast takes: rounded, 0 to 400. */
export function parse(text: string) {
  const n = parseInteger(trimEndMatches(text.trim(), "%").trim());
  if (n == null) return;
  return Number.isFinite(n) ? Math.trunc(clamp(Math.round(n), 0.0, Number(MAX_PERCENT))) : undefined;
}
export function key(person: string, stream: boolean) {
  if (stream) return `${person}/stream`;
  return person;
}
export class Saved {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.user == null) delete result.user;
    if (this.stream == null) delete result.stream;
    return result;
  }
  user: number | undefined = undefined;
  stream: number | undefined = undefined;
}
export type Dialog = {
  person: string;
  name: string;
  stream: boolean;
  percent: number;
};
const host = new Host();
let saved: Record<string, Saved> = Object.create(null);
/** What was set (or found as it should be) in this call, with the percent: `person` or `person/stream`. */
let applied: Record<string, number> = Object.create(null);
let currentRoom: string | undefined;
let currentDialog: Dialog | undefined;
function onOpen(person: string, stream: boolean) {
  const nextPerson = bare(person);
  const volume = voiceVolume(nextPerson, stream);
  if (volume == null) {
    ui.toast("Volume can only be set for someone in your call.");
    return;
  }
  const name = nameOf(nextPerson);
  currentDialog = {
    person: nextPerson,
    name,
    stream,
    percent: volume.percent,
  };
  draw();
}
function nameOf(person: string) {
  const state = call("voice.state");
  if (state !== "unsupported" && "ok" in state)
    return state.ok?.people?.find(({ id }) => bare(id) === person)?.name ?? "This person";
  return "This person";
}
function draw() {
  const nextDialog = currentDialog;
  if (nextDialog == null) return;
  const title = nextDialog.stream ? "Stream Volume" : "User Volume";
  const rows = [
    ui.row([ui.title(title)]),
    ui.row([
      ui.muted(
        `${nextDialog.name}: type a number from 0 to 400, ${normal(nextDialog.stream)} is as they come.`,
      ),
    ]),
    ui.row([ui.number("percent", "Volume (%)", Number(nextDialog.percent), 0.0, Number(MAX_PERCENT), 1.0)]),
    ui.row([ui.atEnd(ui.button("reset", "Reset")), ui.atEnd(ui.primary("done", "Done"))]),
  ];
  ui.dialogAbout(nextDialog.person, ui.tree(rows));
}
/** Sets it now and keeps it (the default is nothing to keep). */
function apply(person: string, stream: boolean, percent: number) {
  setVolume(person, stream, percent).done();
  const entry = ensureOwn(saved, person, () => new Saved());
  entry[stream ? "stream" : "user"] = percent === normal(stream) ? undefined : percent;
  if (equal(entry, new Saved())) {
    delete saved[person];
  }
  applied[key(person, stream)] = percent;
  putStored(host, "saved", saved);
}
function dialogInput(id: string, value: string) {
  const dialog = currentDialog;
  if (dialog == null) return;
  if (id === "percent") {
    const percent = parse(value);
    if (percent != null) {
      apply(dialog.person, dialog.stream, percent);
      const open = currentDialog;
      if (open != null) {
        open.percent = percent;
      }
    }
  } else if (id === "reset") {
    const nextNormal = normal(dialog.stream);
    apply(dialog.person, dialog.stream, nextNormal);
    const open = currentDialog;
    if (open != null) {
      open.percent = nextNormal;
    }
    draw();
  } else if (id === "done") {
    currentDialog = undefined;
    ui.clearSlot("dialog");
  }
}
/** The call changed: set saved volumes again for whoever is newly there. */
function onCall(call: Json) {
  const room = asString(getField(call, "room"));
  if (room !== currentRoom) {
    applied = Object.create(null);
  }
  currentRoom = room;
  if (currentRoom == null || !host.boolean("reapply")) return;
  const people = (asArray(getField(call, "people")) ?? [])
    .filter((p) => !(p?.own === true))
    .map((p) => {
      const id = asString(p?.id);
      if (id == null) return;
      return [bare(id), asBoolean(p?.streaming) ?? false] as const;
    })
    .filter((value) => value != null);
  filterInPlace(applied, (k, item) => people.some(([id]) => bare(k.split("/")[0] ?? k) === id));
  for (const [id, streaming] of people) {
    for (const stream of [false, true]) {
      if (stream && !streaming) continue;
      const k = key(id, stream);
      const item = getField(saved, id);
      if (item == null) break;
      const nextEntry = stream ? item.stream : item.user;
      if (nextEntry == null) continue;
      const percent = nextEntry;
      if (Object.hasOwn(applied, k)) continue;
      const now = voiceVolume(id, stream)?.percent;
      if (now != null && !same(now, normal(stream)) && !same(now, percent)) {
        forget(id, stream);
        continue;
      }
      setVolume(id, stream, percent).done();
      applied[k] = percent;
    }
  }
}
/** Drops a saved number. */
function forget(person: string, stream: boolean) {
  const entry = getField(saved, person);
  if (entry != null) {
    if (stream) {
      entry.stream = undefined;
    } else {
      entry.user = undefined;
    }
    if (equal(entry, new Saved())) {
      delete saved[person];
    }
  }
  putStored(host, "saved", saved);
}
function handleResults(batch: Batch) {
  host.absorb(batch);
}
function handleEvent(event: Event) {
  if (event.kind === "voice_state") {
    onCall(event.payload);
  }
}
register({
  activate() {
    host.load(manifest);
    host.readAll();
    saved = getStored(host, "saved") ?? Object.create(null);
  },
  input(input: Input) {
    if (input.kind === "menu" && (input.action === "user" || input.action === "stream")) {
      const { action, target } = input;
      onOpen(target, action === "stream");
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const { id, value } = input;
      dialogInput(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentDialog = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
