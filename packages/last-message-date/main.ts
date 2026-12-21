import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_bool as asBoolean,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  call_send as callHost,
  clamp,
  div_euclid as floorDivide,
  failed,
  format,
  get as getField,
  has as hasField,
  is_some_and as matchesValue,
  map as mapValue,
  parse as parseInteger,
  reason as answerReason,
  rem_euclid as modulo,
  retain,
  rsplit_once as rsplitOnce,
  strip_prefix as stripPrefix,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import { Picker as ScopePicker, SERVERS_TAG } from "../../kit/scope";
import { discord_id, room_parts, server_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KEPT = 200;

/** The bare id inside a Yapfast id such as `discord:123`. */
export function bare(id: string) {
  return discord_id(id) ?? id.slice(id.lastIndexOf(":") + 1);
}

/** The date and time of Unix milliseconds shifted by `offset_minutes`. */
export function civil(ms: number, offsetMinutes: number) {
  const seconds = Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60;
  const days = floorDivide(seconds, 86_400);
  const rest = modulo(seconds, 86_400);
  const z = days + 719_468;
  const era = floorDivide(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = Math.trunc(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  const month = Math.trunc(mp < 10 ? mp + 3 : mp - 9);
  return {
    year: yoe + era * 400 + Number(month <= 2),
    month,
    day,
    weekday: Math.trunc(modulo(days + 4, 7)),
    hour: Math.trunc(rest / 3600),
    minute: Math.trunc((rest % 3600) / 60),
  } satisfies Civil;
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
  const date = style.date;
  if (date === "dmy_mon") {
    text = `${c.day} ${month.slice(0, 3)} ${c.year}`;
  } else if (date === "dmy_long") {
    text = `${c.day} ${month} ${c.year}`;
  } else if (date === "mdy_long") {
    text = `${month} ${c.day}, ${c.year}`;
  } else if (date === "dmy_dot") {
    text = `${format(c.day, "02")}.${format(c.month, "02")}.${c.year}`;
  } else if (date === "dmy_slash") {
    text = `${format(c.day, "02")}/${format(c.month, "02")}/${c.year}`;
  } else if (date === "mdy_slash") {
    text = `${format(c.month, "02")}/${format(c.day, "02")}/${c.year}`;
  } else if (date === "iso") {
    text = `${c.year}-${format(c.month, "02")}-${format(c.day, "02")}`;
  } else {
    text = `${month.slice(0, 3)} ${c.day}, ${c.year}`;
  }
  if (style.weekday) {
    text = `${DAYS[Math.trunc(c.weekday)].slice(0, 3)}, ${text}`;
  }
  const time = style.time;
  if (time === "h24") {
    text += `, ${format(c.hour, "02")}:${format(c.minute, "02")}`;
  } else if (time === "h12") {
    const hour = c.hour % 12 === 0 ? 12 : c.hour % 12;
    text += `, ${hour}:${format(c.minute, "02")} ${c.hour < 12 ? "AM" : "PM"}`;
  }
  return text;
}

/** The exact date and time, for the tooltip. */
export function exactText(at: number, offsetMinutes: number) {
  const c = civil(at, offsetMinutes);
  return `${DAYS[Math.trunc(c.weekday)]}, ${c.day} ${MONTHS[Math.trunc(c.month - 1)]} ${c.year}, ${format(c.hour, "02")}:${format(c.minute, "02")}`;
}

/** How long before `now`: "5 minutes ago". */
export function ago(at: number, now: number) {
  const seconds = Math.trunc(Math.max(0, now - at) / 1000);
  const [count, unit] =
    seconds >= 0 && seconds <= 59
      ? "just now"
      : seconds >= 60 && seconds <= 3599
        ? [Math.trunc(seconds / 60), "minute"]
        : seconds >= 3600 && seconds <= 86_399
          ? [Math.trunc(seconds / 3600), "hour"]
          : seconds >= 86_400 && seconds <= 2_591_999
            ? [Math.trunc(seconds / 86_400), "day"]
            : seconds >= 2_592_000 && seconds <= 31_535_999
              ? [Math.trunc(seconds / 2_592_000), "month"]
              : [Math.trunc(seconds / 31_536_000), "year"];
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

/** What the line says for a message at `at`. */
export function lineText(at: number, now: number, style: Style) {
  const relative = style.relative;
  if (relative === "only" && now > 0) return ago(at, now);
  if (relative === "after" && now > 0) return `${dateText(at, style)} (${ago(at, now)})`;
  return dateText(at, style);
}

/** The rows of a finished section: the title, the date (a press opens the message; its tooltip names the channel and the exact time), and the optional channel and snippet lines. */
export function foundRows(found: Kept["found"], options: Options, now: number, roomName: string | undefined) {
  const rows = [ui.row([ui.heading(options.title)])];
  if (found === "Nothing") {
    rows.push(
      ui.row([
        ui.tip(ui.icon_muted("calendar", "---"), "They have no message here that Discord's search found"),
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
      ui.row([
        ui.glyph("calendar", "normal"),
        ui.tip(ui.link("open", lineText(last.at, now, options.style)), `${tip}. Press to show the message`),
        ui.at_end(
          ui.small(ui.tip(ui.icon_button("refresh", "refresh", "Look up again"), "Ask Discord again")),
        ),
      ]),
    );
    if (options.channel && place.length !== 0) {
      rows.push(
        ui.row([ui.icon_muted(place.startsWith("#") ? "hash" : "message", trimStartMatches(place, "#"))]),
      );
    }
    if (options.snippet && (last.body.trim()?.length ?? 0) > 0) {
      const oneLine = last.body.split(/\s+/u).filter(Boolean).join(" ");
      rows.push(ui.row([ui.muted(ui.clip(oneLine, Math.max(options.snippet_length, 1)))]));
    }
  }
  return rows;
}

/** The newest hit by `person`, from a `messages.search` answer; `undefined` when the page holds none. */
export function newest(page: Json, person: string) {
  const hits = asArray(getField(page, "hits"));
  const hit = hits?.find((hit) => typeof hit?.author !== "string" || bare(hit.author) === bare(person));
  if (!hit) return;
  return {
    room: asString(hit.room) ?? "",
    message: asString(hit.message) ?? "",
    at: asUnsigned(hit.at) ?? 0,
    body: asString(hit.body) ?? "",
  };
}

export function readable(text: string) {
  return text.replace(/<([^>]{0,64})>/g, (original, token: string) => {
    if (/^@&\d+$/.test(token)) return "@role";
    const user = /^@!?(\d+)$/.exec(token);
    if (user) return "@user";
    if (/^#\d+$/.test(token)) return "#channel";
    const emoji = /^a?:([^:]+):\d+$/.exec(token);
    if (emoji) return ":" + emoji[1] + ":";
    if (/^t:\d+(?::|$)/.test(token)) return "a time";
    return original;
  });
}

export function key(place: string, person: string) {
  return `${place}|${bare(person)}`;
}

export interface Civil {
  year: number;
  month: number;
  day: number;
  weekday: number;
  hour: number;
  minute: number;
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

export interface Last {
  room: string;
  message: string;
  at: number;
  body: string;
}

export interface Look {
  place: string;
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
      };
}

export interface Kept {
  checked: number;
  found:
    | "Nothing"
    | {
        variant: "Message";
        data: Last;
      };
}

export class Options {
  title = "";
  style = Style.defaults();
  channel = false;
  snippet = false;
  snippet_length = 0;
}

const host = new Host();
const picker = ScopePicker.defaults();
let started = false;
let currentOffsetMinutes = 0;
const currentKept: Record<string, Kept> = Object.create(null);
const order: string[] = [];
const looks: Record<string, Look> = Object.create(null);
const lookOrder: string[] = [];

/** People still to ask about, one at a time. */
const queue: string[] = [];
let asking: string | undefined = undefined;
const roomNames: Record<string, string> = Object.create(null);

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  picker.load(host);
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const locale = reply.ok;
    currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
  }
  picker.refresh(host);
  getPage();
}

function getOptions() {
  const title = host.string("title");
  return Object.assign(new Options(), {
    title: title.trim().length === 0 ? "Last sent Message" : title,
    style: Object.assign(new Style(), {
      date: host.string("date_format"),
      weekday: host.boolean("weekday"),
      time: host.string("time"),
      relative: host.string("relative"),
      offset_minutes: currentOffsetMinutes,
    }),
    channel: host.boolean("channel"),
    snippet: host.boolean("snippet"),
    snippet_length: Math.trunc(clamp(integerSetting(host, "snippet_length"), 10, 300)),
  });
}

function getPage() {
  const rows = [
    ui.row([
      ui.muted(
        "Asks Discord's message search for the newest message of the person whose profile opens, in that server or in the DM. Discord limits how often an account may search, so a lookup is made when you open a full profile, kept, and asked one at a time. Messages in age-restricted channels may not be found.",
      ),
    ]),
  ];
  rows.push(
    ...formSections([
      ["Where it shows", ["full", "card"]],
      ["The date", ["title", "date_format", "weekday", "time", "relative"]],
      ["Under the date", ["channel", "snippet", "snippet_length"]],
      ["Lookups", ["keep", "live"]],
    ]),
  );
  rows.push(ui.row([ui.caption("Servers and DMs")]));
  rows.push(...picker.rows("Where a profile may be looked up. A server counts for all its channels."));
  ui.set_slot("settings.page", ui.tree(rows));
}

function keepMs() {
  const entry = parseInteger(host.string("keep")) ?? 30;
  if (entry === 0) return;
  const minutes = entry;
  return minutes * 60_000;
}

function fresh(nextKey: string) {
  const kept = currentKept[nextKey];
  if (kept == null) return;
  const now = appNowMs();
  const lifetime = keepMs();
  if (lifetime != null && now > 0 && Math.max(0, now - kept.checked) > lifetime) {
    return;
  } else {
    return kept.found;
  }
}

function remember(nextKey: string, found: Kept["found"]) {
  currentKept[nextKey] = {
    checked: appNowMs(),
    found,
  } satisfies Kept;
  retain(order, (old) => old !== nextKey);
  order.push(nextKey);
  while (order.length > KEPT) {
    const old = order.shift();
    if (old != null) {
      delete currentKept[old];
    }
  }
}

/** The place to search for a profile opened in `server`: the server, or the open DM. `undefined` when there is neither (a card in a channel is always in a server). */
function placeFor(server: string | undefined) {
  if (server != null) return server_id(server);
  const reply = host.ask("rooms.selected", {}, "selected");
  if (reply == null) return;
  if (hasField(reply, "ok") && (asBoolean(getField(reply.ok, "dm")) ?? false)) {
    const room = reply.ok;
    return asString(getField(room, "id"));
  } else {
    return;
  }
}

function covered(place: string) {
  const room = room_parts(place) != null ? place : `discord:${bare(place)}:0`;
  return picker.scope.covers(room);
}

function getOpened(opened: ProfileOpen) {
  const large = opened.large || opened.beside_dm;
  let mode;
  if (large) {
    if (host.boolean("full")) {
      mode = "auto";
    } else {
      mode = "off";
    }
  } else {
    const card = host.string("card");
    if (card === "off") {
      mode = "off";
    } else if (card === "auto") {
      mode = "auto";
    } else {
      mode = "button";
    }
  }
  const person = opened.person;
  const place = mode === "off" ? undefined : placeFor(opened.server);
  if (place == null || !covered(place)) {
    delete looks[person];
    retain(lookOrder, (old) => old !== person);
    ui.clear_slot_for("profile.section", person);
    return;
  }
  const nextKey = key(place, person);
  const found = fresh(nextKey);
  const shown: Look["shown"] =
    found != null
      ? {
          variant: "Done",
          data: found,
        }
      : mode === "auto"
        ? "Loading"
        : "Idle";
  const wants = shown === "Loading";
  looks[person] = {
    place,
    shown,
  } satisfies Look;
  retain(lookOrder, (old) => old !== person);
  lookOrder.push(person);
  while (lookOrder.length > KEPT) {
    const old = lookOrder.shift();
    if (old != null) {
      delete looks[old];
      ui.clear_slot_for("profile.section", old);
    }
  }
  draw(person);
  if (wants) {
    enqueue(person);
  }
}

function enqueue(person: string) {
  const look = looks[person];
  if (look != null) {
    look.shown = "Loading";
  }
  if (asking !== person && !queue.some((queued) => queued === person)) {
    queue.push(person);
  }
  draw(person);
  next();
}

/** Asks about the next person, when none is being asked about. */
function next() {
  while (asking == null) {
    const person = queue.shift();
    if (person == null) return;
    const look = looks[person];
    if (look == null) continue;
    asking = person;
    const tag = `search:${person}`;
    const payload = {
      place: look.place,
      query: `from:${bare(person)}`,
      offset: 0,
    };
    const answer = host.ask("messages.search", payload, tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}

function handleReply(tag: string, answer: Answer) {
  const roomId = stripPrefix(tag, "room:");
  if (roomId != null) {
    const room = roomId;
    if (hasField(answer, "ok")) {
      const found = answer.ok;
      const name = asString(getField(found, "name"));
      if (name != null) {
        const named = (asBoolean(getField(found, "dm")) ?? false) ? "Direct Messages" : `#${name}`;
        roomNames[room] = named;
        const people = Object.entries(looks)
          .filter((item) => {
            const look = item[1];
            const nextShown = look.shown;
            return (
              typeof nextShown !== "string" &&
              nextShown?.variant === "Done" &&
              typeof nextShown.data !== "string" &&
              nextShown.data?.variant === "Message" &&
              nextShown.data.data.room === room
            );
          })
          .map((item) => {
            const person = item[0];
            return person;
          });
        for (const person of people) {
          draw(person);
        }
      }
    }
    return;
  }
  if (tag === SERVERS_TAG) {
    if (picker.serversAnswered(answer)) {
      getPage();
    }
    return;
  }
  const person = stripPrefix(tag, "search:");
  if (person == null) return;
  if (asking === asString(person)) {
    asking = undefined;
  }
  const place = looks[person]?.place;
  let shown: Look["shown"];
  if (hasField(answer, "ok")) {
    const page = answer.ok;
    const latest = newest(page, person);
    if (latest != null) {
      const last = latest;
      shown = {
        variant: "Done",
        data: {
          variant: "Message",
          data: last,
        },
      };
    } else if (latest == null && (asBoolean(getField(page, "indexing")) ?? false)) {
      shown = "Indexing";
    } else {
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
  } else if (hasField(answer, "denied")) {
    const reason = answerReason(answer);
    shown = {
      variant: "Failed",
      data: reason,
    };
  } else if (hasField(answer, "error")) {
    const message = answerReason(answer);
    shown = {
      variant: "Failed",
      data: message,
    };
  } else {
    shown = {
      variant: "Failed",
      data: `${format(answer, "?")}`,
    };
  }
  if (place != null && typeof shown === "object" && shown.variant === "Done") {
    const found = shown.data;
    remember(key(place, person), found);
    if (typeof found === "object" && !Object.hasOwn(roomNames, found.data.room)) {
      const { room } = found.data;
      const answer = host.ask("rooms.get", { room }, `room:${room}`);
      if (answer) handleReply(`room:${room}`, answer);
    }
  }
  {
    const look = looks[person];
    if (look != null) {
      look.shown = shown;
    }
  }
  draw(person);
  next();
}

function draw(person: string) {
  const look = looks[person];
  if (look == null) return;
  const options = getOptions();
  const head = ui.row([ui.heading(options.title)]);
  let tree;
  const shown = look.shown;
  if (shown === "Idle") {
    tree = ui.tree([
      head,
      ui.row([
        ui.tip(
          ui.small(ui.secondary("look", "Look up")),
          "Asks Discord's search for their newest message here. Discord limits how often an account may search",
        ),
      ]),
    ]);
  } else if (shown === "Loading") {
    tree = ui.tree([head, ui.row([ui.spinner("Looking up their last message")])]);
  } else if (shown === "Indexing") {
    tree = ui.tree([
      head,
      ui.row([
        ui.muted("Discord is still indexing this place"),
        ui.at_end(ui.small(ui.secondary("look", "Try again"))),
      ]),
    ]);
  } else if (typeof shown !== "string" && shown?.variant === "Failed") {
    const why = shown.data;
    tree = ui.tree([
      head,
      ui.row([
        ui.tip(ui.muted("Couldn't be looked up"), why),
        ui.at_end(ui.small(ui.secondary("look", "Try again"))),
      ]),
    ]);
  } else if (typeof shown !== "string" && shown?.variant === "Done") {
    const found = shown.data;
    let name;
    if (typeof found !== "string" && found?.variant === "Message") {
      const last = found.data;
      name = mapValue(roomNames[last.room], asString);
    } else if (found === "Nothing") {
      name = undefined;
    }
    tree = ui.tree(foundRows(found, options, appNowMs(), name));
  }
  if (tree) ui.set_slot_for("profile.section", person, tree);
}

function redrawAll() {
  for (const person of Object.keys(looks)) {
    draw(person);
  }
}

/** A message arrived or went: keep the kept dates right. */
function follow(event: Event) {
  if (Object.keys(currentKept).length === 0 || !host.boolean("live")) return;
  if (event.kind === "message_create") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message == null) return;
    arrived(message);
  } else if (event.kind === "message_delete") {
    const id = asString(getField(event.payload, "id")) ?? "";
    const gone = Object.entries(currentKept)
      .filter((item) => {
        const kept = item[1];
        const found = kept.found;
        return typeof found !== "string" && found?.variant === "Message" && found.data.message === id;
      })
      .map((item) => {
        const nextKey = item[0];
        return nextKey;
      });
    for (const item of gone) {
      delete currentKept[item];
      retain(order, (old) => old !== item);
      const people = Object.entries(looks)
        .filter(([person, look]) => key(look.place, person) === item)
        .map((nextItem) => {
          const person = nextItem[0];
          return person;
        });
      for (const person of people) {
        const look = looks[person];
        if (look != null) {
          look.shown = "Idle";
        }
        draw(person);
      }
    }
  }
}

function arrived(message: MessageView) {
  const author = bare(message.author.id);
  const server = room_parts(message.room)?.[0];
  const places = Object.keys(currentKept)
    .map((nextKey) => rsplitOnce(nextKey, "|"))
    .filter((value) => value != null)
    .filter(
      ([place, person]) =>
        person === author &&
        (place === message.room ||
          matchesValue(server, (nextServer) => nextServer !== "@me" && bare(place) === nextServer)),
    )
    .map((item) => item[0]);
  for (const place of places) {
    const last = {
      room: message.room,
      message: message.id,
      at: message.at,
      body: readable(message.body),
    } satisfies Last;
    remember(key(place, author), {
      variant: "Message",
      data: last,
    });
    const people = Object.entries(looks)
      .filter(([person, look]) => look.place === place && bare(person) === author)
      .map((nextItem) => {
        const person = nextItem[0];
        return person;
      });
    for (const person of people) {
      const look = looks[person];
      if (look != null) {
        look.shown = {
          variant: "Done",
          data: {
            variant: "Message",
            data: last,
          },
        };
      }
      draw(person);
    }
  }
}

function getOpen(person: string) {
  const shown = looks[person]?.shown;
  if (typeof shown === "object" && shown.variant === "Done" && typeof shown.data === "object") {
    const last = shown.data.data;
    const reply = callHost("messages.jump_to", {
      room: last.room,
      message: last.message,
    });
    if (!failed(reply) && (hasField(reply, "denied") || hasField(reply, "error"))) {
      const reason = answerReason(reply);
      ui.toast(`Couldn't open the message: ${reason}`);
    }
  }
}

function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    getPage();
    redrawAll();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  start();
  const opened = ProfileOpen.of(event);
  if (opened != null) {
    getOpened(opened);
  } else {
    follow(event);
  }
}

function handleInput(input: Input) {
  start();
  if (input.kind === "widget" && input.slot === "profile.section") {
    const id = input.id;
    const subject = input.subject;
    if (id === "look" || id === "refresh") {
      if (Object.hasOwn(looks, subject)) {
        enqueue(subject);
      }
    } else if (id === "open") {
      getOpen(subject);
    }
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    if (id === "#opened") {
      picker.refresh(host);
      getPage();
    } else if (picker.handleInput(host, id, value) || picker.takeRedraw()) {
      getPage();
    }
  }
}

register({
  activate() {
    start();
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
