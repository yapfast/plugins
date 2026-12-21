import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";
export const ACTION = "ghosts";
export const KEY = "ghosts";
export const EXPIRE = "expire";
export const DM_PREFIX = "discord:@me:";
export const MOST = 200;
export function tooltip(names) {
  const value1 = h.len(names);
  if (value1 === 0) {
    return "No Ghosted Users";
  } else if (value1 >= 1 && value1 <= 5) {
    return names.join(", ");
  } else {
    let n = value1;
    return `${n} Ghosted Users`;
  }
}
export function ago(now, at) {
  let minutes = Math.trunc(h.saturating_sub(now, at) / 60_000);
  let value3 = (() => {
    const value2 = minutes;
    if (value2 >= 0 && value2 <= 59) {
      return [Math.max(minutes, 1), "min"];
    } else if (value2 >= 60 && value2 <= 1439) {
      return [Math.trunc(minutes / 60), "hour"];
    } else {
      return [Math.trunc(minutes / 1440), "day"];
    }
  })();
  let n = value3[0];
  let unit = value3[1];
  let plural4;
  if (h.equal(unit, "min") || h.equal(n, 1)) {
    plural4 = "";
  } else {
    plural4 = "s";
  }

  return `${n} ${unit}${plural4} ago`;
}
export function is_group(room) {
  return h.is_some_and(h.ok(h.discord_room(room)), (view) => view.group);
}
export function channel(room) {
  return h.rsplit(room, ":").next() ?? room;
}
export class Ghost {
  room = "";
  person = "";
  name = "";
  avatar = "";
  message = "";
  at = 0;
  question = false;
}
export class Ghosted {
  host = new hostLib.Host();
  ghosts = [];
  loaded = false;
  shown = undefined;
  badged = [];
  $load() {
    if (!this.loaded) {
      this.ghosts = hostLib.get(this.host, KEY) ?? [];
      this.loaded = true;
    }
  }
  $save() {
    hostLib.put(this.host, KEY, this.ghosts);
  }
  $limit() {
    return h.parse(this.host.string("max_inactive")) ?? 0;
  }
  $exempt(person) {
    const value5 = this.host.setting("exempt_people");
    if (value5 != null && Array.isArray(value5)) {
      let list = value5;
      return h.any(h.filter_map(h.iter(list), h.as_str), (one) => h.equal(one, person));
    } else if (value5 != null && typeof value5 === "string") {
      let one = value5;
      return h.equal(one, person);
    } else {
      return false;
    }
  }
  $expire(now) {
    let limit = this.$limit();
    if (h.equal(limit, 0) || h.equal(now, 0)) {
      return false;
    }

    let before = h.len(this.ghosts);
    h.retain(this.ghosts, (ghost) => h.saturating_sub(now, ghost.at) <= limit);
    return !h.equal(h.len(this.ghosts), before);
  }
  $mark() {
    if (h.is_empty(this.ghosts) || !this.host.boolean("show_indicator")) {
      return railLib.PlaceMark.rail_item(ACTION).$hidden(true);
    }

    let mark = railLib.PlaceMark.rail_item(ACTION)
      .$icon(this.host.string("icon"))
      .$unread(this.host.boolean("question_dot") && h.any(h.iter(this.ghosts), (g) => g.question));
    if (this.host.boolean("badge") && !h.is_empty(this.ghosts)) {
      mark = mark.$badge(lookLib.MemberBadge.new_(h.to_string(h.len(this.ghosts)), "accent"));
    }

    let names = h.collect(h.map(h.iter(this.ghosts), (g) => h.as_str(g.name)));
    let words6;
    if (this.host.boolean("tooltip_names") || h.is_empty(names)) {
      words6 = tooltip(names);
    } else {
      words6 = `${h.len(names)} Ghosted Users`;
    }

    return mark.$tooltip(uiLib.clip(words6, 190));
  }
  $draw() {
    let mark = this.$mark();
    let now = h.clone(mark.$request().payload);
    if (h.equal(this.shown, now)) {
      return;
    }

    mark.$send();
    this.shown = now;
  }
  $mark_rows() {
    let wanted7;
    if (this.host.boolean("dm_marks")) {
      wanted7 = h.collect(h.map(h.iter(this.ghosts), (ghost) => [h.clone(ghost.room), ghost.question]));
    } else {
      wanted7 = [];
    }

    for (const item8 of h.items(h.take(this.badged, (next) => (this.badged = next)))) {
      let room = item8;
      if (
        !h.any(h.iter(wanted7), (arg9) => {
          let wanted10 = arg9[0];
          return h.equal(wanted10, room);
        })
      ) {
        rowsLib.clear(room).$done();
      }
    }
    for (const item11 of h.items(wanted7)) {
      let room = item11[0];
      let question = item11[1];
      let tone12;
      if (question) {
        tone12 = "accent";
      } else {
        tone12 = "muted";
      }

      if (
        rowsLib.RowMark.room(room)
          .$badge(lookLib.MemberBadge.new_("", tone12).$icon("eye-off"))
          .$tooltip(
            (() => {
              if (question) {
                return "Waiting on you, and it asks something";
              } else {
                return "Waiting on you";
              }
            })(),
          )
          .$send()
      ) {
        this.badged = h.append(this.badged, h.clone(room));
      }
    }
  }
  $changed() {
    this.$save();
    this.$draw();
    this.$mark_rows();
    this.$arm();
  }
  $arm() {
    if (this.$limit() > 0 && !h.is_empty(this.ghosts)) {
      h.timers_after(60_000, EXPIRE);
    }
  }
  $remove(room) {
    let before = h.len(this.ghosts);
    h.retain(this.ghosts, (ghost) => !h.equal(ghost.room, room));
    return !h.equal(h.len(this.ghosts), before);
  }
  $message(event, edited) {
    let value13 = h.map(
      h.filter(event.room, (room) => h.starts_with(room, DM_PREFIX)),
      h.to_owned,
    );
    if (!(value13 != null)) {
      return;
    }
    let room = value13;
    let value14 = h.message(event);
    if (!(value14 != null)) {
      return;
    }
    let message = value14;
    this.$load();
    let group = !edited && this.host.boolean("exclude_groups") && is_group(room);
    if (edited) {
      let question = h.contains(message.body, "?");
      {
        let value15;
        let ghost;
        if (
          ((value15 = h.find(
            h.iter(this.ghosts),
            (g) => h.equal(g.room, room) && h.equal(g.message, message.id) && !h.equal(g.question, question),
          )),
          value15 != null) &&
          ((ghost = value15), true)
        ) {
          ghost.question = question;
          this.$changed();
        }
      }
      return;
    }

    let gone16;
    if (event.own || message.author.own) {
      gone16 = this.$remove(room);
    } else {
      if (
        group ||
        (this.host.boolean("ignore_bots") && message.author.bot) ||
        this.$exempt(message.author.id)
      ) {
        gone16 = this.$remove(room);
      } else {
        let ghost = Object.assign(new Ghost(), {
          room: h.clone(room),
          person: h.clone(message.author.id),
          name: h.otherwise(
            h.filter(h.clone(message.author.display_name), (n) => !h.is_empty(n)),
            () => h.clone(message.author.name),
          ),
          avatar: h.clone(message.author.avatar) ?? "",
          message: h.clone(message.id),
          at: (() => {
            if (message.at > 0) {
              return message.at;
            } else {
              return event.at;
            }
          })(),
          question: h.contains(message.body, "?"),
        });
        this.$remove(room);
        this.ghosts = h.append(this.ghosts, ghost);
        if (h.len(this.ghosts) > MOST) {
          h.remove(this.ghosts, 0);
        }

        gone16 = true;
      }
    }

    if (gone16) {
      let now = event.at;
      this.$expire(now);
      this.$changed();
    }
  }
  $list() {
    let now = hostLib.now_ms();
    if (this.$expire(now)) {
      this.$changed();
    }

    let rows = [uiLib.row([uiLib.title(`Ghosted Users (${h.len(this.ghosts)})`)])];
    if (h.is_empty(this.ghosts)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state("smile", "No ghosts here!", "Every DM you have heard from has your answer."),
        ]),
      );
      rows = h.append(rows, uiLib.dialog_buttons(undefined, ["close", "Close"], "primary"));
    } else {
      for (const item17 of h.items(this.ghosts)) {
        let ghost = item17;
        let id = channel(ghost.room);
        let sub18;
        if (ghost.question) {
          sub18 = `Asked something, ${ago(now, ghost.at)}`;
        } else {
          sub18 = ago(now, ghost.at);
        }

        rows = h.append(
          rows,
          uiLib.row([
            uiLib.list_row(ghost.avatar, ghost.name, sub18, true, [
              uiLib.button(`open.${id}`, "Open"),
              uiLib.ghost(`clear.${id}`, "Clear"),
            ]),
          ]),
        );
      }
      rows = h.append(rows, uiLib.dialog_buttons(["close", "Close"], ["clear_all", "Clear all"], "primary"));
    }

    uiLib.dialog(uiLib.tree(rows));
  }
  $room_of(id) {
    return h.map(
      h.find(h.iter(this.ghosts), (g) => h.equal(channel(g.room), id)),
      (g) => h.clone(g.room),
    );
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$load();
    if (this.$expire(hostLib.now_ms())) {
      this.$save();
    }

    this.$draw();
    this.$arm();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$load();
      this.$expire(hostLib.now_ms());
      this.shown = undefined;
      this.$draw();
    }
  }
  $event(_ctx, event) {
    {
      const value19 = h.as_str(event.kind);
      if (value19 === "message_create") {
        this.$message(event, false);
      } else if (value19 === "message_update") {
        this.$message(event, true);
      } else {
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, EXPIRE)) {
      this.$load();
      if (this.$expire(hostLib.now_ms())) {
        this.$save();
        this.$draw();
      }

      this.$arm();
    }

    return undefined;
  }
  $input(_ctx, input) {
    this.$load();
    {
      const value20 = input;
      if (
        value20?.kind === "menu" &&
        (() => {
          let action = value20.action;
          return h.equal(action, ACTION);
        })()
      ) {
        let action = value20.action;
        this.$list();
      } else if (
        value20?.kind === "menu" &&
        (() => {
          let action = value20.action;
          let target = value20.target;
          return h.equal(action, "unghost");
        })()
      ) {
        let action = value20.action;
        let target = value20.target;

        if (this.$remove(target)) {
          this.$changed();
          uiLib.toast_icon("Unghosted", "eye");
        } else {
          uiLib.toast_icon("Nobody is waiting on this conversation", "smile");
        }
      } else if (
        value20?.kind === "widget" &&
        (() => {
          let slot = value20.slot;
          let id = value20.id;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value20.slot;
        let id = value20.id;

        if (h.equal(id, "close")) {
          uiLib.clear_slot("dialog");
        } else {
          if (h.equal(id, "clear_all")) {
            this.ghosts = h.clear(this.ghosts);
            this.$changed();
            this.$list();
          } else {
            let channel22 = h.strip_prefix(id, "clear.");
            if (channel22 != null) {
              {
                let room = this.$room_of(channel22);
                if (room != null) {
                  this.$remove(room);
                  this.$changed();
                }
              }
              this.$list();
            } else {
              let value24;
              let channel25;
              let value26;
              let room;
              if (
                ((value24 = h.strip_prefix(id, "open.")), value24 != null) &&
                ((channel25 = value24), true) &&
                ((value26 = this.$room_of(channel25)), value26 != null) &&
                ((room = value26), true)
              ) {
                uiLib.clear_slot("dialog");
                hostLib.post("discord.open_room", { room: room });
              }
            }
          }
        }
      } else {
      }
    }
  }
}
const plugin = new Ghosted();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
