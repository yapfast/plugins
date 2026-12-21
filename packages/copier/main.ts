import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import {
  channel_link,
  channel_mention,
  colour as textColour,
  discord_id,
  message_link,
  role_target,
  room_parts,
  user_mention,
} from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** Copier's replacements in a Custom Format, longest name first so `$authorId` isn't read as `$author` + `Id`. */
export function format(template: string, vars: [string, string][]) {
  const sorted = [...vars];
  h.sort_by_key(sorted, (item) => {
    const name = item[0];
    return -h.len(name);
  });
  let out = h.replace(template, "\\n", "\n");
  for (const item of sorted) {
    const [name, value] = item;
    out = h.replace(out, `\$${name}`, value);
  }
  return out;
}

/** A message's text with `> ` before each line. */
export function quote(text: string) {
  return h.collect(h.map(h.lines(text), (line) => `> ${line}`)).join("\n");
}

/** A date as Copier's `Intl.DateTimeFormat` with `dateStyle: "full"`, `timeStyle: "short"` in English: "Friday, 28 November 2026 at 21:05". */
export function fullDate(ms: number, offsetMinutes: number) {
  const local = Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60;
  const entry = [h.div_euclid(local, 86_400), h.rem_euclid(local, 86_400)] as const;
  const [days, seconds] = entry;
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
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const DAYS = ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"];
  return `${DAYS[Math.trunc(h.rem_euclid(days, 7))]}, ${day} ${MONTHS[Math.trunc(month - 1)]} ${year} at ${h.format(Math.trunc(seconds / 3600), "02")}:${h.format(Math.trunc((seconds % 3600) / 60), "02")}`;
}

/** When a Discord id was made. */
export function snowflakeMs(id: string) {
  return h.discord_snowflake_ms(id);
}

export function bare(id: string) {
  return discord_id(id) ?? id;
}

export class Copier {
  host = new Host();
  room = "";

  /** What the open list offers: (label, what it copies). */
  options: [string, string][] = [];
  title = "";

  /** The open subject's Custom Format setting and its replacements. */
  template = "";
  vars: [string, string][] = [];

  /** Minutes east of UTC, for dates. */
  offset_minutes = 0;

  /** A message the hover bar's Copy button waits on. */
  raw_for = "";

  site() {
    const site = this.host.string("site");
    if (site.length === 0) return "discord.com";
    return site;
  }

  /** Whether the links are canary's or ptb's: Yapfast's own Copy link rows always give discord.com, so only these are worth a row here. */
  otherSite() {
    return this.site() !== "discord.com";
  }

  /** The open subject's Custom Format, filled with what is known so far. */
  custom() {
    const template = this.host.string(this.template);
    return this.template.length !== 0 && template.trim().length !== 0
      ? format(template, this.vars)
      : undefined;
  }

  var(name: string, value: any) {
    const slot = this.vars.find((item) => {
      const n = item[0];
      return n === name;
    });
    if (slot != null) {
      slot[1] = value;
    } else {
      this.vars.push([name, value]);
    }
  }

  date(ms: number) {
    return fullDate(ms, this.offset_minutes);
  }

