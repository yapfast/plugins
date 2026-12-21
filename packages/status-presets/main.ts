import { register, type Batch, type Command, type Fields, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  parse as parseInteger,
  rem_euclid as modulo,
  map as mapValue,
  filter as filterValue,
  ok as success,
  insert,
  replace as replaceText,
  items,
  entry as mapEntry,
  cmp,
  is_empty as isEmpty,
  has as hasField,
  as_i64 as asInteger,
  get as getField,
  as_str as asString,
  requireValue,
  clone,
  and_then as andThen,
  remove,
  propagate,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, putStored, settingField, settingFlag, settingRows } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export function yes() {
  return true;
}

/** A pasted `<:name:id>` / `<a:name:id>` as `:name:`, which is how the host names a custom emoji. */
export function customEmojiName(emoji: string) {
  const name = /^<a?:([^:]+):.*>$/s.exec(emoji)?.[1];
  return name ? `:${name}:` : emoji;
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
    minutes = parseInteger(other) ?? 0;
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
      const local = Math.trunc(nowMs / 1000) + offsetMinutes * 60;
      return Math.trunc(day - modulo(local, day));
    } else if (other === "" || other === "minutes") {
      return this.minutes > 0 ? this.minutes * 60 : undefined;
    } else {
      return mapValue(
        filterValue(success(parseInteger(other)), (m) => m > 0),
        (m) => m * 60,
      );
    }
  }
}
const host = new Host();
let currentOffsetMinutes = 0;

/** Every preset by lower-case name: the settings' list, then those saved by command. */
function getAll(): Record<string, Preset> {
  const all: Record<string, Preset> = Object.create(null);
  for (const row of settingRows(host, "presets")) {
    const name = settingField(row, "name").trim();
    if (name.length !== 0) {
      const minutes = parseInteger(settingField(row, "minutes")) ?? 0;
      insert(
        all,
        name,
        Object.assign(new Preset(), {
          text: settingField(row, "text"),
          emoji: settingField(row, "emoji"),
          minutes,
          clear: settingField(row, "clear"),
          status: replaceText(settingField(row, "status"), "keep", ""),
          on: settingFlag(row, "on", true),
        }),
      );
    }
  }
  const made = getStored(host, "made") ?? Object.create(null);
  for (const [name, preset] of items(made)) {
    mapEntry(all, name).orInsert(preset);
  }
  return Object.fromEntries(Object.entries(all).sort(([a], [b]) => cmp(a, b)));
}

function find(name: string) {
  const all = getAll();
  const wanted = name.trim().toLowerCase();
  return Object.entries(all).find((item) => {
    const known = item[0];
    return known.toLowerCase() === wanted;
  });
}

/** The plugin's page, as the original's submenu of the status menu: a row for each preset, its emoji and status text, that sets it when clicked; then clearing the status, and the settings. */
function draw() {
  if (!host.boolean("panel")) {
    uiLib.clear_slot("settings.page");
    return;
  }
  const all = Object.entries(getAll()).filter((item) => {
    const preset = item[1];
    return preset.on;
  });
  const rows = [uiLib.row([uiLib.caption("Set your status")])];
  if (all.length === 0) {
    rows.push(
      uiLib.row([
        uiLib.empty_state("inbox", "No presets yet", "Add one below, or save one with /status-save."),
      ]),
    );
  } else {
    for (const [i, [name, preset]] of all.entries()) {
      const label = isEmpty(preset.emoji) ? preset.text : `${preset.emoji} ${preset.text}`;
      let sub = `/status ${name}`;
      sub += clears(preset);
      if (!isEmpty(preset.status)) {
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
  rows.push(...uiLib.group("Edit presets", [uiLib.row([uiLib.settings_form(["presets", "panel"])])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function set(preset: Preset) {
  post("discord.set_custom_status", payload(preset, appNowMs(), currentOffsetMinutes));
  if (preset.status.length !== 0) {
    post("discord.set_status", {
      status: preset.status,
    });
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === "locale" && answer !== "unsupported" && "ok" in answer) {
      const locale = answer.ok;
      currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    }
  }
  if (answers.touched()) {
    draw();
  }
}

function handleCommand(command: Command) {
  try {
    const name = (asString(command.options.name) ?? "").trim();
    const choice = command.name;
    if (choice === "status") {
      const match = find(name);
      if (match != null && !match[1].on) {
        const [nextName] = match;
        return {
          failed: {
            message: `The preset \`${nextName}\` is turned off in settings.`,
          },
        };
      } else if (match != null) {
        const [nextName, preset] = match;
        set(preset);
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
    } else if (choice === "status-save") {
      if (isEmpty(name))
        return {
          failed: {
            message: "A preset needs a name.",
          },
        };
      const preset = Object.assign(new Preset(), {
        text: String(requireValue(command.options.text)).trim(),
        emoji: (asString(command.options.emoji) ?? "").trim(),
        minutes: Math.trunc(Math.max(Number(command.options.minutes ?? 0), 0)),
        clear: "",
        status: "",
        on: true,
      });
      const made = getStored(host, "made") ?? Object.create(null);
      insert(made, name, preset);
      putStored(host, "made", made);
      draw();
      return {
        notice: {
          text: `Successfully Saved Status \`${name}\``,
        },
      };
    } else if (choice === "status-delete") {
      const made = getStored(host, "made") ?? Object.create(null);
      const wanted = name.toLowerCase();
      const key = clone(Object.keys(made).find((k) => k.toLowerCase() === wanted));
      const match = andThen(key, (k) => remove(made, k));
      if (match != null) {
        putStored(host, "made", made);
        draw();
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
    } else if (choice === "status-clear") {
      post("discord.set_custom_status", {
        text: "",
      });
      return {
        notice: {
          text: "Custom status cleared.",
        },
      };
    } else {
      const all = getAll();
      if (isEmpty(all))
        return {
          notice: {
            text: "No presets yet: /status-save makes one.",
          },
        };
      const lines = Object.entries(all).map(([n, p]) =>
        replaceText(`\`${n}\`: ${p.emoji} ${p.text}`, "  ", " "),
      );
      return {
        notice: {
          text: lines.join("\n"),
        },
      };
    }
  } catch (error) {
    return propagate(error);
  }
}

register({
  activate() {
    host.load(manifest);
    const reply = host.ask("app.locale", {}, "locale");
    if (reply != null && hasField(reply, "ok")) {
      const locale = reply.ok;
      currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    }
    draw();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      if (id === "clear") {
        post("discord.set_custom_status", {
          text: "",
        });
        return;
      }
    }
    if (input.kind === "widget" && input.id.startsWith("p")) {
      const index = parseInteger(input.id.slice(1));
      if (index == null) return;
      const preset = Object.values(getAll()).filter((p) => p.on)[index];
      if (preset) set(preset);
    }
  },
  command: handleCommand,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
