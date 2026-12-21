import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting, post } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as scopeLib from "../../kit/scope";
import { is_snowflake, message_id, person_id, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const HELD = 2000;

/** A message link: the Yapfast room and the message. */
export function links(body: string) {
  let out = [];
  for (const word of h.items(
    h.split(body, (c: string) => h.is_whitespace(c) || c === "<" || c === ">" || c === "(" || c === ")"),
  )) {
    const findMapResult = h.find_map(
      h.iter([
        "https://discord.com/channels/",
        "https://canary.discord.com/channels/",
        "https://ptb.discord.com/channels/",
        "https://discordapp.com/channels/",
      ]),
      (prefix) => h.strip_prefix(word, prefix),
    );
    if (findMapResult == null) continue;
    const rest = findMapResult;
    const parts = h.collect(h.split(rest, ["/", "?", "#"]));
    if (parts.length >= 3 && is_snowflake(parts[1]) && is_snowflake(parts[2])) {
      out = h.append(out, [`discord:${parts[0]}:${parts[1]}`, parts[2]]);
    }
  }
  h.dedup(out);
  return out;
}
export const SECTIONS = [["Previews", ["automod_embeds", "most", "length", "author", "jump", "own"]]];
export const LIST_MODES = [
  ["blacklist", "Blacklist"],
  ["whitelist", "Whitelist"],
];

/** `at` (ms since 1970) as local "28 Nov 2026, 18:02", for the linked message's header. */
export function stamp(at: number, offsetMinutes: number) {
  const seconds = Math.trunc(Math.trunc(at / 1000)) + offsetMinutes * 60;
  const entry = [h.div_euclid(seconds, 86_400), h.rem_euclid(seconds, 86_400)] as const;
  const [days, day] = entry;
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const date = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    Math.trunc(month - 1)
  ];
  return `${date} ${name} ${year}, ${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}`;
}

