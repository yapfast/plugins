import { register, type Batch, type Command, type Fields } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import {
  Host,
  appNowMs,
  getStored,
  post,
  putStored,
  settingField,
  settingFlag,
  settingRows,
} from "../../kit/host";
import * as uiLib from "../../kit/ui";

export function yes() {
  return true;
}

/** A pasted `<:name:id>` / `<a:name:id>` as `:name:`, which is how the host names a custom emoji. */
export function customEmojiName(emoji: string) {
  const inner = h.and_then(h.strip_prefix(emoji, "<"), (e) => h.strip_suffix(e, ">"));
  let entry;
  let rest;
  let nextEntry;
  let name;
  if (inner != null) {
    if (
      ((entry = h.otherwise(h.strip_prefix(inner, "a:"), () => h.strip_prefix(inner, ":"))), entry != null) &&
      ((rest = entry), true) &&
      ((nextEntry = h.split_once(rest, ":")), nextEntry != null) &&
      ((name = nextEntry[0]), true) &&
      !h.is_empty(name)
    )
      return `:${name}:`;
  }
  return emoji;
}

/** The call that sets a preset. */
export function payload(preset: Preset, nowMs: number, offsetMinutes: number) {
  const out: Fields = {
    text: preset.text,
  };
  const emoji = customEmojiName(preset.emoji.trim());
  if (emoji.length !== 0) {
    out.emoji = emoji;
  }
  const seconds = preset.clearAfter(nowMs, offsetMinutes);
  if (seconds != null) {
    out.clear_after = seconds;
  }
  return out;
}

/** "clears after 30 minutes", "clears at midnight" or nothing. */
export function clears(preset: Preset) {
  let minutes;
  const other = preset.clear;
  if (other === "never") return "";
  if (other === "today") return ", clears at midnight";
  if (other === "" || other === "minutes") {
    minutes = preset.minutes;
  } else {
    minutes = h.parse(other) ?? 0;
  }
  const entry = minutes;
  if (entry === 0) return "";
  if (entry === 1) return ", clears after 1 minute";
  if (entry % 60 === 0 && entry >= 60) {
    const m = entry;
    return `, clears after ${Math.trunc(m / 60)} hour${m === 60 ? "" : "s"}`;
  } else {
    const m = entry;
    return `, clears after ${m} minutes`;
  }
}

export function statusName(status: string) {
  if (status === "online") return "Online";
  if (status === "idle") return "Idle";
  if (status === "dnd") return "Do Not Disturb";
  if (status === "invisible") return "Invisible";
  return status;
}

export class Preset {
  text = "";
  emoji = "";
  minutes = 0;

  /** CustomStatusPresets' Clear after: `minutes` (the number above), `never`, `today`, or a number of minutes. */
  clear = "";

  /** The online status set with it; empty keeps the one you have. */
  status = "";

  /** CustomStatusPresets' switch: off, the preset isn't offered. */
  on = false;

  /** Seconds until it clears, `nowMs` and the offset for "Today". */
  clearAfter(nowMs: number, offsetMinutes: number) {
    const other = this.clear;
    if (other === "never") return;
    if (other === "today") {
      const day = 86_400;
      const local = Math.trunc(Math.trunc(nowMs / 1000)) + offsetMinutes * 60;
      return Math.trunc(day - h.rem_euclid(local, day));
    } else if (other === "" || other === "minutes") {
      return this.minutes > 0 ? this.minutes * 60 : undefined;
    } else {
      return h.map(
        h.filter(h.ok(h.parse(other)), (m) => m > 0),
        (m) => m * 60,
      );
    }
  }
}

export class Presets {
  host = new Host();
  offset_minutes = 0;

  /** Every preset by lower-case name: the settings' list, then those saved by command. */
  all(): Record<string, Preset> {
    const all: Record<string, Preset> = Object.create(null);
    for (const row of settingRows(this.host, "presets")) {
      const name = settingField(row, "name").trim();
      if (name.length !== 0) {
        const minutes = h.parse(settingField(row, "minutes")) ?? 0;
        h.insert(
          all,
          name,
          Object.assign(new Preset(), {
            text: settingField(row, "text"),
            emoji: settingField(row, "emoji"),
            minutes,
            clear: settingField(row, "clear"),
            status: h.replace(settingField(row, "status"), "keep", ""),
            on: settingFlag(row, "on", true),
          }),
        );
      }
    }
    const made = getStored(this.host, "made") ?? Object.create(null);
    for (const item of h.items(made)) {
      const [name, preset] = item;
      h.entry(all, name).orInsert(preset);
    }
    return Object.fromEntries(Object.entries(all).sort(([a], [b]) => h.cmp(a, b)));
  }

  find(name: string) {
    const all = this.all();
    const wanted = name.trim().toLowerCase();
    return h.find(h.iter(all), (item) => {
      const known = item[0];
      return known.toLowerCase() === wanted;
    });
  }

