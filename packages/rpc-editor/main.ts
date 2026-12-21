import { register, type Batch, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_object as asObject,
  as_object_mut as asObjectMut,
  as_str as asString,
  clone,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  equal as deepEqual,
  get as getField,
  hydrate,
  insert,
  items,
  map_or as mapOr,
  parse as parseInteger,
  remove,
  retain,
  split_once as splitOnce,
  timers_after as timersAfter,
} from "../../kit/helpers";
import {
  ACTIVITIES,
  activity_name as activityName,
  is_custom_status as isCustomStatus,
} from "../../kit/hooks";
import { Host, getStored, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";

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

export function setOrClear(map: Record<string, Json>, key: string, text: string) {
  if (text.length === 0) {
    remove(map, key);
  } else {
    insert(map, key, text);
  }
}

/** A rule's text with the original activity's parts filled in for `:name:`, `:details:`, `:state:`, `:large_image:`, `:large_text:`, `:small_image:` and `:small_text:`; the word `null` is an empty line. */
export function fill(text: string, original: Json) {
  if (text === "null") return "";
  const part = (value: string) => value ?? "";
  return text
    .replaceAll(":name:", () => part(getField(original, "name")))
    .replaceAll(":details:", () => part(getField(original, "details")))
    .replaceAll(":state:", () => part(getField(original, "state")))
    .replaceAll(":large_image:", () => part(getField(original, "assets")?.large_image))
    .replaceAll(":large_text:", () => part(getField(original, "assets")?.large_text))
    .replaceAll(":small_image:", () => part(getField(original, "assets")?.small_image))
    .replaceAll(":small_text:", () => part(getField(original, "assets")?.small_text));
}

/** The activities to publish: every rule applied in order to the activities it is for; `undefined` when nothing changes. */
export function rewrite(rules: Rule[], given: Json) {
  const out = [];
  for (const activity of items(given)) {
    let current = clone(activity);
    if (!isCustomStatus(activity)) {
      for (const rule of rules) {
        const entry = current;
        if (entry == null) break;
        const now = entry;
        if (rule.applies(now)) {
          current = rule.edit(now);
        }
      }
    }
    if (current != null) out.push(current);
  }
  return !deepEqual(out, given) ? out : undefined;
}

export function labelOf(kind: string) {
  return mapOr(
    KINDS.find((item) => {
      const value = item[0];
      return value === kind;
    }),
    KINDS[0][1],
    (item) => item[1],
  );
}
const host = new Host();
let currentSeen: [string, string][] = [];
let currentRules: Rule[] = [];
let open: number | undefined = undefined;

/** `seen` changed in the hook and is not stored or drawn yet. */
let seenDirty = false;

/** One labelled text box of an open rule. */
function textRow(index: number, field: string, label: string, hint: string, value: string) {
  return ui.row([ui.setting(label, hint, ui.input(`rule.${index}.${field}`, label, value))]);
}

function ruleRows(index: number, rule: Rule) {
  const id = (field: string) => `rule.${index}.${field}`;
  const title = `Application ${index + 1}`;
  const part = [
    ui.row([
      ui.setting_with(title, "", [
        ui.small(ui.ghost(id("close"), "Close")),
        ui.small(ui.ghost(id("delete"), "Delete")),
      ]),
    ]),
    ui.row([ui.switch_(id("on"), "Apply edits to app", "Turn this rule off without losing it", rule.on)]),
    textRow(
      index,
      "app",
      "Application ID or name",
      "The ID of the app or game, or its name as your profile shows it",
      rule.app,
    ),
  ];
  if (currentSeen.length !== 0) {
    const options = currentSeen.map(([name, nextId]) => [seenLabel(name, nextId), ""]);
    part.push(
      ui.row([
        ui.setting(
          "Pick a running app",
          "Fills in the application ID from an app seen running",
          ui.picker_with_icons(id("pick"), "", options, ""),
        ),
      ]),
    );
  }
  const kinds = KINDS.map((item) => item[1]);
  part.push(
    ui.row([ui.setting("New activity type", "", ui.dropdown(id("kind"), "", kinds, labelOf(rule.kind)))]),
  );
  if (rule.kind === "streaming") {
    part.push(
      textRow(index, "stream_url", "Stream URL", "Must be a YouTube or Twitch address", rule.stream_url),
    );
  }
  const playing = rule.kind === "playing" || rule.kind === "keep";
  const entry = playing
    ? ["(first line)", "(second line)", "(third line)"]
    : ["", "(first line)", "(second line)"];
  const first = entry[0];
  const second = entry[1];
  const third = entry[2];
  part.push(textRow(index, "name", `New name ${first}`.trimEnd(), "", rule.name));
  part.push(textRow(index, "details", `New details ${second}`, "", rule.details));
  part.push(textRow(index, "state", `New state ${third}`, "", rule.state));
  if (!rule.hide_assets) {
    part.push(textRow(index, "large_text", "Large image text", "", rule.large_text));
    part.push(textRow(index, "large_image", "Large image URL or key", "", rule.large_image));
    part.push(textRow(index, "small_text", "Small image text", "", rule.small_text));
    part.push(textRow(index, "small_image", "Small image URL or key", "", rule.small_image));
  }
  part.push(
    ui.row([
      ui.switch_(id("hide_assets"), "Hide assets", "Leave out the large and small images", rule.hide_assets),
    ]),
  );
  part.push(
    ui.row([
      ui.switch_(
        id("hide_timestamps"),
        "Hide timestamps",
        "Leave out the elapsed or remaining time",
        rule.hide_timestamps,
      ),
    ]),
  );
  part.push(
    ui.row([
      ui.switch_(
        id("hide"),
        "Hide this activity completely",
        "Publish nothing for this app. For a game Yapfast detects, Settings > Games > Never show as a game does this too; this one works by rule, matches by name or ID, and also covers an app's own Rich Presence",
        rule.hide,
      ),
    ]),
  );
  return [ui.card(part.flatMap((row) => asArray(row?.cells) ?? []))];
}

function seenLabel(name: string, id: string) {
  if (id.length === 0) return name;
  return `${name} (${id})`;
}

function edit(id: string, value: string) {
  const stripPrefixValue = id.startsWith("rule.") ? id.slice("rule.".length) : undefined;
  if (stripPrefixValue == null) return "None";
  const rest = stripPrefixValue;
  if (rest === "new") {
    if (currentRules.length >= MOST) return "None";
    currentRules.push(Rule.defaults());
    open = currentRules.length - 1;
    return "Changed";
  }
  const parts = splitOnce(rest, ".");
  if (parts == null) return "None";
  const [index, what] = parts;
  const parsed = parseInteger(index);
  if (parsed == null) return "None";
  if (parsed >= currentRules.length) return "None";
  const on = value === "true";
  const seen = currentSeen;
  const rule = currentRules[parsed];
  const text = [...value].slice(0, 300).join("");
  if (what === "open") {
    open = parsed;
    return "Redraw";
  } else if (what === "close") {
    open = undefined;
    return "Redraw";
  } else if (what === "delete") {
    remove(currentRules, parsed);
    open = undefined;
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
    rule.kind = mapOr(
      KINDS.find((item) => {
        const label = item[1];
        return label === value;
      }),
      "keep",
      (item) => item[0],
    );
  } else if (what === "pick") {
    const match = seen.find(([name, app]) => seenLabel(name, app) === value);
    if (match == null) return "None";
    const [name, app] = match;
    rule.app = !app?.length ? name : app;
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

function save() {
  const rules = currentRules;
  putStored(host, "rules", rules);
}

/** The settings page: the master switch, the rules, the apps seen running and the variables. */
function page() {
  const rows = [
    ui.row([
      ui.muted(
        "Changes what Yapfast publishes as your activity for the apps you name. There is no limit on what you can set: what others see on your profile is your responsibility, and Discord's rules still apply to it.",
      ),
    ]),
    ui.row([ui.settings_form(["on"])]),
    ui.row([
      ui.caption(currentRules.length === 0 ? "Applications" : `Applications · ${currentRules.length}`),
    ]),
  ];
  if (currentRules.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "pencil",
          "No rules yet",
          "Add an application, then say what to change about its activity.",
        ),
      ]),
    );
  }
  for (const [index, rule] of currentRules.entries()) {
    if (open === index) {
      rows.push(...ruleRows(index, rule));
      continue;
    }
    const title = !rule.app?.length ? "No application yet" : rule.app;
    const what = rule.hide ? "Hidden" : labelOf(rule.kind);
    const sub = `Application ${index + 1} · ${what}${rule.on ? "" : " \u{b7} Off"}`;
    rows.push(ui.row([ui.list_row("", title, sub, false, [ui.ghost(`rule.${index}.open`, "Edit")])]));
  }
  if (currentRules.length < MOST) {
    rows.push(ui.row([ui.secondary("rule.new", "Add application")]));
  }
  rows.push(ui.row([ui.caption("Running activities")]));
  if (currentSeen.length === 0) {
    rows.push(ui.row([ui.muted("None seen yet. A game or app you run shows here with its application ID.")]));
  }
  for (const [name, id] of currentSeen) {
    rows.push(ui.row([ui.muted(seenLabel(name, id))]));
  }
  rows.push(ui.row([ui.caption("Variables")]));
  rows.push(
    ui.row([
      ui.muted(
        "In every field except the stream URL: :name:, :details:, :state:, :large_image:, :large_text:, :small_image:, :small_text: stand for the original's text. Leave a field empty to keep it as it is; write null to clear it.",
      ),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

/** Remembers the apps in `given` for the page. */
function remember(given: Json) {
  const before = clone(currentSeen);
  if (!Array.isArray(given)) return;
  for (const activity of [...given].reverse()) {
    if (isCustomStatus(activity)) continue;
    const name = activityName(activity);
    const id = asString(getField(activity, "application_id")) ?? "";
    if (!name?.length) continue;
    retain(currentSeen, ([n, i]) => !(n === name && i === id));
    insert(currentSeen, 0, [name, id]);
  }
  currentSeen.splice(SEEN);
  if (!deepEqual(currentSeen, before) && !seenDirty) {
    seenDirty = true;
    timersAfter(0, "seen");
  }
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  currentSeen = getStored(host, "seen") ?? [];
  currentRules = (getStored(host, "rules") ?? []).map((r: number) => hydrate(new Rule(), r));
  page();
}

function handleResults(ctx: Batch) {
  host.absorb(ctx);
}

function handleInput(input: Input): undefined {
  if (input.kind !== "widget") return;
  const slot = input.slot;
  const id = input.id;
  const value = input.value;
  if (slot !== "settings.page") return;
  const editValue = edit(id, value);
  if (editValue !== "None")
    if (editValue === "Redraw") {
      page();
    } else if (editValue === "Typed") {
      save();
    } else if (editValue === "Changed") {
      save();
      page();
    }
}

function handleTimer(tag: string) {
  if (tag === "seen" && seenDirty) {
    seenDirty = false;
    const value = clone(currentSeen);
    putStored(host, "seen", value);
    page();
  }
}

function handleHook(hook: Hook) {
  const activity = hook.hook === "activity_pre_publish" ? hook.subject.activity : undefined;
  if (activity == null) return "unchanged";
  remember(activity);
  if (!host.boolean("on")) return "unchanged";
  {
    const list = rewrite(currentRules, activity);
    if (list != null) {
      return {
        changed: {
          activity: list.slice(0, ACTIVITIES),
        },
      };
    } else return "unchanged";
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
    const id = asString(getField(activity, "application_id")) ?? "";
    return (!!id?.length && id === this.app) || eqIgnoreAsciiCase(activityName(activity), this.app);
  }

  /** The activity with the rule's edits, none when the rule hides it. */
  edit(activity: Json) {
    if (this.hide) return;
    const out = clone(activity);
    const asObjectMutValue = asObjectMut(out);
    if (asObjectMutValue == null) return out;
    const map = asObjectMutValue;
    let code;
    const kind = this.kind;
    if (kind === "playing") {
      code = 0;
    } else if (kind === "streaming") {
      code = 1;
    } else if (kind === "listening") {
      code = 2;
    } else if (kind === "watching") {
      code = 3;
    } else if (kind === "competing") {
      code = 5;
    } else {
      code = undefined;
    }
    const nextCode = code;
    if (nextCode != null) {
      map.type = nextCode;
    }
    if (code === 1 && this.stream_url.length !== 0) {
      map.url = this.stream_url;
    }
    if (this.name.length !== 0) {
      const name = fill(this.name, activity);
      if (!!name?.length) {
        map.name = name;
      }
    }
    for (const [key, text] of [
      ["details", this.details],
      ["state", this.state],
    ]) {
      if (!!text?.length) {
        setOrClear(map, key, fill(text, activity));
      }
    }
    if (this.hide_assets) {
      remove(map, "assets");
    } else {
      const assets = clone(andThen(getField(map, "assets"), asObject)) ?? "";
      for (const [key, text] of [
        ["large_text", this.large_text],
        ["large_image", this.large_image],
        ["small_text", this.small_text],
        ["small_image", this.small_image],
      ]) {
        if (!!text?.length) {
          setOrClear(assets, key, fill(text, activity));
        }
      }
      if (!Object.keys(assets)?.length) {
        remove(map, "assets");
      } else {
        map.assets = assets;
      }
    }
    if (this.hide_timestamps) {
      remove(map, "timestamps");
    }
    return out;
  }
}

register({
  activate,
  input: handleInput,
  hook: handleHook,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
