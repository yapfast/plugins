import { register, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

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
  let names = [];
  for (const profile of profiles) {
    const base = h.is_empty(profile.label.trim()) ? "Unnamed profile" : profile.label.trim();
    let name = h.clone(base);
    let n = 2;
    while (h.contains(names, name) || name === "Add profile") {
      name = `${base} (${n})`;
      n += 1;
    }
    names = h.append(names, name);
  }
  names = h.append(names, "Add profile");
  return names;
}

/** The `activity.set` payload for these settings, or `undefined` with nothing to show. The start of today on the person's clock, in ms, for Vencord's "Same as your current time" (the timer shows the time of day). */
export function localMidnight(nowMs: number, offsetMinutes: number) {
  const day = 86_400_000;
  const local = Math.trunc(nowMs) + offsetMinutes * 60_000;
  return Math.trunc(Math.max(Math.trunc(nowMs) - h.rem_euclid(local, day), 0));
}

export function activity(get: any, started: number, midnight: number) {
  const name = get("name");
  if (h.is_empty(name.trim())) return;
  const out = Object.create(null);
  h.insert(out, "name", name.trim());
  h.insert(out, "kind", get("kind"));
  const app = get("app_id");
  const nextApp = app.trim();
  const appOk = !h.is_empty(nextApp) && h.len(nextApp) <= 20 && /^[0-9]*$/.test(nextApp);
  for (const key of ["details", "state", "large_image", "large_text", "small_image", "small_text"]) {
    const value = get(key);
    const trimResult = value.trim();
    const picture = h.ends_with(key, "_image");
    if (h.is_empty(trimResult) || (picture && (!appOk || h.starts_with(trimResult, "http://")))) continue;
    h.insert(out, key, trimResult);
  }
  if (get("kind") === "streaming") {
    const url = get("stream_url");
    const streams = [
      "https://twitch.tv/",
      "https://www.twitch.tv/",
      "https://youtube.com/",
      "https://www.youtube.com/",
    ];
    if (streams.some((start) => h.starts_with(url, start))) {
      h.insert(out, "url", url);
    } else {
      h.insert(out, "kind", "playing");
    }
  }
  const partySize = h.parse(get("party_size")) ?? 0;
  const partyMax = h.parse(get("party_max")) ?? 0;
  if (partyMax > 0) {
    const party = Object.create(null);
    const id = get("party_id");
    if (!h.is_empty(id.trim())) {
      h.insert(party, "id", id.trim());
    }
    h.insert(party, "size", [Math.min(partySize, partyMax), partyMax]);
    h.insert(out, "party", party);
  }
  if (appOk) {
    h.insert(out, "application_id", nextApp);
  }
  const asStrResult = h.as_str(get("timer"));
  if (asStrResult === "since_start" && started > 0) {
    h.insert(out, "start_ms", started);
  } else if (asStrResult === "time" && midnight > 0) {
    h.insert(out, "start_ms", midnight);
  } else if (asStrResult === "custom") {
    const start = h.parse(get("start")) ?? 0;
    const end = h.parse(get("end")) ?? 0;
    if (start > 0) {
      h.insert(out, "start_ms", start * 1000);
    }
    if (end > 0 && end >= start) {
      h.insert(out, "end_ms", end * 1000);
    }
  }
  const buttons = h.collect(
    h.filter_map(
      h.iter([
        ["button1", "url1"],
        ["button2", "url2"],
      ]),
      (item) => {
        const [label, url] = item;
        const entry = [get(label), get(url)] as const;
        const [nextLabel, nextUrl] = entry;
        return !h.is_empty(nextLabel.trim()) && h.starts_with(nextUrl, "https://")
          ? {
              label: nextLabel.trim(),
              url: nextUrl,
            }
          : undefined;
      },
    ),
  );
  if (buttons.length !== 0) {
    h.insert(out, "buttons", buttons);
  }
  return out;
}

/** Vencord's ActivityPreview, as near as a card gets: what the activity says on a profile, its picture, and its buttons (which open nothing here). */
export function preview(nextActivity: Json) {
  const text = (key: string) => h.as_str(h.get(nextActivity, key)) ?? "";
  let verb;
  const asStrResult = h.as_str(text("kind"));
  if (asStrResult === "streaming") {
    verb = "Streaming";
  } else if (asStrResult === "listening") {
    verb = "Listening to";
  } else if (asStrResult === "watching") {
    verb = "Watching";
  } else if (asStrResult === "competing") {
    verb = "Competing in";
  } else {
    verb = "Playing";
  }
  let lines = [text("details"), text("state")].filter((line) => !h.is_empty(line));
  const mapResult = h.map(h.as_array(h.get(nextActivity, "party")?.size), h.as_slice);
  if (mapResult != null && h.get(mapResult, "length") === 2) {
    const [now, most] = mapResult;
    lines.push(`(${now} of ${most})`);
  }
  const large = text("large_image");
  const picture = h.starts_with(large, "https://") ? large : "";
  let cells = [
    uiLib.muted(`${verb} ${text("name")}`),
    uiLib.list_row(picture, text("name"), lines.join("\n"), false, []),
  ];
  const buttons = h.collect(
    h.map(h.enumerate(h.iter(h.as_array(h.get(nextActivity, "buttons")))), (item) => {
      const [i, button] = item;
      return uiLib.enabled(uiLib.secondary(`preview.button${i}`, h.as_str(button?.label) ?? ""), false);
    }),
  );
  if (buttons.length !== 0) {
    cells.push(uiLib.grid(h.integer(buttons.length), buttons));
  }
  return uiLib.card(cells);
}

