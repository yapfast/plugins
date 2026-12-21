import { register, type Answer, type Batch, type Event, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const REFRESH = "refresh";
export const PUMP = "pump";
export const ONLINE = "online";
export const VOICE = "voice";
export const PER_TICK = 5;
export const TICK_MS = 400;
export const SECTIONS = [
  ["Where it shows", ["tooltip", "menu_row", "rail_badge"]],
  [
    "What it counts",
    ["show_online", "show_total", "voice_activity", "tooltip_voice", "count_idle", "count_dnd"],
  ],
  ["Numbers", ["number_style", "refresh_seconds"]],
];

/** `12,345` (every locale the original's `Intl.NumberFormat` could pick shares the grouping the host's default English does) or `12.3K`. */
export function number(n: number, style: string) {
  if (style === "compact" && n >= 1000) {
    const result = (() => {
      if (n >= 1_000_000_000) return [n / 1e9, "B"] as const;
      if (n >= 1_000_000) return [n / 1e6, "M"] as const;
      return [n / 1e3, "K"] as const;
    })();
    const [value, unit] = result;
    const text = value < 10.0 ? `${h.format(value, ".1")}` : `${h.format(value, ".0")}`;
    return `${h.strip_suffix(text, ".0") ?? text}${unit}`;
  }
  const digits = h.to_string(n);
  let out = "";
  for (const item of h.items(h.enumerate(h.chars(digits)))) {
    const [i, c] = item;
    if (i > 0 && (digits.length - i) % 3 === 0) {
      out += ",";
    }
    out += c;
  }
  return out;
}

/** Whether a presence counts as online under the two switches. */
export function counts(presence: string, idle: boolean, dnd: boolean) {
  if (presence === "online") return true;
  if (presence === "idle") return idle;
  if (presence === "dnd") return dnd;
  return false;
}

export class MemberCount {
  host = new Host();
  started = false;
  servers: [string, string][] = [];
  asked_servers = false;
  totals: Record<string, number> = Object.create(null);

  /** Bare id -> how many of its member list were online when last read. */
  online: Record<string, number> = Object.create(null);

  /** Bare id -> people in its voice channels. */
  voice: Record<string, number> = Object.create(null);
  queue: string[] = [];
  asked: string[] = [];
  pumping = false;

  /** The server the dialog shows. */
  shown: string | undefined = undefined;

  /** What each tile was last given, so a same mark isn't sent twice. */
  marks: Record<string, Json> = Object.create(null);

  style() {
    return this.host.string("number_style");
  }

  fmt(n: number) {
    return number(n, this.style());
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.readServers();
    this.readOnline();
    this.readVoice();
    h.timers_after(Number(this.refresh()) * 1000, REFRESH);
  }

  refresh() {
    return Math.trunc(h.clamp(integerSetting(this.host, "refresh_seconds"), 15, 600));
  }

  /** Whether a total is wanted for the tiles. */
  wantsTotals() {
    return (
      (this.host.boolean("tooltip") && this.host.boolean("show_total")) ||
      this.host.string("rail_badge") === "total"
    );
  }

  readServers() {
    if (this.asked_servers) return;
    this.asked_servers = true;
    const answer = this.host.ask("servers.list", {}, "servers");
    if (answer != null) {
      this.handleReply("servers", answer);
    }
  }

  readDetails(id: string) {
    const tag = `about:${id}`;
    const answer = this.host.ask(
      "servers.details",
      {
        server: id,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  readOnline() {
    const answer = this.host.ask("people.members", {}, ONLINE);
    if (answer != null) {
      this.handleReply(ONLINE, answer);
    }
  }

  readVoice() {
    const answer = this.host.ask("rooms.list", {}, VOICE);
    if (answer != null) {
      this.handleReply(VOICE, answer);
    }
  }

  pumpOn() {
    if (!this.pumping && this.queue.length !== 0) {
      this.pumping = true;
      h.timers_after(0, PUMP);
    }
  }

  queueTotals() {
    if (!this.wantsTotals()) return;
    const ids = this.servers.map((item) => {
      const id = item[0];
      return id;
    });
    for (const item of h.items(ids)) {
      const id = item;
      if (!h.contains_key(this.totals, id) && h.insert(this.asked, h.clone(id))) {
        h.push_back(this.queue, id);
      }
    }
    this.pumpOn();
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (!h.has(answer, "ok")) return;
      const value = answer.ok;
      if (tag === "servers") {
        if (Array.isArray(value)) {
          const list = value;
          this.servers = h.collect(
            h.filter_map(h.iter(list), (one) => {
              try {
                const id = h.requireValue(h.and_then(h.as_str(h.get(one, "id")), discord_id));
                return [id, h.as_str(h.get(one, "name")) ?? ""];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          this.queueTotals();
          this.draw();
        }
      } else if (tag === ONLINE) {
        if (Array.isArray(value)) {
          const list = value;
          const entry = [this.host.boolean("count_idle"), this.host.boolean("count_dnd")] as const;
          const [idle, dnd] = entry;
          let server = undefined;
          let count = 0;
          for (const item of h.items(list)) {
            const one = item;
            const id = h.and_then(h.as_str(one?.server), discord_id);
            if (id != null) {
              server = id;
            }
            if (counts(h.as_str(one?.presence) ?? "offline", idle, dnd)) {
              count += 1;
            }
          }
          const nextServer = server;
          if (nextServer != null) {
            h.insert(this.online, nextServer, count);
            this.draw();
          }
        }
      } else if (tag === VOICE) {
        if (Array.isArray(value)) {
          const list = value;
          const now = Object.create(null);
          for (const room of h.items(list)) {
            const andThenResult = h.and_then(h.as_str(room?.server), discord_id);
            if (andThenResult != null) {
              const server = andThenResult;
              const here = h.integer(h.map_or(h.as_array(room?.voice), 0, h.len));
              h.increment(now, server, here);
            }
          }
          this.voice = now;
          this.draw();
        }
      } else {
        const id = h.strip_prefix(tag, "about:");
        if (id != null) {
          const count = h.as_u64(h.get(value, "member_count"));
          if (count != null) {
            h.insert(this.totals, id, count);
            this.draw();
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The counts of one server as words, the order the original's widget has them. */
  lines(id: string, dialog: boolean) {
    let out: string[] = [];
    if (this.host.boolean("show_online")) {
      const online = h.map_or_else(
        h.get(this.online, id),
        () => "?",
        (n) => this.fmt(n),
      );
      out = h.append(out, dialog ? `${online} online in this channel` : `${online} online`);
    }
    let entry;
    let total;
    if (
      this.host.boolean("show_total") &&
      ((entry = h.get(this.totals, id)), entry != null) &&
      ((total = entry), true)
    ) {
      out = h.append(out, dialog ? `${this.fmt(total)} total server members` : `${this.fmt(total)} members`);
    }
    const inVoice = h.get(this.voice, id) ?? 0;
    const wantsVoice = dialog ? this.host.boolean("voice_activity") : this.host.boolean("tooltip_voice");
    if (wantsVoice && inVoice > 0) {
      out = h.append(out, dialog ? `${this.fmt(inVoice)} members in voice` : `${this.fmt(inVoice)} in voice`);
    }
    return out;
  }

  markOf(id: string) {
    let mark = railLib.PlaceMark.server(id);
    if (this.host.boolean("tooltip")) {
      mark = mark.withTooltip(this.lines(id, false).join("\n"));
    }
    let badge;
    const asStrResult = this.host.string("rail_badge");
    if (asStrResult === "total") {
      badge = h.map(h.get(this.totals, id), (n) => [n, "normal"]);
    } else if (asStrResult === "online") {
      badge = h.map(h.get(this.online, id), (n) => [n, "success"]);
    } else if (asStrResult === "voice") {
      badge = h.map(
        h.filter(h.get(this.voice, id), (n) => n > 0),
        (n) => [n, "accent"],
      );
    } else {
      badge = undefined;
    }
    const entry = badge;
    if (entry != null) {
      const [n, tone] = entry;
      mark = mark.badge(MemberBadge.create(this.fmt(n), tone));
    }
    return mark;
  }

  /** Gives every tile its mark, and the dialog its numbers. */
  draw() {
    const ids = this.servers.map((item) => {
      const id = item[0];
      return id;
    });
    for (const item of h.items(ids)) {
      const id = item;
      const mark = this.markOf(id);
      if (h.is_empty(mark)) {
        if (h.remove(this.marks, id) != null) {
          railLib.clear("Server", id).call();
        }
        continue;
      }
      const payload = h.clone(mark.request().payload);
      if (!h.equal(h.get(this.marks, id), payload)) {
        mark.send();
        h.insert(this.marks, id, payload);
      }
    }
    this.drawDialog();
  }

  nameOf(id: string) {
    return h.map_or_else(
      this.servers.find((item) => {
        const one = item[0];
        return one === id;
      }),
      () => "This server",
      (item) => {
        const name = item[1];
        return h.clone(name);
      },
    );
  }

  drawDialog() {
    const shown = this.shown;
    if (shown == null) return;
    const online = h.map_or_else(
      h.get(this.online, shown),
      () => "?",
      (n) => this.fmt(n),
    );
    let rows = [uiLib.row([uiLib.title("Member count")]), uiLib.row([uiLib.muted(this.nameOf(shown))])];
    const line = (nextRows: Row[], icon: string, nextNumber: string, tone: string, words: string) => {
      const rest = (h.strip_prefix(words, nextNumber) ?? words).trim();
      nextRows = h.append(
        nextRows,
        uiLib.row([
          uiLib.glyph(icon, tone),
          uiLib.toned(uiLib.text(`**${nextNumber}**`), tone),
          uiLib.muted(rest),
        ]),
      );
    };
    if (this.host.boolean("show_online")) {
      line(rows, "users", h.clone(online), "success", `${online} online in this channel`);
    }
    if (this.host.boolean("show_total")) {
      const total = h.get(this.totals, shown);
      if (total != null) {
        line(rows, "users", this.fmt(total), "muted", `${this.fmt(total)} total server members`);
      } else {
        rows = h.append(rows, uiLib.row([uiLib.spinner("Reading the member count")]));
      }
    }
    const inVoice = h.get(this.voice, shown) ?? 0;
    if (this.host.boolean("voice_activity") && inVoice > 0) {
      line(rows, "headphones", this.fmt(inVoice), "muted", `${this.fmt(inVoice)} members in voice`);
    }
    if (h.get(this.online, shown) == null && this.host.boolean("show_online")) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted("Open this server to count who is online: Yapfast reads that from its member list."),
        ]),
      );
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  open(target: string) {
    const id = discord_id(target) ?? target;
    this.shown = h.clone(id);
    this.readServers();
    this.readVoice();
    if (!h.contains_key(this.totals, id)) {
      this.readDetails(id);
    }
    this.drawDialog();
  }

  pump() {
    for (let remaining = PER_TICK; remaining > 0; remaining--) {
      const popFrontResult = h.pop_front(this.queue);
      if (popFrontResult == null) break;
      const id = popFrontResult;
      this.readDetails(id);
    }
    if (this.queue.length === 0) {
      this.pumping = false;
    } else {
      h.timers_after(TICK_MS, PUMP);
    }
  }

  /** A setting changed: what the tiles should hold may have. */
  settingsChanged() {
    this.queueTotals();
    this.marks = h.clear(this.marks);
    railLib.clear_list("Server").call();
    this.readOnline();
    this.draw();
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (answers.touched()) {
      this.settingsChanged();
    }
  }

  handleEvent(event: Event) {
    this.start();
    const kind = event.kind;
    if (kind === "room_selected") {
      this.readOnline();
      h.timers_after(2000, ONLINE);
    } else if (kind === "presence") {
      h.timers_after(3000, ONLINE);
    } else if (kind === "voice_join" || kind === "voice_leave") {
      h.timers_after(1000, VOICE);
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && input.action === "count") {
      const target = input.target;
      this.open(target);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.shown = undefined;
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      showForm(
        "Yapfast shows these counts on a server's tile and in its menu: it has no member list header for a plugin to draw in.",
        SECTIONS,
      );
    }
  }

  handleTimer(tag: string) {
    if (tag === REFRESH) {
      this.readOnline();
      this.readVoice();
      for (const item of h.items(h.clone(this.servers))) {
        const id = item[0];
        h.remove(this.totals, id);
        h.remove(this.asked, id);
      }
      this.queueTotals();
      h.timers_after(Number(this.refresh()) * 1000, REFRESH);
    } else if (tag === PUMP) {
      this.pump();
    } else if (tag === ONLINE) {
      this.readOnline();
    } else if (tag === VOICE) {
      this.readVoice();
    }
  }
}

const plugin = new MemberCount();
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
