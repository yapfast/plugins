import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, post, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";

export const ACTION = "ghosts";
export const KEY = "ghosts";
export const EXPIRE = "expire";
export const DM_PREFIX = "discord:@me:";
export const MOST = 200;

/** "Ada", "Ada, Bo", "6 Ghosted Users": the original's tooltip. */
export function tooltip(names: string[]) {
  const lenResult = names.length;
  if (lenResult === 0) return "No Ghosted Users";
  if (lenResult >= 1 && lenResult <= 5) return names.join(", ");
  const n = lenResult;
  return `${n} Ghosted Users`;
}

/** "5 min ago", "3 hours ago", "2 days ago". */
export function ago(now: number, at: number) {
  const minutes = Math.trunc(h.saturating_sub(now, at) / 60_000);
  const result = (() => {
    if (minutes >= 0 && minutes <= 59) return [Math.max(minutes, 1), "min"];
    if (minutes >= 60 && minutes <= 1439) return [Math.trunc(minutes / 60), "hour"];
    return [Math.trunc(minutes / 1440), "day"];
  })();
  const [n, unit] = result;
  const plural = unit === "min" || n === 1 ? "" : "s";
  return `${n} ${unit}${plural} ago`;
}

/** Whether the DM is a group chat (`rooms.get`'s `group`). */
export function isGroup(room: string) {
  return h.is_some_and(h.ok(h.discord_room(room)), (view) => view.group);
}

export function channel(room: string) {
  return h.rsplit(room, ":").next() ?? room;
}

export class Ghost {
  room = "";
  person = "";
  name = "";
  avatar = "";

  /** The message's own id, so an edit can change the question mark. */
  message = "";
  at = 0;
  question = false;
}

export class Ghosted {
  host = new Host();
  ghosts: Ghost[] = [];
  loaded = false;

  /** What the button last said, so an unchanged state sends nothing. */
  shown: Json | undefined = undefined;

  /** The DM rows badged now (`ui.mark_row`), to take back the ones no longer waiting. */
  badged: string[] = [];

  load() {
    if (!this.loaded) {
      this.ghosts = getStored(this.host, KEY) ?? [];
      this.loaded = true;
    }
  }

  save() {
    putStored(this.host, KEY, this.ghosts);
  }

  withLimit() {
    return h.parse(this.host.string("max_inactive")) ?? 0;
  }

  exempt(person: string) {
    const settingResult = this.host.setting("exempt_people");
    if (settingResult != null && Array.isArray(settingResult)) {
      const list = settingResult;
      return h.any(h.filter_map(h.iter(list), h.as_str), (one) => h.equal(one, person));
    } else if (settingResult != null && typeof settingResult === "string") {
      const one = settingResult;
      return one === person;
    } else {
      return false;
    }
  }

  /** Drops the ghosts too old to count; true when some went. */
  expire(now: number) {
    const limit = this.withLimit();
    if (limit === 0 || now === 0) return false;
    const before = this.ghosts.length;
    h.retain(this.ghosts, (ghost) => h.saturating_sub(now, ghost.at) <= limit);
    return !h.equal(this.ghosts.length, before);
  }

  mark() {
    if (this.ghosts.length === 0 || !this.host.boolean("show_indicator"))
      return railLib.PlaceMark.rail_item(ACTION).withHidden(true);
    let mark = railLib.PlaceMark.rail_item(ACTION)
      .withIcon(this.host.string("icon"))
      .withUnread(this.host.boolean("question_dot") && this.ghosts.some((g) => g.question));
    if (this.host.boolean("badge") && this.ghosts.length !== 0) {
      mark = mark.badge(MemberBadge.create(h.to_string(this.ghosts.length), "accent"));
    }
    const names = this.ghosts.map((g) => g.name);
    const words =
      this.host.boolean("tooltip_names") || names.length === 0
        ? tooltip(names)
        : `${names.length} Ghosted Users`;
    return mark.withTooltip(uiLib.clip(words, 190));
  }

  draw() {
    const mark = this.mark();
    const now = h.clone(mark.request().payload);
    if (h.equal(this.shown, now)) return;
    mark.send();
    this.shown = now;
  }

  /** A hidden-eye badge on each waiting DM's row (host-r19: `ui.mark_row` reaches DM rows), and back off the rest. */
  markRows() {
    const wanted = this.host.boolean("dm_marks")
      ? this.ghosts.map((ghost) => [ghost.room, ghost.question])
      : [];
    for (const item of h.items(h.take(this.badged, (next) => (this.badged = next)))) {
      const room = item;
      if (
        !wanted.some((nextItem) => {
          const nextWanted = nextItem[0];
          return h.equal(nextWanted, room);
        })
      ) {
        rowsLib.clear(room).done();
      }
    }
    for (const item of wanted) {
      const [room, question] = item;
      const tone = question ? "accent" : "muted";
      if (
        rowsLib.RowMark.room(room)
          .badge(MemberBadge.create("", tone).withIcon("eye-off"))
          .withTooltip(question ? "Waiting on you, and it asks something" : "Waiting on you")
          .send()
      ) {
        this.badged.push(h.clone(room));
      }
    }
  }

