import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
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
export function avatar_src(sender) {
  let photo = h.as_str(sender?.["profilePhoto"]) ?? "";
  let lower = photo.toLowerCase();
  if (
    (h.starts_with(lower, "https://cdn.discordapp.com/") ||
      h.starts_with(lower, "https://media.discordapp.net/")) &&
    h.len(photo) <= 2000
  ) {
    let bare = h.split(photo, ["?", "#"]).next() ?? photo;
    return `${bare}?size=32`;
  }

  let id = h.and_then(h.as_str(sender?.["discordID"]), (id) => h.ok(h.parse(id))) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}
export function is_system(review) {
  return h.equal(review?.["type"], 3);
}
export function visible(answer, look, blocked) {
  let reviews = h.collect(
    h.filter(
      h.filter(
        h.iter(h.as_array(answer?.["reviews"])),
        (review) => look.show_warning || !(is_system(review) && h.equal(review?.["id"], 0)),
      ),
      (review) => !h.any(h.iter(blocked), (id) => h.equal(h.as_str(review?.["sender"]?.["discordID"]), id)),
    ),
  );
  let value1 = h.partition(h.iter(reviews), (review) => is_system(review));
  let system = value1[0];
  let normal = value1[1];
  return h.collect(h.chain(h.iter(system), normal));
}
export function review_rows(review, look, expanded) {
  let sender = review?.["sender"];
  let name = h.as_str(sender?.["username"]) ?? "someone";
  let when2;
  if (look.hide_timestamps || is_system(review)) {
    when2 = "";
  } else {
    when2 = h.map(h.as_i64(review?.["timestamp"]), date) ?? 0;
  }

  let marks = [];
  if (is_system(review)) {
    marks = h.append(marks, uiLib.badge("System", "accent"));
  }

  for (const item3 of h.items(h.iter(h.as_array(sender?.["badges"])).take(4))) {
    let badge = item3;
    {
      let badge5 = h.as_str(badge?.["name"]);
      if (badge5 != null) {
        marks = h.append(marks, uiLib.badge(badge5, "muted"));
      }
    }
  }
  {
    let value6;
    let score;
    if (
      !h.equal(review?.["id"], 0) &&
      ((value6 = h.as_i64(review?.["score"])), value6 != null) &&
      ((score = value6), true)
    ) {
      if (!h.equal(score, 0)) {
        let tone7;
        if (score > 0) {
          tone7 = "success";
        } else {
          tone7 = "danger";
        }

        marks = h.append(marks, uiLib.tip(uiLib.toned(uiLib.text(`**${score}**`), tone7), "Score"));
      }
    }
  }
  let comment = h.as_str(review?.["comment"]) ?? "";
  let header = uiLib.list_row(avatar_src(sender), name, when2, true, marks);
  header["width"] = 36;
  let under = (cell) => {
    let row = uiLib.row([cell]);
    row["indent"] = 3;
    return row;
  };
  let rows = [uiLib.row([header])];
  if (h.chars(comment).count() > SHORT && !expanded) {
    let cut = h.joinText(h.chars(comment).take(SHORT));
    rows = h.append(rows, under(uiLib.text(`${cut}...`)));
    let id = h.as_i64(review?.["id"]) ?? 0;
    rows = h.append(rows, under(uiLib.link(`more.${id}`, "Read more")));
  } else {
    rows = h.append(rows, under(uiLib.text(comment)));
  }

  return rows;
}
export function date(seconds) {
  let days = h.div_euclid(seconds, 86_400);
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month8;
  if (mp < 10) {
    month8 = mp + 3;
  } else {
    month8 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month8 <= 2);
  return `${month8}/${day}/${year}`;
}
export function paginator(page9, total) {
  let pages = Math.max(h.div_ceil(total, REVIEWS_PER_PAGE), 1);
  let first = Math.min(Math.max(h.saturating_sub(page9, 2), 1), Math.max(h.saturating_sub(pages, 4), 1));
  let last = Math.min(first + 4, pages);
  let cells = [uiLib.enabled(uiLib.secondary("newer", "Back"), page9 > 1)];
  for (const item10 of h.items(h.range(first, last + 1))) {
    let number = item10;
    let kind11;
    if (h.equal(number, page9)) {
      kind11 = "primary";
    } else {
      kind11 = "secondary";
    }

    cells = h.append(cells, uiLib.button_kind(`page.${number}`, h.to_string(number), kind11));
  }
  cells = h.append(cells, uiLib.enabled(uiLib.secondary("older", "Next"), page9 < pages));
  let row = uiLib.row(cells);
  row["center"] = true;
  return row;
}
export function page(answer, name, page_number, look, blocked, expanded, server) {
  let total = h.integer(h.as_u64(answer?.["reviewCount"]) ?? 0);
  let title12;
  if (total > 0) {
    title12 = `${name}'s Reviews (${total} Reviews)`;
  } else {
    title12 = `${name}'s Reviews`;
  }

  let rows = [uiLib.row([uiLib.title(title12)])];
  let reviews = visible(answer, look, blocked);
  for (const item13 of h.items(h.enumerate(h.iter(reviews)))) {
    let index = item13[0];
    let review = item13[1];
    let id = h.as_i64(review?.["id"]) ?? 0;
    if (index > 0) {
      rows = h.append(rows, uiLib.row([uiLib.spacer()]));
    }

    rows = h.extended(rows, review_rows(review, look, h.contains(expanded, id)));
    if (h.len(rows) > 220) {
      break;
    }
  }
  if (h.is_empty(reviews)) {
    let what14;
    if (server) {
      what14 = "server";
    } else {
      what14 = "user";
    }

    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(`***Looks like nobody reviewed this ${what14} yet. You could be the first!***`),
      ]),
    );
  }

  rows = h.append(
    rows,
    uiLib.row([uiLib.enabled(uiLib.input("review", "You need to authorize to review users!", ""), false)]),
  );
  if (total > 0) {
    rows = h.append(rows, paginator(page_number, total));
  }

  return uiLib.tree(rows);
}
export function failure(message) {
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
export function read_answer(answer) {
  const value15 = hostLib.body_text(answer);
  if (!h.failed(value15) && value15[0] === 200) {
    let body = value15[1];
    return h.otherwise(h.json(body), (arg16) =>
      failure("An Error occured while fetching reviews. Please try again later."),
    );
  } else if (!h.failed(value15) && value15[0] === 429) {
    return failure("You are sending requests too fast. Wait a few seconds and try again.");
  } else {
    return failure("An Error occured while fetching reviews. Please try again later.");
  }
}
export class ReviewDb {
  host = new hostLib.Host();
  showing = undefined;
  server = false;
  answer = undefined;
  expanded = [];
  waiting = Object.create(null);
  seen = Object.create(null);
  blocked_people = [];
  hidden = peopleLib.Picker.default_();
  static default_() {
    return Object.assign(new ReviewDb(), {
      host: new hostLib.Host(),
      showing: undefined,
      server: false,
      answer: undefined,
      expanded: [],
      waiting: Object.create(null),
      seen: Object.create(null),
      blocked_people: [],
      hidden: peopleLib.Picker.named("hidden")
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Reviewers to hide",
            add: "Hide a reviewer",
            empty_except: "Nobody yet: every reviewer's reviews show.",
            nobody:
              "Your friends, the people in the open conversation and the reviewers of the reviews you open show up here.",
          }),
        )
        .$fixed(false),
    });
  }
  $look() {
    return Object.assign(new Look(), {
      show_warning: this.host.boolean("notices"),
      hide_timestamps: this.host.boolean("hide_timestamps"),
    });
  }
  $blocked() {
    let blocked = h.collect(h.map(h.iter(this.hidden.people.people), (person) => h.clone(person.id)));
    if (this.host.boolean("hide_blocked")) {
      blocked = h.extended(blocked, h.clone(h.iter(this.blocked_people)));
    }

    return blocked;
  }
  $name_of(person) {
    const value17 = this.host.ask("people.get", { person: person }, "name");
    if (
      value17 != null &&
      h.has(value17, "ok") &&
      (() => {
        let found = value17.ok;
        return h.is_object(found);
      })()
    ) {
      let found = value17.ok;
      return h.as_str(found?.["username"]) ?? h.as_str(found?.["name"]) ?? "Someone";
    } else {
      return "Someone";
    }
  }
  $open(person) {
    let value18 = h.map(textLib.discord_id(person), h.to_owned);
    if (!(value18 != null)) {
      uiLib.toast("ReviewDB only has reviews of Discord accounts");
      return;
    }
    let id = value18;
    let name = this.$name_of(person);
    this.server = false;
    this.expanded = h.clear(this.expanded);
    this.$fetch(id, name, 1);
  }
  $open_server(target) {
    let value19 = h.map(
      h.filter(
        h.otherwise(textLib.discord_id(target), () => h.rsplit(target, ":").next()),
        (id) => !h.is_empty(id),
      ),
      h.to_owned,
    );
    if (!(value19 != null)) {
      return;
    }
    let id = value19;
    let name20;
    {
      const value21 = this.host.ask("servers.list", {}, "servers");
      if (value21 != null && h.has(value21, "ok") && Array.isArray(value21.ok)) {
        let servers = value21.ok;
        name20 =
          h.and_then(
            h.find(h.iter(servers), (server) => h.equal(h.as_str(server?.["id"]), h.as_str(id))),
            (server) => h.as_str(server?.["name"]),
          ) ?? "This server";
      } else {
        name20 = "This server";
      }
    }
    this.server = true;
    this.expanded = h.clear(this.expanded);
    this.$fetch(id, name20, 1);
  }
  $fetch(id, name, page22) {
    let offset = (page22 - 1) * REVIEWS_PER_PAGE;
    let url23;
    if (offset > 0) {
      url23 = `${API}/users/${id}/reviews?offset=${offset}&limit=${REVIEWS_PER_PAGE}`;
    } else {
      url23 = `${API}/users/${id}/reviews?limit=${REVIEWS_PER_PAGE}`;
    }

    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title(`${name}'s Reviews`)]),
        uiLib.row([uiLib.spinner("Loading reviews")]),
      ]),
    );
    this.showing = [id, name, page22];
    this.$ask("http.fetch", h.http_HttpRequest_get(url23), "reviews");
  }
  $draw_dialog() {
    let value24 = [this.showing, this.answer];
    if (!(value24[0] != null && value24[1] != null)) {
      return;
    }
    let name = value24[0][1];
    let page_number = value24[0][2];
    let answer = value24[1];
    let blocked = this.$blocked();
    let blocked25 = h.collect(h.map(h.iter(blocked), h.as_str));
    uiLib.dialog(page(answer, name, page_number, this.$look(), blocked25, this.expanded, this.server));
  }
  $profile(person) {
    let value26 = h.map(textLib.discord_id(person), h.to_owned);
    if (!(value26 != null)) {
      return;
    }
    let id = value26;
    if (!this.host.boolean("section")) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }

    let now = hostLib.now_ms();
    {
      let value27;
      let at;
      let answer;
      if (
        ((value27 = h.clone(h.get(this.seen, id))), value27 != null) &&
        ((at = value27[0]), true) &&
        ((answer = value27[1]), true) &&
        h.saturating_sub(now, at) < FRESH_MS
      ) {
        this.$draw_card(person, answer);
        return;
      }
    }
    h.insert(this.waiting, h.clone(id), person);
    let url = `${API}/users/${id}/reviews?limit=${CARD_REVIEWS}`;
    this.$ask("http.fetch", h.http_HttpRequest_get(url), `section:${id}`);
  }
  $draw_card(person, answer) {
    let total = h.as_u64(answer?.["reviewCount"]) ?? 0;
    let opted_out = h.equal(answer?.["hasOptedOut"], true);
    let avatars = [];
    if (total > 0) {
      let reviews = h.collect(
        h
          .filter(h.iter(h.as_array(answer?.["reviews"])), (review) => !h.equal(review?.["id"], 0))
          .take(CARD_REVIEWS),
      );
      for (const item28 of h.items(h.enumerate(h.iter(reviews)))) {
        let index = item28[0];
        let review = item28[1];
        if (h.equal(index, 3) && total > 4) {
          avatars = h.append(avatars, uiLib.muted(`+${total - 3}`));
          break;
        }

        let sender = review?.["sender"];
        let picture = uiLib.image(avatar_src(sender), h.as_str(sender?.["username"]) ?? "reviewer");
        picture["width"] = 24;
        picture["height"] = 24;
        picture["round"] = true;
        avatars = h.append(avatars, picture);
      }
    }

    let under29;
    if (total > 0) {
      under29 = "";
    } else {
      if (opted_out) {
        under29 = "User opted out";
      } else {
        under29 = "No reviews yet";
      }
    }

    let card = uiLib.list_row("", "User Reviews", under29, false, avatars);
    if (!opted_out) {
      card["id"] = "open";
    }

    uiLib.set_slot_for("profile.section", person, uiLib.tree([uiLib.row([card])]));
  }
  $draw_page() {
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
      this.hidden.$rows(
        "Their reviews are left out, as Hide Blocked Users leaves out the people you blocked.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    if (this.hidden.$answered(tag, answer)) {
      this.$draw_page();
      return;
    }

    if (h.equal(tag, "blocked")) {
      {
        let value31;
        let people;
        if (
          ((value31 = answer), h.has(value31, "ok") && Array.isArray(value31.ok)) &&
          ((people = value31.ok), true)
        ) {
          this.blocked_people = h.collect(
            h.map(
              h.filter_map(
                h.filter_map(h.iter(people), (person) => h.as_str(person?.["id"])),
                textLib.discord_id,
              ),
              h.to_owned,
            ),
          );
        }
      }
      return;
    }

    {
      let id = h.strip_prefix(tag, "section:");
      if (id != null) {
        let value33 = h.remove(this.waiting, id);
        if (!(value33 != null)) {
          return;
        }
        let person = value33;
        {
          let value34;
          let body;
          let value35;
          let answer36;
          if (
            ((value34 = hostLib.body_text(answer)), !h.failed(value34) && value34[0] === 200) &&
            ((body = value34[1]), true) &&
            ((value35 = h.json(body)), !h.failed(value35)) &&
            ((answer36 = value35), true)
          ) {
            h.insert(this.seen, id, [hostLib.now_ms(), h.clone(answer36)]);
            this.$draw_card(person, answer36);
          }
        }
        return;
      }
    }
    if (h.equal(tag, "name")) {
      {
        let value37;
        let found;
        let value38;
        let name;
        let value39;
        let shown;
        if (
          ((value37 = answer), h.has(value37, "ok")) &&
          ((found = value37.ok), true) &&
          ((value38 = h.filter(
            h.as_str(found?.["username"]) ?? h.as_str(found?.["name"]),
            (name) => !h.is_empty(name),
          )),
          value38 != null) &&
          ((name = value38), true) &&
          ((value39 = this.showing), value39 != null) &&
          ((shown = value39[1]), true) &&
          !this.server
        ) {
          shown = name;
          this.$draw_dialog();
        }
      }
      return;
    }

    if (!h.equal(tag, "reviews")) {
      return;
    }

    let answer40 = read_answer(answer);
    if (
      h.equal(answer40?.["reviews"][0]?.["sender"]?.["username"], "ReviewDB") &&
      h.equal(answer40?.["reviewCount"], 0)
    ) {
      uiLib.toast(h.as_str(answer40?.["reviews"][0]?.["comment"]) ?? "");
    }

    for (const item41 of h.items(h.iter(h.as_array(answer40?.["reviews"])))) {
      let review = item41;
      let sender = review?.["sender"];
      {
        let value42;
        let id;
        if (
          ((value42 = h.filter(h.as_str(sender?.["discordID"]), (id) => !h.equal(id, "1134864775000629298"))),
          value42 != null) &&
          ((id = value42), true)
        ) {
          this.hidden.$seen(id, h.as_str(sender?.["username"]) ?? "", avatar_src(sender));
        }
      }
    }
    this.answer = answer40;
    this.$draw_dialog();
  }
  $activate(_ctx, _activation) {
    try {
      this.host.load(manifest);
      settingsLib.migrate(this.host, "blocked", "hidden", (old) => {
        try {
          let people = h.collect(
            h.map(h.iter(settingsLib.ids_in(h.requireValue(h.as_str(old)))), (id) => ({
              id: id,
              name: `User ${id}`,
            })),
          );
          return !h.is_empty(people) ? (() => ({ allow: false, people: people }))() : undefined;
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.hidden.$load(this.host);
      uiLib.clear_slot("profile.section");
      this.$ask("people.blocked", {}, "blocked");
      this.$draw_page();
      return undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.seen = h.clear(this.seen);
      this.$draw_dialog();
    }

    for (const item43 of h.items(answers.replies)) {
      let tag = item43[0];
      let answer = item43[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let opened = indexLib.ProfileOpen.of(event);
      if (opened != null) {
        this.$profile(opened.person);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value45 = input;
    if (
      value45?.kind === "menu" &&
      (() => {
        let action = value45.action;
        let target = value45.target;
        return h.equal(action, "reviews");
      })()
    ) {
      let action = value45.action;
      let target = value45.target;
      this.$open(target);
    } else if (
      value45?.kind === "menu" &&
      (() => {
        let action = value45.action;
        let target = value45.target;
        return h.equal(action, "server_reviews");
      })()
    ) {
      let action = value45.action;
      let target = value45.target;
      this.$open_server(target);
    } else if (
      value45?.kind === "widget" &&
      (() => {
        let slot = value45.slot;
        let id = value45.id;
        let subject = value45.subject;
        return h.equal(slot, "profile.section") && h.equal(id, "open");
      })()
    ) {
      let slot = value45.slot;
      let id = value45.id;
      let subject = value45.subject;
      this.$open(subject);
    } else if (
      value45?.kind === "widget" &&
      (() => {
        let slot = value45.slot;
        let id = value45.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value45.slot;
      let id = value45.id;
      {
        let value46 = h.clone(this.showing);
        if (!(value46 != null)) {
          return;
        }
        let person = value46[0];
        let name = value46[1];
        let page47 = value46[2];
        let pages = h.map_or(this.answer, 1, (answer) =>
          Math.max(h.div_ceil(h.integer(h.as_u64(answer?.["reviewCount"]) ?? 0), REVIEWS_PER_PAGE), 1),
        );
        {
          const value48 = h.as_str(id);
          if (value48 === "older" && (() => page47 < pages)()) {
            this.$fetch(person, name, page47 + 1);
          } else if (value48 === "newer" && (() => page47 > 1)()) {
            this.$fetch(person, name, page47 - 1);
          } else {
            let other = value48;

            let value49;
            let number;
            if (
              ((value49 = h.and_then(h.strip_prefix(other, "page."), (number) => h.ok(h.parse(number)))),
              value49 != null) &&
              ((number = value49), true)
            ) {
              if (!h.equal(number, page47) && h.contains(h.range(1, pages + 1), number)) {
                this.$fetch(person, name, number);
              }
            } else {
              let value50;
              let review;
              if (
                ((value50 = h.and_then(h.strip_prefix(other, "more."), (review) => h.ok(h.parse(review)))),
                value50 != null) &&
                ((review = value50), true)
              ) {
                h.insert(this.expanded, review);
                this.$draw_dialog();
              }
            }
          }
        }
      }
    } else if (
      value45?.kind === "widget" &&
      (() => {
        let slot = value45.slot;
        let id = value45.id;
        let value = value45.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value45.slot;
      let id = value45.id;
      let value = value45.value;

      if (h.equal(id, "#opened")) {
        this.hidden.$refresh(this.host);
        this.$draw_page();
      } else {
        let value51;
        let url;
        if (
          ((value51 = h.find(h.iter(LINKS), (arg52) => {
            let link = arg52[0];
            return h.equal(link, id);
          })),
          value51 != null) &&
          ((url = value51[1]), true)
        ) {
          this.host.ask("open.url", { url: url }, "open");
        } else {
          if (this.hidden.$input(this.host, id, value)) {
            this.seen = h.clear(this.seen);
            this.$draw_dialog();
            this.$draw_page();
          } else {
            if (this.hidden.$take_redraw()) {
              this.$draw_page();
            }
          }
        }
      }
    } else if (
      value45?.kind === "dismissed" &&
      (() => {
        let slot = value45.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value45.slot;

      this.showing = undefined;
      this.answer = undefined;
    } else {
    }
  }
}
export class Look {
  show_warning = false;
  hide_timestamps = false;
}
const plugin = ReviewDb.default_();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