export class Rpc {
  host = new Host();
  started = 0;
  shown: Json | undefined = undefined;

  /** Minutes east of UTC, from app.locale. */
  offset_minutes = 0;

  /** Vencord's RPC profiles, kept in storage; the settings are the selected one's fields. */
  profiles: Profile[] = [];
  selected = "";

  apply() {
    if (this.started === 0 && this.host.string("timer") === "since_start") return;
    const host = this.host;
    const wanted = host.boolean("on")
      ? activity(
          (key: string) => host.string(key),
          this.started,
          localMidnight(appNowMs(), this.offset_minutes),
        )
      : undefined;
    if (h.equal(wanted, this.shown)) return;
    if (wanted != null) {
      this.host.ask("activity.set", h.clone(wanted), "set");
    } else {
      this.host.ask("activity.clear", {}, "clear");
    }
    this.shown = wanted;
  }

  /** The fields now, as a profile keeps them. */
  snapshot() {
    return h.dictionary(
      h.filter_map(h.iter(PROFILE_KEYS), (key) => h.map(this.host.setting(key), (value) => [key, value])),
    );
  }

  saveProfiles() {
    const entry = [h.clone(this.profiles), this.selected] as const;
    const [profiles, selected] = entry;
    putStored(this.host, "profiles", profiles);
    putStored(this.host, "selected", selected);
  }

  /** Reads the profiles; the first time, the settings become "Default" (named after the application), as Vencord's move to profiles did. */
  loadProfiles() {
    this.profiles = getStored(this.host, "profiles") ?? [];
    this.selected = getStored(this.host, "selected") ?? "";
    if (this.profiles.length === 0 && getStored(this.host, "profiles_made") == null) {
      const name = this.host.string("name");
      const label = name.trim().length === 0 ? "Default" : name.trim();
      this.profiles.push(
        Object.assign(new Profile(), {
          id: "default",
          label,
          values: this.snapshot(),
        }),
      );
      this.selected = "default";
      putStored(this.host, "profiles_made", true);
      this.saveProfiles();
    }
    if (!this.profiles.some((p) => p.id === this.selected)) {
      this.selected = h.map(h.first(this.profiles), (p) => h.clone(p.id)) ?? "";
    }
  }

  /** The settings changed: the selected profile keeps them. */
  keepInProfile() {
    const values = this.snapshot();
    const selected = this.selected;
    const profile = this.profiles.find((p) => p.id === selected);
    if (profile != null) {
      if (!h.equal(profile.values, values)) {
        profile.values = values;
        this.saveProfiles();
      }
    }
  }

  /** Selects a profile: its fields become the settings. */
  select(id: string) {
    this.keepInProfile();
    const cloneResult = h.clone(this.profiles.find((p) => p.id === id));
    if (cloneResult == null) return;
    const profile = cloneResult;
    for (const key of PROFILE_KEYS) {
      const wanted =
        h.otherwise(h.clone(h.get(profile.values, key)), () => h.clone(this.host.default_of(key))) ?? null;
      if (wanted != null && !h.equal(this.host.setting(key), h.clone(wanted))) {
        this.host.set(key, wanted);
      }
    }
    this.selected = id;
    this.saveProfiles();
    this.apply();
    this.page();
  }

  addProfile() {
    const id = `p${appNowMs()}`;
    const values = h.collect(
      h.filter_map(h.iter(PROFILE_KEYS), (key) => h.map(this.host.default_of(key), (v) => [key, h.clone(v)])),
    );
    this.keepInProfile();
    this.profiles.push(
      Object.assign(new Profile(), {
        id,
        label: "New profile",
        values,
      }),
    );
    this.select(id);
  }