  /** Something changed: save, redraw, and keep the age timer going. */
  changed() {
    this.save();
    this.draw();
    this.markRows();
    this.arm();
  }

  arm() {
    if (this.withLimit() > 0 && this.ghosts.length !== 0) {
      h.timers_after(60_000, EXPIRE);
    }
  }

  remove(room: string) {
    const before = this.ghosts.length;
    h.retain(this.ghosts, (ghost) => ghost.room !== room);
    return !h.equal(this.ghosts.length, before);
  }

  withMessage(event: Event, edited: boolean) {
    const filterResult = h.filter(event.room, (room) => h.starts_with(room, DM_PREFIX));
    if (filterResult == null) return;
    const room = filterResult;
    const messageResult = h.message(event);
    if (messageResult == null) return;
    const message = messageResult;
    this.load();
    const group = !edited && this.host.boolean("exclude_groups") && isGroup(room);
    if (edited) {
      const question = h.contains(message.body, "?");
      const findResult = this.ghosts.find(
        (g) => g.room === room && g.message === message.id && g.question !== question,
      );
      if (findResult != null) {
        const ghost = findResult;
        ghost.question = question;
        this.changed();
      }
      return;
    }
    let gone;
    if (event.own || message.author.own) {
      gone = this.remove(room);
    } else if (
      group ||
      (this.host.boolean("ignore_bots") && message.author.bot) ||
      this.exempt(message.author.id)
    ) {
      gone = this.remove(room);
    } else {
      const ghost = Object.assign(new Ghost(), {
        room,
        person: h.clone(message.author.id),
        name: h.otherwise(
          h.filter(h.clone(message.author.display_name), (n) => !h.is_empty(n)),
          () => h.clone(message.author.name),
        ),
        avatar: h.clone(message.author.avatar) ?? "",
        message: h.clone(message.id),
        at: message.at > 0 ? message.at : event.at,
        question: h.contains(message.body, "?"),
      });
      this.remove(room);
      this.ghosts.push(ghost);
      if (this.ghosts.length > MOST) {
        h.remove(this.ghosts, 0);
      }
      gone = true;
    }
    if (gone) {
      const now = event.at;
      this.expire(now);
      this.changed();
    }
  }

  list() {
    const now = appNowMs();
    if (this.expire(now)) {
      this.changed();
    }
    let rows = [uiLib.row([uiLib.title(`Ghosted Users (${this.ghosts.length})`)])];
    if (this.ghosts.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state("smile", "No ghosts here!", "Every DM you have heard from has your answer."),
        ]),
      );
      rows.push(uiLib.dialog_buttons(undefined, ["close", "Close"], "primary"));
    } else {
      for (const item of this.ghosts) {
        const ghost = item;
        const id = channel(ghost.room);
        const sub = ghost.question ? `Asked something, ${ago(now, ghost.at)}` : ago(now, ghost.at);
        rows.push(
          uiLib.row([
            uiLib.list_row(ghost.avatar, ghost.name, sub, true, [
              uiLib.button(`open.${id}`, "Open"),
              uiLib.ghost(`clear.${id}`, "Clear"),
            ]),
          ]),
        );
      }
      rows.push(uiLib.dialog_buttons(["close", "Close"], ["clear_all", "Clear all"], "primary"));
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  roomOf(id: string) {
    return h.map(
      this.ghosts.find((g) => h.equal(channel(g.room), id)),
      (g) => h.clone(g.room),
    );
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.load();
    if (this.expire(appNowMs())) {
      this.save();
    }
    this.draw();
    this.arm();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.load();
      this.expire(appNowMs());
      this.shown = undefined;
      this.draw();
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "message_create") {
      this.withMessage(event, false);
    } else if (kind === "message_update") {
      this.withMessage(event, true);
    }
  }

  handleTimer(tag: string) {
    if (tag === EXPIRE) {
      this.load();
      if (this.expire(appNowMs())) {
        this.save();
        this.draw();
      }
      this.arm();
    }
  }

  handleInput(input: Input) {
    this.load();
    if (input.kind === "menu" && input.action === ACTION) {
      this.list();
    } else if (input.kind === "menu" && input.action === "unghost") {
      const target = input.target;
      if (this.remove(target)) {
        this.changed();
        uiLib.toast_icon("Unghosted", "eye");
      } else {
        uiLib.toast_icon("Nobody is waiting on this conversation", "smile");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "close") {
        uiLib.clear_slot("dialog");
      } else if (id === "clear_all") {
        this.ghosts = h.clear(this.ghosts);
        this.changed();
        this.list();
      } else {
        const nextChannel = h.strip_prefix(id, "clear.");
        if (nextChannel != null) {
          const room = this.roomOf(nextChannel);
          if (room != null) {
            this.remove(room);
            this.changed();
          }
          this.list();
        } else {
          const channel25 = h.strip_prefix(id, "open.");
          let entry;
          let room;
          if (channel25 != null) {
            if (((entry = this.roomOf(channel25)), entry != null) && ((room = entry), true)) {
              uiLib.clear_slot("dialog");
              post("discord.open_room", {
                room,
              });
            }
          }
        }
      }
    }
  }
}

const plugin = new Ghosted();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
