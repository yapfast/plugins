import { register, type Batch, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  clone,
  equal,
  get as getField,
  insert,
  is_empty as isEmpty,
  items,
  len as lengthOf,
  parse as parseInteger,
  remove,
  retain,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  timers_after as timersAfter,
  truncate,
} from "../../kit/helpers";
import {
  activity_name as activityName,
  is_custom_status as isCustomStatus,
  activity_type as hooksActivityType,
} from "../../kit/hooks";
import { Host, getStored, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";
export const SEEN = 30;
export const MOST = 200;

export function typeLabel(kind: number) {
  if (kind === 0) return "Playing";
  if (kind === 1) return "Streaming";
  if (kind === 2) return "Listening";
  if (kind === 3) return "Watching";
  if (kind === 5) return "Competing";
  return "Activity";
}

/** How an activity is named in a list: its application id, or its name. */
export function keyOf(activity: Json) {
  const id = asString(getField(activity, "application_id")) ?? "";
  if (isEmpty(id)) return activityName(activity);
  return id;
}

export function listed(list: App[], activity: Json) {
  const id = asString(getField(activity, "application_id")) ?? "";
  const name = activityName(activity);
  return list.some(
    (app) =>
      (!isEmpty(id) && app.key === id) || (!isEmpty(name) && app.key.toLowerCase() === name.toLowerCase()),
  );
}

/** The original's `isActivityNotIgnored`, inverted: whether `activity` stays off the status. */
export function ignored(
  whitelist: boolean,
  kinds: boolean[],
  nextIgnored: App[],
  filter: App[],
  activity: Json,
) {
  if (isCustomStatus(activity)) return false;
  const onFilter = listed(filter, activity);
  let byKind;
  const activityType = hooksActivityType(activity);
  if (activityType === 0) {
    byKind = kinds[0];
  } else if (activityType === 1) {
    byKind = kinds[1];
  } else if (activityType === 2) {
    byKind = kinds[2];
  } else if (activityType === 3) {
    byKind = kinds[3];
  } else if (activityType === 5) {
    byKind = kinds[4];
  } else {
    byKind = false;
  }
  if (onFilter ? !whitelist : byKind) return true;
  return listed(nextIgnored, activity) && !(whitelist && onFilter);
}

export type App = {
  key: string;
  name: string;
};

const host = new Host();
/** Apps ignored one by one (the original's `ignoredActivities`). */
let currentIgnored: App[] = [];
/** The filter list (the original's `idsList`). */
let currentFilter: App[] = [];
/** (name, application id, type) of what was seen being published, newest first. */
let currentSeen: [string, string, number][] = [];
let seenDirty = false;
/** What is typed in the add box. */
let typed = "";

function whitelistEnabled() {
  return host.string("list_mode") !== "blacklist";
}

function ignoredKinds() {
  return [
    "ignore_playing",
    "ignore_streaming",
    "ignore_listening",
    "ignore_watching",
    "ignore_competing",
  ].map((key) => host.boolean(key));
}

function save() {
  const [nextIgnored, filter] = [clone(currentIgnored), clone(currentFilter)];
  putStored(host, "ignored", nextIgnored);
  putStored(host, "filter", filter);
}

function remember(given: Json) {
  const before = clone(currentSeen);
  for (const activity of items(given)) {
    const name = activityName(activity);
    if (isCustomStatus(activity) || isEmpty(name)) continue;
    const id = asString(activity?.application_id) ?? "";
    const kind = hooksActivityType(activity);
    retain(currentSeen, ([n, i]) => !(n === name && i === id));
    insert(currentSeen, 0, [name, id, kind]);
  }
  truncate(currentSeen, SEEN);
  if (!equal(currentSeen, before) && !seenDirty) {
    seenDirty = true;
    timersAfter(0, "seen");
  }
}

function appRow(prefix: string, index: number, app: App, sub: string, action: string, label: string) {
  const title = app.name.length === 0 ? app.key : app.name;
  return ui.row([ui.list_row("", title, sub, false, [ui.ghost(`${prefix}.${index}.${action}`, label)])]);
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "Keeps activities off your status only. A game Yapfast detects still shows as detected in Settings > Games, as the original's does; it is just left out of what others see.",
      ),
    ]),
    ui.row([ui.settings_form([])]),
    ui.row([ui.caption("Ignored apps")]),
  ];
  if (currentIgnored.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "eye-off",
          "No app is ignored",
          "Ignore an app from the list of what Yapfast has seen below, or add one by its ID or name.",
        ),
      ]),
    );
  }
  for (const [index, app] of currentIgnored.entries()) {
    rows.push(appRow("ignored", index, app, app.key, "remove", "Allow again"));
  }
  rows.push(
    ui.row([ui.caption(whitelistEnabled() ? "Filter list (never ignored)" : "Filter list (always ignored)")]),
  );
  rows.push(
    ui.row([
      ui.muted(
        "Application IDs or names of Rich Presence apps. In Whitelist mode these are never ignored, not even by the kinds above; in Blacklist mode they are always ignored.",
      ),
    ]),
  );
  for (const [index, app] of currentFilter.entries()) {
    rows.push(appRow("filter", index, app, app.key, "remove", "Remove"));
  }
  rows.push(
    ui.row([
      ui.input("add.key", "Application ID or name", ""),
      ui.secondary("add.ignored", "Ignore app"),
      ui.secondary("add.filter", "Add to filter list"),
    ]),
  );
  rows.push(ui.row([ui.caption("Seen running")]));
  if (currentSeen.length === 0) {
    rows.push(
      ui.row([ui.muted("None seen yet. A game or app you run shows here once Yapfast publishes it.")]),
    );
  }
  for (const item of [...currentSeen.entries()]) {
    const index = item[0];
    const name = item[1][0];
    const id = item[1][1];
    const kind = item[1][2];
    const sub = isEmpty(id) ? typeLabel(kind) : `${typeLabel(kind)} · ${id}`;
    const app: App = {
      key: isEmpty(id) ? name : id,
      name,
    };
    const [action, label] = currentIgnored.some((one) => one.key === app.key)
      ? ["allow", "Allow again"]
      : ["ignore", "Ignore"];
    rows.push(appRow("seen", index, app, sub, action, label));
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function add(filter: boolean, app: App) {
  const list = filter ? currentFilter : currentIgnored;
  if (app.key.length === 0 || list.length >= MOST || list.some((one) => one.key === app.key)) return;
  list.push(app);
  save();
}

function edit(id: string, value: string) {
  if (id === "add.key") {
    typed = Array.from(value).slice(0, 120).join("").trim();
    return;
  }
  const which = stripPrefix(id, "add.");
  if (which != null) {
    const key = typed;
    typed = "";
    add(which === "filter", {
      key,
      name: key,
    });
    return;
  }
  const parts = splitOnce(id, ".");
  if (parts == null) return;
  const [list, rest] = parts;
  const segments = splitOnce(rest, ".");
  if (segments == null) return;
  const [index, action] = segments;
  const parsedIndex = parseInteger(index);
  if (parsedIndex == null) return;

  if (list === "ignored" && action === "remove" && parsedIndex < currentIgnored.length) {
    remove(currentIgnored, parsedIndex);
    save();
  } else if (list === "filter" && action === "remove" && parsedIndex < currentFilter.length) {
    remove(currentFilter, parsedIndex);
    save();
  } else if (
    ((list === "seen" && action === "ignore") || (list === "seen" && action === "allow")) &&
    parsedIndex < currentSeen.length
  ) {
    const snapshot = currentSeen[parsedIndex];
    const [name, nextId] = snapshot;
    const key = isEmpty(nextId) ? name : nextId;
    if (action === "ignore") {
      add(false, {
        key,
        name,
      });
    } else {
      const at = currentIgnored.findIndex((one) => one.key === key);
      if (at >= 0) {
        currentIgnored.splice(at, 1);
        save();
      }
    }
  }
}

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    page();
  }
}

function handleTimer(tag: string) {
  if (tag === "seen" && seenDirty) {
    seenDirty = false;
    const seen = clone(currentSeen);
    putStored(host, "seen", seen);
    page();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    currentIgnored = getStored(host, "ignored") ?? [];
    currentFilter = getStored(host, "filter") ?? [];
    currentSeen = getStored(host, "seen") ?? [];
    page();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    edit(id, value);
    if (id !== "add.key") {
      page();
    }
  },
  hook(hook: Hook) {
    const activity = hook.hook === "activity_pre_publish" ? hook.subject.activity : undefined;
    if (activity == null) return "unchanged";
    remember(activity);
    const [whitelist, kinds] = [whitelistEnabled(), ignoredKinds()];
    if (!Array.isArray(activity)) return "unchanged";
    const kept = activity.filter((a) => !ignored(whitelist, kinds, currentIgnored, currentFilter, a));
    return kept.length === lengthOf(activity)
      ? "unchanged"
      : {
          changed: {
            activity: kept,
          },
        };
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