  show() {
    let rows = [uiLib.row([uiLib.title(this.title)])];
    for (const item of h.items(h.enumerate(h.iter(this.options)))) {
      const i = item[0];
      const label = item[1][0];
      const text = item[1][1];
      rows.push(
        uiLib.row([
          uiLib.list_choice(`c${i}`, "", label, uiLib.clip(h.replace(text, "\n", " "), 100), false, false),
        ]),
      );
    }
    const customResult = this.custom();
    if (customResult != null) {
      const custom = customResult;
      rows.push(
        uiLib.row([
          uiLib.list_choice(
            "custom",
            "",
            "Custom Format",
            uiLib.clip(h.replace(custom, "\n", " "), 100),
            false,
            false,
          ),
        ]),
      );
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The hover bar's Copy button (Copier's Toolbar Button). */
  drawButton() {
    if (this.host.boolean("show_button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([
          uiLib.row([uiLib.tip(uiLib.icon_button("raw", "copy", "Copy raw message"), "Copy raw message")]),
        ]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  /** The page: the switch, then each Custom Format with its replacements. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Custom formats", [
      form([
        "user_custom",
        "message_custom",
        "guild_custom",
        "channel_custom",
        "voice_custom",
        "role_custom",
      ]),
    ]);
    rows = h.extended(rows, uiLib.group("Links and text", [form(["show_button", "site"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  open(kind: string, target: string) {
    this.options = h.clear(this.options);
    this.vars = h.clear(this.vars);
    this.template = `${kind === "server" ? "guild" : kind}_custom`;
    const site = this.site();
    if (kind === "message") {
      this.title = "Copy from this message";
      const id = bare(target);
      this.var("id", h.clone(id));
      const at = snowflakeMs(id);
      if (at != null) {
        const date = this.date(at);
        this.var("timestamp", date);
      }
      const roomPartsResult = room_parts(this.room);
      if (roomPartsResult != null) {
        const channel = roomPartsResult[1];
        let entry;
        let link;
        if (
          this.otherSite() &&
          ((entry = message_link(this.room, target)), entry != null) &&
          ((link = entry), true)
        ) {
          this.options.push([
            "Message link",
            h.replacen(link, "https://discord.com/", `https://${site}/`, 1),
          ]);
        }
        const nextEntry = [channel, channel_mention(this.room) ?? ""] as const;
        const [nextChannel, mention] = nextEntry;
        this.var("channelId", nextChannel);
        this.var("channelMention", mention);
      }
      const room = this.room;
      this.ask(
        "messages.get",
        {
          room,
          message: target,
        },
        `message:${target}`,
      );
    } else if (kind === "user") {
      this.title = "Copy from this person";
      const id = bare(target);
      this.var("id", h.clone(id));
      const at = snowflakeMs(id);
      if (at != null) {
        const date = this.date(at);
        this.var("creation", date);
      }
      this.var("discriminator", "0");
      this.options.push(["Mention", h.otherwise(user_mention(id), () => `<@${id}>`)]);
      this.options.push(["Profile link", `https://${site}/users/${id}`]);
      this.ask(
        "people.get",
        {
          person: id,
        },
        `person:${id}`,
      );
    } else if (kind === "channel") {
      this.title = "Copy from this conversation";
      const roomPartsResult = room_parts(target);
      if (roomPartsResult != null) {
        const [server, channel] = roomPartsResult;
        const entry = [channel, channel_mention(target) ?? ""] as const;
        const [id, mention] = entry;
        this.var("id", id);
        this.var("channelMention", mention);
        this.var("type", "Text");
        if (server !== "@me") {
          this.var("serverId", server);
        }
        const at = snowflakeMs(channel);
        if (at != null) {
          const date = this.date(at);
          this.var("creation", date);
        }
        this.options.push(["Mention", channel_mention(target) ?? ""]);
        let nextEntry;
        let link;
        if (
          this.otherSite() &&
          ((nextEntry = channel_link(target)), nextEntry != null) &&
          ((link = nextEntry), true)
        ) {
          this.options.push([
            "Channel link",
            h.replacen(link, "https://discord.com/", `https://${site}/`, 1),
          ]);
        }
      }
      this.ask(
        "rooms.get",
        {
          room: target,
        },
        `room:${target}`,
      );
      const filterResult = h.filter(room_parts(target), (item) => {
        const server = item[0];
        return server !== "@me";
      });
      if (filterResult != null) {
        const server = filterResult[0];
        this.ask("servers.list", {}, `servers:${server}`);
      }
    } else if (kind === "server") {
      this.title = "Copy from this server";
      const id = bare(target);
      this.var("id", h.clone(id));
      const at = snowflakeMs(id);
      if (at != null) {
        const date = this.date(at);
        this.var("creation", date);
      }
      if (this.otherSite()) {
        this.options.push(["Server link", `https://${site}/channels/${id}`]);
      }
      this.ask("servers.list", {}, `server:${id}`);
    } else {
      this.title = "Copy from this role";
      const roleTargetResult = role_target(target);
      const [server, role] = roleTargetResult;
      const id = bare(role);
      this.var("id", h.clone(id));
      this.options.push(["Role ID", h.clone(id)]);
      this.options.push(["Mention", `<@&${id}>`]);
      if (server != null) {
        const server28 = bare(server);
        this.ask(
          "servers.details",
          {
            server: server28,
          },
          `roles:${id}`,
        );
      }
    }
    this.show();
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const value = answer.ok;
    if (tag === "locale") {
      this.offset_minutes = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
      return;
    }
    if (tag.startsWith("raw:")) {
      const entry = h.as_str(h.get(value, "body_raw")) ?? h.as_str(h.get(value, "body"));
      if (entry != null) {
        const body = entry;
        post("clipboard.write", {
          text: body,
        });
        uiLib.toast("Copied raw message content");
      }
      return;
    }
    const Id = h.strip_prefix(tag, "person:");
    if (Id != null) {
      const asStrResult = h.as_str(h.get(value, "name"));
      if (asStrResult != null) {
        const name = asStrResult;
        this.options.push(["Username", name]);
        this.var("tag", name);
        this.var("name", name);
      }
      const display = h.filter(h.as_str(h.get(value, "display_name")), (d) => !h.is_empty(d));
      if (display != null) {
        this.options.push(["Display name", display]);
        this.var("name", display);
      }
      const avatar = h.as_str(h.get(value, "avatar"));
      if (avatar != null) {
        this.var("avatar", avatar);
      }
    } else if (tag.startsWith("room:")) {
      const asStrResult = h.as_str(h.get(value, "name"));
      if (asStrResult != null) {
        const name = asStrResult;
        this.options.push(["Name", name]);
        this.var("name", name);
      }
      const people = h.as_array(h.get(value, "voice"));
      if (people != null) {
        this.template = "voice_custom";
        this.var("type", "Voice");
        this.var("usersConnected", h.to_string(people.length));
      }
    } else {
      const server = h.strip_prefix(tag, "servers:") ?? h.strip_prefix(tag, "server:");
      if (server != null) {
        const andThenResult = h.and_then(h.as_array(value), (all) =>
          all.find((s) => h.equal(h.as_str(s?.id), server)),
        );
        if (andThenResult == null) return;
        const found = andThenResult;
        const name = h.as_str(h.get(found, "name")) ?? "";
        if (tag.startsWith("servers:")) {
          this.var("server", name);
        } else {
          this.options.push(["Name", h.clone(name)]);
          this.var("name", name);
          const icon = h.as_str(h.get(found, "icon"));
          if (icon != null) {
            this.var("icon", icon);
          }
        }
      } else {
        const role = h.strip_prefix(tag, "roles:");
        if (role != null) {
          const andThenResult = h.and_then(h.as_array(h.get(value, "roles")), (all) =>
            all.find((r) => h.equal(h.as_str(r?.id), role)),
          );
          if (andThenResult == null) return;
          const found = andThenResult;
          this.var("name", h.as_str(h.get(found, "name")) ?? "");
          this.var("position", h.to_string(h.as_i64(h.get(found, "position")) ?? 0));
          const colour =
            h.and_then(h.as_str(h.get(found, "colour")), textColour) ??
            h.map(h.as_u64(h.get(found, "colour")), (c) => h.integer(c)) ??
            0;
          this.var("colorHEX", `#${h.format(colour, "06x")}`);
          this.var("colorRGB", `rgb(${(colour >> 16) & 0xff}, ${(colour >> 8) & 0xff}, ${colour & 0xff})`);
          this.var("colorINT", h.to_string(colour));
        } else if (tag.startsWith("message:")) {
          const filterResult = h.filter(
            h.as_str(h.get(value, "body_raw")) ?? h.as_str(h.get(value, "body")),
            (b) => !h.is_empty(b),
          );
          if (filterResult != null) {
            const body = filterResult;
            this.options.push(["Text as a quote", quote(body)]);
            this.var("message", body);
          }
          const author = h.as_str(h.get(value, "author")?.id);
          if (author != null) {
            const mention = h.otherwise(user_mention(author), () => author);
            this.options.push(["Author's ID", author]);
            this.options.push(["Author's mention", h.clone(mention)]);
            this.var("authorId", author);
            this.var("authorMention", mention);
          }
          const name = h.as_str(h.get(value, "author")?.name) ?? "";
          const shown = h.otherwise(
            h.filter(h.as_str(h.get(value, "author")?.display_name), (d) => !h.is_empty(d)),
            () => h.clone(name),
          );
          this.var("authorTag", name);
          this.var("author", shown);
          const nextFilterResult = h.filter(h.as_u64(h.get(value, "at")), (at) => at > 0);
          if (nextFilterResult != null) {
            const at = nextFilterResult;
            const date = this.date(at);
            this.var("timestamp", date);
          }
        } else {
          return;
        }
      }
    }
    this.show();
  }

  activate() {
    this.host.load(manifest);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.drawButton();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.drawButton();
      this.page();
      if (this.options.length !== 0) {
        this.show();
      }
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.open(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      }
    } else if (input.kind === "widget" && input.slot === "message.actions" && input.id === "raw") {
      const subject = input.subject;
      const message = bare(subject);
      this.raw_for = h.clone(message);
      const room = this.room;
      this.ask(
        "messages.get",
        {
          room,
          message: subject,
        },
        `raw:${message}`,
      );
    } else if (input.kind === "widget" && input.id === "custom") {
      const customResult = this.custom();
      if (customResult != null) {
        const custom = customResult;
        post("clipboard.write", {
          text: custom,
        });
        uiLib.toast("Copied with custom format");
      }
    } else if (input.kind === "widget") {
      const id = input.id;
      const index = h.and_then(h.strip_prefix(id, "c"), (n) => h.ok(h.parse(n)));
      let entry;
      let label;
      let text;
      if (index != null) {
        if (
          ((entry = h.get(this.options, index)), entry != null) &&
          ((label = entry[0]), true) &&
          ((text = entry[1]), true)
        ) {
          post("clipboard.write", {
            text,
          });
          uiLib.toast(`Copied the ${label.toLowerCase()}`);
        }
      }
    }
  }
}

const plugin = new Copier();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
