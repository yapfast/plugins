import { register, type Answer, type Batch, type Cell, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, httpBodyText } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import * as peopleLib from "../../kit/people";
import { ids_in, migrate } from "../../kit/settings";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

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
  const photo = h.as_str(h.get(sender, "profilePhoto")) ?? "";
  const lower = photo.toLowerCase();
  if (
    (h.starts_with(lower, "https://cdn.discordapp.com/") ||
      h.starts_with(lower, "https://media.discordapp.net/")) &&
    h.len(photo) <= 2000
  ) {
    const bare = h.split(photo, ["?", "#"]).next() ?? photo;
    return `${bare}?size=32`;
  }
  const id = h.and_then(h.as_str(h.get(sender, "discordID")), (id) => h.ok(h.parse(id))) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}

export function isSystem(review: Json) {
  return h.get(review, "type") === 3;
}

/** The reviews to show, the system ones first, as the original orders them. */
export function visible(answer: Json, look: Look, blocked: string[]) {
  const reviews = h.collect(
    h.filter(
      h.filter(
        h.iter(h.as_array(h.get(answer, "reviews"))),
        (review) => look.show_warning || !(isSystem(review) && review?.id === 0),
      ),
      (review) => !blocked.some((id) => h.equal(h.as_str(review?.sender?.discordID), id)),
    ),
  );
  const partitionResult = h.partition(h.iter(reviews), (review) => isSystem(review));
  const [system, normal] = partitionResult;
  return h.collect(h.chain(h.iter(system), normal));
}

export function reviewRows(review: Json, look: Look, expanded: boolean) {
  const sender = h.get(review, "sender");
  const name = h.as_str(sender?.username) ?? "someone";
  const when =
    look.hide_timestamps || isSystem(review) ? "" : (h.map(h.as_i64(h.get(review, "timestamp")), date) ?? 0);
  let marks = [];
  if (isSystem(review)) {
    marks.push(uiLib.badge("System", "accent"));
  }
  for (const item of h.items(h.iter(h.as_array(sender?.badges)).take(4))) {
    const badge = item;
    const nextBadge = h.as_str(badge?.name);
    if (nextBadge != null) {
      marks.push(uiLib.badge(nextBadge, "muted"));
    }
  }
  let entry;
  let score;
  if (
    h.get(review, "id") !== 0 &&
    ((entry = h.as_i64(h.get(review, "score"))), entry != null) &&
    ((score = entry), true)
  ) {
    if (score !== 0) {
      const tone = score > 0 ? "success" : "danger";
      marks.push(uiLib.tip(uiLib.toned(uiLib.text(`**${score}**`), tone), "Score"));
    }
  }
  const comment = h.as_str(h.get(review, "comment")) ?? "";
  const header = uiLib.list_row(avatarSrc(sender), name, when, true, marks);
  header.width = 36;
  const under = (cell: Cell) => {
    const row = uiLib.row([cell]);
    row.indent = 3;
    return row;
  };
  let rows = [uiLib.row([header])];
  if (h.chars(comment).count() > SHORT && !expanded) {
    const cut = h.joinText(h.chars(comment).take(SHORT));
    rows = h.append(rows, under(uiLib.text(`${cut}...`)));
    const id = h.as_i64(h.get(review, "id")) ?? 0;
    rows = h.append(rows, under(uiLib.link(`more.${id}`, "Read more")));
  } else {
    rows = h.append(rows, under(uiLib.text(comment)));
  }
  return rows;
}

/** `M/D/YYYY` for seconds since the Unix epoch. */
export function date(seconds: number) {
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
  return `${month}/${day}/${year}`;
}

