import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import * as h from "../../kit/helpers";
import { Host, getStored, post, putStored, removeStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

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
  try {
    if (!over.enabled) return;
    if (over.selected === "custom") {
      const nextFile = h.requireValue(file);
      return {
        event,
        sound_base64: nextFile,
        volume: over.volume,
      };
    }
    return {
      event,
      volume: over.volume,
    };
  } catch (error) {
    return h.propagate(error);
  }
}

/** The sounds a search shows: by name or by id, any case. */
export function matches(query: string, name: string, id: string) {
  const nextQuery = query.trim().toLowerCase();
  return (
    nextQuery.length === 0 ||
    h.contains(name.toLowerCase(), nextQuery) ||
    h.contains(id.toLowerCase(), nextQuery)
  );
}

export function imported(text: string) {
  try {
    const file = h.requireValue(h.map_err(h.json(text), (error: unknown) => h.to_string(error)));
    const asArrayResult = h.as_array(file?.overrides);
    if (asArrayResult == null) return h.error("it has no overrides");
    const overrides = asArrayResult;
    return h.collect(
      h.filter_map(h.iter(overrides), (setting) => {
        try {
          return [h.requireValue(h.as_str(setting?.id)), Override.read(setting)];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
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
      enabled: h.get(value, "enabled") === true,
      selected: (() => {
        const asStrResult = h.as_str(h.get(value, "selectedSound"));
        if (asStrResult != null && asStrResult === "custom") return "custom";
        return "default";
      })(),
      volume: h.map_or(h.as_u64(h.get(value, "volume")), 100, (volume) => Math.trunc(Math.min(volume, 100))),
      file: h.filter(h.as_str(h.get(value, "selectedFileId")), (id) => !h.is_empty(id)),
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

export class Reading {
  body = 0;
  name = "";

  /** Discord's id of the sound it was uploaded for, or `import` for settings. */
  target = "";
  bytes: number[] = [];
}

export class Sounds {
  host = new Host();
  search = "";
  reading: Reading | undefined = undefined;

  /** Whether a refusal from Yapfast was said. */
  said = false;

  over(id: string) {
    return h.map(getStored(this.host, `o.${id}`), (value) => Override.read(value)) ?? Override.defaults();
  }

  putOver(id: string, over: Override) {
    putStored(this.host, `o.${id}`, over.write());
  }

  /** The uploaded files: `(id, name, chunks)`. */
  files() {
    try {
      return h.collect(
        h.filter_map(
          h.iter(h.and_then(getStored(this.host, "files"), (files) => h.clone(h.as_array(files))) ?? []),
          (file) => {
            try {
              return [
                h.requireValue(h.as_str(file?.id)),
                h.as_str(file?.name) ?? "sound",
                h.as_u64(file?.chunks) ?? 1,
              ];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** A file's bytes, base64, as they were uploaded. */
  file(id: string) {
    try {
      const requireValueResult = h.requireValue(
        h.find(h.iter(this.files()), (item) => {
          const known = item[0];
          return h.equal(known, id);
        }),
      );
      const chunks = requireValueResult[2];
      let whole = "";
      for (const at of h.items(h.range(0, chunks))) {
        whole += h.requireValue(getStored(this.host, `file.${id}.${at}`));
      }
      return whole;
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Tells Yapfast what one sound plays now. */
  apply(event: string, id: string) {
    const over = this.over(id);
    const file = h.and_then(over.file, (file) => this.file(file));
    let answer;
    const payload = replacement(event, over, file);
    if (payload != null) {
      answer = this.host.ask("sounds.replace", payload, "replace");
    } else {
      answer = this.host.ask(
        "sounds.clear",
        {
          event,
        },
        "replace",
      );
    }
    const nextAnswer = answer;
    if (nextAnswer != null) {
      this.handleReply("replace", nextAnswer);
    }
  }

  applyAll() {
    for (const item of SOUNDS) {
      const event = item[0];
      const id = item[2];
      this.apply(event, id);
    }
  }

  /** Preview, as `previewSound`: the sound as it is when the override is off or on Default, the file at its volume when on Custom. */
  preview(event: string, id: string) {
    const over = this.over(id);
    if (over.enabled && over.selected === "custom") {
      const andThenResult = h.and_then(over.file, (file) => this.file(file));
      if (andThenResult != null) {
        const file = andThenResult;
        post("audio.play", {
          sound_base64: file,
          volume: over.volume,
        });
      } else {
        uiLib.toast("No custom sound file available for preview");
      }
      return;
    }
    post("audio.play_builtin", {
      sound: event,
    });
  }

  draw() {
    let rows = [
      uiLib.row([
        uiLib.end_buttons([
          uiLib.small(uiLib.primary("import", "Import")),
          uiLib.small(uiLib.secondary("export", "Export")),
          uiLib.small(uiLib.danger("reset", "Reset all")),
          uiLib.small(uiLib.ghost("debug", "Debug")),
        ]),
      ]),
      uiLib.row([uiLib.caption("Search Sounds")]),
      uiLib.row([uiLib.input("search", "Search by name or ID", this.search)]),
    ];
    const files = this.files();
    for (const item of SOUNDS) {
      const name = item[1];
      const id = item[2];
      if (!matches(this.search, name, id)) continue;
      const over = this.over(id);
      rows.push(uiLib.row([uiLib.switch_(`on.${id}`, name, "", over.enabled)]));
      if (!over.enabled) continue;
      rows.push(uiLib.end_buttons([uiLib.small(uiLib.primary(`preview.${id}`, "Preview"))]));
      rows.push(uiLib.row([uiLib.slider(`volume.${id}`, "Volume", Number(over.volume), 0.0, 100.0)]));
      const source = over.selected === "custom" ? "Custom" : "Default";
      rows.push(
        uiLib.row([
          uiLib.setting(
            "Sound source",
            "",
            uiLib.dropdown(`source.${id}`, "", ["Default", "Custom"], source),
          ),
        ]),
      );
      if (over.selected !== "custom") continue;
      let names = ["Select a file..."];
      names = h.extended(
        names,
        h.map(h.iter(files), (nextItem) => {
          const nextName = nextItem[1];
          return h.as_str(nextName);
        }),
      );
      const chosen = h.map_or(
        h.and_then(over.file, (file) =>
          h.find(h.iter(files), (nextItem) => {
            const known = nextItem[0];
            return h.equal(known, file);
          }),
        ),
        "Select a file...",
        (nextItem) => {
          const nextName = nextItem[1];
          return h.as_str(nextName);
        },
      );
      rows.push(
        uiLib.row([uiLib.setting("Custom file", "", uiLib.dropdown(`file.${id}`, "", names, chosen))]),
      );
      let buttons = [uiLib.small(uiLib.secondary(`upload.${id}`, "Upload new"))];
      if (
        h.is_some_and(over.file, (file) =>
          h.any(h.iter(files), (nextItem) => {
            const known = nextItem[0];
            return h.equal(known, file);
          }),
        )
      ) {
        buttons.push(uiLib.small(uiLib.danger(`delete.${id}`, "Delete selected file")));
      }
      rows.push(uiLib.end_buttons(buttons));
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  pageInput(id: string, value: string) {
    const sound = (rest: string) =>
      SOUNDS.find((item) => {
        const known = item[2];
        return known === rest;
      });
    if (id === "#opened") {
      this.draw();
      return;
    }
    if (id === "search") {
      this.search = value;
    } else if (id === "import") {
      this.open("import", "settings to import", ["json"]);
      return;
    } else if (id === "export") {
      this.export();
      return;
    } else if (id === "reset") {
      for (const item of SOUNDS) {
        const nextId = item[2];
        this.putOver(nextId, Override.defaults());
      }
      this.applyAll();
      uiLib.toast("All overrides reset successfully!");
    } else if (id === "debug") {
      this.debug();
      return;
    } else {
      const andThenResult = h.and_then(h.strip_prefix(id, "on."), sound);
      if (andThenResult != null) {
        const event = andThenResult[0];
        const nextSound = andThenResult[2];
        const over = this.over(nextSound);
        over.enabled = value === "true";
        this.putOver(nextSound, over);
        this.apply(event, nextSound);
      } else {
        const nextAndThenResult = h.and_then(h.strip_prefix(id, "preview."), sound);
        if (nextAndThenResult != null) {
          const event = nextAndThenResult[0];
          const nextSound = nextAndThenResult[2];
          this.preview(event, nextSound);
          return;
        } else {
          const value29 = h.and_then(h.strip_prefix(id, "volume."), sound);
          if (value29 != null) {
            const event = value29[0];
            const nextSound = value29[2];
            const decimalResult = h.decimal(value);
            if (decimalResult == null) return;
            const volume = decimalResult;
            const over = this.over(nextSound);
            over.volume = Math.trunc(h.clamp(Math.round(volume), 0.0, 100.0));
            this.putOver(nextSound, over);
            this.apply(event, nextSound);
            return;
          } else {
            const value32 = h.and_then(h.strip_prefix(id, "source."), sound);
            if (value32 != null) {
              const event = value32[0];
              const nextSound = value32[2];
              const over = this.over(nextSound);
              over.selected = value === "Custom" ? "custom" : "default";
              this.putOver(nextSound, over);
              this.apply(event, nextSound);
            } else {
              const value34 = h.and_then(h.strip_prefix(id, "file."), sound);
              if (value34 != null) {
                const event = value34[0];
                const nextSound = value34[2];
                const over = this.over(nextSound);
                over.file = h.map(
                  h.find(h.iter(this.files()), (item) => {
                    const name = item[1];
                    return h.equal(name, value);
                  }),
                  (item) => item[0],
                );
                this.putOver(nextSound, over);
                this.apply(event, nextSound);
              } else {
                const value39 = h.and_then(h.strip_prefix(id, "upload."), sound);
                if (value39 != null) {
                  const name = value39[1];
                  const nextSound = value39[2];
                  this.open(nextSound, `a sound for ${name}`, ["wav", "ogg", "mp3"]);
                  return;
                } else {
                  const value41 = h.and_then(h.strip_prefix(id, "delete."), sound);
                  if (value41 != null) {
                    const event = value41[0];
                    const nextSound = value41[2];
                    const over = this.over(nextSound);
                    const takeResult = h.take(over.file, (v) => (over.file = undefined));
                    if (takeResult != null) {
                      const file = takeResult;
                      this.dropFile(file);
                      over.selected = "default";
                      this.putOver(nextSound, over);
                      this.apply(event, nextSound);
                      uiLib.toast("File deleted successfully");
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
    }
    this.draw();
  }

  open(target: string, title: string, extensions: string[]) {
    if (this.reading != null) return;
    const answer = this.host.ask(
      "files.open",
      {
        title,
        extensions,
      },
      `open.${target}`,
    );
    if (answer != null) {
      this.handleReply(`open.${target}`, answer);
    }
  }

  dropFile(id: string) {
    const files = h.and_then(getStored(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
    const chunks = h.map_or(
      h.find(h.iter(this.files()), (item) => {
        const known = item[0];
        return h.equal(known, id);
      }),
      0,
      (item) => item[2],
    );
    h.retain(files, (file) => !h.equal(h.as_str(h.get(file, "id")), id));
    putStored(this.host, "files", files);
    for (const at of h.items(h.range(0, chunks))) {
      removeStored(this.host, `file.${id}.${at}`);
    }
  }

  /** Keeps an uploaded file, in chunks one call carries. */
  keepFile(name: string, bytes: number[]) {
    try {
      let files = h.and_then(getStored(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
      const id = h.to_string(
        h.map_or(
          h.max(
            h.filter_map(h.iter(files), (file) => {
              try {
                return h.ok(h.parse(h.requireValue(h.as_str(file?.id))));
              } catch (error) {
                return h.propagate(error);
              }
            }),
          ),
          1,
          (n) => n + 1,
        ),
      );
      const chunks = h.collect(h.chunks(bytes, CHUNK));
      for (const item of h.items(h.enumerate(h.iter(chunks)))) {
        const [at, chunk] = item;
        putStored(this.host, `file.${id}.${at}`, h.base64_encode(chunk));
      }
      files = h.append(files, {
        id,
        name: uiLib.clip(name, 60),
        chunks: chunks.length,
      });
      putStored(this.host, "files", files);
      return id;
    } catch (error) {
      return h.propagate(error);
    }
  }

  export() {
    const overrides = h.collect(
      h.filter_map(h.iter(SOUNDS), (item) => {
        const id = item[2];
        const over = this.over(id);
        return over.enabled || over.selected !== "default"
          ? {
              id,
              enabled: over.enabled,
              selectedSound: over.selected,
              selectedFileId: over.file,
              volume: over.volume,
            }
          : undefined;
      }),
    );
    const count = overrides.length;
    const payload = {
      overrides,
      __note: "Audio files are not included in exports and will need to be re-uploaded after import",
    };
    const text = h.json_to_string_pretty(payload) ?? "";
    const answer = this.host.ask(
      "files.save",
      {
        name: "customSounds-settings.json",
        text,
      },
      `export.${count}`,
    );
    if (answer != null) {
      this.handleReply(`export.${count}`, answer);
    }
  }

  debug() {
    const files = this.files();
    h.log_info(`[CustomSounds] Stored files: ${h.len(files)}`);
    for (const item of h.items(files)) {
      const id = item[0];
      const name = item[1];
      const chunks = item[2];
      h.log_info(`[CustomSounds] File ${id}: ${name}, ${chunks} chunk(s)`);
    }
    let enabled = 0;
    for (const item of SOUNDS) {
      const name = item[1];
      const id = item[2];
      const over = this.over(id);
      enabled += Number(over.enabled);
      h.log_info(
        `[CustomSounds] ${id} (${name}): enabled ${over.enabled}, selectedSound ${over.selected}, selectedFileId ${h.format(over.file, "?")}, volume ${over.volume}`,
      );
    }
    h.log_info(`[CustomSounds] Total enabled overrides: ${enabled}`);
  }

  /** The next piece of the file being read, or what to do with it whole. */
  readOn() {
    const nextReading = this.reading;
    if (nextReading == null) return;
    const payload = {
      body: nextReading.body,
      offset: nextReading.bytes.length,
      length: PIECE,
    };
    const answer = this.host.ask("http.read", payload, "read");
    if (answer != null) {
      this.handleReply("read", answer);
    }
  }

  readWhole(reading: Reading) {
    post("http.release", {
      body: reading.body,
    });
    if (reading.target === "import") {
      const overrides = imported(h.from_utf8_lossy(reading.bytes));
      if (!h.failed(overrides)) {
        for (const item of SOUNDS) {
          const id = item[2];
          this.putOver(id, Override.defaults());
        }
        for (const item of h.items(overrides)) {
          const [id, over] = item;
          if (
            SOUNDS.some((nextItem) => {
              const known = nextItem[2];
              return known === id;
            })
          ) {
            this.putOver(id, over);
          }
        }
        this.applyAll();
        uiLib.toast("Settings imported successfully!");
      } else if (h.failed(overrides)) {
        uiLib.toast("Error importing settings. Check console for details.");
      }
      this.draw();
      return;
    }
    const findResult = SOUNDS.find((item) => {
      const id = item[2];
      return id === reading.target;
    });
    if (findResult == null) return;
    const event = findResult[0];
    const sound = findResult[2];
    const id = this.keepFile(reading.name, reading.bytes);
    const over = this.over(sound);
    over.file = id;
    over.selected = "custom";
    this.putOver(sound, over);
    this.apply(event, sound);
    uiLib.toast(`File uploaded successfully: ${reading.name}`);
    this.draw();
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "replace") {
      if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        if (!this.said) {
          this.said = true;
          uiLib.toast(`Couldn't change the sound: ${reason}`);
        }
      }
      return;
    }
    const count = h.strip_prefix(tag, "export.");
    if (count != null) {
      if (h.has(answer, "ok") && h.get(answer.ok, "saved") === true) {
        uiLib.toast(`Exported ${count} settings (audio files not included)`);
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        uiLib.toast(`Couldn't export: ${reason}`);
      }
      return;
    }
    const target = h.strip_prefix(tag, "open.");
    if (target != null) {
      let nextOpened;
      if (h.has(answer, "ok")) {
        const opened = answer.ok;
        nextOpened = opened;
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        uiLib.toast(`Error uploading file: ${reason}`);
        return;
      } else {
        return;
      }
      const filterResult = h.filter(
        h.as_u64(h.get(nextOpened, "body")),
        (item) => h.get(nextOpened, "opened") === true,
      );
      if (filterResult == null) return;
      const body = filterResult;
      const name = h.as_str(h.get(nextOpened, "name")) ?? "sound";
      const bytes = h.as_u64(h.get(nextOpened, "bytes")) ?? 0;
      const limit = target === "import" ? 1 << 20 : MOST_BYTES;
      if (bytes > limit) {
        post("http.release", {
          body,
        });
        uiLib.toast(
          `${name} is ${h.div_ceil(bytes, 1024)} KB: Yapfast takes a sound up to ${Math.trunc(MOST_BYTES / 1024)} KB, and plays its first 10 seconds`,
        );
        return;
      }
      if (target !== "import") {
        uiLib.toast("Uploading file...");
      }
      this.reading = Object.assign(new Reading(), {
        body,
        name,
        target,
        bytes: [],
      });
      this.readOn();
      return;
    }
    if (tag === "read") {
      const takeResult = h.take(this.reading, (v) => (this.reading = undefined));
      if (takeResult == null) return;
      const reading = takeResult;
      let nextPiece;
      if (h.has(answer, "ok")) {
        const piece = answer.ok;
        nextPiece = piece;
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        post("http.release", {
          body: reading.body,
        });
        uiLib.toast(`Error uploading file: ${reason}`);
        return;
      } else {
        return;
      }
      const data = h.and_then(h.as_str(h.get(nextPiece, "data_base64")), h.base64_decode);
      if (data != null) {
        h.extend_from_slice(reading.bytes, data);
      }
      if (
        h.get(nextPiece, "eof") === true ||
        h.integer(h.len(reading.bytes)) >= Math.max(MOST_BYTES, 1 << 20)
      ) {
        this.readWhole(reading);
      } else {
        this.reading = reading;
        this.readOn();
      }
    }
  }

  activate() {
    for (const item of SOUNDS) {
      const event = item[0];
      const id = item[2];
      if (this.over(id).enabled) {
        this.apply(event, id);
      }
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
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

const plugin = new Sounds();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
