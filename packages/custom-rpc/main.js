import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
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
export function profile_names(profiles) {
  let names = [];
  for (const item1 of h.items(profiles)) {
    let profile = item1;
    let base2;
    if (h.is_empty(profile.label.trim())) {
      base2 = "Unnamed profile";
    } else {
      base2 = profile.label.trim();
    }

    let name = h.clone(base2);
    let n = 2;
    while (h.contains(names, name) || h.equal(name, "Add profile")) {
      name = `${base2} (${n})`;
      n += 1;
    }

    names = h.append(names, name);
  }
  names = h.append(names, "Add profile");
  return names;
}
export function local_midnight(now_ms, offset_minutes) {
  let day = 86_400_000;
  let local = h.integer(now_ms) + offset_minutes * 60_000;
  return h.integer(Math.max(h.integer(now_ms) - h.rem_euclid(local, day), 0));
}
export function activity(get, started, midnight) {
  let name = get("name");
  if (h.is_empty(name.trim())) {
    return undefined;
  }

  let out = Object.create(null);
  h.insert(out, "name", name.trim());
  h.insert(out, "kind", get("kind"));
  let app = get("app_id");
  let app3 = app.trim();
  let app_ok = !h.is_empty(app3) && h.len(app3) <= 20 && /^[0-9]*$/.test(app3);
  for (const item4 of h.items([
    "details",
    "state",
    "large_image",
    "large_text",
    "small_image",
    "small_text",
  ])) {
    let key = item4;
    let value = get(key);
    let value5 = value.trim();
    let picture = h.ends_with(key, "_image");
    if (h.is_empty(value5) || (picture && (!app_ok || h.starts_with(value5, "http://")))) {
      continue;
    }

    h.insert(out, key, value5);
  }
  if (h.equal(get("kind"), "streaming")) {
    let url = get("stream_url");
    let streams = [
      "https://twitch.tv/",
      "https://www.twitch.tv/",
      "https://youtube.com/",
      "https://www.youtube.com/",
    ];
    if (h.any(h.iter(streams), (start) => h.starts_with(url, start))) {
      h.insert(out, "url", url);
    } else {
      h.insert(out, "kind", "playing");
    }
  }

  let party_size = h.parse(get("party_size")) ?? 0;
  let party_max = h.parse(get("party_max")) ?? 0;
  if (party_max > 0) {
    let party = Object.create(null);
    let id = get("party_id");
    if (!h.is_empty(id.trim())) {
      h.insert(party, "id", id.trim());
    }

    h.insert(party, "size", [Math.min(party_size, party_max), party_max]);
    h.insert(out, "party", party);
  }

  if (app_ok) {
    h.insert(out, "application_id", app3);
  }

  {
    const value6 = h.as_str(get("timer"));
    if (value6 === "since_start" && (() => started > 0)()) {
      h.insert(out, "start_ms", started);
    } else if (value6 === "time" && (() => midnight > 0)()) {
      h.insert(out, "start_ms", midnight);
    } else if (value6 === "custom") {
      let start = h.parse(get("start")) ?? 0;
      let end = h.parse(get("end")) ?? 0;
      if (start > 0) {
        h.insert(out, "start_ms", start * 1000);
      }

      if (end > 0 && end >= start) {
        h.insert(out, "end_ms", end * 1000);
      }
    } else {
    }
  }
  let buttons = h.collect(
    h.filter_map(
      h.iter([
        ["button1", "url1"],
        ["button2", "url2"],
      ]),
      (arg7) => {
        let label = arg7[0];
        let url = arg7[1];
        let value8 = [get(label), get(url)];
        let label9 = value8[0];
        let url10 = value8[1];
        return !h.is_empty(label9.trim()) && h.starts_with(url10, "https://")
          ? (() => ({ label: label9.trim(), url: url10 }))()
          : undefined;
      },
    ),
  );
  if (!h.is_empty(buttons)) {
    h.insert(out, "buttons", buttons);
  }

  return out;
}
export function preview(activity11) {
  let text = (key) => h.as_str(activity11[key]) ?? "";
  let verb12;
  {
    const value13 = h.as_str(text("kind"));
    if (value13 === "streaming") {
      verb12 = "Streaming";
    } else if (value13 === "listening") {
      verb12 = "Listening to";
    } else if (value13 === "watching") {
      verb12 = "Watching";
    } else if (value13 === "competing") {
      verb12 = "Competing in";
    } else {
      verb12 = "Playing";
    }
  }
  let lines = h.collect(h.filter(h.iter([text("details"), text("state")]), (line) => !h.is_empty(line)));
  {
    let value14;
    let now;
    let most;
    if (
      ((value14 = h.map(h.as_array(activity11?.["party"]?.["size"]), h.as_slice)),
      value14 != null && value14.length === 2) &&
      ((now = value14[0]), true) &&
      ((most = value14[1]), true)
    ) {
      lines = h.append(lines, `(${now} of ${most})`);
    }
  }
  let large = text("large_image");
  let picture15;
  if (h.starts_with(large, "https://")) {
    picture15 = large;
  } else {
    picture15 = "";
  }

  let cells = [
    uiLib.muted(`${verb12} ${text("name")}`),
    uiLib.list_row(picture15, text("name"), lines.join("\n"), false, []),
  ];
  let buttons = h.collect(
    h.map(h.enumerate(h.iter(h.as_array(activity11?.["buttons"]))), (arg16) => {
      let i = arg16[0];
      let button = arg16[1];
      return uiLib.enabled(uiLib.secondary(`preview.button${i}`, h.as_str(button?.["label"]) ?? ""), false);
    }),
  );
  if (!h.is_empty(buttons)) {
    cells = h.append(cells, uiLib.grid(h.integer(h.len(buttons)), buttons));
  }

  return uiLib.card(cells);
}
export class Rpc {
  host = new hostLib.Host();
  started = 0;
  shown = undefined;
  offset_minutes = 0;
  profiles = [];
  selected = "";
  $apply() {
    if (h.equal(this.started, 0) && h.equal(this.host.string("timer"), "since_start")) {
      return;
    }

    let host = this.host;
    let wanted17;
    if (host.boolean("on")) {
      wanted17 = activity(
        (key) => host.string(key),
        this.started,
        local_midnight(hostLib.now_ms(), this.offset_minutes),
      );
    } else {
      wanted17 = undefined;
    }

    if (h.equal(wanted17, this.shown)) {
      return;
    }

    {
      const value18 = wanted17;
      if (value18 != null) {
        let payload = value18;

        this.host.ask("activity.set", h.clone(payload), "set");
      } else if (value18 == null) {
        this.host.ask("activity.clear", {}, "clear");
      }
    }
    this.shown = wanted17;
  }
  $snapshot() {
    return h.dictionary(
      h.filter_map(h.iter(PROFILE_KEYS), (key) => h.map(this.host.setting(key), (value) => [key, value])),
    );
  }
  $save_profiles() {
    let value19 = [h.clone(this.profiles), h.clone(this.selected)];
    let profiles = value19[0];
    let selected = value19[1];
    hostLib.put(this.host, "profiles", profiles);
    hostLib.put(this.host, "selected", selected);
  }
  $load_profiles() {
    this.profiles = hostLib.get(this.host, "profiles") ?? [];
    this.selected = hostLib.get(this.host, "selected") ?? "";
    if (h.is_empty(this.profiles) && hostLib.get(this.host, "profiles_made") == null) {
      let name = this.host.string("name");
      let label20;
      if (h.is_empty(name.trim())) {
        label20 = "Default";
      } else {
        label20 = name.trim();
      }

      this.profiles = h.append(
        this.profiles,
        Object.assign(new Profile(), { id: "default", label: label20, values: this.$snapshot() }),
      );
      this.selected = "default";
      hostLib.put(this.host, "profiles_made", true);
      this.$save_profiles();
    }

    if (!h.any(h.iter(this.profiles), (p) => h.equal(p.id, this.selected))) {
      this.selected = h.map(h.first(this.profiles), (p) => h.clone(p.id)) ?? "";
    }
  }
  $keep_in_profile() {
    let values = this.$snapshot();
    let selected = h.clone(this.selected);
    {
      let value21;
      let profile;
      if (
        ((value21 = h.find(h.iter(this.profiles), (p) => h.equal(p.id, selected))), value21 != null) &&
        ((profile = value21), true) &&
        !h.equal(profile.values, values)
      ) {
        profile.values = values;
        this.$save_profiles();
      }
    }
  }
  $select(id) {
    this.$keep_in_profile();
    let value22 = h.clone(h.find(h.iter(this.profiles), (p) => h.equal(p.id, id)));
    if (!(value22 != null)) {
      return;
    }
    let profile = value22;
    for (const item23 of h.items(PROFILE_KEYS)) {
      let key = item23;
      let wanted =
        h.otherwise(h.clone(h.get(profile.values, key)), () => h.clone(this.host.default_of(key))) ?? null;
      if (!(wanted == null) && !h.equal(this.host.setting(key), h.clone(wanted))) {
        this.host.set(key, wanted);
      }
    }
    this.selected = id;
    this.$save_profiles();
    this.$apply();
    this.$page();
  }
  $add_profile() {
    let id = `p${hostLib.now_ms()}`;
    let values = h.collect(
      h.filter_map(h.iter(PROFILE_KEYS), (key) => h.map(this.host.default_of(key), (v) => [key, h.clone(v)])),
    );
    this.$keep_in_profile();
    this.profiles = h.append(
      this.profiles,
      Object.assign(new Profile(), { id: h.clone(id), label: "New profile", values: values }),
    );
    this.$select(id);
  }
  $profile_input(id, value) {
    const value24 = id;
    if (value24 === "profile.pick") {
      let names = profile_names(this.profiles);
      {
        const value25 = h.position(h.iter(names), (name) => h.equal(name, value));
        if (
          value25 != null &&
          (() => {
            let at = value25;
            return h.equal(at, h.len(this.profiles));
          })()
        ) {
          let at = value25;
          this.$add_profile();
        } else if (value25 != null) {
          let at = value25;
          {
            let id26 = h.clone(this.profiles[at].id);
            this.$select(id26);
          }
        } else if (value25 == null) {
        }
      }
    } else if (value24 === "profile.name") {
      let selected = h.clone(this.selected);
      {
        let value27;
        let profile;
        if (
          ((value27 = h.find(h.iter(this.profiles), (p) => h.equal(p.id, selected))), value27 != null) &&
          ((profile = value27), true)
        ) {
          profile.label = h.joinText(h.chars(value).take(64));
          this.$save_profiles();
        }
      }
    } else if (value24 === "profile.delete") {
      let value28 = h.find(h.iter(this.profiles), (p) => h.equal(p.id, this.selected));
      if (!(value28 != null)) {
        return;
      }
      let profile = value28;
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Delete profile")]),
          uiLib.row([uiLib.muted(`Delete \"${profile.label}\"?`)]),
          uiLib.dialog_buttons(["profile.cancel", "Cancel"], ["profile.confirm", "Delete"], "danger"),
        ]),
      );
    } else if (value24 === "profile.confirm") {
      let selected = h.clone(this.selected);
      h.retain(this.profiles, (p) => !h.equal(p.id, selected));
      uiLib.clear_slot("dialog");
      {
        const value29 = h.map(h.first(this.profiles), (p) => h.clone(p.id));
        if (value29 != null) {
          let first = value29;

          this.selected = "";
          this.$select(first);
        } else if (value29 == null) {
          this.selected = h.clear(this.selected);
          this.$save_profiles();
          this.$page();
        }
      }
    } else if (value24 === "profile.cancel") {
      uiLib.clear_slot("dialog");
    } else {
    }
  }
  $profile_rows() {
    let names = profile_names(this.profiles);
    let at = h.position(h.iter(this.profiles), (p) => h.equal(p.id, this.selected));
    let options = h.collect(h.map(h.iter(names), h.as_str));
    let shown = h.map_or(at, "", (at30) => options[at30]);
    let rows = [
      uiLib.row([
        uiLib.setting("Profile", "Select a profile", uiLib.dropdown("profile.pick", "", options, shown)),
      ]),
    ];
    {
      let at32 = at;
      if (at32 != null) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting(
              "Profile name",
              "",
              uiLib.input("profile.name", "Profile name", this.profiles[at32].label),
            ),
          ]),
        );
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting("Delete profile", "", uiLib.small(uiLib.secondary("profile.delete", "Delete"))),
          ]),
        );
      }
    }
    return rows;
  }
  $page() {
    let rows = [];
    if (!this.host.boolean("on")) {
      rows = h.append(
        rows,
        uiLib.card([
          uiLib.heading("Custom RPC disabled"),
          uiLib.text(
            'The "Enable Presence" setting is disabled, so your presence won\'t show. If this was unintentional, enable it below.',
          ),
        ]),
      );
    }

    for (const item33 of h.items([
      "Go to the [Discord Developer Portal](https://discord.com/developers/applications) to create an application and get the application ID.",
      "Upload images in the Rich Presence tab to get the image keys.",
      'If you want to use an image link, download your image and reupload the image to [Imgur](https://imgur.com) and get the image link by right-clicking the image and selecting "Copy image address".',
      "You can't see your own buttons on your profile, but everyone else can see it fine.",
      'Some weird unicode text ("fonts" 𝖑𝖎𝖐𝖊 𝖙𝖍𝖎𝖘) may cause the rich presence to not show up, try using normal letters instead.',
    ])) {
      let line = item33;
      rows = h.append(rows, uiLib.row([uiLib.text(line)]));
    }
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    rows = h.append(rows, form(["on"]));
    rows = h.extended(rows, uiLib.group("Profile", this.$profile_rows()));
    let host = this.host;
    {
      let value34;
      let shown;
      if (
        ((value34 = activity((key) => host.string(key), Math.max(this.started, 1), 0)), value34 != null) &&
        ((shown = value34), true)
      ) {
        rows = h.extended(rows, uiLib.group("Preview", [preview(shown)]));
      }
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
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    {
      let value35;
      let locale;
      if (
        ((value35 = this.host.ask("app.locale", {}, "locale")), value35 != null && h.has(value35, "ok")) &&
        ((locale = value35.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.started = hostLib.now_ms();
    this.$load_profiles();
    this.$apply();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item36 of h.items(answers.replies)) {
      let tag = item36[0];
      let answer = item36[1];
      {
        const value37 = answer;
        if (
          h.has(value37, "ok") &&
          (() => {
            let locale = value37.ok;
            return h.equal(tag, "locale");
          })()
        ) {
          let locale = value37.ok;

          this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
        } else if (h.has(value37, "error") || h.has(value37, "denied")) {
          let message = value37.error?.message ?? value37.denied?.reason;

          uiLib.toast(`Couldn't show your activity: ${message}`);
          this.shown = undefined;
        } else {
        }
      }
    }
    if (touched) {
      this.$keep_in_profile();
      this.$apply();
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value38 = input;
    if (!(value38?.kind === "widget")) {
      return;
    }
    let slot = value38.slot;
    let id = value38.id;
    let value = value38.value;
    {
      const value39 = [h.as_str(slot), h.as_str(id)];
      if (value39[0] === "settings.page" && value39[1] === "#opened") {
        this.$page();
      } else if (value39[0] === "settings.page" || value39[0] === "dialog") {
        this.$profile_input(id, value);
      } else {
      }
    }
  }
  $event(_ctx, event) {
    if (h.equal(this.started, 0)) {
      this.started = event.at;
      this.shown = undefined;
      this.$apply();
    }

    return undefined;
  }
  $command(_ctx, command) {
    let on = command.options["on"] ?? this.shown == null;
    if (on) {
      this.shown = undefined;
      let host = this.host;
      {
        const value40 = activity(
          (key) => host.string(key),
          this.started,
          local_midnight(hostLib.now_ms(), this.offset_minutes),
        );
        if (value40 != null) {
          let payload = value40;

          this.host.ask("activity.set", h.clone(payload), "set");
          this.shown = payload;
          return { notice: { text: "Your custom activity is showing" } };
        } else if (value40 == null) {
          return { failed: { message: "Give the activity a name in the plugin's settings first" } };
        }
      }
    } else {
      this.host.ask("activity.clear", {}, "clear");
      this.shown = null;
      return { notice: { text: "Your custom activity is hidden until /rpc on" } };
    }
  }
}
export class Profile {
  id = "";
  label = "";
  values = Object.create(null);
}
const plugin = new Rpc();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
