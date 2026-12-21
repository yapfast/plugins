import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as rowsLib from "../../kit/rows";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const TYPES = [
  ["text", "Text", "Text", "accent"],
  ["voice", "Voice", "Voice", "success"],
  ["category", "Category", "Category", "muted"],
  ["announcement", "Announcement", "News", "warning"],
  ["announcement_thread", "Announcement Thread", "News Thread", "accent"],
  ["public_thread", "Public Thread", "Thread", "accent"],
  ["private_thread", "Private Thread", "Private Thread", "accent"],
  ["stage", "Stage", "Stage", "accent"],
  ["directory", "Directory", "Directory", "warning"],
  ["forum", "Forum", "Forum", "accent"],
  ["media", "Media", "Media", "accent"],
  ["nsfw", "NSFW", "NSFW", "danger"],
  ["locked", "Locked", "Locked", "muted"],
  ["rules", "Rules", "Rules", "accent"],
  ["unknown", "Unknown", "Unknown", "muted"],
];
export const TITLES = [
  ["locked", "This channel is locked."],
  ["nsfw", "This channel is marked as NSFW."],
  ["rules", "This channel is the server rules channel."],
];
export function sections() {
  let parts = [["Badges", ["one_badge", "follow_theme", "badge_look", "show_tooltip"]]];
  for (const item1 of h.items(TYPES)) {
    let key = item1[0];
    let name = item1[1];
    parts = h.append(parts, [`${name} badge`, [`show_${key}`, `label_${key}`, `colour_${key}`]]);
  }
  return parts;
}
export function kind_of(room) {
  let word = h.replace((h.as_str(room?.["kind"]) ?? "").trim().toLowerCase(), [" ", "-"], "_");
  let key2;
  {
    const value3 = h.as_str(word);
    if (value3 === "") {
      return h.is_some_and(h.as_array(room?.["voice"]), (people) => !h.is_empty(people))
        ? "voice"
        : undefined;
    } else if (value3 === "text" || value3 === "guild_text" || value3 === "channel" || value3 === "rules") {
      key2 = "text";
    } else if (value3 === "voice" || value3 === "guild_voice") {
      key2 = "voice";
    } else if (value3 === "category" || value3 === "guild_category") {
      key2 = "category";
    } else if (value3 === "announcement" || value3 === "news" || value3 === "guild_announcement") {
      key2 = "announcement";
    } else if (value3 === "announcement_thread" || value3 === "news_thread") {
      key2 = "announcement_thread";
    } else if (value3 === "thread" || value3 === "public_thread") {
      key2 = "public_thread";
    } else if (value3 === "private_thread") {
      key2 = "private_thread";
    } else if (value3 === "stage" || value3 === "stage_voice" || value3 === "guild_stage_voice") {
      key2 = "stage";
    } else if (value3 === "directory" || value3 === "guild_directory") {
      key2 = "directory";
    } else if (value3 === "forum" || value3 === "guild_forum") {
      key2 = "forum";
    } else if (value3 === "media" || value3 === "guild_media") {
      key2 = "media";
    } else {
      key2 = "unknown";
    }
  }
  return h.map(
    h.find(h.iter(TYPES), (arg5) => {
      let one = arg5[0];
      return h.equal(one, key2);
    }),
    (arg4) => {
      let one = arg4[0];
      return one;
    },
  );
}
export function plan(locked, nsfw, rules, kind, on, one) {
  let conditions = h.collect(
    h.map(
      h.filter(
        h.iter([
          ["locked", locked],
          ["nsfw", nsfw],
          ["rules", rules],
        ]),
        (arg7) => {
          let key = arg7[0];
          let holds = arg7[1];
          return holds && on(key);
        },
      ),
      (arg6) => {
        let key = arg6[0];
        return key;
      },
    ),
  );
  let typed = h.filter(kind, (key) => on(key));
  if (one) {
    return h.collect(h.iter(h.first(conditions) ?? typed));
  }

  let out = conditions;
  out = h.extended(out, typed);
  return out;
}
export function bare(id) {
  return h.rsplit(id, ":").next() ?? id;
}
export class ChannelBadges {
  host = new hostLib.Host();
  started = false;
  server = "";
  rules = undefined;
  rules_for = "";
  marked = [];
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    {
      let answer = this.host.ask("rooms.selected", {}, "selected");
      if (answer != null) {
        this.$reply("selected", answer);
      }
    }
    this.$refresh();
  }
  $page() {
    let parts = sections();
    let borrowed = h.collect(
      h.map(h.iter(parts), (arg9) => {
        let title = arg9[0];
        let keys = arg9[1];
        return [h.as_str(title), h.collect(h.map(h.iter(keys), h.as_str))];
      }),
    );
    let slices = h.collect(
      h.map(h.iter(borrowed), (arg10) => {
        let title = arg10[0];
        let keys = arg10[1];
        return [title, keys];
      }),
    );
    formLib.show(
      "Each channel's kind, NSFW, lock and the server's rules channel come from Yapfast; Category and Directory badges have no row to go on, and archived threads aren't listed.",
      slices,
    );
  }
  $on(key) {
    return this.host.boolean(`show_${key}`);
  }
  $badge(key) {
    try {
      let value12 = h.requireValue(
        h.find(h.iter(TYPES), (arg11) => {
          let one = arg11[0];
          return h.equal(one, key);
        }),
      );
      let default_ = value12[2];
      let tone = value12[3];
      let label = this.host.string(`label_${key}`);
      let words13;
      if (h.is_empty(label.trim())) {
        words13 = default_;
      } else {
        words13 = label.trim();
      }

      let badge = lookLib.MemberBadge.new_(words13, tone);
      {
        let value14;
        let colour;
        if (
          !this.host.boolean("follow_theme") &&
          ((value14 = uiLib.hex_colour(this.host.string(`colour_${key}`))), value14 != null) &&
          ((colour = value14), true)
        ) {
          badge = badge.$colour(colour);
        }
      }
      {
        let look = lookLib.BadgeLook.parse(this.host.string("badge_look"));
        if (look != null) {
          badge = badge.$look(look);
        }
      }
      return badge;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $read_rules() {
    if (h.is_empty(this.server) || h.equal(this.rules_for, this.server)) {
      return;
    }

    this.rules_for = h.clone(this.server);
    this.rules = undefined;
    let tag = `about:${this.server}`;
    {
      let answer = this.host.ask("servers.details", { server: this.server }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    let value17 = answer;
    if (!h.has(value17, "ok")) {
      return;
    }
    let value = value17.ok;
    {
      const value18 = tag;
      if (value18 === "selected") {
        this.server = h.and_then(h.as_str(value?.["server"]), textLib.discord_id) ?? "";
      } else if (value18 === "rooms") {
        let value19;
        let list;
        if (((value19 = value), Array.isArray(value19)) && ((list = value19), true)) {
          this.$apply(list);
        }
      } else if (true && (() => h.equal(h.strip_prefix(tag, "about:"), h.as_str(this.server)))()) {
        this.rules = h.map(h.as_str(value?.["rules_channel"]), (id) => bare(id));
        this.$rooms_again();
      } else {
      }
    }
  }
  $rooms_again() {
    let answer = this.host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      this.$reply("rooms", answer);
    }
  }
  $refresh() {
    this.$read_rules();
    this.$rooms_again();
  }
  $apply(rooms) {
    let one = this.host.boolean("one_badge");
    let tooltips = this.host.boolean("show_tooltip");
    let now = [];
    for (const item21 of h.items(rooms)) {
      let room = item21;
      let value22 = h.as_str(room?.["id"]);
      if (!(value22 != null)) {
        continue;
      }
      let id = value22;
      let here = h.equal(h.and_then(h.as_str(room?.["server"]), textLib.discord_id), h.as_str(this.server));
      if (!here || (h.as_bool(room?.["dm"]) ?? false) || (h.as_bool(room?.["category"]) ?? false)) {
        continue;
      }

      let locked = (h.as_bool(room?.["locked"]) ?? false) || (h.as_bool(room?.["archived"]) ?? false);
      let nsfw = h.as_bool(room?.["nsfw"]) ?? false;
      let rules = h.equal(this.rules, bare(id));
      let keys = plan(locked, nsfw, rules, kind_of(room), (key) => this.$on(key), one);
      if (h.is_empty(keys)) {
        continue;
      }

      let mark = rowsLib.RowMark.room(id);
      let lines = [];
      for (const item23 of h.items(keys)) {
        let key = item23;
        {
          let value24;
          let badge;
          if (((value24 = this.$badge(key)), value24 != null) && ((badge = value24), true)) {
            mark = mark.$badge(badge);
          }
        }
        let title = h.map_or_else(
          h.find(h.iter(TITLES), (arg26) => {
            let one27 = arg26[0];
            return h.equal(one27, key);
          }),
          () => this.host.string(`label_${key}`),
          (arg25) => {
            let words = arg25[1];
            return words;
          },
        );
        lines = h.append(lines, title);
      }
      if (tooltips) {
        mark = mark.$tooltip(lines.join("\n"));
      }

      mark.$send();
      h.insert(now, id);
    }
    for (const item28 of h.items(h.difference(this.marked, now))) {
      let gone = item28;
      rowsLib.clear(gone).$call();
    }
    this.marked = now;
  }
  $activate(_ctx, _activation) {
    this.$start();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    for (const item29 of h.items(answers.replies)) {
      let tag = item29[0];
      let answer = item29[1];
      this.$reply(tag, answer);
    }
    if (answers.touched()) {
      this.$refresh();
    }
  }
  $event(_ctx, event) {
    this.$start();
    if (
      (() => {
        const value30 = event;
        if (value30?.kind === "room_selected") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      let server = h.and_then(h.as_str(event.payload?.["server"]), textLib.discord_id) ?? "";
      if (!h.is_empty(server) && !h.equal(server, this.server)) {
        this.server = server;
      }

      this.$refresh();
    }

    return undefined;
  }
  $input(_ctx, input) {
    let value31;
    let slot;
    let id;
    if (
      ((value31 = input), value31?.kind === "widget") &&
      ((slot = value31.slot), true) &&
      ((id = value31.id), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "#opened")
    ) {
      this.$page();
    }
  }
}
const plugin = new ChannelBadges();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
