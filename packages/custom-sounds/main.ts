import { post, register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import {
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  base64_encode as base64Encode,
  clamp,
  decimal,
  equal,
  error as failure,
  extend_from_slice as extendFromSlice,
  failed,
  filter as filterValue,
  format,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  integer as integerValue,
  is_some_and as matchesValue,
  json,
  json_to_string_pretty as jsonToStringPretty,
  log_info as logInfo,
  map as mapValue,
  map_or as mapOr,
  parse as parseInteger,
  reason as answerReason,
  retain,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, getStored, putStored, removeStored } from "../../kit/host";
import * as ui from "../../kit/ui";

export const SOUNDS = [
  ["deafen", "Deafen", "deafen"],
  ["mention", "Mention", "mention1"],
  ["message", "Message", "message1"],
  ["mute", "Mute", "mute"],
  ["stream_stop", "Stream Ended", "stream_ended"],
  ["stream_start", "Stream Started", "stream_started"],
  ["viewer_join", "Stream User Joined", "stream_user_joined"],
  ["viewer_leave", "Stream User Left", "stream_user_left"],
  ["undeafen", "Undeafen", "undeafen"],
  ["unmute", "Unmute", "unmute"],
  ["join", "User Join", "user_join"],
  ["leave", "User Leave", "user_leave"],
];
export const MOST_BYTES = 761_856;

export const CHUNK = 384 * 1024;
export const PIECE = 512 * 1024;

export function replacement(event: string, over: Override, file: string | undefined) {
  if (!over.enabled) return;
  if (over.selected !== "custom")
    return {
      event,
      volume: over.volume,
    };
  if (file != null)
    return {
      event,
      sound_base64: file,
      volume: over.volume,
    };
}

/** The sounds a search shows: by name or by id, any case. */
export function matches(query: string, name: string, id: string) {
  const nextQuery = query.trim().toLowerCase();
  return (
    nextQuery.length === 0 || name.toLowerCase().includes(nextQuery) || id.toLowerCase().includes(nextQuery)
  );
}

export function imported(text: string) {
  const file = json(text);
  if (file == null || failed(file)) return file;
  if (!Array.isArray(file.overrides)) return failure("it has no overrides");
  const entries: [string, Override][] = [];
  for (const setting of file.overrides)
    if (typeof setting?.id === "string") entries.push([setting.id, Override.read(setting)]);
  return entries;
}

export class Override {
  enabled = false;
  selected = "";
  volume = 0;
  file: string | undefined = undefined;
  static defaults() {
    return Object.assign(new Override(), {
      enabled: false,
      selected: "default",
      volume: 100,
      file: undefined,
    });
  }
  static read(value: Json) {
    return Object.assign(new Override(), {
      enabled: getField(value, "enabled") === true,
      selected: getField(value, "selectedSound") === "custom" ? "custom" : "default",
      volume: mapOr(asUnsigned(getField(value, "volume")), 100, (volume) =>
        Math.trunc(Math.min(volume, 100)),
      ),
      file: asString(getField(value, "selectedFileId")) || undefined,
    });
  }
  write() {
    return {
      enabled: this.enabled,
      selectedSound: this.selected,
      volume: this.volume,
      selectedFileId: this.file,
    };
  }
}

export type Reading = {
  body: number;
  name: string /** Discord's id of the sound it was uploaded for, or `import` for settings. */;
  target: string;
  bytes: number[];
};

const host = new Host();
let search = "";
let currentReading: Reading | undefined;
/** Whether a refusal from Yapfast was said. */
let said = false;

function getOverride(id: string) {
  return mapValue(getStored(host, `o.${id}`), (value) => Override.read(value)) ?? Override.defaults();
}

function saveOverride(id: string, over: Override) {
  putStored(host, `o.${id}`, over.write());
}
/** The uploaded files: `(id, name, chunks)`. */
function uploadedFiles() {
  const files = asArray(getStored(host, "files")) ?? [];
  const result: [string, string, number][] = [];
  for (const file of files)
    if (typeof file?.id === "string")
      result.push([file.id, asString(file.name) ?? "sound", asUnsigned(file.chunks) ?? 1]);
  return result;
}
/** A file's bytes, base64, as they were uploaded. */
function readFile(id: string) {
  const file = uploadedFiles().find(([known]) => known === id);
  if (!file) return;
  const chunks = file[2];
  let whole = "";
  for (let at = 0; at < chunks; at++) {
    const value = getStored(host, `file.${id}.${at}`);
    if (value == null) return;
    whole += value;
  }
  return whole;
}
/** Tells Yapfast what one sound plays now. */
function apply(event: string, id: string) {
  const over = getOverride(id);
  const file = over.file == null ? undefined : readFile(over.file);
  let answer;
  const payload = replacement(event, over, file);
  if (payload != null) {
    answer = host.ask("sounds.replace", payload, "replace");
  } else {
    answer = host.ask(
      "sounds.clear",
      {
        event,
      },
      "replace",
    );
  }
  const nextAnswer = answer;
  if (nextAnswer != null) {
    handleReply("replace", nextAnswer);
  }
}

function applyAll() {
  for (const item of SOUNDS) {
    const event = item[0];
    const id = item[2];
    apply(event, id);
  }
}
/** Preview, as `previewSound`: the sound as it is when the override is off or on Default, the file at its volume when on Custom. */
function preview(event: string, id: string) {
  const over = getOverride(id);
  if (over.enabled && over.selected === "custom") {
    const match = over.file == null ? undefined : readFile(over.file);
    if (match != null) {
      post("audio.play", {
        sound_base64: match,
        volume: over.volume,
      });
    } else {
      ui.toast("No custom sound file available for preview");
    }
    return;
  }
  post("audio.play_builtin", {
    sound: event,
  });
}

function draw() {
  const rows = [
    ui.row([
      ui.end_buttons([
        ui.small(ui.primary("import", "Import")),
        ui.small(ui.secondary("export", "Export")),
        ui.small(ui.danger("reset", "Reset all")),
        ui.small(ui.ghost("debug", "Debug")),
      ]),
    ]),
    ui.row([ui.caption("Search Sounds")]),
    ui.row([ui.input("search", "Search by name or ID", search)]),
  ];
  const files = uploadedFiles();
  for (const item of SOUNDS) {
    const name = item[1];
    const id = item[2];
    if (!matches(search, name, id)) continue;
    const over = getOverride(id);
    rows.push(ui.row([ui.switch_(`on.${id}`, name, "", over.enabled)]));
    if (!over.enabled) continue;
    rows.push(ui.end_buttons([ui.small(ui.primary(`preview.${id}`, "Preview"))]));
    rows.push(ui.row([ui.slider(`volume.${id}`, "Volume", Number(over.volume), 0.0, 100.0)]));
    const source = over.selected === "custom" ? "Custom" : "Default";
    rows.push(
      ui.row([
        ui.setting("Sound source", "", ui.dropdown(`source.${id}`, "", ["Default", "Custom"], source)),
      ]),
    );
    if (over.selected !== "custom") continue;
    let names = ["Select a file..."];
    for (const [, name] of files) names.push(name);
    const chosen = files.find(([id]) => id === over.file)?.[1] ?? "Select a file...";
    rows.push(ui.row([ui.setting("Custom file", "", ui.dropdown(`file.${id}`, "", names, chosen))]));
    const buttons = [ui.small(ui.secondary(`upload.${id}`, "Upload new"))];
    if (
      matchesValue(over.file, (file) =>
        files.some((nextItem) => {
          const known = nextItem[0];
          return equal(known, file);
        }),
      )
    ) {
      buttons.push(ui.small(ui.danger(`delete.${id}`, "Delete selected file")));
    }
    rows.push(ui.end_buttons(buttons));
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function pageInput(id: string, value: string) {
  const sound = (rest: string) =>
    SOUNDS.find((item) => {
      const known = item[2];
      return known === rest;
    });
  if (id === "#opened") {
    draw();
    return;
  }
  if (id === "search") {
    search = value;
  } else if (id === "import") {
    open("import", "settings to import", ["json"]);
    return;
  } else if (id === "export") {
    exportOverrides();
    return;
  } else if (id === "reset") {
    for (const item of SOUNDS) {
      const nextId = item[2];
      saveOverride(nextId, Override.defaults());
    }
    applyAll();
    ui.toast("All overrides reset successfully!");
  } else if (id === "debug") {
    debug();
    return;
  } else {
    const [action, key] = id.split(".", 2);
    const match = sound(key);
    if (!match || id !== action + "." + key) return;
    const [event, label, soundId] = match;
    if (action === "preview") return preview(event, soundId);
    if (action === "upload") return open(soundId, `a sound for ${label}`, ["wav", "ogg", "mp3"]);
    const over = getOverride(soundId);
    switch (action) {
      case "on":
        over.enabled = value === "true";
        break;
      case "source":
        over.selected = value === "Custom" ? "custom" : "default";
        break;
      case "file":
        over.file = uploadedFiles().find(([, name]) => name === value)?.[0];
        break;
      case "volume": {
        const amount = decimal(value);
        if (amount == null) return;
        over.volume = clamp(Math.round(amount), 0, 100);
        break;
      }
      case "delete":
        if (over.file == null) return draw();
        dropFile(over.file);
        over.file = undefined;
        over.selected = "default";
        break;
      default:
        return;
    }
    saveOverride(soundId, over);
    apply(event, soundId);
    if (action === "volume") return;
    if (action === "delete") ui.toast("File deleted successfully");
  }
  draw();
}

function open(target: string, title: string, extensions: string[]) {
  if (currentReading != null) return;
  const answer = host.ask(
    "files.open",
    {
      title,
      extensions,
    },
    `open.${target}`,
  );
  if (answer != null) {
    handleReply(`open.${target}`, answer);
  }
}

function dropFile(id: string) {
  const files = asArray(getStored(host, "files")) ?? [];
  const chunks = mapOr(
    uploadedFiles().find((item) => {
      const known = item[0];
      return known === id;
    }),
    0,
    (item) => item[2],
  );
  retain(files, (file) => asString(file?.id) !== id);
  putStored(host, "files", files);
  for (let at = 0; at < chunks; at++) {
    removeStored(host, `file.${id}.${at}`);
  }
}
/** Keeps an uploaded file, in chunks one call carries. */
function keepFile(name: string, bytes: number[]) {
  const files = asArray(getStored(host, "files")) ?? [];
  let highest = 0;
  for (const file of files) highest = Math.max(highest, parseInteger(file?.id) ?? 0);
  const id = String(highest + 1);
  const chunks = Math.ceil(bytes.length / CHUNK);
  for (let at = 0; at < chunks; at++) {
    const chunk = bytes.slice(at * CHUNK, (at + 1) * CHUNK);
    putStored(host, `file.${id}.${at}`, base64Encode(chunk));
  }
  files.push({
    id,
    name: ui.clip(name, 60),
    chunks,
  });
  putStored(host, "files", files);
  return id;
}

function exportOverrides() {
  const overrides = SOUNDS.map((item) => {
    const id = item[2];
    const over = getOverride(id);
    return over.enabled || over.selected !== "default"
      ? {
          id,
          enabled: over.enabled,
          selectedSound: over.selected,
          selectedFileId: over.file,
          volume: over.volume,
        }
      : undefined;
  }).filter((value) => value != null);
  const count = overrides.length;
  const payload = {
    overrides,
    __note: "Audio files are not included in exports and will need to be re-uploaded after import",
  };
  const text = jsonToStringPretty(payload) ?? "";
  const answer = host.ask(
    "files.save",
    {
      name: "customSounds-settings.json",
      text,
    },
    `export.${count}`,
  );
  if (answer != null) {
    handleReply(`export.${count}`, answer);
  }
}

function debug() {
  const files = uploadedFiles();
  logInfo(`[CustomSounds] Stored files: ${files.length}`);
  for (const item of files) {
    const id = item[0];
    const name = item[1];
    const chunks = item[2];
    logInfo(`[CustomSounds] File ${id}: ${name}, ${chunks} chunk(s)`);
  }
  let enabled = 0;
  for (const item of SOUNDS) {
    const name = item[1];
    const id = item[2];
    const over = getOverride(id);
    enabled += Number(over.enabled);
    logInfo(
      `[CustomSounds] ${id} (${name}): enabled ${over.enabled}, selectedSound ${over.selected}, selectedFileId ${format(over.file, "?")}, volume ${over.volume}`,
    );
  }
  logInfo(`[CustomSounds] Total enabled overrides: ${enabled}`);
}
/** The next piece of the file being read, or what to do with it whole. */
function readOn() {
  const nextReading = currentReading;
  if (nextReading == null) return;
  const payload = {
    body: nextReading.body,
    offset: nextReading.bytes.length,
    length: PIECE,
  };
  const answer = host.ask("http.read", payload, "read");
  if (answer != null) {
    handleReply("read", answer);
  }
}

function readWhole(reading: Reading) {
  post("http.release", {
    body: reading.body,
  });
  if (reading.target === "import") {
    const overrides = imported(fromUtf8Lossy(reading.bytes));
    if (!failed(overrides)) {
      for (const item of SOUNDS) {
        const id = item[2];
        saveOverride(id, Override.defaults());
      }
      for (const [id, over] of overrides) {
        if (
          SOUNDS.some((nextItem) => {
            const known = nextItem[2];
            return known === id;
          })
        ) {
          saveOverride(id, over);
        }
      }
      applyAll();
      ui.toast("Settings imported successfully!");
    } else if (failed(overrides)) {
      ui.toast("Error importing settings. Check console for details.");
    }
    draw();
    return;
  }
  const match = SOUNDS.find((item) => {
    const id = item[2];
    return id === reading.target;
  });
  if (match == null) return;
  const event = match[0];
  const sound = match[2];
  const id = keepFile(reading.name, reading.bytes);
  const over = getOverride(sound);
  over.file = id;
  over.selected = "custom";
  saveOverride(sound, over);
  apply(event, sound);
  ui.toast(`File uploaded successfully: ${reading.name}`);
  draw();
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "replace") {
    if ((answer !== "unsupported" && "denied" in answer) || (answer !== "unsupported" && "error" in answer)) {
      const reason = answerReason(answer);
      if (!said) {
        said = true;
        ui.toast(`Couldn't change the sound: ${reason}`);
      }
    }
    return;
  }
  const count = stripPrefix(tag, "export.");
  if (count != null) {
    if (answer !== "unsupported" && "ok" in answer && getField(answer.ok, "saved") === true) {
      ui.toast(`Exported ${count} settings (audio files not included)`);
    } else if (
      (answer !== "unsupported" && "denied" in answer) ||
      (answer !== "unsupported" && "error" in answer)
    ) {
      const reason = answerReason(answer);
      ui.toast(`Couldn't export: ${reason}`);
    }
    return;
  }
  const target = stripPrefix(tag, "open.");
  if (target != null) {
    let nextOpened;
    if (answer !== "unsupported" && "ok" in answer) {
      const opened = answer.ok;
      nextOpened = opened;
    } else if (
      (answer !== "unsupported" && "denied" in answer) ||
      (answer !== "unsupported" && "error" in answer)
    ) {
      const reason = answerReason(answer);
      ui.toast(`Error uploading file: ${reason}`);
      return;
    } else {
      return;
    }
    const match = filterValue(
      asUnsigned(getField(nextOpened, "body")),
      (item) => getField(nextOpened, "opened") === true,
    );
    if (match == null) return;
    const body = match;
    const name = asString(getField(nextOpened, "name")) ?? "sound";
    const bytes = asUnsigned(getField(nextOpened, "bytes")) ?? 0;
    const limit = target === "import" ? 1 << 20 : MOST_BYTES;
    if (bytes > limit) {
      post("http.release", {
        body,
      });
      ui.toast(
        `${name} is ${Math.ceil(bytes / 1024)} KB: Yapfast takes a sound up to ${Math.trunc(MOST_BYTES / 1024)} KB, and plays its first 10 seconds`,
      );
      return;
    }
    if (target !== "import") {
      ui.toast("Uploading file...");
    }
    currentReading = {
      body,
      name,
      target,
      bytes: [],
    };
    readOn();
    return;
  }
  if (tag === "read") {
    const reading = currentReading;
    currentReading = undefined;
    if (reading == null) return;
    let nextPiece;
    if (answer !== "unsupported" && "ok" in answer) {
      const piece = answer.ok;
      nextPiece = piece;
    } else if (
      (answer !== "unsupported" && "denied" in answer) ||
      (answer !== "unsupported" && "error" in answer)
    ) {
      const reason = answerReason(answer);
      post("http.release", {
        body: reading.body,
      });
      ui.toast(`Error uploading file: ${reason}`);
      return;
    } else {
      return;
    }
    const data = mapValue(asString(getField(nextPiece, "data_base64")), base64Decode);
    if (data != null) {
      extendFromSlice(reading.bytes, data);
    }
    if (
      getField(nextPiece, "eof") === true ||
      integerValue(reading.bytes.length) >= Math.max(MOST_BYTES, 1 << 20)
    ) {
      readWhole(reading);
    } else {
      currentReading = reading;
      readOn();
    }
  }
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

register({
  activate() {
    for (const item of SOUNDS) {
      const event = item[0];
      const id = item[2];
      if (getOverride(id).enabled) {
        apply(event, id);
      }
    }
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id, value } = input;
      if (slot === "settings.page") {
        pageInput(id, value);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
