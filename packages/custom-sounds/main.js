import { register } from "@yapfast/sdk";

import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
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
export function replacement(event, over, file) {
  try {
    if (!over.enabled) {
      return undefined;
    }

    if (h.equal(over.selected, "custom")) {
      let file1 = h.requireValue(file);
      return { event: event, sound_base64: file1, volume: over.volume };
    }

    return { event: event, volume: over.volume };
  } catch (error) {
    return h.propagate(error);
  }
}
export function matches(query, name, id) {
  let query2 = query.trim().toLowerCase();
  return h.is_empty(query2) || h.contains(name.toLowerCase(), query2) || h.contains(id.toLowerCase(), query2);
}
export function imported(text) {
  try {
    let file = h.requireValue(h.map_err(h.json(text), (error) => h.to_string(error)));
    let value3 = h.as_array(file?.["overrides"]);
    if (!(value3 != null)) {
      return h.error("it has no overrides");
    }
    let overrides = value3;
    return h.collect(
      h.filter_map(h.iter(overrides), (setting) => {
        try {
          return [h.requireValue(h.as_str(setting?.["id"])), Override.read(setting)];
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
  file = undefined;
  static default_() {
    return Object.assign(new Override(), {
      enabled: false,
      selected: "default",
      volume: 100,
      file: undefined,
    });
  }
  static read(value) {
    return Object.assign(new Override(), {
      enabled: h.equal(value?.["enabled"], true),
      selected: (() => {
        const value4 = h.as_str(value?.["selectedSound"]);
        if (value4 != null && value4 === "custom") {
          return "custom";
        } else {
          return "default";
        }
      })(),
      volume: h.map_or(h.as_u64(value?.["volume"]), 100, (volume) => h.integer(Math.min(volume, 100))),
      file: h.map(
        h.filter(h.as_str(value?.["selectedFileId"]), (id) => !h.is_empty(id)),
        h.to_owned,
      ),
    });
  }
  $write() {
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
  target = "";
  bytes = [];
}
export class Sounds {
  host = new hostLib.Host();
  search = "";
  reading = undefined;
  said = false;
  $over(id) {
    return h.map(hostLib.get(this.host, `o.${id}`), (value) => Override.read(value)) ?? Override.default_();
  }
  $put_over(id, over) {
    hostLib.put(this.host, `o.${id}`, over.$write());
  }
  $files() {
    try {
      return h.collect(
        h.filter_map(
          h.iter(h.and_then(hostLib.get(this.host, "files"), (files) => h.clone(h.as_array(files))) ?? []),
          (file) => {
            try {
              return [
                h.requireValue(h.as_str(file?.["id"])),
                h.as_str(file?.["name"]) ?? "sound",
                h.as_u64(file?.["chunks"]) ?? 1,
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
  $file(id) {
    try {
      let value6 = h.requireValue(
        h.find(h.iter(this.$files()), (arg5) => {
          let known = arg5[0];
          return h.equal(known, id);
        }),
      );
      let chunks = value6[2];
      let whole = "";
      for (const item7 of h.items(h.range(0, chunks))) {
        let at = item7;
        whole += h.requireValue(hostLib.get(this.host, `file.${id}.${at}`));
      }
      return whole;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $apply(event, id) {
    let over = this.$over(id);
    let file = h.and_then(over.file, (file) => this.$file(file));
    let answer8;
    {
      const value9 = replacement(event, over, file);
      if (value9 != null) {
        let payload = value9;
        answer8 = this.host.ask("sounds.replace", payload, "replace");
      } else if (value9 == null) {
        answer8 = this.host.ask("sounds.clear", { event: event }, "replace");
      }
    }
    {
      let answer11 = answer8;
      if (answer11 != null) {
        this.$reply("replace", answer11);
      }
    }
  }
  $apply_all() {
    for (const item12 of h.items(SOUNDS)) {
      let event = item12[0];
      let id = item12[2];
      this.$apply(event, id);
    }
  }
  $preview(event, id) {
    let over = this.$over(id);
    if (over.enabled && h.equal(over.selected, "custom")) {
      {
        const value13 = h.and_then(over.file, (file) => this.$file(file));
        if (value13 != null) {
          let file = value13;
          hostLib.post("audio.play", { sound_base64: file, volume: over.volume });
        } else if (value13 == null) {
          uiLib.toast("No custom sound file available for preview");
        }
      }
      return;
    }

    hostLib.post("audio.play_builtin", { sound: event });
  }
  $draw() {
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
    let files = this.$files();
    for (const item14 of h.items(SOUNDS)) {
      let name = item14[1];
      let id = item14[2];
      if (!matches(this.search, name, id)) {
        continue;
      }

      let over = this.$over(id);
      rows = h.append(rows, uiLib.row([uiLib.switch_(`on.${id}`, name, "", over.enabled)]));
      if (!over.enabled) {
        continue;
      }

      rows = h.append(rows, uiLib.end_buttons([uiLib.small(uiLib.primary(`preview.${id}`, "Preview"))]));
      rows = h.append(
        rows,
        uiLib.row([uiLib.slider(`volume.${id}`, "Volume", Number(over.volume), 0.0, 100.0)]),
      );
      let source15;
      if (h.equal(over.selected, "custom")) {
        source15 = "Custom";
      } else {
        source15 = "Default";
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            "Sound source",
            "",
            uiLib.dropdown(`source.${id}`, "", ["Default", "Custom"], source15),
          ),
        ]),
      );
      if (!h.equal(over.selected, "custom")) {
        continue;
      }

      let names = ["Select a file..."];
      names = h.extended(
        names,
        h.map(h.iter(files), (arg16) => {
          let name17 = arg16[1];
          return h.as_str(name17);
        }),
      );
      let chosen = h.map_or(
        h.and_then(over.file, (file) =>
          h.find(h.iter(files), (arg20) => {
            let known = arg20[0];
            return h.equal(known, file);
          }),
        ),
        "Select a file...",
        (arg18) => {
          let name19 = arg18[1];
          return h.as_str(name19);
        },
      );
      rows = h.append(
        rows,
        uiLib.row([uiLib.setting("Custom file", "", uiLib.dropdown(`file.${id}`, "", names, chosen))]),
      );
      let buttons = [uiLib.small(uiLib.secondary(`upload.${id}`, "Upload new"))];
      if (
        h.is_some_and(over.file, (file) =>
          h.any(h.iter(files), (arg21) => {
            let known = arg21[0];
            return h.equal(known, file);
          }),
        )
      ) {
        buttons = h.append(buttons, uiLib.small(uiLib.danger(`delete.${id}`, "Delete selected file")));
      }

      rows = h.append(rows, uiLib.end_buttons(buttons));
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $page_input(id, value) {
    let sound = (rest) =>
      h.find(h.iter(SOUNDS), (arg22) => {
        let known = arg22[2];
        return h.equal(known, rest);
      });
    if (h.equal(id, "#opened")) {
      this.$draw();
      return;
    }

    if (h.equal(id, "search")) {
      this.search = value;
    } else {
      if (h.equal(id, "import")) {
        this.$open("import", "settings to import", ["json"]);
        return;
      } else {
        if (h.equal(id, "export")) {
          this.$export();
          return;
        } else {
          if (h.equal(id, "reset")) {
            for (const item23 of h.items(SOUNDS)) {
              let id24 = item23[2];
              this.$put_over(id24, Override.default_());
            }
            this.$apply_all();
            uiLib.toast("All overrides reset successfully!");
          } else {
            if (h.equal(id, "debug")) {
              this.$debug();
              return;
            } else {
              let value25;
              let event;
              let sound26;
              if (
                ((value25 = h.and_then(h.strip_prefix(id, "on."), sound)), value25 != null) &&
                ((event = value25[0]), true) &&
                ((sound26 = value25[2]), true)
              ) {
                let over = this.$over(sound26);
                over.enabled = h.equal(value, "true");
                this.$put_over(sound26, over);
                this.$apply(event, sound26);
              } else {
                let value27;
                let event;
                let sound28;
                if (
                  ((value27 = h.and_then(h.strip_prefix(id, "preview."), sound)), value27 != null) &&
                  ((event = value27[0]), true) &&
                  ((sound28 = value27[2]), true)
                ) {
                  this.$preview(event, sound28);
                  return;
                } else {
                  let value29;
                  let event;
                  let sound30;
                  if (
                    ((value29 = h.and_then(h.strip_prefix(id, "volume."), sound)), value29 != null) &&
                    ((event = value29[0]), true) &&
                    ((sound30 = value29[2]), true)
                  ) {
                    let value31 = h.decimal(value);
                    if (!!h.failed(value31)) {
                      return;
                    }
                    let volume = value31;
                    let over = this.$over(sound30);
                    over.volume = h.integer(h.clamp(Math.round(volume), 0.0, 100.0));
                    this.$put_over(sound30, over);
                    this.$apply(event, sound30);
                    return;
                  } else {
                    let value32;
                    let event;
                    let sound33;
                    if (
                      ((value32 = h.and_then(h.strip_prefix(id, "source."), sound)), value32 != null) &&
                      ((event = value32[0]), true) &&
                      ((sound33 = value32[2]), true)
                    ) {
                      let over = this.$over(sound33);
                      over.selected = (() => {
                        if (h.equal(value, "Custom")) {
                          return "custom";
                        } else {
                          return "default";
                        }
                      })();
                      this.$put_over(sound33, over);
                      this.$apply(event, sound33);
                    } else {
                      let value34;
                      let event;
                      let sound35;
                      if (
                        ((value34 = h.and_then(h.strip_prefix(id, "file."), sound)), value34 != null) &&
                        ((event = value34[0]), true) &&
                        ((sound35 = value34[2]), true)
                      ) {
                        let over = this.$over(sound35);
                        over.file = h.map(
                          h.find(h.iter(this.$files()), (arg38) => {
                            let name = arg38[1];
                            return h.equal(name, value);
                          }),
                          (arg36) => {
                            let id37 = arg36[0];
                            return id37;
                          },
                        );
                        this.$put_over(sound35, over);
                        this.$apply(event, sound35);
                      } else {
                        let value39;
                        let name;
                        let sound40;
                        if (
                          ((value39 = h.and_then(h.strip_prefix(id, "upload."), sound)), value39 != null) &&
                          ((name = value39[1]), true) &&
                          ((sound40 = value39[2]), true)
                        ) {
                          this.$open(sound40, `a sound for ${name}`, ["wav", "ogg", "mp3"]);
                          return;
                        } else {
                          let value41;
                          let event;
                          let sound42;
                          if (
                            ((value41 = h.and_then(h.strip_prefix(id, "delete."), sound)), value41 != null) &&
                            ((event = value41[0]), true) &&
                            ((sound42 = value41[2]), true)
                          ) {
                            let over = this.$over(sound42);
                            {
                              let value43;
                              let file;
                              if (
                                ((value43 = h.take(over.file, (v) => (over.file = undefined))),
                                value43 != null) &&
                                ((file = value43), true)
                              ) {
                                this.$drop_file(file);
                                over.selected = "default";
                                this.$put_over(sound42, over);
                                this.$apply(event, sound42);
                                uiLib.toast("File deleted successfully");
                              }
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
          }
        }
      }
    }

    this.$draw();
  }
  $open(target, title, extensions) {
    if (this.reading != null) {
      return;
    }

    {
      let answer = this.host.ask("files.open", { title: title, extensions: extensions }, `open.${target}`);
      if (answer != null) {
        this.$reply(`open.${target}`, answer);
      }
    }
  }
  $drop_file(id) {
    let files = h.and_then(hostLib.get(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
    let chunks = h.map_or(
      h.find(h.iter(this.$files()), (arg46) => {
        let known = arg46[0];
        return h.equal(known, id);
      }),
      0,
      (arg45) => {
        let chunks = arg45[2];
        return chunks;
      },
    );
    h.retain(files, (file) => !h.equal(h.as_str(file?.["id"]), id));
    hostLib.put(this.host, "files", files);
    for (const item47 of h.items(h.range(0, chunks))) {
      let at = item47;
      hostLib.remove(this.host, `file.${id}.${at}`);
    }
  }
  $keep_file(name, bytes) {
    try {
      let files = h.and_then(hostLib.get(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
      let id = h.to_string(
        h.map_or(
          h.max(
            h.filter_map(h.iter(files), (file) => {
              try {
                return h.ok(h.parse(h.requireValue(h.as_str(file?.["id"]))));
              } catch (error) {
                return h.propagate(error);
              }
            }),
          ),
          1,
          (n) => n + 1,
        ),
      );
      let chunks = h.collect(h.chunks(bytes, CHUNK));
      for (const item48 of h.items(h.enumerate(h.iter(chunks)))) {
        let at = item48[0];
        let chunk = item48[1];
        hostLib.put(this.host, `file.${id}.${at}`, h.base64_encode(chunk));
      }
      files = h.append(files, { id: id, name: uiLib.clip(name, 60), chunks: h.len(chunks) });
      hostLib.put(this.host, "files", files);
      return id;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $export() {
    let overrides = h.collect(
      h.filter_map(h.iter(SOUNDS), (arg49) => {
        let id = arg49[2];
        let over = this.$over(id);
        return over.enabled || !h.equal(over.selected, "default")
          ? (() => ({
              id: id,
              enabled: over.enabled,
              selectedSound: over.selected,
              selectedFileId: over.file,
              volume: over.volume,
            }))()
          : undefined;
      }),
    );
    let count = h.len(overrides);
    let payload = {
      overrides: overrides,
      __note: "Audio files are not included in exports and will need to be re-uploaded after import",
    };
    let text = h.json_to_string_pretty(payload) ?? "";
    {
      let answer = this.host.ask(
        "files.save",
        { name: "customSounds-settings.json", text: text },
        `export.${count}`,
      );
      if (answer != null) {
        this.$reply(`export.${count}`, answer);
      }
    }
  }
  $debug() {
    let files = this.$files();
    h.log_info(`[CustomSounds] Stored files: ${h.len(files)}`);
    for (const item51 of h.items(files)) {
      let id = item51[0];
      let name = item51[1];
      let chunks = item51[2];
      h.log_info(`[CustomSounds] File ${id}: ${name}, ${chunks} chunk(s)`);
    }
    let enabled = 0;
    for (const item52 of h.items(SOUNDS)) {
      let name = item52[1];
      let id = item52[2];
      let over = this.$over(id);
      enabled += Number(over.enabled);
      h.log_info(
        `[CustomSounds] ${id} (${name}): enabled ${over.enabled}, selectedSound ${over.selected}, selectedFileId ${h.format(over.file, "?")}, volume ${over.volume}`,
      );
    }
    h.log_info(`[CustomSounds] Total enabled overrides: ${enabled}`);
  }
  $read_on() {
    let value53 = this.reading;
    if (!(value53 != null)) {
      return;
    }
    let reading = value53;
    let payload = { body: reading.body, offset: h.len(reading.bytes), length: PIECE };
    {
      let answer = this.host.ask("http.read", payload, "read");
      if (answer != null) {
        this.$reply("read", answer);
      }
    }
  }
  $read_whole(reading) {
    hostLib.post("http.release", { body: reading.body });
    if (h.equal(reading.target, "import")) {
      {
        const value55 = imported(h.from_utf8_lossy(reading.bytes));
        if (!h.failed(value55)) {
          let overrides = value55;

          for (const item56 of h.items(SOUNDS)) {
            let id = item56[2];
            this.$put_over(id, Override.default_());
          }
          for (const item57 of h.items(overrides)) {
            let id = item57[0];
            let over = item57[1];
            if (
              h.any(h.iter(SOUNDS), (arg58) => {
                let known = arg58[2];
                return h.equal(known, id);
              })
            ) {
              this.$put_over(id, over);
            }
          }
          this.$apply_all();
          uiLib.toast("Settings imported successfully!");
        } else if (h.failed(value55)) {
          uiLib.toast("Error importing settings. Check console for details.");
        }
      }
      this.$draw();
      return;
    }

    let value60 = h.find(h.iter(SOUNDS), (arg59) => {
      let id = arg59[2];
      return h.equal(id, reading.target);
    });
    if (!(value60 != null)) {
      return;
    }
    let event = value60[0];
    let sound = value60[2];
    let id = this.$keep_file(reading.name, reading.bytes);
    let over = this.$over(sound);
    over.file = id;
    over.selected = "custom";
    this.$put_over(sound, over);
    this.$apply(event, sound);
    uiLib.toast(`File uploaded successfully: ${reading.name}`);
    this.$draw();
  }
  $reply(tag, answer) {
    if (h.equal(tag, "replace")) {
      {
        let value61;
        let reason;
        if (
          ((value61 = answer), h.has(value61, "denied") || h.has(value61, "error")) &&
          ((reason = value61.error?.message ?? value61.denied?.reason), true) &&
          !this.said
        ) {
          this.said = true;
          uiLib.toast(`Couldn't change the sound: ${reason}`);
        }
      }
      return;
    }

    {
      let count = h.strip_prefix(tag, "export.");
      if (count != null) {
        {
          const value63 = answer;
          if (
            h.has(value63, "ok") &&
            (() => {
              let saved = value63.ok;
              return h.equal(saved?.["saved"], true);
            })()
          ) {
            let saved = value63.ok;

            uiLib.toast(`Exported ${count} settings (audio files not included)`);
          } else if (h.has(value63, "denied") || h.has(value63, "error")) {
            let reason = value63.error?.message ?? value63.denied?.reason;

            uiLib.toast(`Couldn't export: ${reason}`);
          } else {
          }
        }
        return;
      }
    }
    {
      let target = h.strip_prefix(tag, "open.");
      if (target != null) {
        let opened65;
        {
          const value66 = answer;
          if (h.has(value66, "ok")) {
            let opened = value66.ok;
            opened65 = opened;
          } else if (h.has(value66, "denied") || h.has(value66, "error")) {
            let reason = value66.error?.message ?? value66.denied?.reason;

            uiLib.toast(`Error uploading file: ${reason}`);
            return;
          } else {
            return;
          }
        }
        let value68 = h.filter(h.as_u64(opened65?.["body"]), (arg67) => h.equal(opened65?.["opened"], true));
        if (!(value68 != null)) {
          return;
        }
        let body = value68;
        let name = h.as_str(opened65?.["name"]) ?? "sound";
        let bytes = h.as_u64(opened65?.["bytes"]) ?? 0;
        let limit69;
        if (h.equal(target, "import")) {
          limit69 = 1 << 20;
        } else {
          limit69 = MOST_BYTES;
        }

        if (bytes > limit69) {
          hostLib.post("http.release", { body: body });
          uiLib.toast(
            `${name} is ${h.div_ceil(bytes, 1024)} KB: Yapfast takes a sound up to ${Math.trunc(MOST_BYTES / 1024)} KB, and plays its first 10 seconds`,
          );
          return;
        }

        if (!h.equal(target, "import")) {
          uiLib.toast("Uploading file...");
        }

        this.reading = Object.assign(new Reading(), { body: body, name: name, target: target, bytes: [] });
        this.$read_on();
        return;
      }
    }
    if (h.equal(tag, "read")) {
      let value70 = h.take(this.reading, (v) => (this.reading = undefined));
      if (!(value70 != null)) {
        return;
      }
      let reading = value70;
      let piece71;
      {
        const value72 = answer;
        if (h.has(value72, "ok")) {
          let piece = value72.ok;
          piece71 = piece;
        } else if (h.has(value72, "denied") || h.has(value72, "error")) {
          let reason = value72.error?.message ?? value72.denied?.reason;

          hostLib.post("http.release", { body: reading.body });
          uiLib.toast(`Error uploading file: ${reason}`);
          return;
        } else {
          return;
        }
      }
      {
        let data = h.and_then(h.as_str(piece71?.["data_base64"]), h.base64_decode);
        if (data != null) {
          h.extend_from_slice(reading.bytes, data);
        }
      }
      if (
        h.equal(piece71?.["eof"], true) ||
        h.integer(h.len(reading.bytes)) >= Math.max(MOST_BYTES, 1 << 20)
      ) {
        this.$read_whole(reading);
      } else {
        this.reading = reading;
        this.$read_on();
      }
    }
  }
  $activate(_ctx, _activation) {
    for (const item74 of h.items(SOUNDS)) {
      let event = item74[0];
      let id = item74[2];
      if (this.$over(id).enabled) {
        this.$apply(event, id);
      }
    }
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item75 of h.items(answers.replies)) {
      let tag = item75[0];
      let answer = item75[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    let value76;
    let slot;
    let id;
    let value;
    if (
      ((value76 = input), value76?.kind === "widget") &&
      ((slot = value76.slot), true) &&
      ((id = value76.id), true) &&
      ((value = value76.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      this.$page_input(id, value);
    }
  }
}
const plugin = new Sounds();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