/** The paginator under the reviews, as Discord's: Back, at most five page numbers around this one (this one marked), Next. */
export function paginator(nextPage: number, total: number) {
  const pages = Math.max(h.div_ceil(total, REVIEWS_PER_PAGE), 1);
  const first = Math.min(Math.max(h.saturating_sub(nextPage, 2), 1), Math.max(h.saturating_sub(pages, 4), 1));
  const last = Math.min(first + 4, pages);
  let cells = [uiLib.enabled(uiLib.secondary("newer", "Back"), nextPage > 1)];
  for (const number of h.items(h.range(first, last + 1))) {
    const kind = h.equal(number, nextPage) ? "primary" : "secondary";
    cells = h.append(cells, uiLib.button_kind(`page.${number}`, h.to_string(number), kind));
  }
  cells = h.append(cells, uiLib.enabled(uiLib.secondary("older", "Next"), nextPage < pages));
  const row = uiLib.row(cells);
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
  const total = h.integer(h.as_u64(h.get(answer, "reviewCount")) ?? 0);
  const title = total > 0 ? `${name}'s Reviews (${total} Reviews)` : `${name}'s Reviews`;
  let rows = [uiLib.row([uiLib.title(title)])];
  const reviews = visible(answer, look, blocked);
  for (const item of h.items(h.enumerate(h.iter(reviews)))) {
    const [index, review] = item;
    const id = h.as_i64(review?.id) ?? 0;
    if (index > 0) {
      rows = h.append(rows, uiLib.row([uiLib.spacer()]));
    }
    rows = h.extended(rows, reviewRows(review, look, h.contains(expanded, id)));
    if (rows.length > 220) break;
  }
  if (reviews.length === 0) {
    const what = server ? "server" : "user";
    rows = h.append(
      rows,
      uiLib.row([uiLib.muted(`***Looks like nobody reviewed this ${what} yet. You could be the first!***`)]),
    );
  }
  rows = h.append(
    rows,
    uiLib.row([uiLib.enabled(uiLib.input("review", "You need to authorize to review users!", ""), false)]),
  );
  if (total > 0) {
    rows = h.append(rows, paginator(pageNumber, total));
  }
  return uiLib.tree(rows);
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
  const bodyTextResult = httpBodyText(answer);
  if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
    const body = bodyTextResult[1];
    return h.otherwise(h.json(body), (item: unknown) =>
      failure("An Error occured while fetching reviews. Please try again later."),
    );
  } else if (!h.failed(bodyTextResult) && bodyTextResult[0] === 429) {
    return failure("You are sending requests too fast. Wait a few seconds and try again.");
  } else {
    return failure("An Error occured while fetching reviews. Please try again later.");
  }
}

export class ReviewDb {
  host = new Host();

  /** The dialog: whose reviews (Discord id), their name and the page (from 1). */
  showing: [string, string, number] | undefined = undefined;

  /** Whether the dialog shows a server's reviews. */
  server = false;

  /** The page the dialog shows, as ReviewDB answered it. */
  answer: Json | undefined = undefined;

  /** Reviews whose whole comment is shown. */
  expanded: number[] = [];

  /** Profiles waiting for their reviews: Discord id, and the person as the event named them. */
  waiting: Record<string, string> = Object.create(null);

  /** Reviews already read for a profile, and when. */
  seen: Record<string, [number, Json]> = Object.create(null);

  /** The people the account blocked on Discord. */
  blocked_people: string[] = [];

  /** Reviewers to hide, picked by name (their reviews' authors are offered). */
  hidden = peopleLib.Picker.defaults();

