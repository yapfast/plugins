import { register, type Batch, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hooksLib from "../../kit/hooks";
import { Host, getStored, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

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
  const id = h.as_str(h.get(activity, "application_id")) ?? "";
  if (h.is_empty(id)) return hooksLib.activity_name(activity);
  return id;
}

export function listed(list: App[], activity: Json) {
  const id = h.as_str(h.get(activity, "application_id")) ?? "";
  const name = hooksLib.activity_name(activity);
  return list.some(
    (app) =>
      (!h.is_empty(id) && app.key === id) || (!h.is_empty(name) && h.eq_ignore_ascii_case(app.key, name)),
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
  if (hooksLib.is_custom_status(activity)) return false;
  const onFilter = listed(filter, activity);
  let byKind;
  const activityTypeResult = hooksLib.activity_type(activity);
  if (activityTypeResult === 0) {
    byKind = kinds[0];
  } else if (activityTypeResult === 1) {
    byKind = kinds[1];
  } else if (activityTypeResult === 2) {
    byKind = kinds[2];
  } else if (activityTypeResult === 3) {
    byKind = kinds[3];
  } else if (activityTypeResult === 5) {
    byKind = kinds[4];
  } else {
    byKind = false;
  }
  if (onFilter ? !whitelist : byKind) return true;
  return listed(nextIgnored, activity) && !(whitelist && onFilter);
}

export class App {
  key = "";
  name = "";
}

export class IgnoreActivities {
  host = new Host();

  /** Apps ignored one by one (the original's `ignoredActivities`). */
  ignored: App[] = [];

  /** The filter list (the original's `idsList`). */
  filter: App[] = [];

  /** (name, application id, type) of what was seen being published, newest first. */
  seen: [string, string, number][] = [];
  seen_dirty = false;

  /** What is typed in the add box. */
  typed = "";

  whitelist() {
    return this.host.string("list_mode") !== "blacklist";
  }

  kinds() {
    return [
      "ignore_playing",
      "ignore_streaming",
      "ignore_listening",
      "ignore_watching",
      "ignore_competing",
    ].map((key) => this.host.boolean(key));
  }

  save() {
    const entry = [h.clone(this.ignored), h.clone(this.filter)] as const;
    const [nextIgnored, filter] = entry;
    putStored(this.host, "ignored", nextIgnored);
    putStored(this.host, "filter", filter);
  }

  remember(given: Json) {
    const before = h.clone(this.seen);
    for (const activity of h.items(given)) {
      const name = hooksLib.activity_name(activity);
      if (hooksLib.is_custom_status(activity) || h.is_empty(name)) continue;
      const id = h.as_str(activity?.application_id) ?? "";
      const kind = hooksLib.activity_type(activity);
      h.retain(this.seen, (nextItem) => {
        const [n, i] = nextItem;
        return !(n === name && i === id);
      });
      h.insert(this.seen, 0, [name, id, kind]);
    }
    h.truncate(this.seen, SEEN);
    if (!h.equal(this.seen, before) && !this.seen_dirty) {
      this.seen_dirty = true;
      h.timers_after(0, "seen");
    }
  }

  static app_row(prefix: string, index: number, app: App, sub: string, action: string, label: string) {
    const title = app.name.length === 0 ? app.key : app.name;
    return uiLib.row([
      uiLib.list_row("", title, sub, false, [uiLib.ghost(`${prefix}.${index}.${action}`, label)]),
    ]);
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Keeps activities off your status only. A game Yapfast detects still shows as detected in Settings > Games, as the original's does; it is just left out of what others see.",
        ),
      ]),
      uiLib.row([uiLib.settings_form([])]),
      uiLib.row([uiLib.caption("Ignored apps")]),
    ];
    if (this.ignored.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "eye-off",
            "No app is ignored",
            "Ignore an app from the list of what Yapfast has seen below, or add one by its ID or name.",
          ),
        ]),
      );
    }
    for (const item of h.items(h.enumerate(h.iter(this.ignored)))) {
      const [index, app] = item;
      rows.push(IgnoreActivities.app_row("ignored", index, app, app.key, "remove", "Allow again"));
    }
    rows.push(
      uiLib.row([
        uiLib.caption(this.whitelist() ? "Filter list (never ignored)" : "Filter list (always ignored)"),
      ]),
    );
    rows.push(
      uiLib.row([
        uiLib.muted(
          "Application IDs or names of Rich Presence apps. In Whitelist mode these are never ignored, not even by the kinds above; in Blacklist mode they are always ignored.",
        ),
      ]),
    );
    for (const item of h.items(h.enumerate(h.iter(this.filter)))) {
      const [index, app] = item;
      rows.push(IgnoreActivities.app_row("filter", index, app, app.key, "remove", "Remove"));
    }
    rows.push(
      uiLib.row([
        uiLib.input("add.key", "Application ID or name", ""),
        uiLib.secondary("add.ignored", "Ignore app"),
        uiLib.secondary("add.filter", "Add to filter list"),
      ]),
    );
    rows.push(uiLib.row([uiLib.caption("Seen running")]));
    if (this.seen.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.muted("None seen yet. A game or app you run shows here once Yapfast publishes it."),
        ]),
      );
    }
    for (const item of h.items(h.enumerate(h.iter(this.seen)))) {
      const index = item[0];
      const name = item[1][0];
      const id = item[1][1];
      const kind = item[1][2];
      const sub = h.is_empty(id) ? typeLabel(kind) : `${typeLabel(kind)} · ${id}`;
      const app = Object.assign(new App(), {
        key: h.is_empty(id) ? h.clone(name) : h.clone(id),
        name: h.clone(name),
      });
      const entry = this.ignored.some((one) => one.key === app.key)
        ? ["allow", "Allow again"]
        : ["ignore", "Ignore"];
      const [action, label] = entry;
      rows.push(IgnoreActivities.app_row("seen", index, app, sub, action, label));
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  add(filter: boolean, app: App) {
    let list = filter ? this.filter : this.ignored;
    if (app.key.length === 0 || list.length >= MOST || list.some((one) => one.key === app.key)) return;
    list.push(app);
    this.save();
  }

  edit(id: string, value: string) {
    if (id === "add.key") {
      this.typed = h.joinText(h.chars(value).take(120)).trim();
      return;
    }
    const which = h.strip_prefix(id, "add.");
    if (which != null) {
      const key = h.take(this.typed, (next) => (this.typed = next));
      this.add(
        which === "filter",
        Object.assign(new App(), {
          key: h.clone(key),
          name: key,
        }),
      );
      return;
    }
    const splitOnceResult = h.split_once(id, ".");
    if (splitOnceResult == null) return;
    const [list, rest] = splitOnceResult;
    const nextSplitOnceResult = h.split_once(rest, ".");
    if (nextSplitOnceResult == null) return;
    const [index, action] = nextSplitOnceResult;
    const parseResult = h.parse(index);
    if (parseResult == null) return;
    const entry = [list, action] as const;
    if (entry[0] === "ignored" && entry[1] === "remove" && parseResult < this.ignored.length) {
      h.remove(this.ignored, parseResult);
      this.save();
    } else if (entry[0] === "filter" && entry[1] === "remove" && parseResult < this.filter.length) {
      h.remove(this.filter, parseResult);
      this.save();
    } else if (
      ((entry[0] === "seen" && entry[1] === "ignore") || (entry[0] === "seen" && entry[1] === "allow")) &&
      parseResult < this.seen.length
    ) {
      const cloneResult = h.clone(this.seen[parseResult]);
      const [name, nextId] = cloneResult;
      const key = h.is_empty(nextId) ? h.clone(name) : nextId;
      if (action === "ignore") {
        this.add(
          false,
          Object.assign(new App(), {
            key,
            name,
          }),
        );
      } else {
        const at = h.position(h.iter(this.ignored), (one) => one.key === key);
        if (at != null) {
          h.remove(this.ignored, at);
          this.save();
        }
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.ignored = getStored(this.host, "ignored") ?? [];
    this.filter = getStored(this.host, "filter") ?? [];
    this.seen = getStored(this.host, "seen") ?? [];
    this.page();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    this.edit(id, value);
    if (id !== "add.key") {
      this.page();
    }
  }

  handleTimer(tag: string) {
    if (tag === "seen" && this.seen_dirty) {
      this.seen_dirty = false;
      const seen = h.clone(this.seen);
      putStored(this.host, "seen", seen);
      this.page();
    }
  }

  handleHook(hook: Hook) {
    const activity = hook.hook === "activity_pre_publish" ? hook.subject.activity : undefined;
    if (activity == null) return "unchanged";
    this.remember(activity);
    const entry = [this.whitelist(), this.kinds()] as const;
    const [whitelist, kinds] = entry;
    const kept = h.collect(
      h.clone(h.filter(h.iter(activity), (a) => !ignored(whitelist, kinds, this.ignored, this.filter, a))),
    );
    return h.equal(kept.length, h.len(activity))
      ? "unchanged"
      : {
          changed: {
            activity: kept,
          },
        };
  }
}

const plugin = new IgnoreActivities();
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