  profileInput(id: string, value: string) {
    if (id === "profile.pick") {
      const names = profileNames(this.profiles);
      const at = h.position(h.iter(names), (name) => h.equal(name, value));
      if (at != null && at === this.profiles.length) {
        this.addProfile();
      } else if (at != null) {
        const nextId = this.profiles[at].id;
        this.select(nextId);
      }
    } else if (id === "profile.name") {
      const selected = this.selected;
      const findResult = this.profiles.find((p) => p.id === selected);
      if (findResult != null) {
        const profile = findResult;
        profile.label = h.joinText(h.chars(value).take(64));
        this.saveProfiles();
      }
    } else if (id === "profile.delete") {
      const findResult = this.profiles.find((p) => p.id === this.selected);
      if (findResult == null) return;
      const profile = findResult;
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Delete profile")]),
          uiLib.row([uiLib.muted(`Delete \"${profile.label}\"?`)]),
          uiLib.dialog_buttons(["profile.cancel", "Cancel"], ["profile.confirm", "Delete"], "danger"),
        ]),
      );
    } else if (id === "profile.confirm") {
      const selected = this.selected;
      h.retain(this.profiles, (p) => p.id !== selected);
      uiLib.clear_slot("dialog");
      const mapResult = h.map(h.first(this.profiles), (p) => h.clone(p.id));
      if (mapResult != null) {
        const first = mapResult;
        this.selected = "";
        this.select(first);
      } else {
        this.selected = h.clear(this.selected);
        this.saveProfiles();
        this.page();
      }
    } else if (id === "profile.cancel") {
      uiLib.clear_slot("dialog");
    }
  }

  /** Vencord's Profile select (with Add profile), the profile's name and Delete profile. */
  profileRows() {
    const names = profileNames(this.profiles);
    const at = h.position(h.iter(this.profiles), (p) => p.id === this.selected);
    const options = h.collect(h.map(h.iter(names), h.as_str));
    const shown = h.map_or(at, "", (at30) => options[at30]);
    let rows = [
      uiLib.row([
        uiLib.setting("Profile", "Select a profile", uiLib.dropdown("profile.pick", "", options, shown)),
      ]),
    ];
    if (at != null) {
      rows.push(
        uiLib.row([
          uiLib.setting(
            "Profile name",
            "",
            uiLib.input("profile.name", "Profile name", this.profiles[at].label),
          ),
        ]),
      );
      rows.push(
        uiLib.row([
          uiLib.setting("Delete profile", "", uiLib.small(uiLib.secondary("profile.delete", "Delete"))),
        ]),
      );
    }
    return rows;
  }

  /** The settings page as the original's: a card when the presence is off, its notes on where IDs and pictures come from, then the settings. */
  page() {
    let rows = [];
    if (!this.host.boolean("on")) {
      rows.push(
        uiLib.card([
          uiLib.heading("Custom RPC disabled"),
          uiLib.text(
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
      rows.push(uiLib.row([uiLib.text(line)]));
    }
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    rows.push(form(["on"]));
    rows = h.extended(rows, uiLib.group("Profile", this.profileRows()));
    const host = this.host;
    const shown = activity((key: string) => host.string(key), Math.max(this.started, 1), 0);
    if (shown != null) {
      rows = h.extended(rows, uiLib.group("Preview", [preview(shown)]));
    }
    rows = h.extended(
      rows,
      uiLib.group("Activity", [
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
    rows = h.extended(
      rows,
      uiLib.group("Images", [form(["large_image", "large_text", "small_image", "small_text"])]),
    );
    rows = h.extended(rows, uiLib.group("Buttons", [form(["button1", "url1", "button2", "url2"])]));
    rows = h.extended(rows, uiLib.group("Time", [form(["timer", "start", "end"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.started = appNowMs();
    this.loadProfiles();
    this.apply();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.has(answer, "ok") && tag === "locale") {
        const locale = answer.ok;
        this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
      } else if (h.has(answer, "error") || h.has(answer, "denied")) {
        const message = h.reason(answer);
        uiLib.toast(`Couldn't show your activity: ${message}`);
        this.shown = undefined;
      }
    }
    if (touched) {
      this.keepInProfile();
      this.apply();
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    const entry = [slot, id] as const;
    if (entry[0] === "settings.page" && entry[1] === "#opened") {
      this.page();
    } else if (entry[0] === "settings.page" || entry[0] === "dialog") {
      this.profileInput(id, value);
    }
  }

  handleEvent(event: Event) {
    if (this.started === 0) {
      this.started = event.at;
      this.shown = undefined;
      this.apply();
    }
  }

  handleCommand(command: Command) {
    const on = command.options.on ?? this.shown == null;
    if (on) {
      this.shown = undefined;
      const host = this.host;
      const payload = activity(
        (key: string) => host.string(key),
        this.started,
        localMidnight(appNowMs(), this.offset_minutes),
      );
      if (payload != null) {
        this.host.ask("activity.set", h.clone(payload), "set");
        this.shown = payload;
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
      this.host.ask("activity.clear", {}, "clear");
      this.shown = null;
      return {
        notice: {
          text: "Your custom activity is hidden until /rpc on",
        },
      };
    }
  }
}

export class Profile {
  id = "";
  label = "";
  values: Record<string, any> = Object.create(null);
}

const plugin = new Rpc();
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
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
