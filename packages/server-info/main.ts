import { register, type Answer, type Batch, type Cell, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import * as railLib from "../../kit/rail";
import { about_answer } from "../../kit/server";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const PER_TICK = 5;
export const SECTIONS = [
  ["The dialog", ["show_icon", "show_banner"]],
  [
    "What it lists",
    ["owner", "creation_date", "join_date", "boosts", "members", "channels", "roles", "features"],
  ],
  ["Dates", ["date_format", "show_time"]],
  [
    "Rail tooltip",
    [
      "rail_tooltip",
      "tip_owner",
      "tip_creation_date",
      "tip_join_date",
      "tip_boosts",
      "tip_members",
      "tip_channels",
      "tip_roles",
      "tip_features",
    ],
  ],
];

export function discordDate(ms: number, now: number, offsetMinutes: number, us: boolean, time: boolean) {
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const local = (at: number) => Math.trunc(Math.trunc(at) / 1000) + offsetMinutes * 60;
  const entry = [local(ms), local(now)] as const;
  const [then, today] = entry;
  const nextEntry = [h.div_euclid(then, 86_400), h.div_euclid(today, 86_400)] as const;
  const [thenDay, todayDay] = nextEntry;
  const ofDay = h.rem_euclid(then, 86_400);
  const value3 = [Math.trunc(ofDay / 3600), Math.trunc((ofDay % 3600) / 60)];
  const [h4, m] = value3;
  const clock = us
    ? `${h4 % 12 === 0 ? 12 : h4 % 12}:${h.format(m, "02")} ${h4 < 12 ? "AM" : "PM"}`
    : `${h.format(h4, "02")}:${h.format(m, "02")}`;
  const weekday = WEEKDAYS[Math.trunc(h.rem_euclid(thenDay + 4, 7))];
  const value6 = todayDay - thenDay;
  if (value6 === 0) return `Today at ${clock}`;
  if (value6 === 1) return `Yesterday at ${clock}`;
  if (value6 >= 2 && value6 <= 6) return `Last ${weekday} at ${clock}`;
  const numeric = date(ms, offsetMinutes, us ? "us" : "eu", false);
  if (time) return `${numeric} ${clock}`;
  return numeric;
}

/** `3 Mar 2024`, `Mar 3, 2024` or `2024-03-03` for Unix milliseconds shifted by `offset_minutes`, with `14:05` after it when asked. */
export function date(ms: number, offsetMinutes: number, format: string, time: boolean) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const seconds = Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60;
  const days = h.div_euclid(seconds, 86_400);
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const name = MONTHS[Math.trunc(month - 1)];
  let dayPart;
  if (format === "mdy") {
    dayPart = `${name} ${day}, ${year}`;
  } else if (format === "iso") {
    dayPart = `${year}-${h.format(month, "02")}-${h.format(day, "02")}`;
  } else if (format === "us") {
    dayPart = `${h.format(month, "02")}/${h.format(day, "02")}/${year}`;
  } else if (format === "eu") {
    dayPart = `${h.format(day, "02")}/${h.format(month, "02")}/${year}`;
  } else {
    dayPart = `${day} ${name} ${year}`;
  }
  if (time) {
    const ofDay = h.rem_euclid(seconds, 86_400);
    return `${dayPart} ${h.format(Math.trunc(ofDay / 3600), "02")}:${h.format(Math.trunc((ofDay % 3600) / 60), "02")}`;
  } else {
    return dayPart;
  }
}

