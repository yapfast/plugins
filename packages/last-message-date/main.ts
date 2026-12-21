import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import { discord_id, room_parts, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEPT = 200;

/** The bare id inside a Yapfast id such as `discord:123`. */
export function bare(id: string) {
  return h.otherwise(discord_id(id), () => h.rsplit(id, ":").next() ?? id);
}

/** The date and time of Unix milliseconds shifted by `offset_minutes`. */
export function civil(ms: number, offsetMinutes: number) {
  const seconds = Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60;
  const days = h.div_euclid(seconds, 86_400);
  const rest = h.rem_euclid(seconds, 86_400);
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = Math.trunc(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  const month = Math.trunc(mp < 10 ? mp + 3 : mp - 9);
  return Object.assign(new Civil(), {
    year: yoe + era * 400 + Number(month <= 2),
    month,
    day,
    weekday: Math.trunc(h.rem_euclid(days + 4, 7)),
    hour: Math.trunc(Math.trunc(rest / 3600)),
    minute: Math.trunc(Math.trunc((rest % 3600) / 60)),
  });
}
export const MONTHS = [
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
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The date alone, as the style writes it. */
export function dateText(at: number, style: Style) {
  const c = civil(at, style.offset_minutes);
  const month = MONTHS[Math.trunc(c.month - 1)];
  let text;
  const asStrResult = style.date;
  if (asStrResult === "dmy_mon") {
    text = `${c.day} ${month.slice(0, 3)} ${c.year}`;
  } else if (asStrResult === "dmy_long") {
    text = `${c.day} ${month} ${c.year}`;
  } else if (asStrResult === "mdy_long") {
    text = `${month} ${c.day}, ${c.year}`;
  } else if (asStrResult === "dmy_dot") {
    text = `${h.format(c.day, "02")}.${h.format(c.month, "02")}.${c.year}`;
  } else if (asStrResult === "dmy_slash") {
    text = `${h.format(c.day, "02")}/${h.format(c.month, "02")}/${c.year}`;
  } else if (asStrResult === "mdy_slash") {
    text = `${h.format(c.month, "02")}/${h.format(c.day, "02")}/${c.year}`;
  } else if (asStrResult === "iso") {
    text = `${c.year}-${h.format(c.month, "02")}-${h.format(c.day, "02")}`;
  } else {
    text = `${month.slice(0, 3)} ${c.day}, ${c.year}`;
  }
  if (style.weekday) {
    text = `${DAYS[Math.trunc(c.weekday)].slice(0, 3)}, ${text}`;
  }
  const nextAsStrResult = style.time;
  if (nextAsStrResult === "h24") {
    text += `, ${h.format(c.hour, "02")}:${h.format(c.minute, "02")}`;
  } else if (nextAsStrResult === "h12") {
    const hour = c.hour % 12 === 0 ? 12 : c.hour % 12;
    text += `, ${hour}:${h.format(c.minute, "02")} ${c.hour < 12 ? "AM" : "PM"}`;
  }
  return text;
}

/** The exact date and time, for the tooltip. */
export function exactText(at: number, offsetMinutes: number) {
  const c = civil(at, offsetMinutes);
  return `${DAYS[Math.trunc(c.weekday)]}, ${c.day} ${MONTHS[Math.trunc(c.month - 1)]} ${c.year}, ${h.format(c.hour, "02")}:${h.format(c.minute, "02")}`;
}

/** How long before `now`: "5 minutes ago". */
export function ago(at: number, now: number) {
  const seconds = Math.trunc(h.saturating_sub(now, at) / 1000);
  const result = (() => {
    if (seconds >= 0 && seconds <= 59) return "just now";
    if (seconds >= 60 && seconds <= 3599) return [Math.trunc(seconds / 60), "minute"];
    if (seconds >= 3600 && seconds <= 86_399) return [Math.trunc(seconds / 3600), "hour"];
    if (seconds >= 86_400 && seconds <= 2_591_999) return [Math.trunc(seconds / 86_400), "day"];
    if (seconds >= 2_592_000 && seconds <= 31_535_999) return [Math.trunc(seconds / 2_592_000), "month"];
    return [Math.trunc(seconds / 31_536_000), "year"];
  })();
  const [count, unit] = result;
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

/** What the line says for a message at `at`. */
export function lineText(at: number, now: number, style: Style) {
  const asStrResult = style.relative;
  if (asStrResult === "only" && now > 0) return ago(at, now);
  if (asStrResult === "after" && now > 0) return `${dateText(at, style)} (${ago(at, now)})`;
  return dateText(at, style);
}

/** The rows of a finished section: the title, the date (a press opens the message; its tooltip names the channel and the exact time), and the optional channel and snippet lines. */
export function foundRows(found: any, options: Options, now: number, roomName: string | undefined) {
  let rows = [uiLib.row([uiLib.heading(options.title)])];
  if (found === "Nothing") {
    rows.push(
      uiLib.row([
        uiLib.tip(
          uiLib.icon_muted("calendar", "---"),
          "They have no message here that Discord's search found",
        ),
      ]),
    );
  } else if (typeof found !== "string" && found?.variant === "Message") {
    const last = found.data;
    const place = roomName ?? "";
    const tip =
      place.length === 0
        ? exactText(last.at, options.style.offset_minutes)
        : `${place}, ${exactText(last.at, options.style.offset_minutes)}`;
    rows.push(
      uiLib.row([
        uiLib.glyph("calendar", "normal"),
        uiLib.tip(
          uiLib.link("open", lineText(last.at, now, options.style)),
          `${tip}. Press to show the message`,
        ),
        uiLib.at_end(
          uiLib.small(
            uiLib.tip(uiLib.icon_button("refresh", "refresh", "Look up again"), "Ask Discord again"),
          ),
        ),
      ]),
    );
    if (options.channel && place.length !== 0) {
      rows.push(
        uiLib.row([
          uiLib.icon_muted(place.startsWith("#") ? "hash" : "message", h.trim_start_matches(place, "#")),
        ]),
      );
    }
    if (options.snippet && !h.is_empty(last.body.trim())) {
      const oneLine = h.collect(h.split_whitespace(last.body)).join(" ");
      rows.push(uiLib.row([uiLib.muted(uiLib.clip(oneLine, Math.max(options.snippet_length, 1)))]));
    }
  }
  return rows;
}

/** The newest hit by `person`, from a `messages.search` answer; `undefined` when the page holds none. */
export function newest(page: Json, person: string) {
  try {
    return h.map(
      h.find(h.iter(h.requireValue(h.as_array(h.get(page, "hits")))), (hit) =>
        h.is_none_or(h.as_str(hit?.author), (author) => h.equal(bare(author), bare(person))),
      ),
      (hit) =>
        Object.assign(new Last(), {
          room: h.as_str(hit?.room) ?? "",
          message: h.as_str(hit?.message) ?? "",
          at: h.as_u64(hit?.at) ?? 0,
          body: h.as_str(hit?.body) ?? "",
        }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** Discord's raw text (`<@id>`, `<:name:id>`, `<t:..>`) as words, for the snippet. */
export function readable(text: string) {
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
    if (h.is_some_and(h.strip_prefix(inside, "@&"), digits)) {
      replaced = "@role";
    } else if (
      h.is_some_and(
        h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
        digits,
      )
    ) {
      replaced = "@user";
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
      } else if (
        h.is_some_and(
          h.and_then(h.strip_prefix(inside, "t:"), (s) => h.split(s, ":").next()),
          digits,
        )
      ) {
        replaced = "a time";
      } else {
        replaced = undefined;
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

export function key(place: string, person: string) {
  return `${place}|${bare(person)}`;
}

export class Civil {
  year = 0;
  month = 0;
  day = 0;
  weekday = 0;
  hour = 0;
  minute = 0;
}

export class Style {
  date = "";
  weekday = false;
  time = "";
  relative = "";
  offset_minutes = 0;

  static defaults() {
    return Object.assign(new Style(), {
      date: "mdy_mon",
      weekday: false,
      time: "off",
      relative: "off",
      offset_minutes: 0,
    });
  }
}

export class Last {
  room = "";
  message = "";
  at = 0;
  body = "";
}

export class Look {
  place = "";
  shown:
    | "Idle"
    | "Loading"
    | "Indexing"
    | {
        variant: "Failed";
        data: string;
      }
    | {
        variant: "Done";
        data:
          | "Nothing"
          | {
              variant: "Message";
              data: Last;
            };
      } = "Idle";
}

export class Kept {
  checked = 0;
  found:
    | "Nothing"
    | {
        variant: "Message";
        data: Last;
      } = "Nothing";
}

export class Options {
  title = "";
  style = Style.defaults();
  channel = false;
  snippet = false;
  snippet_length = 0;
}

export class LastMessageDate {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  started = false;
  offset_minutes = 0;
  kept: Record<string, Kept> = Object.create(null);
  order: string[] = [];
  looks: Record<string, Look> = Object.create(null);
  look_order: string[] = [];

  /** People still to ask about, one at a time. */
  queue: string[] = [];
  asking: string | undefined = undefined;
  room_names: Record<string, string> = Object.create(null);

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.picker.refresh(this.host);
    this.page();
  }

  options() {
    const title = this.host.string("title");
    return Object.assign(new Options(), {
      title: title.trim().length === 0 ? "Last sent Message" : title,
      style: Object.assign(new Style(), {
        date: this.host.string("date_format"),
        weekday: this.host.boolean("weekday"),
        time: this.host.string("time"),
        relative: this.host.string("relative"),
        offset_minutes: this.offset_minutes,
      }),
      channel: this.host.boolean("channel"),
      snippet: this.host.boolean("snippet"),
      snippet_length: Math.trunc(h.clamp(integerSetting(this.host, "snippet_length"), 10, 300)),
    });
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Asks Discord's message search for the newest message of the person whose profile opens, in that server or in the DM. Discord limits how often an account may search, so a lookup is made when you open a full profile, kept, and asked one at a time. Messages in age-restricted channels may not be found.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      formSections([
        ["Where it shows", ["full", "card"]],
        ["The date", ["title", "date_format", "weekday", "time", "relative"]],
        ["Under the date", ["channel", "snippet", "snippet_length"]],
        ["Lookups", ["keep", "live"]],
      ]),
    );
    rows.push(uiLib.row([uiLib.caption("Servers and DMs")]));
    rows = h.extended(
      rows,
      this.picker.rows("Where a profile may be looked up. A server counts for all its channels."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  keepMs() {
    const entry = h.parse(this.host.string("keep")) ?? 30;
    if (entry === 0) return;
    const minutes = entry;
    return minutes * 60_000;
  }

  fresh(nextKey: string) {
    try {
      const kept = h.requireValue(h.get(this.kept, nextKey));
      const now = appNowMs();
      const keepMsResult = this.keepMs();
      if (keepMsResult != null && now > 0 && h.saturating_sub(now, kept.checked) > keepMsResult) {
        return;
      } else {
        return kept.found;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  remember(nextKey: string, found: any) {
    h.insert(
      this.kept,
      nextKey,
      Object.assign(new Kept(), {
        checked: appNowMs(),
        found,
      }),
    );
    h.retain(this.order, (old) => old !== nextKey);
    h.push_back(this.order, nextKey);
    while (this.order.length > KEPT) {
      const old = h.pop_front(this.order);
      if (old != null) {
        h.remove(this.kept, old);
      }
    }
  }

  /** The place to search for a profile opened in `server`: the server, or the open DM. `undefined` when there is neither (a card in a channel is always in a server). */
  placeFor(server: string | undefined) {
    try {
      if (server != null) return server_id(server);
      const requireValueResult = h.requireValue(this.host.ask("rooms.selected", {}, "selected"));
      if (h.has(requireValueResult, "ok") && (h.as_bool(h.get(requireValueResult.ok, "dm")) ?? false)) {
        const room = requireValueResult.ok;
        return h.as_str(h.get(room, "id"));
      } else {
        return;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  covered(place: string) {
    const room = room_parts(place) != null ? place : `discord:${bare(place)}:0`;
    return this.picker.scope.covers(room);
  }

  opened(opened: any) {
    const large = opened.large || opened.beside_dm;
    let mode;
    if (large) {
      if (this.host.boolean("full")) {
        mode = "auto";
      } else {
        mode = "off";
      }
    } else {
      const asStrResult = this.host.string("card");
      if (asStrResult === "off") {
        mode = "off";
      } else if (asStrResult === "auto") {
        mode = "auto";
      } else {
        mode = "button";
      }
    }
    const person = h.clone(opened.person);
    const place = mode === "off" ? undefined : this.placeFor(opened.server);
    const filterResult = h.filter(place, (place30) => this.covered(place30));
    if (filterResult == null) {
      h.remove(this.looks, person);
      h.retain(this.look_order, (old) => old !== person);
      uiLib.clear_slot_for("profile.section", person);
      return;
    }
    const nextKey = key(filterResult, person);
    let shown;
    const found = this.fresh(nextKey);
    if (found != null) {
      shown = {
        variant: "Done",
        data: h.clone(found),
      };
    } else if (found == null && mode === "auto") {
      shown = "Loading";
    } else if (found == null) {
      shown = "Idle";
    }
    const wants = shown === "Loading";
    h.insert(
      this.looks,
      h.clone(person),
      Object.assign(new Look(), {
        place: filterResult,
        shown,
      }),
    );
    h.retain(this.look_order, (old) => old !== person);
    h.push_back(this.look_order, h.clone(person));
    while (this.look_order.length > KEPT) {
      const old = h.pop_front(this.look_order);
      if (old != null) {
        h.remove(this.looks, old);
        uiLib.clear_slot_for("profile.section", old);
      }
    }
    this.draw(person);
    if (wants) {
      this.enqueue(person);
    }
  }

  enqueue(person: string) {
    const look = h.get_mut(this.looks, person);
    if (look != null) {
      look.shown = "Loading";
    }
    if (!h.equal(this.asking, person) && !this.queue.some((queued) => queued === person)) {
      h.push_back(this.queue, person);
    }
    this.draw(person);
    this.next();
  }

  /** Asks about the next person, when none is being asked about. */
  next() {
    while (this.asking == null) {
      const popFrontResult = h.pop_front(this.queue);
      if (popFrontResult == null) return;
      const person = popFrontResult;
      const cloneResult = h.clone(h.get(this.looks, person));
      if (cloneResult == null) continue;
      const look = cloneResult;
      this.asking = h.clone(person);
      const tag = `search:${person}`;
      const payload = {
        place: look.place,
        query: `from:${bare(person)}`,
        offset: 0,
      };
      const answer = this.host.ask("messages.search", payload, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  handleReply(tag: string, answer: Answer) {
    const stripPrefixResult = h.strip_prefix(tag, "room:");
    if (stripPrefixResult != null) {
      const room = stripPrefixResult;
      let nextEntry;
      let name;
      if (h.has(answer, "ok")) {
        const found = answer.ok;
        if (((nextEntry = h.as_str(h.get(found, "name"))), nextEntry != null) && ((name = nextEntry), true)) {
          const named = (h.as_bool(h.get(found, "dm")) ?? false) ? "Direct Messages" : `#${name}`;
          h.insert(this.room_names, room, named);
          const people = h.collect(
            h.map(
              h.filter(h.iter(this.looks), (item) => {
                const look = item[1];
                return (() => {
                  const nextShown = look.shown;
                  if (
                    typeof nextShown !== "string" &&
                    nextShown?.variant === "Done" &&
                    typeof nextShown.data !== "string" &&
                    nextShown.data?.variant === "Message" &&
                    nextShown.data.data.room === room
                  ) {
                    return true;
                  } else {
                    return false;
                  }
                })();
              }),
              (item) => {
                const person = item[0];
                return person;
              },
            ),
          );
          for (const item of people) {
            const person = item;
            this.draw(person);
          }
        }
      }
      return;
    }
    if (tag === scopeLib.SERVERS_TAG) {
      if (this.picker.serversAnswered(answer)) {
        this.page();
      }
      return;
    }
    const nextStripPrefixResult = h.strip_prefix(tag, "search:");
    if (nextStripPrefixResult == null) return;
    const person = nextStripPrefixResult;
    if (h.equal(this.asking, h.as_str(person))) {
      this.asking = undefined;
    }
    const place = h.map(h.get(this.looks, person), (look) => h.clone(look.place));
    let shown;
    if (h.has(answer, "ok")) {
      const page = answer.ok;
      const newestResult = newest(page, person);
      if (newestResult != null) {
        const last = newestResult;
        shown = {
          variant: "Done",
          data: {
            variant: "Message",
            data: last,
          },
        };
      } else if (newestResult == null && (h.as_bool(h.get(page, "indexing")) ?? false)) {
        shown = "Indexing";
      } else if (newestResult == null) {
        shown = {
          variant: "Done",
          data: "Nothing",
        };
      }
    } else if (answer === "unsupported") {
      shown = {
        variant: "Failed",
        data: "This Yapfast can't search messages for plugins.",
      };
    } else if (h.has(answer, "denied")) {
      const reason = h.reason(answer);
      shown = {
        variant: "Failed",
        data: reason,
      };
    } else if (h.has(answer, "error")) {
      const message = h.reason(answer);
      shown = {
        variant: "Failed",
        data: message,
      };
    } else {
      shown = {
        variant: "Failed",
        data: `${h.format(answer, "?")}`,
      };
    }
    const entry = [place, shown] as const;
    if (entry[0] != null && typeof entry[1] !== "string" && entry[1]?.variant === "Done") {
      const nextPlace = entry[0];
      const found = entry[1].data;
      this.remember(key(nextPlace, person), h.clone(found));
      let nextEntry;
      let nextAnswer;
      if (typeof found !== "string" && found?.variant === "Message") {
        const last = found.data;
        if (
          !h.contains_key(this.room_names, last.room) &&
          ((nextEntry = this.host.ask(
            "rooms.get",
            {
              room: last.room,
            },
            `room:${last.room}`,
          )),
          nextEntry != null) &&
          ((nextAnswer = nextEntry), true)
        ) {
          this.handleReply(`room:${last.room}`, nextAnswer);
        }
      }
    }
    {
      const look = h.get_mut(this.looks, person);
      if (look != null) {
        look.shown = shown;
      }
    }
    this.draw(person);
    this.next();
  }

  draw(person: string) {
    const getResult = h.get(this.looks, person);
    if (getResult == null) return;
    const look = getResult;
    const options = this.options();
    const head = uiLib.row([uiLib.heading(options.title)]);
    let tree;
    const shown = look.shown;
    if (shown === "Idle") {
      tree = uiLib.tree([
        head,
        uiLib.row([
          uiLib.tip(
            uiLib.small(uiLib.secondary("look", "Look up")),
            "Asks Discord's search for their newest message here. Discord limits how often an account may search",
          ),
        ]),
      ]);
    } else if (shown === "Loading") {
      tree = uiLib.tree([head, uiLib.row([uiLib.spinner("Looking up their last message")])]);
    } else if (shown === "Indexing") {
      tree = uiLib.tree([
        head,
        uiLib.row([
          uiLib.muted("Discord is still indexing this place"),
          uiLib.at_end(uiLib.small(uiLib.secondary("look", "Try again"))),
        ]),
      ]);
    } else if (typeof shown !== "string" && shown?.variant === "Failed") {
      const why = shown.data;
      tree = uiLib.tree([
        head,
        uiLib.row([
          uiLib.tip(uiLib.muted("Couldn't be looked up"), why),
          uiLib.at_end(uiLib.small(uiLib.secondary("look", "Try again"))),
        ]),
      ]);
    } else if (typeof shown !== "string" && shown?.variant === "Done") {
      const found = shown.data;
      let name;
      if (typeof found !== "string" && found?.variant === "Message") {
        const last = found.data;
        name = h.map(h.get(this.room_names, last.room), h.as_str);
      } else if (found === "Nothing") {
        name = undefined;
      }
      tree = uiLib.tree(foundRows(found, options, appNowMs(), name));
    }
    uiLib.set_slot_for("profile.section", person, tree);
  }

  redrawAll() {
    for (const person of h.items(h.keys(this.looks))) {
      this.draw(person);
    }
  }

  /** A message arrived or went: keep the kept dates right. */
  follow(event: Event) {
    if (h.is_empty(this.kept) || !this.host.boolean("live")) return;
    if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult == null) return;
      const message = messageResult;
      this.arrived(message);
    } else if (event?.kind === "message_delete") {
      const id = h.as_str(h.get(event.payload, "id")) ?? "";
      const gone = h.collect(
        h.map(
          h.filter(h.iter(this.kept), (item) => {
            const kept = item[1];
            return (() => {
              const found = kept.found;
              if (typeof found !== "string" && found?.variant === "Message" && found.data.message === id) {
                return true;
              } else {
                return false;
              }
            })();
          }),
          (item) => {
            const nextKey = item[0];
            return nextKey;
          },
        ),
      );
      for (const item of gone) {
        h.remove(this.kept, item);
        h.retain(this.order, (old) => old !== item);
        const people = h.collect(
          h.map(
            h.filter(h.iter(this.looks), (nextItem) => {
              const [person, look] = nextItem;
              return key(look.place, person) === item;
            }),
            (nextItem) => {
              const person = nextItem[0];
              return person;
            },
          ),
        );
        for (const nextItem of people) {
          const person = nextItem;
          const look = h.get_mut(this.looks, person);
          if (look != null) {
            look.shown = "Idle";
          }
          this.draw(person);
        }
      }
    }
  }

  arrived(message: MessageView) {
    const author = bare(message.author.id);
    const server = h.map(room_parts(message.room), (item) => item[0]);
    const places = h.collect(
      h.map(
        h.filter(
          h.filter_map(h.keys(this.kept), (nextKey) => h.rsplit_once(nextKey, "|")),
          (item) => {
            const [place, person] = item;
            return (
              h.equal(person, author) &&
              (h.equal(place, message.room) ||
                h.is_some_and(
                  server,
                  (nextServer) => nextServer !== "@me" && h.equal(bare(place), nextServer),
                ))
            );
          },
        ),
        (item) => item[0],
      ),
    );
    for (const item of places) {
      const place = item;
      const last = Object.assign(new Last(), {
        room: h.clone(message.room),
        message: h.clone(message.id),
        at: message.at,
        body: readable(message.body),
      });
      this.remember(key(place, author), {
        variant: "Message",
        data: h.clone(last),
      });
      const people = h.collect(
        h.map(
          h.filter(h.iter(this.looks), (nextItem) => {
            const [person, look] = nextItem;
            return look.place === place && h.equal(bare(person), author);
          }),
          (nextItem) => {
            const person = nextItem[0];
            return person;
          },
        ),
      );
      for (const nextItem of people) {
        const person = nextItem;
        const look = h.get_mut(this.looks, person);
        if (look != null) {
          look.shown = {
            variant: "Done",
            data: {
              variant: "Message",
              data: h.clone(last),
            },
          };
        }
        this.draw(person);
      }
    }
  }

  open(person: string) {
    const getResult = h.get(this.looks, person);
    if (
      getResult != null &&
      getResult.shown?.variant === "Done" &&
      getResult.shown.data?.variant === "Message"
    ) {
      const last = getResult.shown.data.data;
      const callSendResult = h.call_send("messages.jump_to", {
        room: last.room,
        message: last.message,
      });
      if (!h.failed(callSendResult) && (h.has(callSendResult, "denied") || h.has(callSendResult, "error"))) {
        const reason = h.reason(callSendResult);
        uiLib.toast(`Couldn't open the message: ${reason}`);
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
      this.page();
      this.redrawAll();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    this.start();
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      this.opened(opened);
    } else {
      this.follow(event);
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "widget" && input.slot === "profile.section") {
      const id = input.id;
      const subject = input.subject;
      if (id === "look" || id === "refresh") {
        if (h.contains_key(this.looks, subject)) {
          this.enqueue(subject);
        }
      } else if (id === "open") {
        this.open(subject);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.picker.refresh(this.host);
        this.page();
      } else if (this.picker.handleInput(this.host, id, value) || this.picker.takeRedraw()) {
        this.page();
      }
    }
  }
}

const plugin = new LastMessageDate();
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
