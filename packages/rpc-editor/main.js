import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hooksLib from "../../kit/hooks";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const SEEN = 24;
export const MOST = 100;
export const KINDS = [
  ["keep", "Keep as it is"],
  ["playing", "Playing"],
  ["streaming", "Streaming"],
  ["listening", "Listening"],
  ["watching", "Watching"],
  ["competing", "Competing"],
];
export function set_or_clear(map, key, text) {
  if (h.is_empty(text)) {
    h.remove(map, key);
  } else {
    h.insert(map, key, text);
  }
}
export function fill(text, original) {
  if (h.equal(text, "null")) {
    return "";
  }

  let part = (value) => h.as_str(value) ?? "";
  return h.replace(
    h.replace(
      h.replace(
        h.replace(
          h.replace(
            h.replace(
              h.replace(text, ":name:", part(original?.["name"])),
              ":details:",
              part(original?.["details"]),
            ),
            ":state:",
            part(original?.["state"]),
          ),
          ":large_image:",
          part(original?.["assets"]?.["large_image"]),
        ),
        ":large_text:",
        part(original?.["assets"]?.["large_text"]),
      ),
      ":small_image:",
      part(original?.["assets"]?.["small_image"]),
    ),
    ":small_text:",
    part(original?.["assets"]?.["small_text"]),
  );
}
export function rewrite(rules, given) {
  let out = [];
  for (const item1 of h.items(given)) {
    let activity = item1;
    let current = h.clone(activity);
    if (!hooksLib.is_custom_status(activity)) {
      for (const item2 of h.items(rules)) {
        let rule = item2;
        let value3 = current;
        if (!(value3 != null)) {
          break;
        }
        let now = value3;
        if (rule.$applies(now)) {
          current = rule.$edit(now);
        }
      }
    }

    out = h.extended(out, current);
  }
  return !h.equal(out, given) ? out : undefined;
}
export function label_of(kind) {
  return h.map_or(
    h.find(h.iter(KINDS), (arg5) => {
      let value = arg5[0];
      return h.equal(value, kind);
    }),
    KINDS[0][1],
    (arg4) => {
      let label = arg4[1];
      return label;
    },
  );
}
export class RpcEditor {
  host = new hostLib.Host();
  seen = [];
  rules = [];
  open = undefined;
  seen_dirty = false;
  static text_row(index, field, label, hint, value) {
    return uiLib.row([uiLib.setting(label, hint, uiLib.input(`rule.${index}.${field}`, label, value))]);
  }
  $rule_rows(index, rule) {
    let id = (field) => `rule.${index}.${field}`;
    let title = `Application ${index + 1}`;
    let part = [
      uiLib.row([
        uiLib.setting_with(title, "", [
          uiLib.small(uiLib.ghost(id("close"), "Close")),
          uiLib.small(uiLib.ghost(id("delete"), "Delete")),
        ]),
      ]),
      uiLib.row([
        uiLib.switch_(id("on"), "Apply edits to app", "Turn this rule off without losing it", rule.on),
      ]),
      RpcEditor.text_row(
        index,
        "app",
        "Application ID or name",
        "The ID of the app or game, or its name as your profile shows it",
        rule.app,
      ),
    ];
    if (!h.is_empty(this.seen)) {
      let options = h.collect(
        h.map(h.iter(this.seen), (arg6) => {
          let name = arg6[0];
          let id7 = arg6[1];
          return [RpcEditor.seen_label(name, id7), ""];
        }),
      );
      part = h.append(
        part,
        uiLib.row([
          uiLib.setting(
            "Pick a running app",
            "Fills in the application ID from an app seen running",
            uiLib.picker_with_icons(id("pick"), "", options, ""),
          ),
        ]),
      );
    }

    let kinds = h.collect(
      h.map(h.iter(KINDS), (arg8) => {
        let label = arg8[1];
        return label;
      }),
    );
    part = h.append(
      part,
      uiLib.row([
        uiLib.setting("New activity type", "", uiLib.dropdown(id("kind"), "", kinds, label_of(rule.kind))),
      ]),
    );
    if (h.equal(rule.kind, "streaming")) {
      part = h.append(
        part,
        RpcEditor.text_row(
          index,
          "stream_url",
          "Stream URL",
          "Must be a YouTube or Twitch address",
          rule.stream_url,
        ),
      );
    }

    let playing = h.equal(rule.kind, "playing") || h.equal(rule.kind, "keep");
    let value9 = (() => {
      if (playing) {
        return ["(first line)", "(second line)", "(third line)"];
      } else {
        return ["", "(first line)", "(second line)"];
      }
    })();
    let first = value9[0];
    let second = value9[1];
    let third = value9[2];
    part = h.append(part, RpcEditor.text_row(index, "name", `New name ${first}`.trimEnd(), "", rule.name));
    part = h.append(part, RpcEditor.text_row(index, "details", `New details ${second}`, "", rule.details));
    part = h.append(part, RpcEditor.text_row(index, "state", `New state ${third}`, "", rule.state));
    if (!rule.hide_assets) {
      part = h.append(part, RpcEditor.text_row(index, "large_text", "Large image text", "", rule.large_text));
      part = h.append(
        part,
        RpcEditor.text_row(index, "large_image", "Large image URL or key", "", rule.large_image),
      );
      part = h.append(part, RpcEditor.text_row(index, "small_text", "Small image text", "", rule.small_text));
      part = h.append(
        part,
        RpcEditor.text_row(index, "small_image", "Small image URL or key", "", rule.small_image),
      );
    }

    part = h.append(
      part,
      uiLib.row([
        uiLib.switch_(
          id("hide_assets"),
          "Hide assets",
          "Leave out the large and small images",
          rule.hide_assets,
        ),
      ]),
    );
    part = h.append(
      part,
      uiLib.row([
        uiLib.switch_(
          id("hide_timestamps"),
          "Hide timestamps",
          "Leave out the elapsed or remaining time",
          rule.hide_timestamps,
        ),
      ]),
    );
    part = h.append(
      part,
      uiLib.row([
        uiLib.switch_(
          id("hide"),
          "Hide this activity completely",
          "Publish nothing for this app. For a game Yapfast detects, Settings > Games > Never show as a game does this too; this one works by rule, matches by name or ID, and also covers an app's own Rich Presence",
          rule.hide,
        ),
      ]),
    );
    return [uiLib.card(h.flat_map(h.iter(part), (row) => h.clone(h.as_array(row?.["cells"])) ?? []))];
  }
  static seen_label(name, id) {
    if (h.is_empty(id)) {
      return name;
    } else {
      return `${name} (${id})`;
    }
  }
  $edit(id, value) {
    let value10 = h.strip_prefix(id, "rule.");
    if (!(value10 != null)) {
      return "None";
    }
    let rest = value10;
    if (h.equal(rest, "new")) {
      if (h.len(this.rules) >= MOST) {
        return "None";
      }

      this.rules = h.append(this.rules, Rule.default_());
      this.open = h.len(this.rules) - 1;
      return "Changed";
    }

    let value11 = h.split_once(rest, ".");
    if (!(value11 != null)) {
      return "None";
    }
    let index = value11[0];
    let what = value11[1];
    let value12 = h.parse(index);
    if (!!h.failed(value12)) {
      return "None";
    }
    let index13 = value12;
    if (index13 >= h.len(this.rules)) {
      return "None";
    }

    let on = h.equal(value, "true");
    let seen = h.clone(this.seen);
    let rule = this.rules[index13];
    let text = h.joinText(h.chars(value).take(300));
    {
      const value14 = what;
      if (value14 === "open") {
        this.open = index13;
        return "Redraw";
      } else if (value14 === "close") {
        this.open = undefined;
        return "Redraw";
      } else if (value14 === "delete") {
        h.remove(this.rules, index13);
        this.open = undefined;
        return "Changed";
      } else if (value14 === "on") {
        rule.on = on;
      } else if (value14 === "hide_assets") {
        rule.hide_assets = on;
      } else if (value14 === "hide_timestamps") {
        rule.hide_timestamps = on;
      } else if (value14 === "hide") {
        rule.hide = on;
      } else if (value14 === "kind") {
        rule.kind = h.map_or(
          h.find(h.iter(KINDS), (arg16) => {
            let label = arg16[1];
            return h.equal(label, value);
          }),
          "keep",
          (arg15) => {
            let kind = arg15[0];
            return kind;
          },
        );
      } else if (value14 === "pick") {
        let value18 = h.find(h.iter(seen), (arg17) => {
          let name = arg17[0];
          let app = arg17[1];
          return h.equal(RpcEditor.seen_label(name, app), value);
        });
        if (!(value18 != null)) {
          return "None";
        }
        let name = value18[0];
        let app = value18[1];
        rule.app = (() => {
          if (h.is_empty(app)) {
            return h.clone(name);
          } else {
            return h.clone(app);
          }
        })();
      } else if (value14 === "app") {
        rule.app = text.trim();
        return "Typed";
      } else if (value14 === "stream_url") {
        rule.stream_url = text.trim();
      } else if (value14 === "name") {
        rule.name = text;
      } else if (value14 === "details") {
        rule.details = text;
      } else if (value14 === "state") {
        rule.state = text;
      } else if (value14 === "large_text") {
        rule.large_text = text;
      } else if (value14 === "large_image") {
        rule.large_image = text;
      } else if (value14 === "small_text") {
        rule.small_text = text;
      } else if (value14 === "small_image") {
        rule.small_image = text;
      } else {
        return "None";
      }
    }
    if (
      (() => {
        const value19 = what;
        if (
          value19 === "name" ||
          value19 === "details" ||
          value19 === "state" ||
          value19 === "large_text" ||
          value19 === "large_image" ||
          value19 === "small_text" ||
          value19 === "small_image" ||
          value19 === "stream_url"
        ) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      return "Typed";
    }

    return "Changed";
  }
  $save() {
    let rules = h.clone(this.rules);
    hostLib.put(this.host, "rules", rules);
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes what Yapfast publishes as your activity for the apps you name. There is no limit on what you can set: what others see on your profile is your responsibility, and Discord's rules still apply to it.",
        ),
      ]),
      uiLib.row([uiLib.settings_form(["on"])]),
      uiLib.row([
        uiLib.caption(
          (() => {
            if (h.is_empty(this.rules)) {
              return "Applications";
            } else {
              return `Applications · ${h.len(this.rules)}`;
            }
          })(),
        ),
      ]),
    ];
    if (h.is_empty(this.rules)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "pencil",
            "No rules yet",
            "Add an application, then say what to change about its activity.",
          ),
        ]),
      );
    }

    for (const item20 of h.items(h.enumerate(h.iter(this.rules)))) {
      let index = item20[0];
      let rule = item20[1];
      if (h.equal(this.open, index)) {
        rows = h.extended(rows, this.$rule_rows(index, rule));
        continue;
      }

      let title21;
      if (h.is_empty(rule.app)) {
        title21 = "No application yet";
      } else {
        title21 = h.clone(rule.app);
      }

      let what22;
      if (rule.hide) {
        what22 = "Hidden";
      } else {
        what22 = label_of(rule.kind);
      }

      let sub = `Application ${index + 1} · ${what22}${(() => {
        if (rule.on) {
          return "";
        } else {
          return " \u{b7} Off";
        }
      })()}`;
      rows = h.append(
        rows,
        uiLib.row([uiLib.list_row("", title21, sub, false, [uiLib.ghost(`rule.${index}.open`, "Edit")])]),
      );
    }
    if (h.len(this.rules) < MOST) {
      rows = h.append(rows, uiLib.row([uiLib.secondary("rule.new", "Add application")]));
    }

    rows = h.append(rows, uiLib.row([uiLib.caption("Running activities")]));
    if (h.is_empty(this.seen)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("None seen yet. A game or app you run shows here with its application ID.")]),
      );
    }

    for (const item23 of h.items(this.seen)) {
      let name = item23[0];
      let id = item23[1];
      rows = h.append(rows, uiLib.row([uiLib.muted(RpcEditor.seen_label(name, id))]));
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("Variables")]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "In every field except the stream URL: :name:, :details:, :state:, :large_image:, :large_text:, :small_image:, :small_text: stand for the original's text. Leave a field empty to keep it as it is; write null to clear it.",
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $remember(given) {
    let before = h.clone(this.seen);
    for (const item24 of h.items(h.rev(h.iter(given)))) {
      let activity = item24;
      if (hooksLib.is_custom_status(activity)) {
        continue;
      }

      let name = hooksLib.activity_name(activity);
      let id = h.as_str(activity?.["application_id"]) ?? "";
      if (h.is_empty(name)) {
        continue;
      }

      h.retain(this.seen, (arg25) => {
        let n = arg25[0];
        let i = arg25[1];
        return !(h.equal(n, name) && h.equal(i, id));
      });
      h.insert(this.seen, 0, [name, id]);
    }
    h.truncate(this.seen, SEEN);
    if (!h.equal(this.seen, before) && !this.seen_dirty) {
      this.seen_dirty = true;
      h.timers_after(0, "seen");
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.seen = hostLib.get(this.host, "seen") ?? [];
    this.rules = (hostLib.get(this.host, "rules") ?? []).map((r) => h.hydrate(new Rule(), r));
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $input(_ctx, input) {
    let value26 = input;
    if (!(value26?.kind === "widget")) {
      return;
    }
    let slot = value26.slot;
    let id = value26.id;
    let value = value26.value;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    {
      const value27 = this.$edit(id, value);
      if (value27 === "None") {
      } else if (value27 === "Redraw") {
        this.$page();
      } else if (value27 === "Typed") {
        this.$save();
      } else if (value27 === "Changed") {
        this.$save();
        this.$page();
      }
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "seen") && this.seen_dirty) {
      this.seen_dirty = false;
      let value = h.clone(this.seen);
      hostLib.put(this.host, "seen", value);
      this.$page();
    }

    return undefined;
  }
  $hook(_ctx, hook) {
    let value28 = hook.subject.activity;
    if (!(value28 != null)) {
      return "unchanged";
    }
    let given = value28;
    this.$remember(given);
    if (!this.host.boolean("on")) {
      return "unchanged";
    }

    return (() => {
      const value29 = rewrite(this.rules, given);
      if (value29 != null) {
        let list = value29;
        return { changed: { activity: h.collect(h.iter(list).take(hooksLib.ACTIVITIES)) } };
      } else if (value29 == null) {
        return "unchanged";
      }
    })();
  }
}
export class Rule {
  on = false;
  app = "";
  kind = "";
  stream_url = "";
  name = "";
  details = "";
  state = "";
  large_text = "";
  large_image = "";
  small_text = "";
  small_image = "";
  hide_assets = false;
  hide_timestamps = false;
  hide = false;
  static default_() {
    return Object.assign(new Rule(), {
      on: true,
      app: "",
      kind: "keep",
      stream_url: "",
      name: "",
      details: "",
      state: "",
      large_text: "",
      large_image: "",
      small_text: "",
      small_image: "",
      hide_assets: false,
      hide_timestamps: false,
      hide: false,
    });
  }
  $applies(activity) {
    if (!this.on || h.is_empty(this.app)) {
      return false;
    }

    let id = h.as_str(activity?.["application_id"]) ?? "";
    return (
      (!h.is_empty(id) && h.equal(id, this.app)) ||
      h.eq_ignore_ascii_case(hooksLib.activity_name(activity), this.app)
    );
  }
  $edit(activity) {
    if (this.hide) {
      return undefined;
    }

    let out = h.clone(activity);
    let value30 = h.as_object_mut(out);
    if (!(value30 != null)) {
      return out;
    }
    let map = value30;
    let code31;
    {
      const value32 = h.as_str(this.kind);
      if (value32 === "playing") {
        code31 = 0;
      } else if (value32 === "streaming") {
        code31 = 1;
      } else if (value32 === "listening") {
        code31 = 2;
      } else if (value32 === "watching") {
        code31 = 3;
      } else if (value32 === "competing") {
        code31 = 5;
      } else {
        code31 = undefined;
      }
    }
    {
      let code34 = code31;
      if (code34 != null) {
        h.insert(map, "type", code34);
      }
    }
    if (h.equal(code31, 1) && !h.is_empty(this.stream_url)) {
      h.insert(map, "url", this.stream_url);
    }

    if (!h.is_empty(this.name)) {
      let name = fill(this.name, activity);
      if (!h.is_empty(name)) {
        h.insert(map, "name", name);
      }
    }

    for (const item35 of h.items([
      ["details", this.details],
      ["state", this.state],
    ])) {
      let key = item35[0];
      let text = item35[1];
      if (!h.is_empty(text)) {
        set_or_clear(map, key, fill(text, activity));
      }
    }
    if (this.hide_assets) {
      h.remove(map, "assets");
    } else {
      let assets = h.clone(h.and_then(h.get(map, "assets"), h.as_object)) ?? "";
      for (const item36 of h.items([
        ["large_text", this.large_text],
        ["large_image", this.large_image],
        ["small_text", this.small_text],
        ["small_image", this.small_image],
      ])) {
        let key = item36[0];
        let text = item36[1];
        if (!h.is_empty(text)) {
          set_or_clear(assets, key, fill(text, activity));
        }
      }
      if (h.is_empty(assets)) {
        h.remove(map, "assets");
      } else {
        h.insert(map, "assets", assets);
      }
    }

    if (this.hide_timestamps) {
      h.remove(map, "timestamps");
    }

    return out;
  }
}
const plugin = new RpcEditor();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