export function readable(text: string, names: Record<string, string>, time: (value: number) => string) {
  let out = "";
  let rest = text;
  let entry;
  let open;
  while (((entry = h.find(rest, "<")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const filterResult = h.filter(h.find(after, ">"), (close) => close <= 64);
    if (filterResult == null) {
      out += "<";
      rest = after;
      continue;
    }
    const close = filterResult;
    const inside = after.slice(0, close);
    const digits = (s: string) => s.length !== 0 && /^[0-9]*$/.test(s);
    let replaced;
    const nextFilterResult = h.filter(h.strip_prefix(inside, "@&"), (id) => digits(id));
    if (nextFilterResult != null) {
      replaced = "@role";
    } else {
      const value9 = h.filter(
        h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
        (id) => digits(id),
      );
      if (value9 != null) {
        const id = value9;
        replaced = h.map_or_else(
          h.get(names, id),
          () => "@user",
          (name) => `@${name}`,
        );
      } else if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
        replaced = "#channel";
      } else {
        const emoji = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"));
        if (emoji != null) {
          replaced = h.map(
            h.filter(h.split_once(emoji, ":"), (item) => {
              const [name, id] = item;
              return !h.is_empty(name) && digits(id);
            }),
            (item) => {
              const name = item[0];
              return `:${name}:`;
            },
          );
        } else {
          const nextStamp = h.strip_prefix(inside, "t:");
          if (nextStamp != null) {
            replaced = h.map(
              h.and_then(h.split(nextStamp, ":").next(), (unix) => h.ok(h.parse(unix))),
              time,
            );
          } else {
            replaced = undefined;
          }
        }
      }
    }
    const words = replaced;
    if (words != null) {
      out += words;
    } else {
      out += "<";
      out += inside;
      out += ">";
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}

export function placeLabels() {
  return Object.assign(scopeLib.Labels.defaults(), {
    servers: "Servers",
    channels: "Channels and DMs",
  });
}

export function peopleLabels() {
  return Object.assign(peopleLib.Labels.defaults(), {
    list: "Users",
    add: "Add a user",
    search: "Search for a user",
  });
}

export class Embeds {
  host = new Host();

  /** The original's ID list, as pickers: the linked message's server or channel, and who posted the link. */
  places = scopeLib.Picker.defaults();
  people = peopleLib.Picker.defaults();
  held: Record<string, any> = Object.create(null);
  order: string[] = [];

  /** Which link each decorated message's Jump button goes to. */
  jumps: Record<string, [string, string]> = Object.create(null);
  asked: string[] = [];

  /** Channel names by room id, from `rooms.list`, for the embed's top line. */
  channels: Record<string, string> = Object.create(null);

  /** Server icons by id, from `servers.list`. */
  icons: Record<string, string> = Object.create(null);

  /** Minutes the local clock is ahead of UTC, for the message's time. */
  offset = 0;

  /** Names of authors seen, by snowflake, to read a mention of them. */
  names: Record<string, string> = Object.create(null);

  hold(message: MessageView) {
    const messageIdResult = message_id(message.id);
    if (messageIdResult == null) return;
    const id = messageIdResult;
    const author = person_id(message.author.id);
    if (author.length !== 0) {
      const name =
        h.filter(h.clone(message.author.display_name), (name) => !h.is_empty(name.trim())) ??
        h.clone(message.author.name);
      if (!h.is_empty(name) && h.len(this.names) < 4000) {
        h.insert(this.names, author, name);
      }
    }
    if (h.insert(this.held, id, message) == null) {
      h.push_back(this.order, id);
      while (this.order.length > HELD) {
        const old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.held, old);
        }
      }
    }
  }

  decorate(request: DecorateRequest) {
    if (request.own && !this.host.boolean("own")) return;
    const found = links(request.body);
    if (h.is_empty(found)) return;
    const most = Math.trunc(h.clamp(integerSetting(this.host, "most"), 1, 5));
    const length = Math.trunc(h.clamp(integerSetting(this.host, "length"), 40, 2000));
    const automod = this.host.string("automod_embeds") !== "never";
    const whitelist = this.host.string("list_mode") === "whitelist";
    const posterListed = this.people.people.listed(request.author);
    let rows = [];
    const nextFound = h.collect(
      h
        .filter(h.iter(found), (item) => {
          const room = item[0];
          return (posterListed || this.places.scope.covers(room)) === whitelist;
        })
        .take(most),
    );
    for (const item of nextFound) {
      const [room, message] = item;
      if (!h.contains_key(this.held, message) && !h.contains(this.asked, message)) {
        this.asked.push(h.clone(message));
        this.ask(
          "messages.get",
          {
            room,
            message,
          },
          `get:${message}`,
        );
      }
      const linked = h.get(this.held, message);
      if (linked != null) {
        if (!h.is_empty(rows)) {
          rows = h.append(rows, uiLib.row([uiLib.divider()]));
        }
        const placeResult = this.place(room);
        const [label, icon] = placeResult;
        rows = h.append(
          rows,
          h.is_empty(icon)
            ? uiLib.row([uiLib.muted(label)])
            : uiLib.row([
                {
                  kind: "image",
                  src: icon,
                  text: label,
                  width: 16,
                  height: 16,
                  round: true,
                },
                uiLib.muted(label),
              ]),
        );
        let actions = [];
        if (this.host.boolean("jump")) {
          h.insert(this.jumps, request.message, [h.clone(room), h.clone(message)]);
          actions.push(uiLib.ghost("jump", "Jump to message"));
        }
        const name = h.clone(linked.author.display_name) ?? h.clone(linked.author.name);
        const when = linked.at > 0 ? stamp(linked.at, this.offset) : "";
        if (this.host.boolean("author") && !automod) {
          const avatar =
            h.filter(h.clone(linked.author.avatar), (src) => h.starts_with(src, "https://")) ?? "";
          const author = uiLib.small(uiLib.list_row(avatar, name, when, true, actions));
          if (!h.is_empty(avatar)) {
            author.width = 24;
          }
          rows = h.append(rows, uiLib.row([author]));
        } else if (actions.length !== 0) {
          rows = h.append(rows, uiLib.end_buttons(actions));
        }
        const offset = this.offset;
        const nextReadable = readable(linked.body, this.names, (unix) =>
          stamp(Math.trunc(Math.max(unix, 0)) * 1000, offset),
        );
        const words = uiLib.clip(nextReadable, length);
        const nextWords = automod && this.host.boolean("author") ? `**${name}**: ${words}` : words;
        rows = h.append(rows, uiLib.row([uiLib.text(nextWords)]));
      }
    }
    if (h.is_empty(rows)) return;
    return Decoration.card(uiLib.tree(rows)).intoAnswer();
  }

  /** The embed's top line, as Vencord's `getChannelLabelAndIconUrl` names it: "Server - #channel" with the server's icon, or "Direct Message". */
  place(room: string) {
    const channel = h.map(h.get(this.channels, room), (name) => `#${name}`);
    const roomPartsResult = room_parts(room);
    if (roomPartsResult != null && roomPartsResult[0] === "@me")
      return [
        h.map_or_else(
          channel,
          () => "Direct Message",
          (name) => `Direct Message - ${h.trim_start_matches(name, "#")}`,
        ),
        "",
      ];
    if (roomPartsResult != null) {
      const server = roomPartsResult[0];
      const icon = h.clone(h.get(this.icons, server)) ?? "";
      return [
        h.map_or_else(
          channel,
          () => "Server",
          (name) => `Server - ${name}`,
        ),
        icon,
      ];
    } else return ["Server", ""];
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const value = answer.ok;
    if (tag === "rooms") {
      for (const room of h.items(h.iter(h.as_array(value)))) {
        const entry = [h.as_str(room?.id), h.as_str(room?.name)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, name] = entry;
          h.insert(this.channels, id, name);
        }
      }
    } else if (tag === "locale") {
      this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
    } else if (tag === "servers") {
      for (const server of h.items(h.iter(h.as_array(value)))) {
        const entry = [
          h.as_str(server?.id),
          h.filter(h.as_str(server?.icon), (icon) => h.starts_with(icon, "https://")),
        ] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, icon] = entry;
          h.insert(this.icons, id, icon);
        }
      }
    } else if (tag === "history") {
      for (const item of h.items(h.clone(h.as_array(value)) ?? [])) {
        const message = item;
        if (!h.failed(message)) {
          this.hold(message);
        }
      }
    } else if (tag.startsWith("get:") && h.isMessage(value)) {
      this.hold(value);
    }
  }

  /** The settings page: the manifest's form in sections, then the lists and the cache. */
  page() {
    const empty =
      this.host.string("list_mode") === "whitelist"
        ? "None yet. With a whitelist, links are previewed only when something here is listed."
        : "None yet, so no links are left out.";
    this.places.labels.empty_only = empty;
    this.people.labels.empty_only = empty;
    let rows = formSections(SECTIONS);
    const words = LIST_MODES.map((item) => item[1]);
    const mode = this.host.string("list_mode");
    const chosen = (LIST_MODES.find((item) => {
      const value = item[0];
      return value === mode;
    }) ?? LIST_MODES[0])[1];
    rows = h.extended(
      rows,
      uiLib.group("Lists", [
        uiLib.row([uiLib.setting("List mode", "", uiLib.segmented("seg.list_mode", words, chosen))]),
      ]),
    );
    rows = h.extended(rows, this.places.rows(""));
    rows = h.extended(rows, this.people.rows("Who posted the link."));
    rows = h.extended(
      rows,
      uiLib.group("Cache", [
        uiLib.row([
          uiLib.setting(
            "Clear the linked message cache",
            "Linked messages are kept while Yapfast runs; cleared, each is read again.",
            uiLib.small(uiLib.secondary("clear", "Clear")),
          ),
        ]),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.places.refresh(this.host);
    this.people.refresh(this.host);
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.places = scopeLib.Picker.defaults().withLabels(placeLabels()).withFixed(true);
    this.people = peopleLib.Picker.defaults().withLabels(peopleLabels()).withFixed(true);
    this.places.load(this.host);
    this.people.load(this.host);
    this.refreshPage();
    this.ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
    this.ask("servers.list", {}, "servers");
    this.ask("app.locale", {}, "locale");
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const late = answers.replies.some((item) => {
      const [tag, answer] = item;
      return (
        tag.startsWith("get:") ||
        ((tag === "rooms" || tag === "servers") &&
          (() => {
            if (h.has(answer, "ok") && Array.isArray(answer.ok) && answer.ok.length !== 0) {
              return true;
            } else {
              return false;
            }
          })())
      );
    });
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      redraw =
        [this.places.handleResults(tag, answer), this.people.handleResults(tag, answer)].some(Boolean) ||
        redraw;
    }
    if (answers.touched()) {
      redecorate();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (redraw) {
      this.page();
    }
    if (late) {
      redecorate();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      this.ask(
        "messages.history",
        {
          room,
          limit: 200,
        },
        "history",
      );
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        const author = message.author;
        const name = h.otherwise(h.clone(author.display_name), () => h.clone(author.name));
        this.people.seen(author.id, name, author.avatar ?? "");
        this.hold(message);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "#opened") {
          this.refreshPage();
        } else if (id === "seg.list_mode") {
          const findResult = LIST_MODES.find((item) => {
            const words = item[1];
            return words === value;
          });
          if (findResult != null) {
            const mode = findResult[0];
            this.host.set("list_mode", mode);
            redecorate();
          }
          this.page();
        } else if (id === "clear") {
          this.held = h.clear(this.held);
          this.order = h.clear(this.order);
          this.asked = h.clear(this.asked);
          this.jumps = h.clear(this.jumps);
          redecorate();
          uiLib.toast("Cleared the linked message cache");
        } else {
          const changed =
            this.places.handleInput(this.host, id, value) || this.people.handleInput(this.host, id, value);
          if (changed) {
            redecorate();
          }
          if ([changed, this.places.takeRedraw(), this.people.takeRedraw()].some(Boolean)) {
            this.page();
          }
        }
        return;
      }
    }
    let entry;
    let room;
    let message;
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      if (
        id === "jump" &&
        ((entry = h.get(this.jumps, h.strip_prefix(subject, "e:") ?? subject)), entry != null) &&
        ((room = entry[0]), true) &&
        ((message = entry[1]), true)
      ) {
        post("messages.jump_to", {
          room,
          message,
        });
      }
    }
  }
}

const plugin = new Embeds();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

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
