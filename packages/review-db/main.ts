import { register, type Answer, type Batch, type Cell, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  div_ceil as divCeil,
  div_euclid as divEuclid,
  failed,
  filter as filterValue,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  insert,
  integer,
  is_object as isObject,
  json,
  map as mapValue,
  map_or as mapOr,
  otherwise as valueOr,
  parse as parseInteger,
  range,
  remove,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, httpBodyText } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import { Labels as PeopleLabels, Picker as PeoplePicker } from "../../kit/people";
import { ids_in, migrate } from "../../kit/settings";
import { discord_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const API = "https://manti.vendicated.dev/api/reviewdb";
export const REVIEWS_PER_PAGE = 50;
export const CARD_REVIEWS = 4;
export const SHORT = 200;
export const LINKS = [
  ["support", "https://github.com/sponsors/mantikafasi"],
  ["website", "https://reviewdb.mantikafasi.dev"],
  ["server", "https://discord.gg/eWPBSbvznt"],
];
export const FRESH_MS = 300_000;

/** A reviewer's picture, as the original draws it: their ReviewDB photo when it is on Discord's CDN, otherwise Discord's default avatar for their id. */
export function avatarSrc(sender: Json) {
  const photo = asString(getField(sender, "profilePhoto")) ?? "";
  const lower = photo.toLowerCase();
  if (
    (lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")) &&
    photo.length <= 2000
  ) {
    const bare = photo.split(/[?#]/, 1)[0] ?? photo;
    return `${bare}?size=32`;
  }
  const id = andThen(asString(getField(sender, "discordID")), (id) => parseInteger(id)) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}

export function isSystem(review: Json) {
  return getField(review, "type") === 3;
}

/** The reviews to show, the system ones first, as the original orders them. */
export function visible(answer: Json, look: Look, blocked: string[]) {
  const reviews = (asArray(getField(answer, "reviews")) ?? [])
    .filter((review) => look.show_warning || !(isSystem(review) && review?.id === 0))
    .filter((review) => !blocked.some((id) => asString(review?.sender?.discordID) === id));
  return reviews.sort((a, b) => Number(isSystem(b)) - Number(isSystem(a)));
}

export function reviewRows(review: Json, look: Look, expanded: boolean) {
  const sender = getField(review, "sender");
  const name = asString(sender?.username) ?? "someone";
  const when =
    look.hide_timestamps || isSystem(review)
      ? ""
      : (mapValue(asInteger(getField(review, "timestamp")), date) ?? 0);
  const marks = [];
  if (isSystem(review)) {
    marks.push(ui.badge("System", "accent"));
  }
  for (const badge of (asArray(sender?.badges) ?? []).slice(0, 4)) {
    const nextBadge = asString(badge?.name);
    if (nextBadge != null) {
      marks.push(ui.badge(nextBadge, "muted"));
    }
  }
  const score = asInteger(getField(review, "score"));
  if (getField(review, "id") !== 0 && score != null) {
    if (score !== 0) {
      const tone = score > 0 ? "success" : "danger";
      marks.push(ui.tip(ui.toned(ui.text(`**${score}**`), tone), "Score"));
    }
  }
  const comment = asString(getField(review, "comment")) ?? "";
  const header = ui.list_row(avatarSrc(sender), name, when, true, marks);
  header.width = 36;
  const under = (cell: Cell) => {
    const row = ui.row([cell]);
    row.indent = 3;
    return row;
  };
  const rows = [ui.row([header])];
  if ([...comment].length > SHORT && !expanded) {
    const cut = [...comment].slice(0, SHORT).join("");
    rows.push(under(ui.text(`${cut}...`)));
    const id = asInteger(getField(review, "id")) ?? 0;
    rows.push(under(ui.link(`more.${id}`, "Read more")));
  } else {
    rows.push(under(ui.text(comment)));
  }
  return rows;
}

/** `M/D/YYYY` for seconds since the Unix epoch. */
export function date(seconds: number) {
  const days = divEuclid(seconds, 86_400);
  const z = days + 719_468;
  const era = divEuclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${month}/${day}/${year}`;
}

/** The paginator under the reviews, as Discord's: Back, at most five page numbers around this one (this one marked), Next. */
export function paginator(nextPage: number, total: number) {
  const pages = Math.max(divCeil(total, REVIEWS_PER_PAGE), 1);
  const first = Math.min(Math.max(Math.max(0, nextPage - 2), 1), Math.max(Math.max(0, pages - 4), 1));
  const last = Math.min(first + 4, pages);
  const cells = [ui.enabled(ui.secondary("newer", "Back"), nextPage > 1)];
  for (const number of range(first, last + 1)) {
    const kind = number === nextPage ? "primary" : "secondary";
    cells.push(ui.button_kind(`page.${number}`, String(number), kind));
  }
  cells.push(ui.enabled(ui.secondary("older", "Next"), nextPage < pages));
  const row = ui.row(cells);
  row.center = true;
  return row;
}

/** The reviews dialog: "<name>'s Reviews (N Reviews)", the reviews, then the footer: the review box (signed out, so it says so) and the paginator. */
export function page(
  answer: Json,
  name: string,
  pageNumber: number,
  look: Look,
  blocked: string[],
  expanded: number[],
  server: boolean,
) {
  const total = integer(asUnsigned(getField(answer, "reviewCount")) ?? 0);
  const title = total > 0 ? `${name}'s Reviews (${total} Reviews)` : `${name}'s Reviews`;
  const rows = [ui.row([ui.title(title)])];
  const reviews = visible(answer, look, blocked);
  for (const [index, review] of reviews.entries()) {
    const id = asInteger(review?.id) ?? 0;
    if (index > 0) {
      rows.push(ui.row([ui.spacer()]));
    }
    rows.push(...reviewRows(review, look, expanded.includes(id)));
    if (rows.length > 220) break;
  }
  if (reviews.length === 0) {
    const what = server ? "server" : "user";
    rows.push(
      ui.row([ui.muted(`***Looks like nobody reviewed this ${what} yet. You could be the first!***`)]),
    );
  }
  rows.push(ui.row([ui.enabled(ui.input("review", "You need to authorize to review users!", ""), false)]));
  if (total > 0) {
    rows.push(paginator(pageNumber, total));
  }
  return ui.tree(rows);
}

/** The system review the original shows when ReviewDB couldn't be read. */
export function failure(message: string) {
  return {
    reviewCount: 0,
    hasNextPage: false,
    reviews: [
      {
        id: 0,
        type: 3,
        comment: message,
        timestamp: 0,
        sender: {
          discordID: "1134864775000629298",
          username: "ReviewDB",
          profilePhoto:
            "https://cdn.discordapp.com/avatars/1134864775000629298/3f87ad315b32ee464d84f1270c8d1b37.png",
          badges: [],
        },
      },
    ],
  };
}

/** What ReviewDB's answer says, or the original's words for a failure. */
export function readAnswer(answer: Answer) {
  const bodyTextValue = httpBodyText(answer);
  if (!failed(bodyTextValue) && bodyTextValue[0] === 200) {
    const body = bodyTextValue[1];
    return valueOr(json(body), (item: unknown) =>
      failure("An Error occured while fetching reviews. Please try again later."),
    );
  } else if (!failed(bodyTextValue) && bodyTextValue[0] === 429) {
    return failure("You are sending requests too fast. Wait a few seconds and try again.");
  } else {
    return failure("An Error occured while fetching reviews. Please try again later.");
  }
}
const host = new Host();

/** The dialog: whose reviews (Discord id), their name and the page (from 1). */
let showing: [string, string, number] | undefined = undefined;

/** Whether the dialog shows a server's reviews. */
let currentServer = false;

/** The page the dialog shows, as ReviewDB answered it. */
let currentAnswer: Json | undefined = undefined;

/** Reviews whose whole comment is shown. */
let currentExpanded: number[] = [];

/** Profiles waiting for their reviews: Discord id, and the person as the event named them. */
const waiting: Record<string, string> = Object.create(null);

/** Reviews already read for a profile, and when. */
let seen: Record<string, [number, Json]> = Object.create(null);

/** The people the account blocked on Discord. */
let blockedPeople: string[] = [];

/** Reviewers to hide, picked by name (their reviews' authors are offered). */
const hidden = PeoplePicker.named("hidden")
  .withLabels(
    Object.assign(PeopleLabels.defaults(), {
      list: "Reviewers to hide",
      add: "Hide a reviewer",
      empty_except: "Nobody yet: every reviewer's reviews show.",
      nobody:
        "Your friends, the people in the open conversation and the reviewers of the reviews you open show up here.",
    }),
  )
  .withFixed(false);

function withLook() {
  return Object.assign(new Look(), {
    show_warning: host.boolean("notices"),
    hide_timestamps: host.boolean("hide_timestamps"),
  });
}

/** Reviewers hidden: the IDs listed, and with Hide Blocked Users the people blocked on Discord. */
function blockedIds() {
  const blocked = hidden.people.people.map((person) => person.id);
  if (host.boolean("hide_blocked")) {
    blocked.push(...blockedPeople);
  }
  return blocked;
}

/** The name the dialog's title gives, as the original's (their username). */
function nameOf(person: string) {
  const reply = host.ask(
    "people.get",
    {
      person,
    },
    "name",
  );
  if (reply != null && hasField(reply, "ok") && isObject(reply.ok)) {
    const found = reply.ok;
    return asString(getField(found, "username")) ?? asString(getField(found, "name")) ?? "Someone";
  } else {
    return "Someone";
  }
}

function open(person: string) {
  const discordIdValue = discord_id(person);
  if (discordIdValue == null) {
    ui.toast("ReviewDB only has reviews of Discord accounts");
    return;
  }
  const id = discordIdValue;
  const name = nameOf(person);
  currentServer = false;
  currentExpanded = [];
  fetch(id, name, 1);
}

/** A server's reviews, from its menu, under its name. */
function openServer(target: string) {
  const match = (discord_id(target) ?? target.split(":").at(-1)) || undefined;
  if (match == null) return;
  const id = match;
  let name;
  const reply = host.ask("servers.list", {}, "servers");
  if (reply != null && hasField(reply, "ok") && Array.isArray(reply.ok)) {
    const servers = reply.ok;
    name =
      andThen(
        servers.find((server) => asString(getField(server, "id")) === asString(id)),
        (server) => asString(getField(server, "name")),
      ) ?? "This server";
  } else {
    name = "This server";
  }
  currentServer = true;
  currentExpanded = [];
  fetch(id, name, 1);
}

function fetch(id: string, name: string, nextPage: number) {
  const offset = (nextPage - 1) * REVIEWS_PER_PAGE;
  const url =
    offset > 0
      ? `${API}/users/${id}/reviews?offset=${offset}&limit=${REVIEWS_PER_PAGE}`
      : `${API}/users/${id}/reviews?limit=${REVIEWS_PER_PAGE}`;
  ui.dialog(ui.tree([ui.row([ui.title(`${name}'s Reviews`)]), ui.row([ui.spinner("Loading reviews")])]));
  showing = [id, name, nextPage];
  ask("http.fetch", httpGet(url), "reviews");
}

function drawDialog() {
  const entry = [showing, currentAnswer] as const;
  if (!(entry[0] != null && entry[1] != null)) return;
  const name = getField(entry, 0)[1];
  const pageNumber = getField(entry, 0)[2];
  const answer = entry[1];
  const blocked = blockedIds();
  const nextBlocked = blocked.map(asString);
  ui.dialog(page(answer, name, pageNumber, withLook(), nextBlocked, currentExpanded, currentServer));
}

/** A profile opened: its card, from what was read lately or a request to ReviewDB (which answers later). */
function profile(person: string) {
  const discordIdValue = discord_id(person);
  if (discordIdValue == null) return;
  const id = discordIdValue;
  if (!host.boolean("section")) {
    ui.clear_slot_for("profile.section", person);
    return;
  }
  const now = appNowMs();
  const saved = getField(seen, id);
  if (saved != null) {
    const [at, answer] = saved;
    if (Math.max(0, now - at) < FRESH_MS) {
      drawCard(person, answer);
      return;
    }
  }
  insert(waiting, id, person);
  const url = `${API}/users/${id}/reviews?limit=${CARD_REVIEWS}`;
  ask("http.fetch", httpGet(url), `section:${id}`);
}

/** The original's profile card: "User Reviews" and the newest reviewers' avatars, the fourth "+N" when there are more; "No reviews yet" or "User opted out" otherwise. Pressing it opens the reviews. */
function drawCard(person: string, answer: Json) {
  const total = asUnsigned(getField(answer, "reviewCount")) ?? 0;
  const optedOut = getField(answer, "hasOptedOut") === true;
  const avatars = [];
  if (total > 0) {
    const reviews = (asArray(getField(answer, "reviews")) ?? [])
      .filter((review) => review?.id !== 0)
      .slice(0, CARD_REVIEWS);
    for (const [index, review] of reviews.entries()) {
      if (index === 3 && total > 4) {
        avatars.push(ui.muted(`+${total - 3}`));
        break;
      }
      const sender = review?.sender;
      const picture = ui.image(avatarSrc(sender), asString(sender?.username) ?? "reviewer");
      picture.width = 24;
      picture.height = 24;
      picture.round = true;
      avatars.push(picture);
    }
  }
  let under;
  if (total > 0) {
    under = "";
  } else if (optedOut) {
    under = "User opted out";
  } else {
    under = "No reviews yet";
  }
  const card = ui.list_row("", "User Reviews", under, false, avatars);
  if (!optedOut) {
    card.id = "open";
  }
  ui.set_slot_for("profile.section", person, ui.tree([ui.row([card])]));
}

/** The settings page: the original's settings and buttons, then the port's own. */
function drawPage() {
  const rows = [
    ui.row([ui.settings_form(["notices", "hide_timestamps", "hide_blocked", "section"])]),
    ui.end_buttons([
      ui.link_button("website", "ReviewDB website"),
      ui.link_button("server", "ReviewDB support server"),
      ui.button_kind("support", "Support ReviewDB development", "success"),
    ]),
    ui.row([
      ui.muted(
        "Authorize with ReviewDB, Notify about new reviews and Manage Blocked Users need ReviewDB's sign-in, which a Yapfast plugin can't do: reading only.",
      ),
    ]),
  ];
  rows.push(
    ...hidden.rows("Their reviews are left out, as Hide Blocked Users leaves out the people you blocked."),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (hidden.handleResults(tag, answer)) {
    drawPage();
    return;
  }
  if (tag === "blocked") {
    if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
      const people = answer.ok;
      blockedPeople = people
        .map((person) => asString(getField(person, "id")))
        .filter((value) => value != null)
        .map(discord_id)
        .filter((value) => value != null);
    }
    return;
  }
  {
    const id = stripPrefix(tag, "section:");
    if (id != null) {
      const removeValue = remove(waiting, id);
      if (removeValue == null) return;
      const person = removeValue;
      const bodyTextValue = httpBodyText(answer);

      if (!failed(bodyTextValue) && bodyTextValue[0] === 200) {
        const body = bodyTextValue[1];
        const response = json(body);
        if (!failed(response)) {
          insert(seen, id, [appNowMs(), response]);
          drawCard(person, response);
        }
      }
      return;
    }
  }
  if (tag === "name") {
    if (!showing || currentServer || !hasField(answer, "ok")) return;
    const name = asString(getField(answer.ok, "username")) ?? asString(getField(answer.ok, "name"));
    if (name) {
      showing[1] = name;
      drawDialog();
    }
    return;
  }
  if (tag !== "reviews") return;
  const nextAnswer = readAnswer(answer);
  if (nextAnswer?.reviews[0]?.sender?.username === "ReviewDB" && nextAnswer?.reviewCount === 0) {
    ui.toast(asString(nextAnswer?.reviews[0]?.comment) ?? "");
  }
  for (const review of asArray(nextAnswer?.reviews) ?? []) {
    const sender = review?.sender;
    const id = filterValue(asString(sender?.discordID), (id) => id !== "1134864775000629298");
    if (id != null) {
      hidden.seen(id, asString(sender?.username) ?? "", avatarSrc(sender));
    }
  }
  currentAnswer = nextAnswer;
  drawDialog();
}

function activate(): undefined {
  host.load(manifest);
  migrate(host, "blocked", "hidden", (old: Json) => {
    const saved = asString(old);
    if (saved == null) return;
    const people = ids_in(saved).map((id) => ({
      id,
      name: `User ${id}`,
    }));
    return people.length !== 0
      ? {
          allow: false,
          people,
        }
      : undefined;
  });
  hidden.load(host);
  ui.clear_slot("profile.section");
  ask("people.blocked", {}, "blocked");
  drawPage();
  return;
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    seen = Object.create(null);
    drawDialog();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  const opened = ProfileOpen.of(event);
  if (opened != null) {
    profile(opened.person);
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "menu" && input.action === "reviews") {
    const target = input.target;
    open(target);
  } else if (input.kind === "menu" && input.action === "server_reviews") {
    const target = input.target;
    openServer(target);
  } else if (input.kind === "widget" && input.slot === "profile.section" && input.id === "open") {
    const subject = input.subject;
    open(subject);
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    const saved = showing;
    if (saved == null) return;
    const person = saved[0];
    const name = saved[1];
    const nextPage = saved[2];
    const pages = mapOr(currentAnswer, 1, (answer) =>
      Math.max(divCeil(integer(asUnsigned(getField(answer, "reviewCount")) ?? 0), REVIEWS_PER_PAGE), 1),
    );
    if (id === "older" && nextPage < pages) {
      fetch(person, name, nextPage + 1);
    } else if (id === "newer" && nextPage > 1) {
      fetch(person, name, nextPage - 1);
    } else {
      const number = andThen(stripPrefix(id, "page."), (number) => parseInteger(number));
      if (number != null) {
        if (number !== nextPage && number >= 1 && number < pages + 1) {
          fetch(person, name, number);
        }
      } else {
        const review = andThen(stripPrefix(id, "more."), (review) => parseInteger(review));
        if (review != null) {
          insert(currentExpanded, review);
          drawDialog();
        }
      }
    }
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    if (id === "#opened") {
      hidden.refresh(host);
      drawPage();
    } else {
      const match = LINKS.find((item) => {
        const link = item[0];
        return link === id;
      });
      if (match != null) {
        const url = match[1];
        host.ask(
          "open.url",
          {
            url,
          },
          "open",
        );
      } else if (hidden.handleInput(host, id, value)) {
        seen = Object.create(null);
        drawDialog();
        drawPage();
      } else if (hidden.takeRedraw()) {
        drawPage();
      }
    }
  } else if (input.kind === "dismissed" && input.slot === "dialog") {
    showing = undefined;
    currentAnswer = undefined;
  }
}

export class Look {
  show_warning = false;
  hide_timestamps = false;
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
