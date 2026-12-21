import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as configLib from "./config";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SEEN = 3000;
export const EDITED = 1000;
export const LISTS = [
  ["servers", "Guilds"],
  ["channels", "Channels"],
  ["dms", "DMs"],
  ["people", "Users"],
];
export const GONE = 2000;
export function readable(text, names) {
  let out = "";
  let rest = text;
  {
    let value1;
    let open;
    while (((value1 = h.find(rest, "<")), value1 != null) && ((open = value1), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value2 = h.filter(h.find(after, ">"), (close) => close <= 64);
      if (!(value2 != null)) {
        out = h.append(out, "<");
        rest = after;
        continue;
      }
      let close = value2;
      let inside = after.slice(0, close);
      let digits = (s) => !h.is_empty(s) && /^[0-9]*$/.test(s);
      let replaced3;
      if (h.is_some_and(h.strip_prefix(inside, "@&"), digits)) {
        replaced3 = "@role";
      } else {
        let value4;
        let id;
        if (
          ((value4 = h.filter(
            h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
            (id) => digits(id),
          )),
          value4 != null) &&
          ((id = value4), true)
        ) {
          replaced3 = h.map_or_else(
            h.get(names, id),
            () => "@user",
            (name) => `@${name}`,
          );
        } else {
          if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
            replaced3 = "#channel";
          } else {
            let value5;
            let emoji;
            if (
              ((value5 = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"))),
              value5 != null) &&
              ((emoji = value5), true)
            ) {
              replaced3 = h.map(
                h.filter(h.split_once(emoji, ":"), (arg7) => {
                  let name = arg7[0];
                  let id = arg7[1];
                  return !h.is_empty(name) && digits(id);
                }),
                (arg6) => {
                  let name = arg6[0];
                  return `:${name}:`;
                },
              );
            } else {
              if (
                h.is_some_and(
                  h.and_then(h.strip_prefix(inside, "t:"), (s) => h.split(s, ":").next()),
                  digits,
                )
              ) {
                replaced3 = "a time";
              } else {
                replaced3 = undefined;
              }
            }
          }
        }
      }

      {
        const value8 = replaced3;
        if (value8 != null) {
          let words = value8;
          out += words;
        } else if (value8 == null) {
          out = h.append(out, "<");
          out += inside;
          out = h.append(out, ">");
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export function plain_words(text) {
  return readable(text, Object.create(null));
}
export function server_label(rooms, server) {
  let names = h.collect(
    h.filter_map(
      h.filter(h.iter(rooms), (room) => h.equal(room?.["server"], server)),
      (room) => h.as_str(room?.["name"]),
    ),
  );
  {
    const value9 = h.len(names);
    if (value9 === 0) {
      return `Server ${server}`;
    } else if (value9 === 1 || value9 === 2) {
      return `Server · ${h.collect(h.map(h.iter(names), (name) => `#${name}`)).join(", ")}`;
    } else {
      let more = value9;
      return `Server · #${names[0]}, #${names[1]} +${more - 2}`;
    }
  }
}
export function line(entry) {
  let files10;
  if (h.is_empty(entry.said.files)) {
    files10 = "";
  } else {
    files10 = ` with files ${h.format(entry.said.files, "?")}`;
  }

  {
    const value11 = h.as_str(entry.kind);
    if (value11 === "edited") {
      return `[${entry.when}] ${entry.said.name} in ${entry.said.room} edited: ${h.format(entry.said.body, "?")} -> ${h.format(entry.now, "?")}`;
    } else {
      return `[${entry.when}] ${entry.said.name} in ${entry.said.room} deleted: ${h.format(entry.said.body, "?")}${files10}`;
    }
  }
}
export function trim(log, keep, minutes, now, spare) {
  if (minutes > 0 && now > 0) {
    let oldest = h.saturating_sub(now, h.integer(minutes) * 60_000);
    h.retain(log, (entry) => entry.when >= oldest || h.equal(spare, h.as_str(entry.said.room)));
  }

  let over = h.saturating_sub(h.len(log), Math.max(keep, 1));
  h.drain(log, h.range(0, over));
}
export function when_text(ms) {
  let secs = Math.trunc(ms / 1000);
  let value12 = [Math.trunc(secs / 86_400), secs % 86_400];
  let days = value12[0];
  let rest = value12[1];
  let z = h.integer(days) + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month13;
  if (mp < 10) {
    month13 = mp + 3;
  } else {
    month13 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month13 <= 2);
  return `${h.format(year, "04")}-${h.format(month13, "02")}-${h.format(day, "02")} ${h.format(Math.trunc(rest / 3600), "02")}:${h.format(Math.trunc((rest % 3600) / 60), "02")}`;
}
export const TABS = ["Deleted", "Edited", "Ghost Pinged"];
export function on_tab(entry, tab) {
  const value14 = tab;
  if (value14 === "Deleted") {
    return h.equal(entry.kind, "deleted");
  } else if (value14 === "Edited") {
    return h.equal(entry.kind, "edited");
  } else {
    return h.equal(entry.kind, "deleted") && entry.ghost;
  }
}
export function matches(entry, filter) {
  let filter15 = filter.trim().toLowerCase();
  return (
    h.is_empty(filter15) ||
    h.contains(entry.said.body.toLowerCase(), filter15) ||
    h.contains(entry.said.name.toLowerCase(), filter15) ||
    h.contains(entry.now.toLowerCase(), filter15)
  );
}
export function nodes(value) {
  const value16 = value;
  if (h.object(value16)) {
    let map = value16;
    {
      let own = Number(h.contains_key(map, "kind") || h.contains_key(map, "cells"));
      return own + h.sum(h.map(h.values(map), nodes));
    }
  } else if (Array.isArray(value16)) {
    let items = value16;
    return h.sum(h.map(h.iter(items), nodes));
  } else {
    return 0;
  }
}
export function log_tree(log, view) {
  let rows = [];
  let budget = 232;
  let panes = [];
  for (const item17 of h.items(TABS)) {
    let tab = item17;
    let order = h.collect(
      h.filter(h.enumerate(h.iter(log)), (arg18) => {
        let entry = arg18[1];
        return on_tab(entry, tab) && matches(entry, view.filter);
      }),
    );
    if (view.newest) {
      order.reverse();
    }

    let sort = uiLib.small(
      uiLib.secondary(
        "sort",
        (() => {
          if (view.newest) {
            return "Sort Oldest First";
          } else {
            return "Sort Newest First";
          }
        })(),
      ),
    );
    let pane = [uiLib.row([uiLib.fill(uiLib.input("filter", "Filter Messages", view.filter)), sort])];
    budget = h.saturating_sub(budget, 2);
    if (h.is_empty(log)) {
      pane = h.append(pane, uiLib.row([uiLib.empty_state("", "Empty eh", "")]));
    } else {
      if (h.is_empty(order)) {
        let others = h.collect(h.filter(h.iter(TABS), (other) => !h.equal(other, tab)));
        pane = h.append(
          pane,
          uiLib.row([
            uiLib.empty_state("", `No results in ${tab}.`, `Maybe try ${others[0]} or ${others[1]}`),
          ]),
        );
      }
    }

    let drawn = 0;
    for (const item19 of h.items(h.iter(order).take(view.shown))) {
      let index = item19[0];
      let entry = item19[1];
      let part = [];
      let avatar = h.map(h.get(view.avatars, entry.said.author), h.as_str) ?? "";
      let place = view.place(entry.said.room);
      part = h.append(
        part,
        uiLib.row([uiLib.list_row(avatar, entry.said.name, when_text(entry.when), true, [])]),
      );
      part = h.append(part, uiLib.row([uiLib.text(plain_words(entry.said.body))]));
      if (!h.is_empty(place)) {
        let value21 = (() => {
          const value20 = [h.as_str(entry.kind), entry.ghost];
          if (value20[1] === true) {
            return ["Ghost pinged in", "danger"];
          } else if (value20[0] === "edited") {
            return ["Edited in", undefined];
          } else {
            return ["Deleted in", "danger"];
          }
        })();
        let verb = value21[0];
        let tone = value21[1];
        let words = `${verb} ${place}`;
        part = h.append(
          part,
          uiLib.row([
            (() => {
              const value22 = tone;
              if (value22 != null) {
                let tone23 = value22;
                return uiLib.toned(uiLib.text(words), tone23);
              } else if (value22 == null) {
                return uiLib.muted(words);
              }
            })(),
          ]),
        );
      }

      if (h.equal(entry.kind, "edited")) {
        part = h.append(part, uiLib.row([uiLib.muted(`Now: ${plain_words(entry.now)}`)]));
      }

      for (const item24 of h.items(
        h.enumerate(h.zip(h.iter(entry.said.files), h.iter(entry.said.files.map((_, i) => entry.kept?.[i])))),
      )) {
        let number = item24[0];
        let name = item24[1][0];
        let key = item24[1][1];
        part = h.append(
          part,
          uiLib.row([
            (() => {
              const value25 = key;
              if (value25 != null) {
                return uiLib.list_row("", name, "", false, [uiLib.ghost(`save.${index}.${number}`, "Save")]);
              } else if (value25 == null) {
                return uiLib.list_row("", name, "Not kept", false, []);
              }
            })(),
          ]),
        );
      }
      let cost = h.sum(h.map(h.iter(part), nodes));
      if (cost > budget) {
        break;
      }

      budget -= cost;
      pane = h.extended(pane, part);
      drawn += 1;
    }
    if (drawn < h.len(order) && budget >= 2) {
      budget -= 2;
      pane = h.append(pane, uiLib.row([uiLib.small(uiLib.secondary("more", "Load more"))]));
    }

    panes = h.append(panes, { label: tab, rows: pane });
  }
  rows = h.append(rows, uiLib.row([{ kind: "tabs", id: "tab", tabs: panes }]));
  let visible = h.filter(h.iter(log), (entry) => matches(entry, view.filter)).count();
  rows = h.append(
    rows,
    uiLib.end_buttons([
      uiLib.enabled(uiLib.danger("clear.visible", "Clear visible logs"), visible > 0),
      uiLib.danger("clear.all", "Clear all logs"),
    ]),
  );
  return uiLib.tree(rows);
}
export class Said {
  toJSON() {
    const result = { ...this };
    if (!this.webhook) delete result.webhook;
    return result;
  }
  room = "";
  author = "";
  name = "";
  body = "";
  at = 0;
  bot = false;
  webhook = false;
  files = [];
  media = [];
  mentions_me = false;
  own = false;
  avatar = "";
  static of(message) {
    return Object.assign(new Said(), {
      room: h.clone(message.room),
      author: h.clone(message.author.id),
      name: h.clone(message.author.display_name) ?? h.clone(message.author.name),
      body: h.clone(message.body),
      at: message.at,
      bot: message.author.bot,
      webhook: message.webhook,
      files: h.collect(h.map(h.iter(message.attachments), (file) => h.clone(file.name))),
      media: h.collect(h.map(h.iter(message.attachments), (file) => h.clone(file.media))),
      mentions_me: message.mentions_me,
      own: message.author.own,
      avatar: h.clone(message.author.avatar) ?? "",
    });
  }
}
export class Gone {
  id = "";
  room = "";
  cleared = false;
}
export class Entry {
  toJSON() {
    const result = { ...this };
    if (!this.ghost) delete result.ghost;
    return result;
  }
  kind = "";
  message = "";
  said = new Said();
  now = "";
  when = 0;
  kept = [];
  ghost = false;
}
export class LogView {
  filter = "";
  newest = false;
  shown = 0;
  avatars = Object.create(null);
  place = undefined;
}
export class Logger {
  host = new hostLib.Host();
  config = undefined;
  gone = undefined;
  seen = Object.create(null);
  order = [];
  names = Object.create(null);
  avatars = Object.create(null);
  server_names = Object.create(null);
  server_icons = Object.create(null);
  servers_asked = false;
  nsfw = Object.create(null);
  opened = [];
  choosing = Object.create(null);
  candidates = Object.create(null);
  filter = "";
  shown = 0;
  confirming = undefined;
  muted_servers = [];
  muted_channels = [];
  blocked = [];
  reading = undefined;
  $config() {
    if (this.config == null) {
      let config = h.restore(configLib.Config.default_(), hostLib.get(this.host, "config"));
      if (config.$migrate()) {
        hostLib.put(this.host, "config", config);
      }

      this.config = config;
    }

    return this.config;
  }
  $change(edit) {
    let config = h.clone(this.$config());
    edit(config);
    hostLib.put(this.host, "config", config);
    this.config = config;
  }
  $ignored(said, own) {
    let config = h.clone(this.$config());
    let value26 = textLib.room_parts(said.room) ?? ["", h.as_str(said.room)];
    let server = value26[0];
    let channel = value26[1];
    let wanted =
      config.scope.$wanted(said.room, said.author) || // Enhanced's Always Log Current Channel: the open conversation is
      // logged though the allowlist doesn't name it.
      (config.scope.allow && config.current && h.equal(this.$selected(), h.as_str(said.room)));
    return (
      (own && config.own) ||
      (said.bot && config.bots) ||
      (said.webhook && config.webhooks) ||
      (config.blocked && h.contains(this.blocked, said.author)) ||
      (config.muted_servers && h.contains(this.muted_servers, server)) ||
      (config.muted_channels && h.contains(this.muted_channels, channel)) ||
      !wanted ||
      (config.nsfw && this.$is_nsfw(said.room))
    );
  }
  $ask_blocked() {
    let value27;
    let answer;
    if (
      this.$config().blocked &&
      ((value27 = this.host.ask("people.blocked", {}, "blocked")), value27 != null) &&
      ((answer = value27), true)
    ) {
      this.$blocked_answered(answer);
    }
  }
  $selected() {
    try {
      const value28 = h.requireValue(this.host.ask("rooms.selected", {}, "selected"));
      if (h.has(value28, "ok")) {
        let room = value28.ok;
        return h.map(h.as_str(room?.["id"]), h.to_owned);
      } else {
        return undefined;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $is_nsfw(room) {
    {
      let known = h.get(this.nsfw, room);
      if (known != null) {
        return known;
      }
    }
    let nsfw = (() => {
      const value30 = this.host.ask("rooms.get", { room: room }, "room");
      if (
        value30 != null &&
        h.has(value30, "ok") &&
        (() => {
          let found = value30.ok;
          return h.equal(found?.["nsfw"], true);
        })()
      ) {
        let found = value30.ok;
        return true;
      } else {
        return false;
      }
    })();
    h.insert(this.nsfw, room, nsfw);
    return nsfw;
  }
  $remember(id, said) {
    if (!h.is_empty(said.author) && !h.is_empty(said.name)) {
      h.insert(this.names, h.clone(said.author), h.clone(said.name));
    }

    if (!h.is_empty(said.author) && h.starts_with(said.avatar, "https://")) {
      h.insert(this.avatars, h.clone(said.author), h.clone(said.avatar));
    }

    if (h.insert(this.seen, h.clone(id), said) == null) {
      h.push_back(this.order, id);
      while (h.len(this.order) > SEEN) {
        let old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.seen, old);
        }
      }
    }
  }
  $log(entry) {
    let config = h.clone(this.$config());
    if (!config.save) {
      return;
    }

    let log = hostLib.get(this.host, "log") ?? [];
    log = h.append(log, entry);
    this.$trim_and_put(log);
  }
  $trim_and_put(log) {
    let config = h.clone(this.$config());
    let spare32;
    if (config.preserve_current && config.minutes > 0) {
      spare32 = this.$selected();
    } else {
      spare32 = undefined;
    }

    trim(log, config.$most(), config.minutes, hostLib.now_ms(), spare32);
    hostLib.put(this.host, "log", log);
  }
  $keep_files(message, said) {
    let config = h.clone(this.$config());
    if (!config.attachments || !config.save) {
      return Array.from({ length: h.len(said.files) }, () => undefined);
    }

    let index = hostLib.get(this.host, "files") ?? [];
    let kept = [];
    for (const item33 of h.items(h.enumerate(h.zip(h.iter(said.files), said.media)))) {
      let number = item33[0];
      let name = item33[1][0];
      let media = item33[1][1];
      if (!config.$keeps_file(name)) {
        kept = h.append(kept, undefined);
        continue;
      }

      let answer = this.host.ask("media.get", { url: media }, "media");
      let value34 = answer;
      if (!(value34 != null && h.has(value34, "ok"))) {
        kept = h.append(kept, undefined);
        continue;
      }
      let file = value34.ok;
      let bytes = h.as_u64(file?.["bytes"]) ?? h.MAX;
      if (bytes > h.integer(config.file_kb) * 1024 || h.as_str(file?.["bytes_base64"]) == null) {
        kept = h.append(kept, undefined);
        continue;
      }

      let key = `file:${message}:${number}`;
      hostLib.put(this.host, key, { name: name, bytes_base64: file?.["bytes_base64"] });
      index = h.append(index, [h.clone(key), bytes]);
      kept = h.append(kept, key);
    }
    let total = h.integer(config.files_total_kb) * 1024;
    while (
      h.sum(
        h.map(h.iter(index), (arg35) => {
          let bytes = arg35[1];
          return bytes;
        }),
      ) > total &&
      !h.is_empty(index)
    ) {
      let value36 = h.remove(index, 0);
      let old = value36[0];
      hostLib.remove(this.host, old);
    }

    hostLib.put(this.host, "files", index);
    return kept;
  }
  $versions(message) {
    let edits = hostLib.get(this.host, "edits") ?? Object.create(null);
    return h.clone(h.get(edits, message)) ?? [];
  }
  $apply_look() {
    let look = h.clone(this.$config().look);
    hostLib.post("messages.retain_style", {
      red_text: look.red_text,
      red_ground: look.red_ground,
      strike: look.strike,
      faded: look.faded,
      tag: look.tag,
    });
  }
  $place_of(room) {
    let value37 = textLib.room_parts(room);
    if (!(value37 != null)) {
      return "";
    }
    let server = value37[0];
    if (h.equal(server, "@me")) {
      return "DM";
    }

    let channel = h.map(
      h.and_then(h.get(this.candidates, "channels"), (all) =>
        h.find(h.iter(all), (arg39) => {
          let entry = arg39[1];
          return h.equal(entry.id, room);
        }),
      ),
      (arg38) => {
        let label = arg38[0];
        return h.clone(label);
      },
    );
    let server_name = h.clone(h.get(this.server_names, server));
    {
      const value40 = [channel, server_name];
      if (value40[0] != null && value40[1] != null) {
        let channel41 = value40[0];
        let server42 = value40[1];
        return `${channel41} (${server42})`;
      } else if (value40[0] != null && value40[1] == null) {
        let channel43 = value40[0];
        return channel43;
      } else if (value40[0] == null && value40[1] != null) {
        let server44 = value40[1];
        return server44;
      } else if (value40[0] == null && value40[1] == null) {
        return "";
      }
    }
  }
  $open_log(search) {
    this.filter = search;
    this.shown = this.$page_size();
    this.$draw_log();
  }
  $page_size() {
    return h.clamp(h.integer(this.$config().page_size), 1, 1000);
  }
  $draw_log() {
    let log = hostLib.get(this.host, "log") ?? [];
    let newest = h.is_none_or(this.config, (config) => config.newest_first);
    let where_from = h.is_some_and(this.config, (config) => config.where_from);
    let place = (room) => {
      if (where_from) {
        return this.$place_of(room);
      } else {
        return "";
      }
    };
    let view = Object.assign(new LogView(), {
      filter: this.filter,
      newest: newest,
      shown: this.shown,
      avatars: this.avatars,
      place: place,
    });
    uiLib.dialog(log_tree(log, view));
  }
  $confirm_clear(what) {
    let log = hostLib.get(this.host, "log") ?? [];
    let body45;
    {
      const value46 = what;
      if (value46 === "visible") {
        body45 = `Are you sure you want to clear ${h
          .filter(h.iter(log), (entry) => matches(entry, this.filter))
          .count()} logs`;
      } else if (value46 === "all") {
        body45 = "Are you sure you want to clear all the logs";
      } else {
        body45 = "Are you sure you want to clear all logs?";
      }
    }
    this.confirming = what;
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Clear logs")]),
        uiLib.row([uiLib.text(plain_words(body45))]),
        uiLib.dialog_buttons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger"),
      ]),
    );
  }
  $clear_confirmed() {
    let value47 = h.take(this.confirming, (v) => (this.confirming = undefined));
    if (!(value47 != null)) {
      return;
    }
    let what = value47;
    {
      const value48 = h.as_str(what);
      if (value48 === "visible") {
        let filter = h.clone(this.filter);
        this.$forget(
          (entry) => matches(entry, filter),
          (arg49) => false,
        );
        this.$draw_log();
      } else if (value48 === "all") {
        this.$clear_all();
        this.$draw_log();
      } else {
        this.$clear_all();
        uiLib.clear_slot("dialog");
        uiLib.toast("Cleared Logs");
      }
    }
  }
  $gone() {
    if (this.gone == null) {
      this.gone = hostLib.get(this.host, "gone") ?? [];
    }

    return this.gone;
  }
  $note_gone(id, room) {
    let gone = this.$gone();
    if (h.any(h.iter(gone), (g) => h.equal(g.id, id))) {
      return;
    }

    gone = h.append(gone, Object.assign(new Gone(), { id: id, room: room, cleared: false }));
    let over = h.saturating_sub(h.len(gone), GONE);
    h.drain(gone, h.range(0, over));
    let all = h.clone(gone);
    hostLib.put(this.host, "gone", all);
  }
  $forget(drop, hide) {
    let log = hostLib.get(this.host, "log") ?? [];
    let value50 = h.partition(h.iter(log), (entry) => drop(entry));
    let removed = value50[0];
    let kept = value50[1];
    let touched = h.unique(h.map(h.iter(removed), (entry) => h.clone(entry.message)));
    if (!h.is_empty(removed)) {
      hostLib.put(this.host, "log", kept);
      let edits = hostLib.get(this.host, "edits") ?? Object.create(null);
      let files = hostLib.get(this.host, "files") ?? [];
      for (const item51 of h.items(removed)) {
        let entry = item51;
        h.remove(edits, entry.message);
        for (const item52 of h.items(h.flatten(h.iter(entry.kept)))) {
          let key = item52;
          hostLib.remove(this.host, key);
          h.retain(files, (arg53) => {
            let name = arg53[0];
            return !h.equal(name, key);
          });
        }
      }
      hostLib.put(this.host, "edits", edits);
      hostLib.put(this.host, "files", files);
    }

    let changed = false;
    for (const item54 of h.items(h.filter(h.iter(removed), (entry) => h.equal(entry.kind, "deleted")))) {
      let entry = item54;
      if (!h.any(h.iter(this.$gone()), (g) => h.equal(g.id, entry.message))) {
        let room = h.clone(entry.said.room);
        h.append(
          this.$gone(),
          Object.assign(new Gone(), { id: h.clone(entry.message), room: room, cleared: false }),
        );
      }

      let id = h.clone(entry.message);
      {
        let value55;
        let g;
        if (
          ((value55 = h.find(h.iter(this.$gone()), (g) => h.equal(g.id, id) && !g.cleared)),
          value55 != null) &&
          ((g = value55), true)
        ) {
          g.cleared = true;
          changed = true;
        }
      }
    }
    for (const item56 of h.items(h.filter(h.iter(this.$gone()), (g) => !g.cleared))) {
      let g = item56;
      if (hide(g)) {
        g.cleared = true;
        h.insert(touched, h.clone(g.id));
        changed = true;
      }
    }
    if (changed) {
      let all = h.clone(this.$gone());
      hostLib.put(this.host, "gone", all);
      indexLib.redecorate();
    }

    return h.len(touched);
  }
  $clear_message(message) {
    let had_edits = !h.is_empty(this.$versions(message));
    let touched = this.$forget(
      (entry) => h.equal(entry.message, message),
      (g) => h.equal(g.id, message),
    );
    if (h.equal(touched, 0) && had_edits) {
      let edits = hostLib.get(this.host, "edits") ?? Object.create(null);
      h.remove(edits, message);
      hostLib.put(this.host, "edits", edits);
    }

    indexLib.redecorate();
    uiLib.toast(
      (() => {
        if (touched > 0 || had_edits) {
          return "Cleared this message's history";
        } else {
          return "Nothing was logged for this message";
        }
      })(),
    );
  }
  $clear_room(room) {
    let touched = this.$forget(
      (entry) => h.equal(entry.said.room, room),
      (g) => h.equal(g.room, room),
    );
    uiLib.toast(
      `Cleared the message log: ${touched} message${(() => {
        if (h.equal(touched, 1)) {
          return "";
        } else {
          return "s";
        }
      })()}`,
    );
  }
  $clear_all() {
    this.$forget(
      (arg57) => true,
      (arg58) => true,
    );
    hostLib.remove(this.host, "log");
    hostLib.remove(this.host, "edits");
  }
  $export() {
    let log = hostLib.get(this.host, "log") ?? [];
    let json_wanted = h.is_some_and(this.config, (config) => h.equal(config.export, "json"));
    let value59 = (() => {
      if (json_wanted) {
        return ["message-log.json", h.json_to_string_pretty(log) ?? ""];
      } else {
        return ["message-log.txt", h.collect(h.map(h.iter(log), line)).join("\n")];
      }
    })();
    let name = value59[0];
    let text = value59[1];
    hostLib.post("files.save", { name: name, text: text });
  }
  $scope_edit(list, entry, add) {
    this.$change((config) => {
      let items = config.scope.$list_mut(list);
      if (items != null) {
        h.retain(items, (item) => !h.equal(item.id, entry.id));
        if (add) {
          items = h.append(items, entry);
        }
      }
    });
  }
  $menu_scope(action, target) {
    let toggled61;
    {
      const value62 = action;
      if (value62 === "toggle-server") {
        toggled61 = ["servers", "server"];
      } else if (value62 === "toggle-channel") {
        toggled61 = ["channels", "channel"];
      } else if (value62 === "toggle-dm") {
        toggled61 = ["dms", "dm"];
      } else if (value62 === "toggle-person") {
        toggled61 = ["people", "person"];
      } else {
        toggled61 = undefined;
      }
    }
    let target63;
    if (h.ends_with(action, "server")) {
      target63 = textLib.server_id(target);
    } else {
      target63 = target;
    }

    {
      let value64;
      let list;
      let kind;
      if (
        ((value64 = toggled61), value64 != null) &&
        ((list = value64[0]), true) &&
        ((kind = value64[1]), true)
      ) {
        let scope = this.$config().scope;
        let listed = h.any(h.iter(scope.$list(list)), (entry) => h.equal(entry.id, target63));
        let logged_now = h.equal(listed, scope.allow);
        let action65 = `${(() => {
          if (logged_now) {
            return "skip";
          } else {
            return "log";
          }
        })()}-${kind}`;
        return this.$menu_scope(action65, target63);
      }
    }
    let value67 = (() => {
      const value66 = action;
      if (value66 === "skip-server") {
        return [false, "servers"];
      } else if (value66 === "log-server") {
        return [true, "servers"];
      } else if (value66 === "skip-channel") {
        return [false, "channels"];
      } else if (value66 === "log-channel") {
        return [true, "channels"];
      } else if (value66 === "skip-dm") {
        return [false, "dms"];
      } else if (value66 === "log-dm") {
        return [true, "dms"];
      } else if (value66 === "skip-person") {
        return [false, "people"];
      } else if (value66 === "log-person") {
        return [true, "people"];
      } else {
        return;
      }
    })();
    let log_it = value67[0];
    let list = value67[1];
    let allow = this.$config().scope.allow;
    let add = h.equal(log_it, allow);
    let name = this.$name_of(list, target63);
    let icon68;
    {
      const value69 = list;
      if (value69 === "people") {
        icon68 = h.clone(h.get(this.avatars, target63)) ?? "";
      } else if (value69 === "servers") {
        icon68 = h.clone(h.get(this.server_icons, target63)) ?? "";
      } else {
        icon68 = "";
      }
    }
    this.$scope_edit(list, { id: target63, name, ...(icon68 ? { icon: icon68 } : {}) }, add);
    uiLib.toast(
      (() => {
        if (log_it) {
          return `Logging ${name} from now on`;
        } else {
          return `Left ${name} out of the log`;
        }
      })(),
    );
    this.$draw_page();
  }
  $name_of(list, id) {
    const value70 = list;
    if (value70 === "people") {
      {
        let name = h.get(this.names, id);
        if (name != null) {
          return h.clone(name);
        }
      }
      {
        const value72 = this.host.ask("people.get", { person: id }, "person");
        if (
          value72 != null &&
          h.has(value72, "ok") &&
          (() => {
            let person = value72.ok;
            return !(person == null);
          })()
        ) {
          let person = value72.ok;
          return h.as_str(person?.["display_name"]) ?? h.as_str(person?.["name"]) ?? id;
        } else {
          return `User ${id}`;
        }
      }
    } else if (value70 === "servers") {
      let rooms = this.$rooms();
      return h.otherwise(h.clone(h.get(this.server_names, id)), () => server_label(rooms, id));
    } else {
      const value73 = this.host.ask("rooms.get", { room: id }, "room");
      if (
        value73 != null &&
        h.has(value73, "ok") &&
        (() => {
          let room = value73.ok;
          return !(room == null);
        })()
      ) {
        let room = value73.ok;
        {
          let name = h.as_str(room?.["name"]) ?? id;
          if (h.equal(list, "channels")) {
            return `#${name}`;
          } else {
            return name;
          }
        }
      } else {
        return id;
      }
    }
  }
  $rooms() {
    const value74 = this.host.ask("rooms.list", { limit: 400 }, "rooms");
    if (value74 != null && h.has(value74, "ok") && Array.isArray(value74.ok)) {
      let rooms = value74.ok;
      return rooms;
    } else {
      return [];
    }
  }
  $refresh_candidates() {
    if (!this.servers_asked) {
      this.servers_asked = true;
      {
        let answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null) {
          this.$servers_answered(answer);
        }
      }
    }

    let rooms = this.$rooms();
    let servers = [];
    let channels = [];
    let dms = [];
    for (const item76 of h.items(rooms)) {
      let room = item76;
      let id = h.as_str(room?.["id"]) ?? "";
      let name = h.as_str(room?.["name"]) ?? "";
      if (h.equal(room?.["dm"], true)) {
        dms = h.append(dms, [h.clone(name), { id: id, name: name, icon: "" }]);
      } else {
        let value77;
        let server;
        if (((value77 = h.as_str(room?.["server"])), value77 != null) && ((server = value77), true)) {
          let icon = h.clone(h.get(this.server_icons, server)) ?? "";
          if (
            !h.any(h.iter(servers), (arg78) => {
              let entry = arg78[1];
              return h.equal(entry.id, server);
            })
          ) {
            let label = h.otherwise(h.clone(h.get(this.server_names, server)), () =>
              server_label(rooms, server),
            );
            servers = h.append(servers, [h.clone(label), { id: server, name: label, icon: h.clone(icon) }]);
          }

          let label = `#${name}`;
          channels = h.append(channels, [h.clone(label), { id: id, name: label, icon: icon }]);
        }
      }
    }
    let people = h.collect(
      h.map(h.iter(this.names), (arg79) => {
        let id = arg79[0];
        let name = arg79[1];
        return [
          h.clone(name),
          { id: h.clone(id), name: h.clone(name), icon: h.clone(h.get(this.avatars, id)) ?? "" },
        ];
      }),
    );
    h.sort_by(people, (a, b) => h.cmp(a[0].toLowerCase(), b[0].toLowerCase()));
    for (const item80 of h.items([servers, channels, dms, people])) {
      let list = item80;
      h.truncate(list, 64);
    }
    this.candidates = h.std_collections_HashMap_from([
      ["servers", servers],
      ["channels", channels],
      ["dms", dms],
      ["people", people],
    ]);
  }
  $servers_answered(answer) {
    let value81 = answer;
    if (!(h.has(value81, "ok") && Array.isArray(value81.ok))) {
      return false;
    }
    let servers = value81.ok;
    this.muted_servers = h.clear(this.muted_servers);
    this.muted_channels = h.clear(this.muted_channels);
    for (const item82 of h.items(servers)) {
      let server = item82;
      {
        let value83;
        let id;
        let name;
        if (
          ((value83 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
          value83[0] != null && value83[1] != null) &&
          ((id = value83[0]), true) &&
          ((name = value83[1]), true)
        ) {
          h.insert(this.server_names, id, name);
          {
            let value84;
            let icon;
            if (
              ((value84 = h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://"))),
              value84 != null) &&
              ((icon = value84), true)
            ) {
              h.insert(this.server_icons, id, icon);
            }
          }
          if (h.equal(server?.["muted"], true)) {
            h.insert(this.muted_servers, id);
          }

          for (const item85 of h.items(
            h.filter_map(h.iter(h.as_array(server?.["muted_channels"])), h.as_str),
          )) {
            let channel = item85;
            h.insert(this.muted_channels, channel);
          }
        }
      }
    }
    return true;
  }
  $blocked_answered(answer) {
    let value86 = answer;
    if (!(h.has(value86, "ok") && Array.isArray(value86.ok))) {
      return;
    }
    let people = value86.ok;
    this.blocked = h.unique(
      h.map(
        h.filter_map(h.iter(people), (person) => h.as_str(person?.["id"])),
        (id) => textLib.discord_id(id) ?? id,
      ),
    );
  }
  $import_reply(tag, answer) {
    let value87;
    {
      const value88 = answer;
      if (h.has(value88, "ok")) {
        let value = value88.ok;
        value87 = h.clone(value);
      } else if (h.has(value88, "pending")) {
        return;
      } else if (h.has(value88, "denied") || h.has(value88, "error")) {
        let reason = value88.error?.message ?? value88.denied?.reason;

        this.reading = undefined;
        return uiLib.toast(`Couldn't import the logs: ${reason}`);
      } else {
        this.reading = undefined;
        return uiLib.toast("Couldn't import the logs: this Yapfast can't open files for plugins");
      }
    }
    if (h.equal(tag, "import.opened")) {
      let value90 = h.filter(h.as_u64(value87?.["body"]), (arg89) => h.equal(value87?.["opened"], true));
      if (!(value90 != null)) {
        return;
      }
      let body = value90;
      this.reading = [body, []];
      return this.$read_more();
    }

    let value91 = h.take(this.reading, (v) => (this.reading = undefined));
    if (!(value91 != null)) {
      return;
    }
    let body = value91[0];
    let bytes = value91[1];
    let piece = h.and_then(h.as_str(value87?.["data_base64"]), h.base64_decode) ?? "";
    h.extend_from_slice(bytes, piece);
    if (!h.equal(value87?.["eof"], true) && !h.is_empty(piece)) {
      this.reading = [body, bytes];
      return this.$read_more();
    }

    hostLib.post("http.release", { body: body });
    let value92 = h.json_from_slice(bytes);
    if (!!h.failed(value92)) {
      return uiLib.toast("Couldn't import the logs: the file isn't a JSON log Export logs wrote");
    }
    let found = value92;
    let log = hostLib.get(this.host, "log") ?? [];
    let before = h.len(log);
    for (const item93 of h.items(found)) {
      let entry = item93;
      if (
        !h.any(
          h.iter(log),
          (known) =>
            h.equal(known.kind, entry.kind) &&
            h.equal(known.message, entry.message) &&
            h.equal(known.when, entry.when),
        )
      ) {
        log = h.append(log, Object.assign(entry, { kept: [] }));
      }
    }
    let added = h.len(log) - before;
    h.sort_by_key(log, (entry) => entry.when);
    this.$trim_and_put(log);
    uiLib.toast(`Imported ${added} logs`);
  }
  $read_more() {
    let value94 = this.reading;
    if (!(value94 != null)) {
      return;
    }
    let body = value94[0];
    let bytes = value94[1];
    let payload = { body: body, offset: h.len(bytes), length: 512 * 1024 };
    {
      let answer = this.host.ask("http.read", payload, "import.read");
      if (answer != null) {
        this.$import_reply("import.read", answer);
      }
    }
  }
  $icon_of(list, entry) {
    if (!h.is_empty(entry.icon)) {
      return h.clone(entry.icon);
    }

    {
      const value96 = list;
      if (value96 === "servers") {
        return h.clone(h.get(this.server_icons, entry.id)) ?? "";
      } else if (value96 === "people") {
        return h.clone(h.get(this.avatars, entry.id)) ?? "";
      } else if (value96 === "channels") {
        return (
          h.and_then(textLib.room_parts(entry.id), (arg97) => {
            let server = arg97[0];
            return h.clone(h.get(this.server_icons, server));
          }) ?? ""
        );
      } else {
        return "";
      }
    }
  }
  $draw_page() {
    this.$refresh_candidates();
    let config = h.clone(this.$config());
    let number = (id, value, min, max, step) => ({
      kind: "number",
      id: id,
      text: "",
      value: h.to_string(value),
      min: min,
      max: max,
      step: step,
    });
    let switch_ = (id, label, on, description) => uiLib.row([uiLib.switch_(id, label, description, on)]);
    let style98;
    if (config.look.red_ground && !config.look.red_text) {
      style98 = "Red overlay";
    } else {
      style98 = "Red text";
    }

    let edits = ["Inline", "A line under it", "A card", "Only in the menu"];
    let edits_shown99;
    {
      const value100 = h.as_str(config.show_edits);
      if (value100 === "inline") {
        edits_shown99 = edits[0];
      } else if (value100 === "card") {
        edits_shown99 = edits[2];
      } else if (value100 === "menu") {
        edits_shown99 = edits[3];
      } else {
        edits_shown99 = edits[1];
      }
    }
    let rows = [
      uiLib.row([uiLib.caption("Deleted and edited")]),
      uiLib.row([
        uiLib.setting(
          "Delete Style",
          "The style of deleted messages",
          uiLib.dropdown("delete_style", "", ["Red text", "Red overlay"], style98),
        ),
      ]),
      switch_("deletes", "Log Deletes", config.deletes, "Whether to log deleted messages"),
      switch_(
        "collapse",
        "Collapse Deleted",
        config.collapse,
        "Whether to collapse deleted messages, similar to blocked messages",
      ),
      switch_("edits", "Log Edits", config.edits, "Whether to log edited messages"),
      switch_(
        "attachments",
        "Log Deleted Attachments",
        config.attachments,
        "Whether to log deleted attachments",
      ),
      uiLib.row([
        uiLib.setting(
          "Inline Edits",
          "Whether to display edit history as part of message content, and how",
          uiLib.dropdown("show_edits", "", edits, edits_shown99),
        ),
      ]),
      switch_("bots", "Ignore Bots", config.bots, "Whether to ignore messages by bots"),
      switch_("own", "Ignore Self", config.own, "Whether to ignore messages by yourself"),
      uiLib.row([
        uiLib.enabled(
          uiLib.switch_(
            "own_edits",
            "Ignore Self Edits",
            "Whether to ignore edits by yourself",
            config.own_edits || config.own,
          ),
          !config.own,
        ),
      ]),
    ];
    rows = h.append(rows, uiLib.row([uiLib.caption("What is logged")]));
    rows = h.extended(rows, [
      switch_("webhooks", "Ignore Webhooks", config.webhooks, "Whether to ignore messages by webhooks"),
      switch_(
        "blocked",
        "Ignore Blocked Users",
        config.blocked,
        "Whether to ignore messages by people you blocked",
      ),
      switch_(
        "muted_servers",
        "Ignore Muted Guilds",
        config.muted_servers,
        "Messages in muted guilds will not be logged. Whitelisted users/channels in muted guilds will still be logged.",
      ),
      switch_(
        "muted_channels",
        "Ignore Muted Channels",
        config.muted_channels,
        "Messages in muted channels will not be logged. Whitelisted users/channels in muted guilds will still be logged.",
      ),
      switch_(
        "nsfw",
        "Ignore NSFW Channels",
        config.nsfw,
        "Whether to ignore messages in age-restricted channels",
      ),
    ]);
    let modes = ["Everything except what's listed", "Only what's listed"];
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting("Log", "", uiLib.segmented("mode", modes, modes[Number(config.scope.allow)])),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted("Right-click a server, channel, conversation or person for Don't log this or Log this."),
      ]),
    );
    if (config.scope.allow) {
      rows = h.append(
        rows,
        switch_("always_dms", "Always Log Direct Messages", config.scope.always_dms, "Always log DMs"),
      );
      rows = h.append(
        rows,
        switch_(
          "current",
          "Always Log Current Channel",
          config.current,
          "Always log current selected channel.",
        ),
      );
    }

    let unpicked = false;
    for (const item101 of h.items(LISTS)) {
      let list = item101[0];
      let title = item101[1];
      let entries = config.scope.$list(list);
      let offered = h.is_some_and(h.get(this.candidates, list), (all) => !h.is_empty(all));
      if (h.is_empty(entries) && !offered) {
        unpicked = true;
        continue;
      }

      let title102;
      if (config.scope.allow) {
        title102 = `Whitelisted ${title}`;
      } else {
        title102 = `Ignore ${title}`;
      }

      let caption103;
      if (h.is_empty(entries)) {
        caption103 = title102;
      } else {
        caption103 = `${title102} · ${h.len(entries)}`;
      }

      rows = h.append(rows, uiLib.row([uiLib.caption(caption103)]));
      for (const item104 of h.items(h.enumerate(h.iter(entries)))) {
        let index = item104[0];
        let entry = item104[1];
        let icon = this.$icon_of(list, entry);
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.list_row(icon, entry.name, "", !h.equal(list, "servers") && !h.equal(list, "channels"), [
              uiLib.ghost(`remove.${list}.${index}`, "Remove"),
            ]),
          ]),
        );
      }
      let options =
        h.map(h.get(this.candidates, list), (all) =>
          h.collect(
            h.map(h.iter(all), (arg105) => {
              let label = arg105[0];
              let entry = arg105[1];
              return [h.clone(label), h.clone(entry.icon)];
            }),
          ),
        ) ?? [];
      if (h.is_empty(options)) {
        rows = h.append(rows, uiLib.row([uiLib.muted("Nothing more to add.")]));
      } else {
        let chosen = h.otherwise(h.clone(h.get(this.choosing, list)), () => h.clone(options[0][0]));
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting_with("", "", [
              uiLib.picker_with_icons(`pick.${list}`, "", options, chosen),
              uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
            ]),
          ]),
        );
      }
    }
    if (unpicked) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "inbox",
            "Nothing to pick yet",
            "Servers and channels show up here once they load, and people once they write while Message Logger runs. Or right-click one.",
          ),
        ]),
      );
    }

    rows = h.extended(
      rows,
      uiLib.group("Saved logs", [
        switch_("save", "Save Messages", config.save, "Whether to save the deleted and edited messages."),
        uiLib.row([
          uiLib.setting(
            "Message Limit",
            "Maximum number of messages to save. Older messages are deleted when the limit is reached. 0 means there is no limit",
            number("keep", config.keep, 0, configLib.MOST_KEPT, 10),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Time Based Cleanup Minutes",
            "Automatically remove logged messages older than this many minutes. Set to 0 to disable time-based cleanup.",
            number("minutes", config.minutes, 0, 5_256_000, 60),
          ),
        ]),
        uiLib.row([
          uiLib.enabled(
            uiLib.switch_(
              "preserve_current",
              "Preserve Current Channel",
              "When enabled, messages in your currently selected channel are not affected by time-based cleanup.",
              config.preserve_current,
            ),
            config.minutes > 0,
          ),
        ]),
        switch_(
          "clear_on_start",
          "Clear Logs On Restart",
          config.clear_on_start,
          "Clear logs when Yapfast restarts.",
        ),
        uiLib.row([
          uiLib.setting(
            "Attachment Size Limit In Kilobytes",
            "Maximum size of an attachment in kilobytes to save. Attachments larger than this size will not be saved.",
            number("file_kb", config.file_kb, 16, 700, 16),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Attachment Storage Limit In Kilobytes",
            "All saved attachments together. The oldest go first past this.",
            number("files_total_kb", config.files_total_kb, 256, 15360, 256),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Attachment File Extensions",
            "Comma separated list of file extensions to save. Attachments with file extensions not in this list will not be saved. Empty saves every kind.",
            uiLib.input("extensions", "png,jpg,gif", config.extensions),
          ),
        ]),
        switch_("newest_first", "Sort Newest", config.newest_first, "Sort logs by newest."),
        switch_(
          "where_from",
          "Show Where Message Is From",
          config.where_from,
          "Show message channel/author name and server name",
        ),
        uiLib.row([
          uiLib.setting(
            "Messages To Display At Once In Logs",
            "Number of messages to display at once in logs & number of messages to load when loading more messages in logs.",
            number("page_size", config.page_size, 1, 1000, 5),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Export Format",
            "The file Export logs writes. Import logs reads a JSON one.",
            uiLib.segmented(
              "export_as",
              ["Text", "JSON"],
              (() => {
                if (h.equal(config.export, "json")) {
                  return "JSON";
                } else {
                  return "Text";
                }
              })(),
            ),
          ),
        ]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Deleted look", [
        switch_(
          "strike",
          "Strikethrough Deleted",
          config.look.strike,
          "Draw deleted messages struck through",
        ),
        switch_("faded", "Fade Deleted", config.look.faded, "Draw deleted messages faded"),
        switch_("tag", "Deleted Tag", config.look.tag, "Mark deleted messages with a deleted tag"),
        uiLib.row([
          uiLib.setting(
            "Edits Shown",
            "How many earlier versions an edited message shows",
            number("max_edits", config.max_edits, 1, 50, 1),
          ),
        ]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Notifications", [
        switch_(
          "ghost_pings",
          "Ghost Ping Notifications",
          config.ghost_pings,
          "Notify you when a message that mentioned you is deleted",
        ),
        switch_(
          "toast_deletes",
          "Toast On Delete",
          config.toast_deletes,
          "Show a toast for each deleted message",
        ),
        switch_("toast_edits", "Toast On Edit", config.toast_edits, "Show a toast for each edited message"),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.end_buttons([
        uiLib.secondary("export", "Export logs"),
        uiLib.secondary("import", "Import logs"),
        uiLib.secondary("clear", "Clear logs"),
        uiLib.primary("open", "Open logs"),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $page_input(id, value) {
    let radios = [
      ["show_edits", ["Inline", "A line under it", "A card", "Only in the menu"]],
      ["export_as", ["Text", "JSON"]],
    ];
    {
      let value106;
      let name;
      let index;
      let value107;
      let options;
      let value109;
      let option;
      if (
        ((value106 = h.rsplit_once(id, ".")), value106 != null) &&
        ((name = value106[0]), true) &&
        ((index = value106[1]), true) &&
        ((value107 = h.find(h.iter(radios), (arg108) => {
          let n = arg108[0];
          return h.equal(n, name);
        })),
        value107 != null) &&
        ((options = value107[1]), true) &&
        ((value109 = h.and_then(h.ok(h.parse(index)), (i) => h.get(options, i))), value109 != null) &&
        ((option = value109), true)
      ) {
        let option110 = option;
        return this.$page_input(name, option110);
      }
    }
    let on = h.equal(value, "true");
    let number = h.map(h.ok(h.decimal(value.trim())), (n) => h.integer(Math.max(Math.round(n), 0.0)));
    {
      const value111 = id;
      if (value111 === "deletes") {
        this.$change((c) => (c.deletes = on));
      } else if (value111 === "edits") {
        this.$change((c) => (c.edits = on));
      } else if (value111 === "bots") {
        this.$change((c) => (c.bots = on));
      } else if (value111 === "own") {
        this.$change((c) => (c.own = on));
      } else if (value111 === "#opened") {
        this.servers_asked = false;
        this.$ask_blocked();
      } else if (value111 === "own_edits") {
        this.$change((c) => (c.own_edits = on));
      } else if (value111 === "save") {
        this.$change((c) => (c.save = on));
      } else if (value111 === "webhooks") {
        this.$change((c) => (c.webhooks = on));
      } else if (value111 === "blocked") {
        this.$change((c) => (c.blocked = on));
        this.$ask_blocked();
      } else if (value111 === "muted_servers") {
        this.$change((c) => (c.muted_servers = on));
      } else if (value111 === "muted_channels") {
        this.$change((c) => (c.muted_channels = on));
      } else if (value111 === "current") {
        this.$change((c) => (c.current = on));
      } else if (value111 === "preserve_current") {
        this.$change((c) => (c.preserve_current = on));
      } else if (value111 === "clear_on_start") {
        this.$change((c) => (c.clear_on_start = on));
      } else if (value111 === "toast_edits") {
        this.$change((c) => (c.toast_edits = on));
      } else if (value111 === "where_from") {
        this.$change((c) => (c.where_from = on));
      } else if (value111 === "extensions") {
        let typed = h.joinText(h.chars(value).take(400));
        this.$change((c) => (c.extensions = typed));
        return;
      } else if (value111 === "nsfw") {
        this.$change((c) => (c.nsfw = on));
      } else if (value111 === "ghost_pings") {
        this.$change((c) => (c.ghost_pings = on));
      } else if (value111 === "toast_deletes") {
        this.$change((c) => (c.toast_deletes = on));
      } else if (value111 === "collapse") {
        this.$change((c) => (c.collapse = on));
        indexLib.redecorate();
      } else if (value111 === "always_dms") {
        this.$change((c) => (c.scope.always_dms = on));
      } else if (value111 === "attachments") {
        this.$change((c) => (c.attachments = on));
      } else if (value111 === "newest_first") {
        this.$change((c) => (c.newest_first = on));
      } else if (
        value111 === "red_text" ||
        value111 === "red_ground" ||
        value111 === "strike" ||
        value111 === "faded" ||
        value111 === "tag"
      ) {
        this.$change((c) => {
          const value112 = id;
          if (value112 === "red_text") {
            return (c.look.red_text = on);
          } else if (value112 === "red_ground") {
            return (c.look.red_ground = on);
          } else if (value112 === "strike") {
            return (c.look.strike = on);
          } else if (value112 === "faded") {
            return (c.look.faded = on);
          } else {
            return (c.look.tag = on);
          }
        });
        this.$apply_look();
      } else if (value111 === "mode") {
        this.$change((c) => (c.scope.allow = h.starts_with(value, "Only")));
      } else if (value111 === "delete_style") {
        let overlay = h.equal(value, "Red overlay");
        this.$change((c) => {
          c.look.red_text = !overlay;
          c.look.red_ground = overlay;
        });
        this.$apply_look();
      } else if (value111 === "mode.block") {
        this.$change((c) => (c.scope.allow = false));
      } else if (value111 === "mode.allow") {
        this.$change((c) => (c.scope.allow = true));
      } else if (value111 === "show_edits") {
        let mode113;
        {
          const value114 = value;
          if (value114 === "Inline") {
            mode113 = "inline";
          } else if (value114 === "A card") {
            mode113 = "card";
          } else if (value114 === "Only in the menu") {
            mode113 = "menu";
          } else {
            mode113 = "line";
          }
        }
        this.$change((c) => (c.show_edits = mode113));
        indexLib.redecorate();
      } else if (value111 === "export_as") {
        this.$change(
          (c) =>
            (c.export = (() => {
              if (h.equal(value, "JSON")) {
                return "json";
              } else {
                return "text";
              }
            })()),
        );
      } else if (
        value111 === "max_edits" ||
        value111 === "file_kb" ||
        value111 === "files_total_kb" ||
        value111 === "keep" ||
        value111 === "minutes" ||
        value111 === "page_size"
      ) {
        let value115 = number;
        if (!(value115 != null)) {
          return;
        }
        let number116 = value115;
        this.$change((c) => {
          const value117 = id;
          if (value117 === "max_edits") {
            return (c.max_edits = h.clamp(number116, 1, 50));
          } else if (value117 === "file_kb") {
            return (c.file_kb = h.clamp(number116, 16, 700));
          } else if (value117 === "files_total_kb") {
            return (c.files_total_kb = h.clamp(number116, 256, 15360));
          } else if (value117 === "keep") {
            return (c.keep = Math.min(number116, configLib.MOST_KEPT));
          } else if (value117 === "page_size") {
            return (c.page_size = h.clamp(number116, 1, 1000));
          } else {
            return (c.minutes = Math.min(number116, 5_256_000));
          }
        });
      } else if (value111 === "import") {
        {
          const value118 = this.host.ask(
            "files.open",
            { title: "Import logs", extensions: ["json"] },
            "import.opened",
          );
          if (value118 != null) {
            let answer = value118;
            this.$import_reply("import.opened", answer);
          } else if (value118 == null) {
          }
        }
        return;
      } else if (value111 === "open") {
        this.$open_log("");
        return;
      } else if (value111 === "export") {
        this.$export();
        return;
      } else if (value111 === "clear") {
        this.$confirm_clear("page");
        return;
      } else {
        {
          let list = h.strip_prefix(id, "pick.");
          if (list != null) {
            h.insert(this.choosing, list, value);
            return;
          }
        }
        {
          let list = h.strip_prefix(id, "add.");
          if (list != null) {
            let value121 = h.clone(h.get(this.candidates, list));
            if (!(value121 != null)) {
              return;
            }
            let candidates = value121;
            let label = h.otherwise(h.clone(h.get(this.choosing, list)), () =>
              h.map(h.first(candidates), (arg122) => {
                let label = arg122[0];
                return h.clone(label);
              }),
            );
            {
              let value123;
              let entry;
              if (
                ((value123 = h.find(h.iter(candidates), (arg124) => {
                  let l = arg124[0];
                  return h.equal(l, label);
                })),
                value123 != null) &&
                ((entry = value123[1]), true)
              ) {
                this.$scope_edit(list, entry, true);
              }
            }
          } else {
            let rest = h.strip_prefix(id, "remove.");
            if (rest != null) {
              let value126 = h.split_once(rest, ".");
              if (!(value126 != null)) {
                return;
              }
              let list = value126[0];
              let index = value126[1];
              let value127 = h.parse(index);
              if (!!h.failed(value127)) {
                return;
              }
              let index128 = value127;
              let list129 = list;
              this.$change((c) => {
                let value130;
                let items;
                if (
                  ((value130 = c.scope.$list_mut(list129)), value130 != null) &&
                  ((items = value130), true) &&
                  index128 < h.len(items)
                ) {
                  h.remove(items, index128);
                }
              });
            } else {
              return;
            }
          }
        }
      }
    }
    this.$draw_page();
  }
  $decorate(request) {
    try {
      if (h.any(h.iter(this.$gone()), (g) => g.cleared && h.equal(g.id, request.message))) {
        return { hide: true };
      }

      let config = h.clone(this.$config());
      if (config.collapse && !h.contains(this.opened, request.message)) {
        let log = hostLib.get(this.host, "log") ?? [];
        {
          let value131;
          let entry;
          if (
            ((value131 = h.find(
              h.rev(h.iter(log)),
              (entry) => h.equal(entry.kind, "deleted") && h.equal(entry.message, request.message),
            )),
            value131 != null) &&
            ((entry = value131), true)
          ) {
            let tree = uiLib.tree([
              uiLib.row([
                uiLib.muted(`A deleted message from ${entry.said.name}`),
                uiLib.link("show-deleted", "Show"),
              ]),
            ]);
            return { hide: true, tree: tree };
          }
        }
      }

      if (h.equal(config.show_edits, "menu")) {
        return undefined;
      }

      let versions = this.$versions(request.message);
      let shown = h.collect(h.rev(h.iter(versions)).take(h.integer(Math.max(config.max_edits, 1))));
      let last = h.requireValue(h.first(shown));
      {
        const value132 = h.as_str(config.show_edits);
        if (value132 === "card") {
          let rows = h.chain(
            h.iter_once(uiLib.row([uiLib.caption("Earlier versions")])),
            h.map(h.iter(shown), (body) => uiLib.row([uiLib.text(plain_words(body))])),
          );
          return indexLib.Decoration.card(uiLib.tree(rows)).$into_answer();
        } else if (value132 === "inline") {
          let chain = h.collect(h.map(h.rev(h.iter(shown)), (body) => `${plain_words(body)} (edited)`));
          return indexLib.Decoration.annotation(chain.join("\n"), "muted").$into_answer();
        } else {
          return indexLib.Decoration.annotation(
            `Before the edit: ${plain_words(last)}`,
            "muted",
          ).$into_answer();
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    if (this.$config().clear_on_start) {
      this.$clear_all();
    }

    this.$apply_look();
    this.$ask_blocked();
    this.$draw_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item133 of h.items(answers.replies)) {
      let tag = item133[0];
      let answer = item133[1];
      {
        const value134 = h.as_str(tag);
        if (value134 === "servers") {
          redraw |= this.$servers_answered(answer);
        } else if (value134 === "blocked") {
          this.$blocked_answered(answer);
        } else if (value134 === "import.opened" || value134 === "import.read") {
          this.$import_reply(tag, answer);
        } else {
        }
      }
    }
    if (redraw) {
      this.$draw_page();
    }
  }
  $event(_ctx, event) {
    let own = event.own;
    {
      let value135;
      let server;
      let name;
      if (
        h.equal(h.to_string(event.kind), "server_join") &&
        ((value135 = [h.as_str(event.payload?.["server"]), h.as_str(event.payload?.["name"])]),
        value135[0] != null && value135[1] != null) &&
        ((server = value135[0]), true) &&
        ((name = value135[1]), true)
      ) {
        h.insert(this.server_names, server, name);
      }
    }
    {
      const value136 = event;
      if (value136?.kind === "message_create") {
        let value137;
        let message;
        if (((value137 = h.message(event)), value137 != null) && ((message = value137), true)) {
          let said = Said.of(message);
          this.$remember(message.id, said);
        }
      } else if (value136?.kind === "message_update") {
        let value138 = h.message(event);
        if (!(value138 != null)) {
          return undefined;
        }
        let message = value138;
        let value139 = h.clone(h.get(this.seen, message.id));
        if (!(value139 != null)) {
          this.$remember(h.clone(message.id), Said.of(message));
          return undefined;
        }
        let before = value139;
        if (
          !message.edited ||
          h.equal(before.body, message.body) ||
          !this.$config().edits ||
          (own && this.$config().own_edits) ||
          this.$ignored(before, own)
        ) {
          return undefined;
        }

        if (this.$config().toast_edits) {
          uiLib.toast(`${before.name} edited: ${uiLib.clip(readable(message.body, this.names), 120)}`);
        }

        let edits = hostLib.get(this.host, "edits") ?? Object.create(null);
        h.append(h.entry(edits, h.clone(message.id)).$or_default(), h.clone(before.body));
        while (h.len(edits) > EDITED) {
          let first = h.clone(h.keys(edits).next());
          {
            let first141 = first;
            if (first141 != null) {
              h.remove(edits, first141);
            }
          }
        }

        hostLib.put(this.host, "edits", edits);
        this.$log(
          Object.assign(new Entry(), {
            kind: "edited",
            message: h.clone(message.id),
            said: h.clone(before),
            now: h.clone(message.body),
            when: event.at,
            kept: [],
            ghost: false,
          }),
        );
        h.insert(this.seen, h.clone(message.id), Object.assign(before, { body: message.body }));
      } else if (value136?.kind === "message_delete") {
        let id = h.as_str(event.payload?.["id"]) ?? "";
        let room = event.room ?? "";
        this.$note_gone(id, room);
        let given = h.map(h.ok(h.clone(event.payload?.["message"])), (message) => Said.of(message));
        let value142 = h.otherwise(given, () => h.clone(h.get(this.seen, id)));
        if (!(value142 != null)) {
          return undefined;
        }
        let said = value142;
        let own143 = own || said.own;
        let config = h.clone(this.$config());
        if (config.ghost_pings && said.mentions_me && !own143) {
          hostLib.post("notify.send", {
            text: `Ghost ping: ${said.name} deleted a message that mentioned you: ${uiLib.clip(readable(said.body, this.names), 200)}`,
          });
        }

        if (!config.deletes || this.$ignored(said, own143)) {
          return undefined;
        }

        if (config.toast_deletes) {
          uiLib.toast(`${said.name} deleted: ${uiLib.clip(readable(said.body, this.names), 120)}`);
        }

        let kept = this.$keep_files(id, said);
        let ghost = said.mentions_me && !own143;
        this.$log(
          Object.assign(new Entry(), {
            kind: "deleted",
            message: id,
            said: said,
            now: "",
            when: event.at,
            kept: kept,
            ghost: ghost,
          }),
        );
      } else {
      }
    }
    return undefined;
  }
  $command(_ctx, command) {
    if (h.equal(command.name, "logger-clear")) {
      this.$clear_all();
      return { notice: { text: "Cleared the message log" } };
    }

    this.$config();
    this.$open_log(command.options["search"] ?? "");
    return "none";
  }
  $input(_ctx, input) {
    const value144 = input;
    if (
      value144?.kind === "dismissed" &&
      (() => {
        let slot = value144.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value144.slot;
      this.confirming = undefined;
    } else if (
      value144?.kind === "menu" &&
      (() => {
        let action = value144.action;
        let target = value144.target;
        return h.equal(action, "history");
      })()
    ) {
      let action = value144.action;
      let target = value144.target;
      {
        let versions = this.$versions(target);
        {
          let now = h.get(this.seen, target);
          if (now != null) {
            versions = h.append(versions, h.clone(now.body));
          }
        }
        let last = h.len(versions);
        let first = h.saturating_sub(last, 8);
        let panes = h.collect(
          h.map(h.skip(h.enumerate(h.iter(versions)), first), (arg146) => {
            let index = arg146[0];
            let body = arg146[1];
            let label147;
            if (h.equal(index + 1, last) && h.contains_key(this.seen, target)) {
              label147 = "Current";
            } else {
              label147 = `Version ${index + 1}`;
            }

            return { label: label147, rows: [uiLib.row([uiLib.text(plain_words(body))])] };
          }),
        );
        let rows = [uiLib.row([uiLib.title("Message edit history")])];
        if (h.len(panes) < 2) {
          rows = h.append(rows, uiLib.row([uiLib.muted("No earlier versions of this message were logged.")]));
          rows = h.extended(
            rows,
            h.map(h.iter(versions), (body) => uiLib.row([uiLib.text(plain_words(body))])),
          );
        } else {
          rows = h.append(rows, uiLib.row([{ kind: "tabs", id: "versions", tabs: panes }]));
        }

        uiLib.dialog(uiLib.tree(rows));
      }
    } else if (
      value144?.kind === "menu" &&
      (() => {
        let action = value144.action;
        let target = value144.target;
        return h.equal(action, "clear-history");
      })()
    ) {
      let action = value144.action;
      let target = value144.target;
      this.$clear_message(target);
    } else if (
      value144?.kind === "menu" &&
      (() => {
        let action = value144.action;
        let target = value144.target;
        return h.equal(action, "clear-log");
      })()
    ) {
      let action = value144.action;
      let target = value144.target;
      this.$clear_room(target);
    } else if (
      value144?.kind === "menu" &&
      (() => {
        let action = value144.action;
        return h.equal(action, "open-logs");
      })()
    ) {
      let action = value144.action;

      this.$config();
      this.$open_log("");
    } else if (value144?.kind === "menu") {
      let action = value144.action;
      let target = value144.target;
      this.$menu_scope(action, target);
    } else if (
      value144?.kind === "widget" &&
      (() => {
        let slot = value144.slot;
        let id = value144.id;
        let value = value144.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value144.slot;
      let id = value144.id;
      let value = value144.value;
      this.$page_input(id, value);
    } else if (
      value144?.kind === "widget" &&
      (() => {
        let slot = value144.slot;
        let id = value144.id;
        let subject = value144.subject;
        return h.equal(slot, "message") && h.equal(id, "show-deleted");
      })()
    ) {
      let slot = value144.slot;
      let id = value144.id;
      let subject = value144.subject;

      h.insert(this.opened, subject);
      indexLib.redecorate();
    } else if (
      value144?.kind === "widget" &&
      (() => {
        let slot = value144.slot;
        let id = value144.id;
        let value = value144.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value144.slot;
      let id = value144.id;
      let value = value144.value;

      {
        const value148 = h.as_str(id);
        if (value148 === "export") {
          return this.$export();
        } else if (value148 === "filter") {
          this.filter = value;
          return this.$draw_log();
        } else if (value148 === "more") {
          this.shown += this.$page_size();
          return this.$draw_log();
        } else if (value148 === "sort") {
          this.$change((c) => (c.newest_first = !c.newest_first));
          return this.$draw_log();
        } else if (value148 === "clear.visible") {
          return this.$confirm_clear("visible");
        } else if (value148 === "clear.all") {
          return this.$confirm_clear("all");
        } else if (value148 === "clear.confirm") {
          return this.$clear_confirmed();
        } else if (value148 === "clear.cancel") {
          if (
            h.equal(
              h.take(this.confirming, (v) => (this.confirming = undefined)),
              "page",
            )
          ) {
            uiLib.clear_slot("dialog");
          } else {
            this.$draw_log();
          }

          return;
        } else {
        }
      }
      {
        let rest = h.strip_prefix(id, "save.");
        if (rest != null) {
          let log = hostLib.get(this.host, "log") ?? [];
          let parts = h.split(rest, ".");
          let value150 = [
            h.and_then(parts.next(), (n) => h.ok(h.parse(n))),
            h.and_then(parts.next(), (n) => h.ok(h.parse(n))),
          ];
          if (!(value150[0] != null && value150[1] != null)) {
            return;
          }
          let index = value150[0];
          let number = value150[1];
          let value151 = h.clone(h.and_then(h.get(log, index), (entry) => h.get(entry.kept, number)));
          if (!(value151 != null && value151 != null)) {
            return;
          }
          let key = value151;
          {
            let file = hostLib.get(this.host, key);
            if (file != null) {
              hostLib.post("files.save", { name: file?.["name"], bytes_base64: file?.["bytes_base64"] });
            }
          }
        }
      }
    } else {
    }
  }
}
const plugin = new Logger();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