  static defaults() {
    return Object.assign(new ReviewDb(), {
      host: new Host(),
      showing: undefined,
      server: false,
      answer: undefined,
      expanded: [],
      waiting: Object.create(null),
      seen: Object.create(null),
      blocked_people: [],
      hidden: peopleLib.Picker.named("hidden")
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Reviewers to hide",
            add: "Hide a reviewer",
            empty_except: "Nobody yet: every reviewer's reviews show.",
            nobody:
              "Your friends, the people in the open conversation and the reviewers of the reviews you open show up here.",
          }),
        )
        .withFixed(false),
    });
  }

  withLook() {
    return Object.assign(new Look(), {
      show_warning: this.host.boolean("notices"),
      hide_timestamps: this.host.boolean("hide_timestamps"),
    });
  }

  /** Reviewers hidden: the IDs listed, and with Hide Blocked Users the people blocked on Discord. */
  blocked() {
    let blocked = this.hidden.people.people.map((person) => h.clone(person.id));
    if (this.host.boolean("hide_blocked")) {
      blocked = h.extended(blocked, h.clone(h.iter(this.blocked_people)));
    }
    return blocked;
  }

  /** The name the dialog's title gives, as the original's (their username). */
  nameOf(person: string) {
    const askResult = this.host.ask(
      "people.get",
      {
        person,
      },
      "name",
    );
    if (askResult != null && h.has(askResult, "ok") && h.is_object(askResult.ok)) {
      const found = askResult.ok;
      return h.as_str(h.get(found, "username")) ?? h.as_str(h.get(found, "name")) ?? "Someone";
    } else {
      return "Someone";
    }
  }

  open(person: string) {
    const discordIdResult = discord_id(person);
    if (discordIdResult == null) {
      uiLib.toast("ReviewDB only has reviews of Discord accounts");
      return;
    }
    const id = discordIdResult;
    const name = this.nameOf(person);
    this.server = false;
    this.expanded = h.clear(this.expanded);
    this.fetch(id, name, 1);
  }

  /** A server's reviews, from its menu, under its name. */
  openServer(target: string) {
    const filterResult = h.filter(
      h.otherwise(discord_id(target), () => h.rsplit(target, ":").next()),
      (id) => !h.is_empty(id),
    );
    if (filterResult == null) return;
    const id = filterResult;
    let name;
    const askResult = this.host.ask("servers.list", {}, "servers");
    if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
      const servers = askResult.ok;
      name =
        h.and_then(
          servers.find((server) => h.equal(h.as_str(h.get(server, "id")), h.as_str(id))),
          (server) => h.as_str(h.get(server, "name")),
        ) ?? "This server";
    } else {
      name = "This server";
    }
    this.server = true;
    this.expanded = h.clear(this.expanded);
    this.fetch(id, name, 1);
  }

  fetch(id: string, name: string, nextPage: number) {
    const offset = (nextPage - 1) * REVIEWS_PER_PAGE;
    const url =
      offset > 0
        ? `${API}/users/${id}/reviews?offset=${offset}&limit=${REVIEWS_PER_PAGE}`
        : `${API}/users/${id}/reviews?limit=${REVIEWS_PER_PAGE}`;
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title(`${name}'s Reviews`)]),
        uiLib.row([uiLib.spinner("Loading reviews")]),
      ]),
    );
    this.showing = [id, name, nextPage];
    this.ask("http.fetch", h.http_HttpRequest_get(url), "reviews");
  }

  drawDialog() {
    const entry = [this.showing, this.answer] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const name = h.get(entry, 0)[1];
    const pageNumber = h.get(entry, 0)[2];
    const answer = entry[1];
    const blocked = this.blocked();
    const nextBlocked = h.collect(h.map(h.iter(blocked), h.as_str));
    uiLib.dialog(page(answer, name, pageNumber, this.withLook(), nextBlocked, this.expanded, this.server));
  }

  /** A profile opened: its card, from what was read lately or a request to ReviewDB (which answers later). */
  profile(person: string) {
    const discordIdResult = discord_id(person);
    if (discordIdResult == null) return;
    const id = discordIdResult;
    if (!this.host.boolean("section")) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }
    const now = appNowMs();
    const cloneResult = h.clone(h.get(this.seen, id));
    if (cloneResult != null) {
      const [at, answer] = cloneResult;
      if (h.saturating_sub(now, at) < FRESH_MS) {
        this.drawCard(person, answer);
        return;
      }
    }
    h.insert(this.waiting, h.clone(id), person);
    const url = `${API}/users/${id}/reviews?limit=${CARD_REVIEWS}`;
    this.ask("http.fetch", h.http_HttpRequest_get(url), `section:${id}`);
  }

  /** The original's profile card: "User Reviews" and the newest reviewers' avatars, the fourth "+N" when there are more; "No reviews yet" or "User opted out" otherwise. Pressing it opens the reviews. */
  drawCard(person: string, answer: Json) {
    const total = h.as_u64(h.get(answer, "reviewCount")) ?? 0;
    const optedOut = h.get(answer, "hasOptedOut") === true;
    let avatars = [];
    if (total > 0) {
      const reviews = h.collect(
        h
          .filter(h.iter(h.as_array(h.get(answer, "reviews"))), (review) => review?.id !== 0)
          .take(CARD_REVIEWS),
      );
      for (const item of h.items(h.enumerate(h.iter(reviews)))) {
        const [index, review] = item;
        if (index === 3 && total > 4) {
          avatars.push(uiLib.muted(`+${total - 3}`));
          break;
        }
        const sender = review?.sender;
        const picture = uiLib.image(avatarSrc(sender), h.as_str(sender?.username) ?? "reviewer");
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
    const card = uiLib.list_row("", "User Reviews", under, false, avatars);
    if (!optedOut) {
      card.id = "open";
    }
    uiLib.set_slot_for("profile.section", person, uiLib.tree([uiLib.row([card])]));
  }

  /** The settings page: the original's settings and buttons, then the port's own. */
  drawPage() {
    let rows = [
      uiLib.row([uiLib.settings_form(["notices", "hide_timestamps", "hide_blocked", "section"])]),
      uiLib.end_buttons([
        uiLib.link_button("website", "ReviewDB website"),
        uiLib.link_button("server", "ReviewDB support server"),
        uiLib.button_kind("support", "Support ReviewDB development", "success"),
      ]),
      uiLib.row([
        uiLib.muted(
          "Authorize with ReviewDB, Notify about new reviews and Manage Blocked Users need ReviewDB's sign-in, which a Yapfast plugin can't do: reading only.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      this.hidden.rows(
        "Their reviews are left out, as Hide Blocked Users leaves out the people you blocked.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (this.hidden.handleResults(tag, answer)) {
      this.drawPage();
      return;
    }
    if (tag === "blocked") {
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const people = answer.ok;
        this.blocked_people = h.collect(
          h.filter_map(
            h.filter_map(h.iter(people), (person) => h.as_str(h.get(person, "id"))),
            discord_id,
          ),
        );
      }
      return;
    }
    {
      const id = h.strip_prefix(tag, "section:");
      if (id != null) {
        const removeResult = h.remove(this.waiting, id);
        if (removeResult == null) return;
        const person = removeResult;
        const bodyTextResult = httpBodyText(answer);
        let entry;
        let answer36;
        if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
          const body = bodyTextResult[1];
          if (((entry = h.json(body)), !h.failed(entry)) && ((answer36 = entry), true)) {
            h.insert(this.seen, id, [appNowMs(), h.clone(answer36)]);
            this.drawCard(person, answer36);
          }
        }
        return;
      }
    }
    if (tag === "name") {
      if (!this.showing || this.server || !h.has(answer, "ok")) return;
      const name = h.as_str(h.get(answer.ok, "username")) ?? h.as_str(h.get(answer.ok, "name"));
      if (name) {
        this.showing[1] = name;
        this.drawDialog();
      }
      return;
    }
    if (tag !== "reviews") return;
    const nextAnswer = readAnswer(answer);
    if (nextAnswer?.reviews[0]?.sender?.username === "ReviewDB" && nextAnswer?.reviewCount === 0) {
      uiLib.toast(h.as_str(nextAnswer?.reviews[0]?.comment) ?? "");
    }
    for (const review of h.items(h.iter(h.as_array(nextAnswer?.reviews)))) {
      const sender = review?.sender;
      const filterResult = h.filter(h.as_str(sender?.discordID), (id) => id !== "1134864775000629298");
      if (filterResult != null) {
        const id = filterResult;
        this.hidden.seen(id, h.as_str(sender?.username) ?? "", avatarSrc(sender));
      }
    }
    this.answer = nextAnswer;
    this.drawDialog();
  }

  activate() {
    try {
      this.host.load(manifest);
      migrate(this.host, "blocked", "hidden", (old: Json) => {
        try {
          const people = ids_in(h.requireValue(h.as_str(old))).map((id) => ({
            id,
            name: `User ${id}`,
          }));
          return people.length !== 0
            ? {
                allow: false,
                people,
              }
            : undefined;
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.hidden.load(this.host);
      uiLib.clear_slot("profile.section");
      this.ask("people.blocked", {}, "blocked");
      this.drawPage();
      return;
    } catch (error) {
      return h.propagate(error);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.seen = h.clear(this.seen);
      this.drawDialog();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      this.profile(opened.person);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "reviews") {
      const target = input.target;
      this.open(target);
    } else if (input.kind === "menu" && input.action === "server_reviews") {
      const target = input.target;
      this.openServer(target);
    } else if (input.kind === "widget" && input.slot === "profile.section" && input.id === "open") {
      const subject = input.subject;
      this.open(subject);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const cloneResult = h.clone(this.showing);
      if (cloneResult == null) return;
      const person = cloneResult[0];
      const name = cloneResult[1];
      const nextPage = cloneResult[2];
      const pages = h.map_or(this.answer, 1, (answer) =>
        Math.max(h.div_ceil(h.integer(h.as_u64(h.get(answer, "reviewCount")) ?? 0), REVIEWS_PER_PAGE), 1),
      );
      if (id === "older" && nextPage < pages) {
        this.fetch(person, name, nextPage + 1);
      } else if (id === "newer" && nextPage > 1) {
        this.fetch(person, name, nextPage - 1);
      } else {
        const andThenResult = h.and_then(h.strip_prefix(id, "page."), (number) => h.ok(h.parse(number)));
        if (andThenResult != null) {
          const number = andThenResult;
          if (!h.equal(number, nextPage) && h.contains(h.range(1, pages + 1), number)) {
            this.fetch(person, name, number);
          }
        } else {
          const nextAndThenResult = h.and_then(h.strip_prefix(id, "more."), (review) =>
            h.ok(h.parse(review)),
          );
          if (nextAndThenResult != null) {
            const review = nextAndThenResult;
            h.insert(this.expanded, review);
            this.drawDialog();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.hidden.refresh(this.host);
        this.drawPage();
      } else {
        const findResult = LINKS.find((item) => {
          const link = item[0];
          return link === id;
        });
        if (findResult != null) {
          const url = findResult[1];
          this.host.ask(
            "open.url",
            {
              url,
            },
            "open",
          );
        } else if (this.hidden.handleInput(this.host, id, value)) {
          this.seen = h.clear(this.seen);
          this.drawDialog();
          this.drawPage();
        } else if (this.hidden.takeRedraw()) {
          this.drawPage();
        }
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.showing = undefined;
      this.answer = undefined;
    }
  }
}

export class Look {
  show_warning = false;
  hide_timestamps = false;
}

const plugin = ReviewDb.defaults();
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
