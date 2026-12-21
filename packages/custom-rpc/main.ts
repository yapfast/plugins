import { register, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  chars as characters,
  equal,
  get as getField,
  has as hasField,
  joinText,
  parse as parseInteger,
  reason as answerReason,
  rem_euclid as modulo,
  retain,
  starts_with as startsWith,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";

export const PROFILE_KEYS = [
  "kind",
  "app_id",
  "name",
  "details",
  "state",
  "stream_url",
  "party_size",
  "party_max",
  "party_id",
  "large_image",
  "large_text",
  "small_image",
  "small_text",
  "button1",
  "url1",
  "button2",
  "url2",
  "timer",
  "start",
  "end",
];

/** The names the Profile select shows, one per profile and unique, then Vencord's "Add profile". */
export function profileNames(profiles: Profile[]) {
  const names: string[] = [];
  for (const profile of profiles) {
    const base = profile.label.trim().length === 0 ? "Unnamed profile" : profile.label.trim();
    let name = base;
    let n = 2;
    while (names.includes(name) || name === "Add profile") {
      name = `${base} (${n})`;
      n += 1;
    }
    names.push(name);
  }
  names.push("Add profile");
  return names;
}

/** The `activity.set` payload for these settings, or `undefined` with nothing to show. The start of today on the person's clock, in ms, for Vencord's "Same as your current time" (the timer shows the time of day). */
export function localMidnight(nowMs: number, offsetMinutes: number) {
  const day = 86_400_000;
  const local = Math.trunc(nowMs) + offsetMinutes * 60_000;
  return Math.trunc(Math.max(Math.trunc(nowMs) - modulo(local, day), 0));
}

export function activity(get: (key: string) => string, started: number, midnight: number) {
  const name = get("name");
  if (!name.trim()?.length) return;
  const out = Object.create(null);
  out.name = name.trim();
  out.kind = get("kind");
  const app = get("app_id");
  const nextApp = app.trim();
  const appOk = !!nextApp?.length && nextApp.length <= 20 && /^[0-9]*$/.test(nextApp);
  for (const key of ["details", "state", "large_image", "large_text", "small_image", "small_text"]) {
    const value = get(key);
    const trimmed = value.trim();
    const picture = key.endsWith("_image");
    if (!trimmed?.length || (picture && (!appOk || trimmed.startsWith("http://")))) continue;
    out[key] = trimmed;
  }
  if (get("kind") === "streaming") {
    const url = get("stream_url");
    const streams = [
      "https://twitch.tv/",
      "https://www.twitch.tv/",
      "https://youtube.com/",
      "https://www.youtube.com/",
    ];
    if (streams.some((start) => startsWith(url, start))) {
      out.url = url;
    } else {
      out.kind = "playing";
    }
  }
  const partySize = parseInteger(get("party_size")) ?? 0;
  const partyMax = parseInteger(get("party_max")) ?? 0;
  if (partyMax > 0) {
    const party = Object.create(null);
    const id = get("party_id");
    if (!!id.trim()?.length) {
      party.id = id.trim();
    }
    party.size = [Math.min(partySize, partyMax), partyMax];
    out.party = party;
  }
  if (appOk) {
    out.application_id = nextApp;
  }
  const timer = asString(get("timer"));
  if (timer === "since_start" && started > 0) {
    out.start_ms = started;
  } else if (timer === "time" && midnight > 0) {
    out.start_ms = midnight;
  } else if (timer === "custom") {
    const start = parseInteger(get("start")) ?? 0;
    const end = parseInteger(get("end")) ?? 0;
    if (start > 0) {
      out.start_ms = start * 1000;
    }
    if (end > 0 && end >= start) {
      out.end_ms = end * 1000;
    }
  }
  const buttons = [
    ["button1", "url1"],
    ["button2", "url2"],
  ]
    .map(([label, url]) => {
      const [nextLabel, nextUrl] = [get(label), get(url)] as const;
      return !!nextLabel.trim()?.length && nextUrl.startsWith("https://")
        ? {
            label: nextLabel.trim(),
            url: nextUrl,
          }
        : undefined;
    })
    .filter((value) => value != null);
  if (buttons.length !== 0) {
    out.buttons = buttons;
  }
  return out;
}

/** Vencord's ActivityPreview, as near as a card gets: what the activity says on a profile, its picture, and its buttons (which open nothing here). */
export function preview(nextActivity: Json) {
  const text = (key: string) => asString(getField(nextActivity, key)) ?? "";
  let verb;
  const kind = asString(text("kind"));
  if (kind === "streaming") {
    verb = "Streaming";
  } else if (kind === "listening") {
    verb = "Listening to";
  } else if (kind === "watching") {
    verb = "Watching";
  } else if (kind === "competing") {
    verb = "Competing in";
  } else {
    verb = "Playing";
  }
  const lines = [text("details"), text("state")].filter((line) => !!line?.length);
  const mapped = asArray(getField(nextActivity, "party")?.size);
  if (mapped != null && mapped?.length === 2) {
    const [now, most] = mapped;
    lines.push(`(${now} of ${most})`);
  }
  const large = text("large_image");
  const picture = large.startsWith("https://") ? large : "";
  const cells = [
    ui.muted(`${verb} ${text("name")}`),
    ui.list_row(picture, text("name"), lines.join("\n"), false, []),
  ];
  const buttons = (asArray(getField(nextActivity, "buttons")) ?? []).map((button, i) =>
    ui.enabled(ui.secondary(`preview.button${i}`, asString(button?.label) ?? ""), false),
  );
  if (buttons.length !== 0) {
    cells.push(ui.grid(buttons.length, buttons));
  }
  return ui.card(cells);
}

const currentHost = new Host();

let currentStarted = 0;
let currentShown: Json | undefined;
/** Minutes east of UTC, from app.locale. */
let currentOffsetMinutes = 0;
/** Vencord's RPC profiles, kept in storage; the settings are the selected one's fields. */
let currentProfiles: Profile[] = [];
let currentSelected = "";

function apply() {
  if (currentStarted === 0 && currentHost.string("timer") === "since_start") return;
  const host = currentHost;
  const wanted = host.boolean("on")
    ? activity(
        (key: string) => host.string(key),
        currentStarted,
        localMidnight(appNowMs(), currentOffsetMinutes),
      )
    : undefined;
  if (equal(wanted, currentShown)) return;
  if (wanted != null) {
    currentHost.ask("activity.set", wanted, "set");
  } else {
    currentHost.ask("activity.clear", {}, "clear");
  }
  currentShown = wanted;
}
/** The fields now, as a profile keeps them. */
function snapshot() {
  const values: Record<string, Json> = Object.create(null);
  for (const key of PROFILE_KEYS) {
    const value = currentHost.setting(key);
    if (value != null) values[key] = value;
  }
  return values;
}

function saveProfiles() {
  putStored(currentHost, "profiles", currentProfiles);
  putStored(currentHost, "selected", currentSelected);
}
/** Reads the profiles; the first time, the settings become "Default" (named after the application), as Vencord's move to profiles did. */
function loadProfiles() {
  currentProfiles = getStored(currentHost, "profiles") ?? [];
  currentSelected = getStored(currentHost, "selected") ?? "";
  if (currentProfiles.length === 0 && getStored(currentHost, "profiles_made") == null) {
    const name = currentHost.string("name");
    const label = name.trim().length === 0 ? "Default" : name.trim();
    currentProfiles.push({
      id: "default",
      label,
      values: snapshot(),
    });
    currentSelected = "default";
    putStored(currentHost, "profiles_made", true);
    saveProfiles();
  }
  if (!currentProfiles.some((p) => p.id === currentSelected)) {
    currentSelected = currentProfiles?.[0]?.id ?? "";
  }
}
/** The settings changed: the selected profile keeps them. */
function keepInProfile() {
  const values = snapshot();
  const selected = currentSelected;
  const profile = currentProfiles.find((p) => p.id === selected);
  if (profile != null) {
    if (!equal(profile.values, values)) {
      profile.values = values;
      saveProfiles();
    }
  }
}
/** Selects a profile: its fields become the settings. */
function select(id: string) {
  keepInProfile();
  const selected = currentProfiles.find((p) => p.id === id);
  if (selected == null) return;
  for (const key of PROFILE_KEYS) {
    const wanted = getField(selected.values, key) ?? currentHost.default_of(key);
    if (wanted != null && !equal(currentHost.setting(key), wanted)) {
      currentHost.set(key, wanted);
    }
  }
  currentSelected = id;
  saveProfiles();
  apply();
  page();
}

function addProfile() {
  const id = `p${appNowMs()}`;
  // New profiles store default pairs until the first settings snapshot.
  const values: [string, Json][] = [];
  for (const key of PROFILE_KEYS) {
    const value = currentHost.default_of(key);
    if (value != null) values.push([key, value]);
  }
  keepInProfile();
  currentProfiles.push({
    id,
    label: "New profile",
    values,
  });
  select(id);
}

function profileInput(id: string, value: string) {
  if (id === "profile.pick") {
    const names = profileNames(currentProfiles);
    const at = names.indexOf(value);
    if (at === currentProfiles.length) {
      addProfile();
    } else if (at >= 0) {
      const nextId = currentProfiles[at].id;
      select(nextId);
    }
  } else if (id === "profile.name") {
    const selected = currentSelected;
    const profile = currentProfiles.find((p) => p.id === selected);
    if (profile != null) {
      profile.label = joinText(characters(value).take(64));
      saveProfiles();
    }
  } else if (id === "profile.delete") {
    const match = currentProfiles.find((p) => p.id === currentSelected);
    if (match == null) return;
    ui.dialog(
      ui.tree([
        ui.row([ui.title("Delete profile")]),
        ui.row([ui.muted(`Delete \"${match.label}\"?`)]),
        ui.dialog_buttons(["profile.cancel", "Cancel"], ["profile.confirm", "Delete"], "danger"),
      ]),
    );
  } else if (id === "profile.confirm") {
    const selected = currentSelected;
    retain(currentProfiles, (p) => p.id !== selected);
    ui.clear_slot("dialog");
    const first = currentProfiles?.[0]?.id;
    if (first != null) {
      currentSelected = "";
      select(first);
    } else {
      currentSelected = "";
      saveProfiles();
      page();
    }
  } else if (id === "profile.cancel") {
    ui.clear_slot("dialog");
  }
}
/** Vencord's Profile select (with Add profile), the profile's name and Delete profile. */
function profileRows() {
  const names = profileNames(currentProfiles);
  const at = currentProfiles.findIndex((p) => p.id === currentSelected);
  const options = names;
  const shown = names[at] ?? "";
  const rows = [
    ui.row([ui.setting("Profile", "Select a profile", ui.dropdown("profile.pick", "", options, shown))]),
  ];
  if (at >= 0) {
    rows.push(
      ui.row([
        ui.setting("Profile name", "", ui.input("profile.name", "Profile name", currentProfiles[at].label)),
      ]),
    );
    rows.push(ui.row([ui.setting("Delete profile", "", ui.small(ui.secondary("profile.delete", "Delete")))]));
  }
  return rows;
}
/** The settings page as the original's: a card when the presence is off, its notes on where IDs and pictures come from, then the settings. */
function page() {
  const rows = [];
  if (!currentHost.boolean("on")) {
    rows.push(
      ui.card([
        ui.heading("Custom RPC disabled"),
        ui.text(
          'The "Enable Presence" setting is disabled, so your presence won\'t show. If this was unintentional, enable it below.',
        ),
      ]),
    );
  }
  for (const line of [
    "Go to the [Discord Developer Portal](https://discord.com/developers/applications) to create an application and get the application ID.",
    "Upload images in the Rich Presence tab to get the image keys.",
    'If you want to use an image link, download your image and reupload the image to [Imgur](https://imgur.com) and get the image link by right-clicking the image and selecting "Copy image address".',
    "You can't see your own buttons on your profile, but everyone else can see it fine.",
    'Some weird unicode text ("fonts" 𝖑𝖎𝖐𝖊 𝖙𝖍𝖎𝖘) may cause the rich presence to not show up, try using normal letters instead.',
  ]) {
    rows.push(ui.row([ui.text(line)]));
  }
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  rows.push(form(["on"]));
  rows.push(...ui.group("Profile", profileRows()));
  const shown = activity((key: string) => currentHost.string(key), Math.max(currentStarted, 1), 0);
  if (shown != null) {
    rows.push(...ui.group("Preview", [preview(shown)]));
  }
  rows.push(
    ...ui.group("Activity", [
      form([
        "kind",
        "app_id",
        "name",
        "details",
        "state",
        "stream_url",
        "party_size",
        "party_max",
        "party_id",
      ]),
    ]),
  );
  rows.push(...ui.group("Images", [form(["large_image", "large_text", "small_image", "small_text"])]));
  rows.push(...ui.group("Buttons", [form(["button1", "url1", "button2", "url2"])]));
  rows.push(...ui.group("Time", [form(["timer", "start", "end"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function handleResults(batch: Batch) {
  const answers = currentHost.absorb(batch);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    if (answer !== "unsupported" && "ok" in answer && tag === "locale") {
      const locale = answer.ok;
      currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    } else if (
      (answer !== "unsupported" && "error" in answer) ||
      (answer !== "unsupported" && "denied" in answer)
    ) {
      const message = answerReason(answer);
      ui.toast(`Couldn't show your activity: ${message}`);
      currentShown = undefined;
    }
  }
  if (touched) {
    keepInProfile();
    apply();
    page();
  }
}

function handleEvent(event: Event) {
  if (currentStarted === 0) {
    currentStarted = event.at;
    currentShown = undefined;
    apply();
  }
}

export type Profile = {
  id: string;
  label: string;
  values: Record<string, Json> | [string, Json][];
};

register({
  activate() {
    currentHost.load(manifest);
    const reply = currentHost.ask("app.locale", {}, "locale");
    if (reply != null && hasField(reply, "ok")) {
      const locale = reply.ok;
      currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    }
    currentStarted = appNowMs();
    loadProfiles();
    apply();
    page();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const { slot, id, value } = input;
    if (slot === "settings.page" && id === "#opened") {
      page();
    } else if (slot === "settings.page" || slot === "dialog") {
      profileInput(id, value);
    }
  },
  command(command: Command) {
    const on = command.options.on ?? currentShown == null;
    if (on) {
      currentShown = undefined;
      const payload = activity(
        (key: string) => currentHost.string(key),
        currentStarted,
        localMidnight(appNowMs(), currentOffsetMinutes),
      );
      if (payload != null) {
        currentHost.ask("activity.set", payload, "set");
        currentShown = payload;
        return {
          notice: {
            text: "Your custom activity is showing",
          },
        };
      } else
        return {
          failed: {
            message: "Give the activity a name in the plugin's settings first",
          },
        };
    } else {
      currentHost.ask("activity.clear", {}, "clear");
      currentShown = null;
      return {
        notice: {
          text: "Your custom activity is hidden until /rpc on",
        },
      };
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