/** `1,234,567`. */
export function grouped(n: number) {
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

export function plural(n: number, one: string, many: string) {
  return `${grouped(n)} ${n === 1 ? one : many}`;
}

/** The boosts line: `14 boosts, level 2`. */
export function boostsLine(about: any) {
  return `${plural(Number(about.boosts), "boost", "boosts")}, level ${about.boost_tier}`;
}

/** The channels line: `5 text, 3 voice, 2 categories`. */
export function channelsLine(about: any) {
  return `${grouped(Number(about.text_channels)) + " text"}, ${grouped(Number(about.voice_channels)) + " voice"}, ${plural(Number(about.categories), "category", "categories")}`;
}

/** What the server is, as short words, each with the tone a badge gives it. */
export function features(about: any, nowMs: number) {
  let out: [string, string][] = [];
  if (about.verified) {
    out = h.append(out, ["Verified", "success"]);
  }
  if (about.community) {
    out = h.append(out, ["Community", "accent"]);
  }
  if (about.age_restricted) {
    out = h.append(out, ["Age-restricted", "warning"]);
  }
  if (about.mfa) {
    out = h.append(out, ["Two-factor for moderators", "muted"]);
  }
  if (about.invites_disabled) {
    out = h.append(out, ["Invites off", "danger"]);
  } else if (h.is_some_and(about.invites_paused_until, (until) => until > nowMs)) {
    out = h.append(out, ["Invites paused", "warning"]);
  }
  return out;
}

/** A server icon's address when it is a picture on Discord's CDN, at 128 px. */
export function iconSrc(address: string) {
  return cdn(address, 128);
}

/** A banner's address on Discord's CDN, at 1024 px. */
export function bannerSrc(address: string) {
  return cdn(address, 1024);
}

export function cdn(address: string, size: number) {
  const lower = address.toLowerCase();
  if (
    !(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")) ||
    address.length > 2000
  )
    return;
  const bare = h.split(address, ["?", "#"]).next() ?? address;
  return `${bare}?size=${size}`;
}

export function drawPage() {
  showForm(
    "Server Info opens from a server's menu. Yapfast's own server card already shows the member and channel counts.",
    SECTIONS,
  );
}

export class ServerInfo {
  host = new Host();
  started = false;
  offset_minutes = 0;

  /** The system language is US English, as Discord's own dates tell. */
  us = false;

  /** `servers.list`: bare id, name, icon address. */
  servers: [string, string, string | undefined][] = [];
  asked_servers = false;
  about: Record<string, any> = Object.create(null);
  problems: Record<string, string> = Object.create(null);
  owners: Record<string, string> = Object.create(null);
  owner_asked: string[] = [];

  /** Owners `people.get` could not name (not a friend, not in the open member list). */
  owner_failed: string[] = [];

  /** Owners already asked of `people.profile` for the dialog. */
  owner_profiled: string[] = [];

  /** The server the dialog shows. */
  shown: string | undefined = undefined;
  queue: string[] = [];

  /** Servers whose details were asked for the rail already. */
  fetched: string[] = [];

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
      this.us = h.is_some_and(h.as_str(h.get(locale, "locale")), (l) => h.eq_ignore_ascii_case(l, "en-us"));
    }
    if (this.host.boolean("rail_tooltip")) {
      this.readServers();
    }
  }

  when(ms: number) {
    const format = this.host.string("date_format");
    if (format === "discord")
      return discordDate(ms, appNowMs(), this.offset_minutes, this.us, this.host.boolean("show_time"));
    return date(ms, this.offset_minutes, format, this.host.boolean("show_time"));
  }

  nameOf(id: string) {
    return h.otherwise(
      h.map(
        this.servers.find((s) => s[0] === id),
        (s) => h.clone(s[1]),
      ),
      () => `Server ${id}`,
    );
  }

  iconOf(id: string) {
    return (
      h.and_then(
        h.and_then(
          this.servers.find((s) => s[0] === id),
          (s) => s[2],
        ),
        iconSrc,
      ) ?? ""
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

  readAbout(id: string) {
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

  open(target: string) {
    const id = discord_id(target) ?? target;
    this.shown = h.clone(id);
    h.remove(this.problems, id);
    this.draw();
    this.readServers();
    this.readAbout(id);
    this.ownerFallback();
  }

  /** Whether any owner line (dialog or tooltip) is on. */
  wantsOwner() {
    return (
      this.host.boolean("owner") || (this.host.boolean("rail_tooltip") && this.host.boolean("tip_owner"))
    );
  }

  askOwner(owner: string) {
    if (!this.wantsOwner()) return;
    if (h.contains_key(this.owners, owner) || !h.insert(this.owner_asked, owner)) return;
    const tag = `owner:${owner}`;
    const answer = this.host.ask(
      "people.get",
      {
        person: owner,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "servers") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const list = answer.ok;
          this.servers = h.collect(
            h.filter_map(h.iter(list), (s) => {
              try {
                return [
                  discord_id(h.requireValue(h.as_str(h.get(s, "id")))) ?? "",
                  h.requireValue(h.as_str(h.get(s, "name"))),
                  h.as_str(h.get(s, "icon")),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          if (this.host.boolean("rail_tooltip")) {
            this.queueAll();
          }
          this.draw();
          this.remark();
        }
      } else {
        const id = h.strip_prefix(tag, "about:");
        if (id != null) {
          if (h.has(answer, "ok")) {
            const about = about_answer(answer);
            if (about != null) {
              const owner = h.clone(about.owner);
              h.remove(this.problems, id);
              h.insert(this.about, id, about);
              if (owner != null) {
                this.askOwner(owner);
              }
            }
          } else if (h.has(answer, "denied") || h.has(answer, "error")) {
            const reason = h.reason(answer);
            h.insert(this.problems, id, reason);
          } else if (answer === "unsupported") {
            h.insert(this.problems, id, "This Yapfast can't read a server's details yet.");
          }
          this.ownerFallback();
          if (h.equal(this.shown, id)) {
            this.draw();
          }
          this.mark(id);
        } else {
          const stripPrefixResult = h.strip_prefix(tag, "owner:");
          if (stripPrefixResult != null) {
            const owner = stripPrefixResult;
            if (h.has(answer, "ok")) {
              const found = answer.ok;
              const name =
                h.as_str(h.get(found, "display_name")) ?? h.as_str(h.get(found, "name")) ?? "Unknown user";
              this.ownerKnown(owner, name);
            } else {
              h.insert(this.owner_failed, owner);
              this.ownerFallback();
            }
          } else {
            const owner = h.strip_prefix(tag, "ownerp:");
            if (owner != null) {
              let name;
              if (h.has(answer, "ok")) {
                const found = answer.ok;
                name = h.as_str(h.get(found, "name")) ?? h.as_str(h.get(found, "username")) ?? "Unknown user";
              } else {
                name = "Unknown user";
              }
              this.ownerKnown(owner, name);
            }
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  ownerKnown(owner: string, name: string) {
    h.insert(this.owners, owner, name);
    this.draw();
    if (this.host.boolean("rail_tooltip") && this.host.boolean("tip_owner")) {
      const ids = h.collect(
        h.map(
          h.filter(h.iter(this.about), (item) => {
            const a = item[1];
            return h.equal(a.owner, owner);
          }),
          (item) => {
            const id = item[0];
            return id;
          },
        ),
      );
      for (const item of h.items(ids)) {
        const id = item;
        this.mark(id);
      }
    }
  }

  /** `people.get` knows only friends and the open member list; for the server the dialog shows, `people.profile` with the server names the owner once. */
  ownerFallback() {
    if (!this.host.boolean("owner")) return;
    const andThenResult = h.and_then(
      h.and_then(this.shown, (id) => h.get(this.about, id)),
      (a) => h.clone(h.get(a, "owner")),
    );
    if (andThenResult == null) return;
    const owner = andThenResult;
    if (
      h.contains_key(this.owners, owner) ||
      !h.contains(this.owner_failed, owner) ||
      !h.insert(this.owner_profiled, h.clone(owner))
    )
      return;
    const tag = `ownerp:${owner}`;
    const server = h.clone(this.shown) ?? "";
    const answer = this.host.ask(
      "people.profile",
      {
        person: owner,
        server,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  queueAll() {
    for (const item of h.items(this.servers)) {
      const id = item[0];
      if (h.insert(this.fetched, h.clone(id))) {
        h.push_back(this.queue, h.clone(id));
      }
    }
    this.pump();
  }

  pump() {
    for (let remaining = PER_TICK; remaining > 0; remaining--) {
      const popFrontResult = h.pop_front(this.queue);
      if (popFrontResult == null) break;
      const id = popFrontResult;
      this.readAbout(id);
    }
    if (this.queue.length !== 0) {
      h.timers_after(400, "pump");
    }
  }

  /** The server's tooltip on the rail, or nothing when they are off. */
  mark(id: string) {
    if (!this.host.boolean("rail_tooltip")) return;
    const getResult = h.get(this.about, id);
    if (getResult == null) return;
    const about = getResult;
    const lines = this.lines(about, "tip_", false);
    if (lines.length === 0) {
      railLib.clear("Server", id).call();
    } else {
      const text = h.joinText(h.chars(lines.join("\n")).take(200));
      railLib.PlaceMark.server(id).withTooltip(text).send();
    }
  }

  remark() {
    const ids = h.collect(h.clone(h.keys(this.about)));
    for (const id of h.items(ids)) {
      this.mark(id);
    }
  }

  /** `Label: value` lines for the facts the settings (`prefix` + key) turn on. */
  lines(about: any, prefix: string, Dialog: boolean) {
    const on = (key: string) => this.host.boolean(`${prefix}${key}`);
    let out: [string, string][] = [];
    let entry;
    let owner;
    let nextEntry;
    let name;
    if (
      on("owner") &&
      ((entry = about.owner), entry != null) &&
      ((owner = entry), true) &&
      ((nextEntry = h.get(this.owners, owner)), nextEntry != null) &&
      ((name = nextEntry), true)
    ) {
      out = h.append(out, `Owner: ${name}`);
    }
    if (on("creation_date")) {
      out = h.append(out, `Created: ${this.when(about.created_ms)}`);
    }
    let value38;
    let joined;
    if (on("join_date") && ((value38 = about.joined_ms), value38 != null) && ((joined = value38), true)) {
      out = h.append(out, `Joined: ${this.when(joined)}`);
    }
    if (on("boosts")) {
      out = h.append(out, `Boosts: ${boostsLine(about)}`);
    }
    let value39;
    let members;
    if (on("members") && ((value39 = about.member_count), value39 != null) && ((members = value39), true)) {
      out = h.append(out, `Members: ${grouped(members)}`);
    }
    if (on("channels")) {
      out = h.append(out, `Channels: ${grouped(Number(about.text_channels + about.voice_channels))}`);
    }
    if (on("roles")) {
      out = h.append(out, `Roles: ${grouped(Number(about.role_count))}`);
    }
    if (on("features")) {
      const words = features(about, appNowMs()).map((f) => f[0]);
      if (words.length !== 0) {
        out = h.append(out, `Features: ${words.join(", ")}`);
      }
    }
    return out;
  }

  draw() {
    const shown = this.shown;
    if (shown == null) return;
    let rows = [];
    const name = this.nameOf(shown);
    if (this.host.boolean("show_icon")) {
      rows.push(uiLib.row([uiLib.list_row(this.iconOf(shown), name, "", false, [])]));
    } else {
      rows.push(uiLib.row([uiLib.title(name)]));
    }
    const entry = [h.get(this.about, shown), h.get(this.problems, shown)] as const;
    if (entry[1] != null && !h.contains_key(this.about, shown)) {
      const why = entry[1];
      rows.push(uiLib.row([uiLib.muted(`Couldn't read this server: ${why}`)]));
    } else if (entry[0] == null) {
      rows.push(uiLib.row([uiLib.spinner("Reading the server")]));
    } else {
      const about = entry[0];
      this.facts(rows, shown, about);
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  facts(rows: Json[], id: string, about: any) {
    let entry;
    let banner;
    if (
      this.host.boolean("show_banner") &&
      ((entry = h.and_then(about.banner, bannerSrc)), entry != null) &&
      ((banner = entry), true)
    ) {
      rows.push(uiLib.row([uiLib.image(banner, "Server banner")]));
    }
    const on = (key: string) => this.host.boolean(key);
    const pair = (label: string, value: Cell) => rows.push(uiLib.row([uiLib.muted(label), value]));
    let nextEntry;
    let owner;
    if (on("owner") && ((nextEntry = about.owner), nextEntry != null) && ((owner = nextEntry), true)) {
      let shown;
      const name = h.get(this.owners, owner);
      if (name != null) {
        shown = h.clone(name);
      } else if (
        name == null &&
        (h.contains(this.owner_profiled, owner) || !h.contains(this.owner_failed, owner))
      ) {
        shown = "Loading";
      } else if (name == null) {
        shown = "Not loaded";
      }
      pair("Server owner", uiLib.link("owner", shown));
    }
    if (on("creation_date")) {
      pair("Created", uiLib.text(this.when(about.created_ms)));
    }
    if (on("join_date")) {
      pair(
        "Joined",
        uiLib.text(
          h.otherwise(
            h.map(about.joined_ms, (ms) => this.when(ms)),
            () => "-",
          ),
        ),
      );
    }
    if (on("boosts")) {
      pair("Server boosts", uiLib.text(boostsLine(about)));
    }
    if (on("members")) {
      pair("Members", uiLib.text(h.otherwise(h.map(about.member_count, grouped), () => "-")));
    }
    if (on("channels")) {
      pair("Channels", uiLib.text(channelsLine(about)));
    }
    if (on("roles")) {
      pair("Roles", uiLib.text(grouped(Number(about.role_count))));
    }
    if (on("features")) {
      const marks = features(about, appNowMs());
      if (marks.length === 0) {
        pair("Features", uiLib.muted("None"));
      } else {
        rows = h.append(
          rows,
          uiLib.row(
            h.map(h.iter(marks), (item) => {
              const [words, tone] = item;
              return uiLib.badge(words, tone);
            }),
          ),
        );
      }
    }
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
      const known = h.collect(h.filter_map(h.values(this.about), (a) => h.clone(a.owner)));
      for (const item of h.items(known)) {
        const owner = item;
        this.askOwner(owner);
      }
      if (this.host.boolean("rail_tooltip")) {
        this.readServers();
        if (this.servers.length !== 0) {
          this.queueAll();
        }
        this.remark();
      } else {
        railLib.clear_list("Server").call();
      }
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleTimer(tag: string) {
    if (tag === "pump") {
      this.pump();
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && input.action === "info") {
      const target = input.target;
      this.open(target);
    } else if (input.kind === "widget" && input.slot === "dialog" && input.id === "owner") {
      const shown = this.shown;
      let entry;
      let owner;
      if (shown != null) {
        if (
          ((entry = h.and_then(h.get(this.about, shown), (a) => h.clone(a.owner))), entry != null) &&
          ((owner = entry), true)
        ) {
          uiLib.open_profile(owner, shown);
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.shown = undefined;
    }
  }
}

const plugin = new ServerInfo();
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
  },
});
