import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hooksLib from "../../kit/hooks";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const SEEN = 30;
export const MOST = 200;
export function type_label(kind) {
  const value1 = kind;
  if (value1 === 0) {
    return "Playing";
  } else if (value1 === 1) {
    return "Streaming";
  } else if (value1 === 2) {
    return "Listening";
  } else if (value1 === 3) {
    return "Watching";
  } else if (value1 === 5) {
    return "Competing";
  } else {
    return "Activity";
  }
}
export function key_of(activity) {
  let id = h.as_str(activity?.["application_id"]) ?? "";
  if (h.is_empty(id)) {
    return hooksLib.activity_name(activity);
  } else {
    return id;
  }
}
export function listed(list, activity) {
  let id = h.as_str(activity?.["application_id"]) ?? "";
  let name = hooksLib.activity_name(activity);
  return h.any(
    h.iter(list),
    (app) =>
      (!h.is_empty(id) && h.equal(app.key, id)) ||
      (!h.is_empty(name) && h.eq_ignore_ascii_case(app.key, name)),
  );
}
export function ignored(whitelist, kinds, ignored2, filter, activity) {
  if (hooksLib.is_custom_status(activity)) {
    return false;
  }

  let on_filter = listed(filter, activity);
  let by_kind3;
  {
    const value4 = hooksLib.activity_type(activity);
    if (value4 === 0) {
      by_kind3 = kinds[0];
    } else if (value4 === 1) {
      by_kind3 = kinds[1];
    } else if (value4 === 2) {
      by_kind3 = kinds[2];
    } else if (value4 === 3) {
      by_kind3 = kinds[3];
    } else if (value4 === 5) {
      by_kind3 = kinds[4];
    } else {
      by_kind3 = false;
    }
  }
  if (
    (() => {
      if (on_filter) {
        return !whitelist;
      } else {
        return by_kind3;
      }
    })()
  ) {
    return true;
  }

  return listed(ignored2, activity) && !(whitelist && on_filter);
}
export class App {
  key = "";
  name = "";
}
export class IgnoreActivities {
  host = new hostLib.Host();
  ignored = [];
  filter = [];
  seen = [];
  seen_dirty = false;
  typed = "";
  $whitelist() {
    return !h.equal(this.host.string("list_mode"), "blacklist");
  }
  $kinds() {
    return [
      "ignore_playing",
      "ignore_streaming",
      "ignore_listening",
      "ignore_watching",
      "ignore_competing",
    ].map((key) => this.host.boolean(key));
  }
  $save() {
    let value5 = [h.clone(this.ignored), h.clone(this.filter)];
    let ignored6 = value5[0];
    let filter = value5[1];
    hostLib.put(this.host, "ignored", ignored6);
    hostLib.put(this.host, "filter", filter);
  }
  $remember(given) {
    let before = h.clone(this.seen);
    for (const item7 of h.items(given)) {
      let activity = item7;
      let name = hooksLib.activity_name(activity);
      if (hooksLib.is_custom_status(activity) || h.is_empty(name)) {
        continue;
      }

      let id = h.as_str(activity?.["application_id"]) ?? "";
      let kind = hooksLib.activity_type(activity);
      h.retain(this.seen, (arg8) => {
        let n = arg8[0];
        let i = arg8[1];
        return !(h.equal(n, name) && h.equal(i, id));
      });
      h.insert(this.seen, 0, [name, id, kind]);
    }
    h.truncate(this.seen, SEEN);
    if (!h.equal(this.seen, before) && !this.seen_dirty) {
      this.seen_dirty = true;
      h.timers_after(0, "seen");
    }
  }
  static app_row(prefix, index, app, sub, action, label) {
    let title9;
    if (h.is_empty(app.name)) {
      title9 = h.clone(app.key);
    } else {
      title9 = h.clone(app.name);
    }

    return uiLib.row([
      uiLib.list_row("", title9, sub, false, [uiLib.ghost(`${prefix}.${index}.${action}`, label)]),
    ]);
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Keeps activities off your status only. A game Yapfast detects still shows as detected in Settings > Games, as the original's does; it is just left out of what others see.",
        ),
      ]),
      uiLib.row([uiLib.settings_form([])]),
      uiLib.row([uiLib.caption("Ignored apps")]),
    ];
    if (h.is_empty(this.ignored)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "eye-off",
            "No app is ignored",
            "Ignore an app from the list of what Yapfast has seen below, or add one by its ID or name.",
          ),
        ]),
      );
    }

    for (const item10 of h.items(h.enumerate(h.iter(this.ignored)))) {
      let index = item10[0];
      let app = item10[1];
      rows = h.append(
        rows,
        IgnoreActivities.app_row("ignored", index, app, app.key, "remove", "Allow again"),
      );
    }
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.caption(
          (() => {
            if (this.$whitelist()) {
              return "Filter list (never ignored)";
            } else {
              return "Filter list (always ignored)";
            }
          })(),
        ),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "Application IDs or names of Rich Presence apps. In Whitelist mode these are never ignored, not even by the kinds above; in Blacklist mode they are always ignored.",
        ),
      ]),
    );
    for (const item11 of h.items(h.enumerate(h.iter(this.filter)))) {
      let index = item11[0];
      let app = item11[1];
      rows = h.append(rows, IgnoreActivities.app_row("filter", index, app, app.key, "remove", "Remove"));
    }
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.input("add.key", "Application ID or name", ""),
        uiLib.secondary("add.ignored", "Ignore app"),
        uiLib.secondary("add.filter", "Add to filter list"),
      ]),
    );
    rows = h.append(rows, uiLib.row([uiLib.caption("Seen running")]));
    if (h.is_empty(this.seen)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted("None seen yet. A game or app you run shows here once Yapfast publishes it."),
        ]),
      );
    }

    for (const item12 of h.items(h.enumerate(h.iter(this.seen)))) {
      let index = item12[0];
      let name = item12[1][0];
      let id = item12[1][1];
      let kind = item12[1][2];
      let sub13;
      if (h.is_empty(id)) {
        sub13 = type_label(kind);
      } else {
        sub13 = `${type_label(kind)} · ${id}`;
      }

      let app = Object.assign(new App(), {
        key: (() => {
          if (h.is_empty(id)) {
            return h.clone(name);
          } else {
            return h.clone(id);
          }
        })(),
        name: h.clone(name),
      });
      let value14 = (() => {
        if (h.any(h.iter(this.ignored), (one) => h.equal(one.key, app.key))) {
          return ["allow", "Allow again"];
        } else {
          return ["ignore", "Ignore"];
        }
      })();
      let action = value14[0];
      let label = value14[1];
      rows = h.append(rows, IgnoreActivities.app_row("seen", index, app, sub13, action, label));
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $add(filter, app) {
    let list15;
    if (filter) {
      list15 = this.filter;
    } else {
      list15 = this.ignored;
    }

    if (
      h.is_empty(app.key) ||
      h.len(list15) >= MOST ||
      h.any(h.iter(list15), (one) => h.equal(one.key, app.key))
    ) {
      return;
    }

    list15 = h.append(list15, app);
    this.$save();
  }
  $edit(id, value) {
    if (h.equal(id, "add.key")) {
      this.typed = h.joinText(h.chars(value).take(120)).trim();
      return;
    }

    {
      let which = h.strip_prefix(id, "add.");
      if (which != null) {
        let key = h.take(this.typed, (next) => (this.typed = next));
        this.$add(h.equal(which, "filter"), Object.assign(new App(), { key: h.clone(key), name: key }));
        return;
      }
    }
    let value17 = h.split_once(id, ".");
    if (!(value17 != null)) {
      return;
    }
    let list = value17[0];
    let rest = value17[1];
    let value18 = h.split_once(rest, ".");
    if (!(value18 != null)) {
      return;
    }
    let index = value18[0];
    let action = value18[1];
    let value19 = h.parse(index);
    if (!!h.failed(value19)) {
      return;
    }
    let index20 = value19;
    {
      const value21 = [list, action];
      if (value21[0] === "ignored" && value21[1] === "remove" && (() => index20 < h.len(this.ignored))()) {
        h.remove(this.ignored, index20);
        this.$save();
      } else if (
        value21[0] === "filter" &&
        value21[1] === "remove" &&
        (() => index20 < h.len(this.filter))()
      ) {
        h.remove(this.filter, index20);
        this.$save();
      } else if (
        ((value21[0] === "seen" && value21[1] === "ignore") ||
          (value21[0] === "seen" && value21[1] === "allow")) &&
        (() => index20 < h.len(this.seen))()
      ) {
        let value22 = h.clone(this.seen[index20]);
        let name = value22[0];
        let id23 = value22[1];
        let key24;
        if (h.is_empty(id23)) {
          key24 = h.clone(name);
        } else {
          key24 = id23;
        }

        if (h.equal(action, "ignore")) {
          this.$add(false, Object.assign(new App(), { key: key24, name: name }));
        } else {
          let value25;
          let at;
          if (
            ((value25 = h.position(h.iter(this.ignored), (one) => h.equal(one.key, key24))),
            value25 != null) &&
            ((at = value25), true)
          ) {
            h.remove(this.ignored, at);
            this.$save();
          }
        }
      } else {
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.ignored = hostLib.get(this.host, "ignored") ?? [];
    this.filter = hostLib.get(this.host, "filter") ?? [];
    this.seen = hostLib.get(this.host, "seen") ?? [];
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$page();
    }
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

    this.$edit(id, value);
    if (!h.equal(id, "add.key")) {
      this.$page();
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "seen") && this.seen_dirty) {
      this.seen_dirty = false;
      let seen = h.clone(this.seen);
      hostLib.put(this.host, "seen", seen);
      this.$page();
    }

    return undefined;
  }
  $hook(_ctx, hook) {
    let value27 = hook.subject.activity;
    if (!(value27 != null)) {
      return "unchanged";
    }
    let given = value27;
    this.$remember(given);
    let value28 = [this.$whitelist(), this.$kinds()];
    let whitelist = value28[0];
    let kinds = value28[1];
    let kept = h.collect(
      h.clone(h.filter(h.iter(given), (a) => !ignored(whitelist, kinds, this.ignored, this.filter, a))),
    );
    return (() => {
      if (h.equal(h.len(kept), h.len(given))) {
        return "unchanged";
      } else {
        return { changed: { activity: kept } };
      }
    })();
  }
}
const plugin = new IgnoreActivities();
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
