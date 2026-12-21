import { register, type Batch, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hooksLib from "../../kit/hooks";
import { Host, getStored, putStored } from "../../kit/host";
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

export function setOrClear(map: any, key: string, text: string) {
  if (text.length === 0) {
    h.remove(map, key);
  } else {
    h.insert(map, key, text);
  }
}

/** A rule's text with the original activity's parts filled in for `:name:`, `:details:`, `:state:`, `:large_image:`, `:large_text:`, `:small_image:` and `:small_text:`; the word `null` is an empty line. */
export function fill(text: string, original: Json) {
  if (text === "null") return "";
  const part = (value: string) => value ?? "";
  return h.replace(
    h.replace(
      h.replace(
        h.replace(
          h.replace(
            h.replace(
              h.replace(text, ":name:", part(h.get(original, "name"))),
              ":details:",
              part(h.get(original, "details")),
            ),
            ":state:",
            part(h.get(original, "state")),
          ),
          ":large_image:",
          part(h.get(original, "assets")?.large_image),
        ),
        ":large_text:",
        part(h.get(original, "assets")?.large_text),
      ),
      ":small_image:",
      part(h.get(original, "assets")?.small_image),
    ),
    ":small_text:",
    part(h.get(original, "assets")?.small_text),
  );
}

/** The activities to publish: every rule applied in order to the activities it is for; `undefined` when nothing changes. */
export function rewrite(rules: Rule[], given: Json) {
  let out = [];
  for (const activity of h.items(given)) {
    let current = h.clone(activity);
    if (!hooksLib.is_custom_status(activity)) {
      for (const rule of rules) {
        const entry = current;
        if (entry == null) break;
        const now = entry;
        if (rule.applies(now)) {
          current = rule.edit(now);
        }
      }
    }
    out = h.extended(out, current);
  }
  return !h.equal(out, given) ? out : undefined;
}

export function labelOf(kind: string) {
  return h.map_or(
    KINDS.find((item) => {
      const value = item[0];
      return value === kind;
    }),
    KINDS[0][1],
    (item) => item[1],
  );
}

export class RpcEditor {
  host = new Host();
  seen: [string, string][] = [];
  rules: Rule[] = [];
  open: number | undefined = undefined;

  /** `seen` changed in the hook and is not stored or drawn yet. */
  seen_dirty = false;

  /** One labelled text box of an open rule. */
  static text_row(index: number, field: string, label: string, hint: string, value: string) {
    return uiLib.row([uiLib.setting(label, hint, uiLib.input(`rule.${index}.${field}`, label, value))]);
  }

  ruleRows(index: number, rule: Rule) {
    const id = (field: string) => `rule.${index}.${field}`;
    const title = `Application ${index + 1}`;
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
    if (this.seen.length !== 0) {
      const options = this.seen.map((item) => {
        const [name, nextId] = item;
        return [RpcEditor.seen_label(name, nextId), ""];
      });
      part.push(
        uiLib.row([
          uiLib.setting(
            "Pick a running app",
            "Fills in the application ID from an app seen running",
            uiLib.picker_with_icons(id("pick"), "", options, ""),
          ),
        ]),
      );
    }
    const kinds = KINDS.map((item) => item[1]);
    part.push(
      uiLib.row([
        uiLib.setting("New activity type", "", uiLib.dropdown(id("kind"), "", kinds, labelOf(rule.kind))),
      ]),
    );
    if (rule.kind === "streaming") {
      part.push(
        RpcEditor.text_row(
          index,
          "stream_url",
          "Stream URL",
          "Must be a YouTube or Twitch address",
          rule.stream_url,
        ),
      );
    }
    const playing = rule.kind === "playing" || rule.kind === "keep";
    const entry = playing
      ? ["(first line)", "(second line)", "(third line)"]
      : ["", "(first line)", "(second line)"];
    const first = entry[0];
    const second = entry[1];
    const third = entry[2];
    part.push(RpcEditor.text_row(index, "name", `New name ${first}`.trimEnd(), "", rule.name));
    part.push(RpcEditor.text_row(index, "details", `New details ${second}`, "", rule.details));
    part.push(RpcEditor.text_row(index, "state", `New state ${third}`, "", rule.state));
    if (!rule.hide_assets) {
      part.push(RpcEditor.text_row(index, "large_text", "Large image text", "", rule.large_text));
      part.push(RpcEditor.text_row(index, "large_image", "Large image URL or key", "", rule.large_image));
      part.push(RpcEditor.text_row(index, "small_text", "Small image text", "", rule.small_text));
      part.push(RpcEditor.text_row(index, "small_image", "Small image URL or key", "", rule.small_image));
    }
    part.push(
      uiLib.row([
        uiLib.switch_(
          id("hide_assets"),
          "Hide assets",
          "Leave out the large and small images",
          rule.hide_assets,
        ),
      ]),
    );
    part.push(
      uiLib.row([
        uiLib.switch_(
          id("hide_timestamps"),
          "Hide timestamps",
          "Leave out the elapsed or remaining time",
          rule.hide_timestamps,
        ),
      ]),
    );
    part.push(
      uiLib.row([
        uiLib.switch_(
          id("hide"),
          "Hide this activity completely",
          "Publish nothing for this app. For a game Yapfast detects, Settings > Games > Never show as a game does this too; this one works by rule, matches by name or ID, and also covers an app's own Rich Presence",
          rule.hide,
        ),
      ]),
    );
    return [uiLib.card(h.flat_map(h.iter(part), (row) => h.clone(h.as_array(row?.cells)) ?? []))];
  }

  static seen_label(name: string, id: string) {
    if (id.length === 0) return name;
    return `${name} (${id})`;
  }

  edit(id: any, value: any) {
    const stripPrefixResult = h.strip_prefix(id, "rule.");
    if (stripPrefixResult == null) return "None";
    const rest = stripPrefixResult;
    if (rest === "new") {
      if (this.rules.length >= MOST) return "None";
      this.rules.push(Rule.defaults());
      this.open = this.rules.length - 1;
      return "Changed";
    }
    const splitOnceResult = h.split_once(rest, ".");
    if (splitOnceResult == null) return "None";
    const [index, what] = splitOnceResult;
    const parseResult = h.parse(index);
    if (parseResult == null) return "None";
    if (parseResult >= this.rules.length) return "None";
    const on = value === "true";
    const seen = h.clone(this.seen);
    const rule = this.rules[parseResult];
    const text = h.joinText(h.chars(value).take(300));
    if (what === "open") {
      this.open = parseResult;
      return "Redraw";
    } else if (what === "close") {
      this.open = undefined;
      return "Redraw";
    } else if (what === "delete") {
      h.remove(this.rules, parseResult);
      this.open = undefined;
      return "Changed";
    } else if (what === "on") {
      rule.on = on;
    } else if (what === "hide_assets") {
      rule.hide_assets = on;
    } else if (what === "hide_timestamps") {
      rule.hide_timestamps = on;
    } else if (what === "hide") {
      rule.hide = on;
    } else if (what === "kind") {
      rule.kind = h.map_or(
        KINDS.find((item) => {
          const label = item[1];
          return label === value;
        }),
        "keep",
        (item) => item[0],
      );
    } else if (what === "pick") {
      const findResult = h.find(h.iter(seen), (item) => {
        const [name, app] = item;
        return RpcEditor.seen_label(name, app) === value;
      });
      if (findResult == null) return "None";
      const [name, app] = findResult;
      rule.app = h.is_empty(app) ? h.clone(name) : h.clone(app);
    } else if (what === "app") {
      rule.app = text.trim();
      return "Typed";
    } else if (what === "stream_url") {
      rule.stream_url = text.trim();
    } else if (what === "name") {
      rule.name = text;
    } else if (what === "details") {
      rule.details = text;
    } else if (what === "state") {
      rule.state = text;
    } else if (what === "large_text") {
      rule.large_text = text;
    } else if (what === "large_image") {
      rule.large_image = text;
    } else if (what === "small_text") {
      rule.small_text = text;
    } else if (what === "small_image") {
      rule.small_image = text;
    } else {
      return "None";
    }
    if (
      !!(
        what === "name" ||
        what === "details" ||
        what === "state" ||
        what === "large_text" ||
        what === "large_image" ||
        what === "small_text" ||
        what === "small_image" ||
        what === "stream_url"
      )
    )
      return "Typed";
    return "Changed";
  }

  save() {
    const rules = h.clone(this.rules);
    putStored(this.host, "rules", rules);
  }

  /** The settings page: the master switch, the rules, the apps seen running and the variables. */
  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes what Yapfast publishes as your activity for the apps you name. There is no limit on what you can set: what others see on your profile is your responsibility, and Discord's rules still apply to it.",
        ),
      ]),
      uiLib.row([uiLib.settings_form(["on"])]),
      uiLib.row([
        uiLib.caption(this.rules.length === 0 ? "Applications" : `Applications · ${this.rules.length}`),
      ]),
    ];
    if (this.rules.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "pencil",
            "No rules yet",
            "Add an application, then say what to change about its activity.",
          ),
        ]),
      );
    }
    for (const item of h.items(h.enumerate(h.iter(this.rules)))) {
      const [index, rule] = item;
      if (h.equal(this.open, index)) {
        rows = h.extended(rows, this.ruleRows(index, rule));
        continue;
      }
      const title = h.is_empty(rule.app) ? "No application yet" : h.clone(rule.app);
      const what = rule.hide ? "Hidden" : labelOf(rule.kind);
      const sub = `Application ${index + 1} · ${what}${rule.on ? "" : " \u{b7} Off"}`;
      rows.push(
        uiLib.row([uiLib.list_row("", title, sub, false, [uiLib.ghost(`rule.${index}.open`, "Edit")])]),
      );
    }
    if (this.rules.length < MOST) {
      rows.push(uiLib.row([uiLib.secondary("rule.new", "Add application")]));
    }
    rows.push(uiLib.row([uiLib.caption("Running activities")]));
    if (this.seen.length === 0) {
      rows.push(
        uiLib.row([uiLib.muted("None seen yet. A game or app you run shows here with its application ID.")]),
      );
    }
    for (const item of this.seen) {
      const [name, id] = item;
      rows.push(uiLib.row([uiLib.muted(RpcEditor.seen_label(name, id))]));
    }
    rows.push(uiLib.row([uiLib.caption("Variables")]));
    rows.push(
      uiLib.row([
        uiLib.muted(
          "In every field except the stream URL: :name:, :details:, :state:, :large_image:, :large_text:, :small_image:, :small_text: stand for the original's text. Leave a field empty to keep it as it is; write null to clear it.",
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** Remembers the apps in `given` for the page. */
  remember(given: Json) {
    const before = h.clone(this.seen);
    for (const activity of h.items(h.rev(h.iter(given)))) {
      if (hooksLib.is_custom_status(activity)) continue;
      const name = hooksLib.activity_name(activity);
      const id = h.as_str(activity?.application_id) ?? "";
      if (h.is_empty(name)) continue;
      h.retain(this.seen, (nextItem) => {
        const [n, i] = nextItem;
        return !(n === name && i === id);
      });
      h.insert(this.seen, 0, [name, id]);
    }
    h.truncate(this.seen, SEEN);
    if (!h.equal(this.seen, before) && !this.seen_dirty) {
      this.seen_dirty = true;
      h.timers_after(0, "seen");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.seen = getStored(this.host, "seen") ?? [];
    this.rules = (getStored(this.host, "rules") ?? []).map((r: number) => h.hydrate(new Rule(), r));
    this.page();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    const editResult = this.edit(id, value);
    if (editResult !== "None")
      if (editResult === "Redraw") {
        this.page();
      } else if (editResult === "Typed") {
        this.save();
      } else if (editResult === "Changed") {
        this.save();
        this.page();
      }
  }

  handleTimer(tag: string) {
    if (tag === "seen" && this.seen_dirty) {
      this.seen_dirty = false;
      const value = h.clone(this.seen);
      putStored(this.host, "seen", value);
      this.page();
    }
  }

  handleHook(hook: Hook) {
    const activity = hook.hook === "activity_pre_publish" ? hook.subject.activity : undefined;
    if (activity == null) return "unchanged";
    this.remember(activity);
    if (!this.host.boolean("on")) return "unchanged";
    return (() => {
      const list = rewrite(this.rules, activity);
      if (list != null) {
        return {
          changed: {
            activity: h.collect(h.iter(list).take(hooksLib.ACTIVITIES)),
          },
        };
      } else return "unchanged";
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

  static defaults() {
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

  /** Whether the rule is for `activity`: its application id, or (a game Yapfast detected has none) its name, whatever the case. */
  applies(activity: Json) {
    if (!this.on || this.app.length === 0) return false;
    const id = h.as_str(h.get(activity, "application_id")) ?? "";
    return (
      (!h.is_empty(id) && h.equal(id, this.app)) ||
      h.eq_ignore_ascii_case(hooksLib.activity_name(activity), this.app)
    );
  }

  /** The activity with the rule's edits, none when the rule hides it. */
  edit(activity: Json) {
    if (this.hide) return;
    const out = h.clone(activity);
    const asObjectMutResult = h.as_object_mut(out);
    if (asObjectMutResult == null) return out;
    const map = asObjectMutResult;
    let code;
    const asStrResult = this.kind;
    if (asStrResult === "playing") {
      code = 0;
    } else if (asStrResult === "streaming") {
      code = 1;
    } else if (asStrResult === "listening") {
      code = 2;
    } else if (asStrResult === "watching") {
      code = 3;
    } else if (asStrResult === "competing") {
      code = 5;
    } else {
      code = undefined;
    }
    const nextCode = code;
    if (nextCode != null) {
      h.insert(map, "type", nextCode);
    }
    if (code === 1 && this.stream_url.length !== 0) {
      h.insert(map, "url", this.stream_url);
    }
    if (this.name.length !== 0) {
      const name = fill(this.name, activity);
      if (!h.is_empty(name)) {
        h.insert(map, "name", name);
      }
    }
    for (const item of [
      ["details", this.details],
      ["state", this.state],
    ]) {
      const [key, text] = item;
      if (!h.is_empty(text)) {
        setOrClear(map, key, fill(text, activity));
      }
    }
    if (this.hide_assets) {
      h.remove(map, "assets");
    } else {
      const assets = h.clone(h.and_then(h.get(map, "assets"), h.as_object)) ?? "";
      for (const item of [
        ["large_text", this.large_text],
        ["large_image", this.large_image],
        ["small_text", this.small_text],
        ["small_image", this.small_image],
      ]) {
        const [key, text] = item;
        if (!h.is_empty(text)) {
          setOrClear(assets, key, fill(text, activity));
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
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