  /** The plugin's page, as the original's submenu of the status menu: a row for each preset, its emoji and status text, that sets it when clicked; then clearing the status, and the settings. */
  draw() {
    if (!this.host.boolean("panel")) {
      uiLib.clear_slot("settings.page");
      return;
    }
    const all = h.collect(
      h.filter(h.iter(this.all()), (item) => {
        const preset = item[1];
        return preset.on;
      }),
    );
    let rows = [uiLib.row([uiLib.caption("Set your status")])];
    if (all.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state("inbox", "No presets yet", "Add one below, or save one with /status-save."),
        ]),
      );
    } else {
      for (const item of h.items(h.enumerate(h.iter(all)))) {
        const i = item[0];
        const name = item[1][0];
        const preset = item[1][1];
        const label = h.is_empty(preset.emoji) ? h.clone(preset.text) : `${preset.emoji} ${preset.text}`;
        let sub = `/status ${name}`;
        sub += clears(preset);
        if (!h.is_empty(preset.status)) {
          sub += `, ${statusName(preset.status)}`;
        }
        rows.push(
          uiLib.row([
            uiLib.tip(
              uiLib.list_choice(`p${i}`, "", label, sub, false, false),
              `Set your status to “${preset.text}”`,
            ),
          ]),
        );
      }
    }
    rows.push(
      uiLib.row([
        uiLib.setting("Clear your custom status", "", uiLib.small(uiLib.secondary("clear", "Clear"))),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Edit presets", [uiLib.row([uiLib.settings_form(["presets", "panel"])])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  set(preset: Preset) {
    post("discord.set_custom_status", payload(preset, appNowMs(), this.offset_minutes));
    if (preset.status.length !== 0) {
      post("discord.set_status", {
        status: preset.status,
      });
    }
  }

  activate() {
    this.host.load(manifest);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const entry = [tag === "locale", answer] as const;
      if (entry[0] === true && h.has(entry[1], "ok")) {
        const locale = entry[1].ok;
        this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
      }
    }
    if (answers.touched()) {
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      if (id === "clear") {
        post("discord.set_custom_status", {
          text: "",
        });
        return;
      }
    }
    let entry;
    let index;
    let nextEntry;
    let preset;
    if (input.kind === "widget") {
      const id = input.id;
      if (
        ((entry = h.and_then(h.strip_prefix(id, "p"), (n) => h.ok(h.parse(n)))), entry != null) &&
        ((index = entry), true) &&
        ((nextEntry = h.nth(
          h.filter(h.iter(this.all()), (item) => {
            const preset = item[1];
            return preset.on;
          }),
          index,
        )),
        nextEntry != null) &&
        ((preset = nextEntry[1]), true)
      ) {
        this.set(preset);
      }
    }
  }

  handleCommand(command: Command) {
    try {
      const name = (h.as_str(command.options.name) ?? "").trim();
      const asStrResult = command.name;
      if (asStrResult === "status") {
        const findResult = this.find(name);
        if (
          findResult != null &&
          (() => {
            const [, preset] = findResult;
            return !preset.on;
          })()
        ) {
          const [nextName] = findResult;
          return {
            failed: {
              message: `The preset \`${nextName}\` is turned off in settings.`,
            },
          };
        } else if (findResult != null) {
          const [nextName, preset] = findResult;
          this.set(preset);
          return {
            notice: {
              text: `Status set to “${preset.text}” (${nextName}).`,
            },
          };
        } else
          return {
            failed: {
              message: `No preset called \`${name}\`. /status-list lists them.`,
            },
          };
      } else if (asStrResult === "status-save") {
        if (h.is_empty(name))
          return {
            failed: {
              message: "A preset needs a name.",
            },
          };
        const preset = Object.assign(new Preset(), {
          text: h.requireValue(command.options.text).trim(),
          emoji: (h.as_str(command.options.emoji) ?? "").trim(),
          minutes: Math.trunc(Math.max(Number(command.options.minutes ?? 0), 0)),
          clear: "",
          status: "",
          on: true,
        });
        const made = getStored(this.host, "made") ?? Object.create(null);
        h.insert(made, h.clone(name), preset);
        putStored(this.host, "made", made);
        this.draw();
        return {
          notice: {
            text: `Successfully Saved Status \`${name}\``,
          },
        };
      } else if (asStrResult === "status-delete") {
        const made = getStored(this.host, "made") ?? Object.create(null);
        const wanted = name.toLowerCase();
        const key = h.clone(h.find(h.keys(made), (k) => k.toLowerCase() === wanted));
        const andThenResult = h.and_then(key, (k) => h.remove(made, k));
        if (andThenResult != null) {
          putStored(this.host, "made", made);
          this.draw();
          return {
            notice: {
              text: `Removed the preset \`${name}\`.`,
            },
          };
        } else
          return {
            failed: {
              message: `No preset \`${name}\` saved with /status-save; presets in settings are removed there.`,
            },
          };
      } else if (asStrResult === "status-clear") {
        post("discord.set_custom_status", {
          text: "",
        });
        return {
          notice: {
            text: "Custom status cleared.",
          },
        };
      } else {
        const all = this.all();
        if (h.is_empty(all))
          return {
            notice: {
              text: "No presets yet: /status-save makes one.",
            },
          };
        const lines = h.collect(
          h.map(h.iter(all), (item) => {
            const [n, p] = item;
            return h.replace(`\`${n}\`: ${p.emoji} ${p.text}`, "  ", " ");
          }),
        );
        return {
          notice: {
            text: lines.join("\n"),
          },
        };
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new Presets();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
