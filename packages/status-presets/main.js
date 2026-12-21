import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function yes() {
  return true;
}
export function custom_emoji_name(emoji) {
  let inner = h.and_then(h.strip_prefix(emoji, "<"), (e) => h.strip_suffix(e, ">"));
  {
    let value1;
    let inner2;
    let value3;
    let rest;
    let value4;
    let name;
    if (
      ((value1 = inner), value1 != null) &&
      ((inner2 = value1), true) &&
      ((value3 = h.otherwise(h.strip_prefix(inner2, "a:"), () => h.strip_prefix(inner2, ":"))),
      value3 != null) &&
      ((rest = value3), true) &&
      ((value4 = h.split_once(rest, ":")), value4 != null) &&
      ((name = value4[0]), true) &&
      !h.is_empty(name)
    ) {
      return `:${name}:`;
    }
  }
  return emoji;
}
export function payload(preset, now_ms, offset_minutes) {
  let out = { text: preset.text };
  let emoji = custom_emoji_name(preset.emoji.trim());
  if (!h.is_empty(emoji)) {
    out["emoji"] = emoji;
  }

  {
    let seconds = preset.$clear_after(now_ms, offset_minutes);
    if (seconds != null) {
      out["clear_after"] = seconds;
    }
  }
  return out;
}
export function clears(preset) {
  let minutes6;
  {
    const value7 = h.as_str(preset.clear);
    if (value7 === "never") {
      return "";
    } else if (value7 === "today") {
      return ", clears at midnight";
    } else if (value7 === "" || value7 === "minutes") {
      minutes6 = preset.minutes;
    } else {
      let other = value7;
      minutes6 = h.parse(other) ?? 0;
    }
  }
  {
    const value8 = minutes6;
    if (value8 === 0) {
      return "";
    } else if (value8 === 1) {
      return ", clears after 1 minute";
    } else if (
      true &&
      (() => {
        let m = value8;
        return h.equal(m % 60, 0) && m >= 60;
      })()
    ) {
      let m = value8;
      return `, clears after ${Math.trunc(m / 60)} hour${(() => {
        if (h.equal(m, 60)) {
          return "";
        } else {
          return "s";
        }
      })()}`;
    } else {
      let m = value8;
      return `, clears after ${m} minutes`;
    }
  }
}
export function status_name(status) {
  const value9 = status;
  if (value9 === "online") {
    return "Online";
  } else if (value9 === "idle") {
    return "Idle";
  } else if (value9 === "dnd") {
    return "Do Not Disturb";
  } else if (value9 === "invisible") {
    return "Invisible";
  } else {
    let other = value9;
    return other;
  }
}
export class Preset {
  text = "";
  emoji = "";
  minutes = 0;
  clear = "";
  status = "";
  on = false;
  $clear_after(now_ms, offset_minutes) {
    const value10 = h.as_str(this.clear);
    if (value10 === "never") {
      return undefined;
    } else if (value10 === "today") {
      let day = 86_400;
      let local = h.integer(Math.trunc(now_ms / 1000)) + offset_minutes * 60;
      return h.integer(day - h.rem_euclid(local, day));
    } else if (value10 === "" || value10 === "minutes") {
      return this.minutes > 0 ? this.minutes * 60 : undefined;
    } else {
      let other = value10;
      return h.map(
        h.filter(h.ok(h.parse(other)), (m) => m > 0),
        (m) => m * 60,
      );
    }
  }
}
export class Presets {
  host = new hostLib.Host();
  offset_minutes = 0;
  $all() {
    let all = Object.create(null);
    for (const item11 of h.items(hostLib.rows(this.host, "presets"))) {
      let row = item11;
      let name = hostLib.field(row, "name").trim();
      if (!h.is_empty(name)) {
        let minutes = h.parse(hostLib.field(row, "minutes")) ?? 0;
        h.insert(
          all,
          name,
          Object.assign(new Preset(), {
            text: hostLib.field(row, "text"),
            emoji: hostLib.field(row, "emoji"),
            minutes: minutes,
            clear: hostLib.field(row, "clear"),
            status: h.replace(hostLib.field(row, "status"), "keep", ""),
            on: hostLib.flag(row, "on", true),
          }),
        );
      }
    }
    let made = hostLib.get(this.host, "made") ?? Object.create(null);
    for (const item12 of h.items(made)) {
      let name = item12[0];
      let preset = item12[1];
      h.entry(all, name).$or_insert(preset);
    }
    return Object.fromEntries(Object.entries(all).sort(([a], [b]) => h.cmp(a, b)));
  }
  $find(name) {
    let all = this.$all();
    let wanted = name.trim().toLowerCase();
    return h.find(h.iter(all), (arg13) => {
      let known = arg13[0];
      return h.equal(known.toLowerCase(), wanted);
    });
  }
  $draw() {
    if (!this.host.boolean("panel")) {
      uiLib.clear_slot("settings.page");
      return;
    }

    let all = h.collect(
      h.filter(h.iter(this.$all()), (arg14) => {
        let preset = arg14[1];
        return preset.on;
      }),
    );
    let rows = [uiLib.row([uiLib.caption("Set your status")])];
    if (h.is_empty(all)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state("inbox", "No presets yet", "Add one below, or save one with /status-save."),
        ]),
      );
    } else {
      for (const item15 of h.items(h.enumerate(h.iter(all)))) {
        let i = item15[0];
        let name = item15[1][0];
        let preset = item15[1][1];
        let label16;
        if (h.is_empty(preset.emoji)) {
          label16 = h.clone(preset.text);
        } else {
          label16 = `${preset.emoji} ${preset.text}`;
        }

        let sub = `/status ${name}`;
        sub += clears(preset);
        if (!h.is_empty(preset.status)) {
          sub += `, ${status_name(preset.status)}`;
        }

        rows = h.append(
          rows,
          uiLib.row([
            uiLib.tip(
              uiLib.list_choice(`p${i}`, "", label16, sub, false, false),
              `Set your status to “${preset.text}”`,
            ),
          ]),
        );
      }
    }

    rows = h.append(
      rows,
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
  $set(preset) {
    hostLib.post("discord.set_custom_status", payload(preset, hostLib.now_ms(), this.offset_minutes));
    if (!h.is_empty(preset.status)) {
      hostLib.post("discord.set_status", { status: preset.status });
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    {
      let value17;
      let locale;
      if (
        ((value17 = this.host.ask("app.locale", {}, "locale")), value17 != null && h.has(value17, "ok")) &&
        ((locale = value17.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item18 of h.items(answers.replies)) {
      let tag = item18[0];
      let answer = item18[1];
      {
        let value19;
        let locale;
        if (
          ((value19 = [h.equal(tag, "locale"), answer]), value19[0] === true && h.has(value19[1], "ok")) &&
          ((locale = value19[1].ok), true)
        ) {
          this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
        }
      }
    }
    if (answers.touched()) {
      this.$draw();
    }
  }
  $input(_ctx, input) {
    {
      let value20;
      let id;
      if (
        ((value20 = input), value20?.kind === "widget") &&
        ((id = value20.id), true) &&
        h.equal(id, "clear")
      ) {
        hostLib.post("discord.set_custom_status", { text: "" });
        return;
      }
    }
    {
      let value21;
      let id;
      let value22;
      let index;
      let value23;
      let preset;
      if (
        ((value21 = input), value21?.kind === "widget") &&
        ((id = value21.id), true) &&
        ((value22 = h.and_then(h.strip_prefix(id, "p"), (n) => h.ok(h.parse(n)))), value22 != null) &&
        ((index = value22), true) &&
        ((value23 = h.nth(
          h.filter(h.iter(this.$all()), (arg24) => {
            let preset = arg24[1];
            return preset.on;
          }),
          index,
        )),
        value23 != null) &&
        ((preset = value23[1]), true)
      ) {
        this.$set(preset);
      }
    }
  }
  $command(_ctx, command) {
    try {
      let name = (command.options["name"] ?? "").trim();
      {
        const value25 = h.as_str(command.name);
        if (value25 === "status") {
          const value26 = this.$find(name);
          if (
            value26 != null &&
            (() => {
              let name27 = value26[0];
              let preset = value26[1];
              return !preset.on;
            })()
          ) {
            let name27 = value26[0];
            let preset = value26[1];
            return { failed: { message: `The preset \`${name27}\` is turned off in settings.` } };
          } else if (value26 != null) {
            let name28 = value26[0];
            let preset = value26[1];

            this.$set(preset);
            return { notice: { text: `Status set to “${preset.text}” (${name28}).` } };
          } else if (value26 == null) {
            return { failed: { message: `No preset called \`${name}\`. /status-list lists them.` } };
          }
        } else if (value25 === "status-save") {
          if (h.is_empty(name)) {
            return { failed: { message: "A preset needs a name." } };
          }

          let preset = Object.assign(new Preset(), {
            text: h.requireValue(command.options["text"]).trim(),
            emoji: (command.options["emoji"] ?? "").trim(),
            minutes: h.integer(Math.max(command.options["minutes"] ?? 0, 0)),
            clear: "",
            status: "",
            on: true,
          });
          let made = hostLib.get(this.host, "made") ?? Object.create(null);
          h.insert(made, h.clone(name), preset);
          hostLib.put(this.host, "made", made);
          this.$draw();
          return { notice: { text: `Successfully Saved Status \`${name}\`` } };
        } else if (value25 === "status-delete") {
          let made = hostLib.get(this.host, "made") ?? Object.create(null);
          let wanted = name.toLowerCase();
          let key = h.clone(h.find(h.keys(made), (k) => h.equal(k.toLowerCase(), wanted)));
          {
            const value29 = h.and_then(key, (k) => h.remove(made, k));
            if (value29 != null) {
              hostLib.put(this.host, "made", made);
              this.$draw();
              return { notice: { text: `Removed the preset \`${name}\`.` } };
            } else if (value29 == null) {
              return {
                failed: {
                  message: `No preset \`${name}\` saved with /status-save; presets in settings are removed there.`,
                },
              };
            }
          }
        } else if (value25 === "status-clear") {
          hostLib.post("discord.set_custom_status", { text: "" });
          return { notice: { text: "Custom status cleared." } };
        } else {
          let all = this.$all();
          if (h.is_empty(all)) {
            return { notice: { text: "No presets yet: /status-save makes one." } };
          }

          let lines = h.collect(
            h.map(h.iter(all), (arg30) => {
              let n = arg30[0];
              let p = arg30[1];
              return h.replace(`\`${n}\`: ${p.emoji} ${p.text}`, "  ", " ");
            }),
          );
          return { notice: { text: lines.join("\n") } };
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new Presets();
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
  },
});
