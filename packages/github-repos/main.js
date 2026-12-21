import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export const API = "https://api.github.com";
export const BUDGET = 236;
export function arrange(repos, shown) {
  if (shown.hide_forks) {
    h.retain(repos, (repo) => !repo.fork);
  }

  {
    const value1 = h.as_str(shown.sort);
    if (value1 === "name") {
      h.sort_by_key(repos, (repo) => repo.name.toLowerCase());
    } else if (value1 === "pushed") {
      h.sort_by(repos, (a, b) => h.cmp(b.pushed_at, a.pushed_at));
    } else if (value1 === "forks") {
      h.sort_by(
        repos,
        (a, b) => h.cmp(b.forks_count, a.forks_count) || h.cmp(b.stargazers_count, a.stargazers_count),
      );
    } else {
      h.sort_by(
        repos,
        (a, b) =>
          h.cmp(b.stargazers_count, a.stargazers_count) || h.cmp(a.name.toLowerCase(), b.name.toLowerCase()),
      );
    }
  }
  h.truncate(repos, Math.max(shown.count, 1));
  return repos;
}
export function repo_row(repo, shown, id) {
  let marks = [];
  {
    let value2;
    let language;
    if (shown.language && ((value2 = repo.language), value2 != null) && ((language = value2), true)) {
      marks = h.append(marks, uiLib.badge(language, "muted"));
    }
  }
  if (shown.stars) {
    marks = h.append(marks, uiLib.tip(uiLib.badge(`⭐ ${repo.stargazers_count}`, "muted"), "Stars"));
  }

  if (shown.forks) {
    marks = h.append(marks, uiLib.tip(uiLib.badge(`⑂ ${repo.forks_count}`, "muted"), "Forks"));
  }

  if (repo.fork) {
    marks = h.append(marks, uiLib.badge("fork", "muted"));
  }

  if (repo.archived) {
    marks = h.append(marks, uiLib.badge("archived", "warning"));
  }

  let under = [];
  {
    let value3;
    let description;
    if (
      shown.description &&
      ((value3 = h.filter(h.map(repo.description, h.trim), (text) => !h.is_empty(text))), value3 != null) &&
      ((description = value3), true)
    ) {
      under = h.append(under, uiLib.clip(description, 300));
    }
  }
  {
    let value4;
    let pushed;
    if (
      shown.updated &&
      ((value4 = h.and_then(repo.pushed_at, (at) => h.get(at, h.range(0, 10)))), value4 != null) &&
      ((pushed = value4), true)
    ) {
      under = h.append(under, `Pushed ${pushed}`);
    }
  }
  let row = uiLib.list_row("", repo.name, under.join(" \u{b7} "), false, marks);
  if (h.starts_with(repo.html_url, "https://github.com/")) {
    row["id"] = id;
    row["tooltip"] = uiLib.clip(repo.html_url, 256);
  }

  return uiLib.row([row]);
}
export function nodes(value) {
  const value5 = value;
  if (h.object(value5)) {
    let map = value5;
    {
      let own = Number(h.contains_key(map, "kind") || h.contains_key(map, "cells"));
      let items = h.map_or(h.and_then(h.get(map, "items"), h.as_array), 0, h.len);
      let table = h.map_or(h.and_then(h.get(map, "table"), h.as_array), 0, (rows) =>
        h.sum(h.map(h.iter(rows), (row) => h.map_or(h.as_array(row), 0, h.len))),
      );
      let tabs = h.map_or(h.and_then(h.get(map, "tabs"), h.as_array), 0, h.len);
      return (
        own +
        items +
        table +
        tabs +
        h.sum(
          h.map(
            h.filter_map(h.iter(["cells", "rows", "tabs"]), (key) => h.get(map, key)),
            nodes,
          ),
        )
      );
    }
  } else if (Array.isArray(value5)) {
    let values = value5;
    return h.sum(h.map(h.iter(values), nodes));
  } else {
    return 0;
  }
}
export function group_rows(repos, shown, room, urls) {
  let rows = [];
  let used = 0;
  for (const item6 of h.items(h.enumerate(h.iter(repos)))) {
    let index = item6[0];
    let repo = item6[1];
    let row = repo_row(repo, shown, `repo.${h.len(urls)}`);
    let cost = nodes(row);
    if (used + cost + 2 > room) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`${h.len(repos) - index} more not shown here.`)]));
      break;
    }

    used += cost;
    urls = h.append(urls, h.clone(repo.html_url));
    rows = h.append(rows, row);
  }
  if (h.is_empty(repos)) {
    rows = h.append(rows, uiLib.row([uiLib.muted("No public repositories.")]));
  }

  return rows;
}
export function card(repos) {
  let marks = [];
  {
    let repos8 = repos;
    if (repos8 != null) {
      for (const item9 of h.items(h.enumerate(h.iter(repos8).take(4)))) {
        let index = item9[0];
        let repo = item9[1];
        if (h.equal(index, 3) && h.len(repos8) > 4) {
          marks = h.append(marks, uiLib.muted(`+${h.len(repos8) - 4}`));
          break;
        }

        marks = h.append(marks, uiLib.badge(repo.language ?? "GitHub", "muted"));
      }
    }
  }
  let row = uiLib.list_row("", "GitHub Repositories", "", false, marks);
  row["id"] = "show";
  return uiLib.tree([uiLib.card([row])]);
}
export function rate_words(response, offset_minutes) {
  try {
    let remaining = h.requireValue(
      h.ok(h.parse(h.requireValue(h.header(response, "x-ratelimit-remaining")).trim())),
    );
    let limit =
      h.and_then(h.header(response, "x-ratelimit-limit"), (limit) => h.ok(h.parse(limit.trim()))) ?? 60;
    let reset =
      h.and_then(h.header(response, "x-ratelimit-reset"), (reset) => h.ok(h.parse(reset.trim()))) ?? 0;
    let local = h.rem_euclid(reset + offset_minutes * 60, 86_400);
    let at = `${h.format(Math.trunc(local / 3600), "02")}:${h.format(Math.trunc((local % 3600) / 60), "02")}`;
    return (() => {
      if (h.equal(remaining, 0)) {
        return `GitHub's limit of ${limit} unsigned lookups an hour is used up; it starts again at ${at}.`;
      } else {
        return `${remaining} of GitHub's ${limit} unsigned lookups an hour left (they start again at ${at}).`;
      }
    })();
  } catch (error) {
    return h.propagate(error);
  }
}
export function valid_login(login) {
  return (
    !h.is_empty(login) &&
    h.len(login) <= 39 &&
    h.all(h.bytes(login), (byte) => h.is_ascii_alphanumeric(byte) || h.equal(byte, "-".charCodeAt(0)))
  );
}
export class Repo {
  name = "";
  html_url = "";
  description = undefined;
  stargazers_count = 0;
  forks_count = 0;
  language = undefined;
  fork = false;
  archived = false;
  pushed_at = undefined;
}
export class Shown {
  sort = "";
  count = 0;
  hide_forks = false;
  stars = false;
  language = false;
  forks = false;
  description = false;
  updated = false;
}
export class Kept {
  at = 0;
  avatar = "";
  public_repos = 0;
  repos = [];
  orgs = [];
}
export class Lookup {
  person = "";
  name = "";
  in_dialog = false;
  auto = false;
  fresh = false;
  login = undefined;
  problem = undefined;
  avatar = "";
  public_repos = 0;
  repos = undefined;
  orgs = undefined;
  org_repos = Object.create(null);
  waiting = 0;
  card = false;
}
export class GithubRepos {
  host = new hostLib.Host();
  started = false;
  lookup = undefined;
  kept = Object.create(null);
  urls = Object.create(null);
  org_alpha = undefined;
  rate = undefined;
  rate_out = false;
  offset_minutes = 0;
  $shown() {
    return Object.assign(new Shown(), {
      sort: this.host.string("sort"),
      count: h.integer(h.clamp(hostLib.integer(this.host, "count"), 1, 100)),
      hide_forks: this.host.boolean("hide_forks"),
      stars: this.host.boolean("show_stars"),
      language: this.host.boolean("show_language"),
      forks: this.host.boolean("show_forks"),
      description: this.host.boolean("show_description"),
      updated: this.host.boolean("show_updated"),
    });
  }
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    {
      let value10;
      let locale;
      if (
        ((value10 = this.host.ask("app.locale", {}, "locale")), value10 != null && h.has(value10, "ok")) &&
        ((locale = value10.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.$draw_idle();
    this.$draw_page();
  }
  $draw_idle() {
    if (!this.host.boolean("section") || !h.equal(this.host.string("when"), "button")) {
      uiLib.clear_slot("profile.section");
      return;
    }

    uiLib.set_slot("profile.section", card(undefined));
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Where", [form(["section", "when"])]);
    rows = h.extended(
      rows,
      uiLib.group("Which repositories", [form(["sort", "count", "hide_forks", "orgs", "org_sort"])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("What each shows", [
        form(["show_stars", "show_language", "show_forks", "show_description", "show_updated"]),
      ]),
    );
    let limit = [form(["cache_minutes"])];
    {
      let value11;
      let rate;
      if (((value11 = this.rate), value11 != null) && ((rate = value11), true)) {
        limit = h.append(limit, uiLib.row([uiLib.muted(rate)]));
      }
    }
    rows = h.extended(rows, uiLib.group("GitHub's limit", limit));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $profile_opened(person, large) {
    if (!this.host.boolean("section")) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }

    {
      const value12 = h.as_str(this.host.string("when"));
      if (value12 === "always") {
        this.$look_up(person, false, false, true, !large);
      } else if (value12 === "full" && (() => large)()) {
        this.$look_up(person, false, false, true, false);
      } else if (value12 === "full") {
        uiLib.set_slot_for("profile.section", person, card(undefined));
      } else {
      }
    }
  }
  $show(person, in_dialog, fresh) {
    this.$look_up(person, in_dialog, fresh, false, false);
  }
  $look_up(person, in_dialog, fresh, auto, as_card) {
    let name13;
    {
      const value14 = this.host.ask("people.get", { person: person }, "name");
      if (value14 != null && h.has(value14, "ok")) {
        let found = value14.ok;
        name13 = h.as_str(found?.["display_name"]) ?? h.as_str(found?.["name"]) ?? "them";
      } else {
        name13 = "them";
      }
    }
    this.lookup = Object.assign(new Lookup(), {
      person: person,
      name: name13,
      in_dialog: in_dialog,
      auto: auto,
      fresh: fresh,
      card: as_card,
    });
    this.$draw();
    let wanted = person;
    {
      let answer = this.host.ask("people.profile", { person: person }, `profile:${wanted}`);
      if (answer != null) {
        this.$reply(`profile:${wanted}`, answer);
      }
    }
  }
  $fetch(url, tag) {
    {
      let value16;
      let lookup;
      if (((value16 = this.lookup), value16 != null) && ((lookup = value16), true)) {
        lookup.waiting += 1;
      }
    }
    let request = h
      .http_HttpRequest_get(url)
      .$with_header("Accept", "application/vnd.github+json")
      .$with_header("X-GitHub-Api-Version", "2022-11-28");
    {
      let answer = this.host.ask("http.fetch", request, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $json_of(answer) {
    try {
      let value18;
      {
        const value19 = answer;
        if (h.has(value19, "ok")) {
          let value = value19.ok;
          value18 = value;
        } else if (h.has(value19, "error")) {
          let message = value19.error?.message ?? value19.denied?.reason;
          return h.error(message);
        } else if (h.has(value19, "denied")) {
          let reason = value19.error?.message ?? value19.denied?.reason;
          return h.error(reason);
        } else if (value19 === "unsupported") {
          return h.error("this Yapfast can't make the request");
        } else {
          return h.error("Yapfast gave an answer this plugin didn't expect");
        }
      }
      let response = h.requireValue(h.map_err(value18, (error) => `the answer made no sense: ${error}`));
      {
        let words = rate_words(response, this.offset_minutes);
        if (words != null) {
          this.rate = words;
          this.rate_out = h.is_some_and(h.header(response, "x-ratelimit-remaining"), (left) =>
            h.equal(left.trim(), "0"),
          );
        }
      }
      let body = h.requireValue(h.map_err(h.http_body(response), (error) => h.to_string(error)));
      {
        const value21 = response.status;
        if (value21 === 200) {
          return h.map_err(h.json_from_slice(body), (error) => `GitHub's answer made no sense: ${error}`);
        } else if (value21 === 404) {
          return h.error("GitHub has no such account.");
        } else if (
          (value21 === 403 || value21 === 429) &&
          (() =>
            h.is_some_and(h.header(response, "x-ratelimit-remaining"), (left) => h.equal(left.trim(), "0")))()
        ) {
          return h.error(h.otherwise(h.clone(this.rate), () => "GitHub's hourly limit is used up."));
        } else {
          let status = value21;
          return h.error(`GitHub answered with error ${status}.`);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $reply(tag, answer) {
    let value22 = h.split_once(tag, ":");
    if (!(value22 != null)) {
      return;
    }
    let kind = value22[0];
    let rest = value22[1];
    let value23 = this.lookup;
    if (!(value23 != null)) {
      return;
    }
    let lookup = value23;
    {
      const value24 = kind;
      if (value24 === "profile") {
        if (!h.equal(rest, lookup.person)) {
          return;
        }

        let login25;
        {
          const value26 = answer;
          if (h.has(value26, "ok")) {
            let profile = value26.ok;
            {
              let connection = h.find(h.iter(h.as_array(profile?.["connections"])), (connection) =>
                h.is_some_and(h.as_str(connection?.["kind"]), (kind27) =>
                  h.eq_ignore_ascii_case(kind27, "github"),
                ),
              );
              {
                const value28 = h.and_then(connection, (connection29) => h.as_str(connection29?.["name"]));
                if (
                  value28 != null &&
                  (() => {
                    let login = value28;
                    return valid_login(login);
                  })()
                ) {
                  let login = value28;
                  login25 = login;
                } else if (value28 != null) {
                  login25 = h.error("The GitHub account on this profile has a name GitHub wouldn't give.");
                } else if (value28 == null) {
                  login25 = h.error(`${lookup.name} hasn't linked a GitHub account on their profile.`);
                }
              }
            }
          } else if (value26 === "unsupported") {
            login25 = h.error("This Yapfast can't read profiles yet (people.profile).");
          } else if (h.has(value26, "error")) {
            let message = value26.error?.message ?? value26.denied?.reason;
            login25 = h.error(`Their profile couldn't be read: ${message}`);
          } else if (h.has(value26, "denied")) {
            let reason = value26.error?.message ?? value26.denied?.reason;
            login25 = h.error(reason);
          } else {
            login25 = h.error("Yapfast gave an answer this plugin didn't expect.");
          }
        }
        {
          const value30 = login25;
          if (!h.failed(value30)) {
            let login31 = value30;
            this.$load(login31);
          } else if (h.failed(value30)) {
            let problem = value30.failure;

            {
              let lookup33 = this.lookup;
              if (lookup33 != null) {
                lookup33.problem = problem;
              }
            }
            this.$draw();
          }
        }
      } else if (value24 === "user" || value24 === "repos" || value24 === "orgs" || value24 === "org") {
        let value35 = (() => {
          const value34 = h.split_once(rest, ":");
          if (value34 != null) {
            let login = value34[0];
            let org = value34[1];
            return [login, org];
          } else if (value34 == null) {
            return [rest, undefined];
          }
        })();
        let login = value35[0];
        let org = value35[1];
        if (!h.equal(lookup.login, h.as_str(login))) {
          return;
        }

        let parsed = this.$json_of(answer);
        let follow = [];
        {
          let value36 = this.lookup;
          if (!(value36 != null)) {
            return;
          }
          let lookup37 = value36;
          lookup37.waiting = h.saturating_sub(lookup37.waiting, 1);
          {
            const value38 = [kind, parsed];
            if (value38[0] === "user" && !h.failed(value38[1])) {
              let user = value38[1];

              lookup37.avatar =
                h.filter(h.as_str(user?.["avatar_url"]), (url) =>
                  h.starts_with(url, "https://avatars.githubusercontent.com/"),
                ) ?? "";
              lookup37.public_repos = h.as_u64(user?.["public_repos"]) ?? 0;
            } else if (value38[0] === "repos" && !h.failed(value38[1])) {
              let repos = value38[1];
              lookup37.repos = h.map_err(repos, (error) => `GitHub's list made no sense: ${error}`);
            } else if (value38[0] === "repos" && h.failed(value38[1])) {
              let why = value38[1].failure;
              lookup37.repos = h.error(why);
            } else if (value38[0] === "orgs" && !h.failed(value38[1])) {
              let orgs = value38[1];
              {
                let names = h.collect(
                  h.map(
                    h
                      .filter(
                        h.filter_map(h.iter(h.as_array(orgs)), (org40) => h.as_str(org40?.["login"])),
                        (org39) => valid_login(org39),
                      )
                      .take(7),
                    h.to_owned,
                  ),
                );
                follow = h.clone(names);
                lookup37.orgs = names;
              }
            } else if (value38[0] === "orgs" && h.failed(value38[1])) {
              lookup37.orgs = [];
            } else if (value38[0] === "org" && !h.failed(value38[1])) {
              let repos = value38[1];

              let value41;
              let org42;
              let repos43;
              if (
                ((value41 = [org, repos]), value41[0] != null && !h.failed(value41[1])) &&
                ((org42 = value41[0]), true) &&
                ((repos43 = value41[1]), true)
              ) {
                h.insert(lookup37.org_repos, org42, repos43);
              }
            } else {
            }
          }
        }
        for (const item44 of h.items(follow)) {
          let org45 = item44;
          this.$fetch(`${API}/orgs/${org45}/repos?per_page=100&type=public`, `org:${login}:${org45}`);
        }
        if (h.is_some_and(this.lookup, (lookup46) => h.equal(lookup46.waiting, 0))) {
          this.$keep();
        }

        this.$draw();
      } else {
      }
    }
  }
  $load(login) {
    let minutes = h.integer(Math.max(hostLib.integer(this.host, "cache_minutes"), 0));
    let now = hostLib.now_ms();
    let kept = h.otherwise(h.clone(h.get(this.kept, login)), () =>
      hostLib.get(this.host, `gh:${login.toLowerCase()}`),
    );
    let value47 = this.lookup;
    if (!(value47 != null)) {
      return;
    }
    let lookup = value47;
    lookup.login = h.clone(login);
    {
      let value48;
      let kept50;
      if (
        !lookup.fresh &&
        ((value48 = h.filter(kept, (kept49) => h.saturating_sub(now, kept49.at) < minutes * 60_000)),
        value48 != null) &&
        ((kept50 = value48), true)
      ) {
        lookup.avatar = kept50.avatar;
        lookup.public_repos = kept50.public_repos;
        lookup.repos = kept50.repos;
        lookup.orgs = h.collect(
          h.map(h.iter(kept50.orgs), (arg51) => {
            let org = arg51[0];
            return h.clone(org);
          }),
        );
        lookup.org_repos = h.collect(h.iter(kept50.orgs));
        this.$draw();
        return;
      }
    }
    this.$fetch(`${API}/users/${login}`, `user:${login}`);
    this.$fetch(`${API}/users/${login}/repos?per_page=100&type=owner&sort=pushed`, `repos:${login}`);
    if (this.host.boolean("orgs")) {
      this.$fetch(`${API}/users/${login}/orgs`, `orgs:${login}`);
    } else {
      let lookup53 = this.lookup;
      if (lookup53 != null) {
        lookup53.orgs = [];
      }
    }

    this.$draw();
  }
  $keep() {
    let value54 = this.lookup;
    if (!(value54 != null)) {
      return;
    }
    let lookup = value54;
    let value55 = [lookup.login, lookup.repos];
    if (!(value55[0] != null && value55[1] != null && !h.failed(value55[1]))) {
      return;
    }
    let login = value55[0];
    let repos = value55[1];
    let kept = Object.assign(new Kept(), {
      at: hostLib.now_ms(),
      avatar: h.clone(lookup.avatar),
      public_repos: lookup.public_repos,
      repos: h.clone(repos),
      orgs: h.collect(
        h.map(h.iter(lookup.org_repos), (arg56) => {
          let org = arg56[0];
          let repos57 = arg56[1];
          return [h.clone(org), h.clone(repos57)];
        }),
      ),
    });
    let key = `gh:${login.toLowerCase()}`;
    hostLib.put(this.host, key, kept);
    h.insert(this.kept, h.clone(login), kept);
    let order = hostLib.get(this.host, "order") ?? [];
    h.retain(order, (old) => !h.equal(old, key));
    order = h.append(order, key);
    while (h.len(order) > 20) {
      let old = h.remove(order, 0);
      hostLib.remove(this.host, old);
    }

    hostLib.put(this.host, "order", order);
  }
  $draw() {
    let value58 = this.lookup;
    if (!(value58 != null)) {
      return;
    }
    let lookup = value58;
    let shown = this.$shown();
    let urls = [];
    if (lookup.card && !lookup.in_dialog) {
      {
        let value59;
        let repos;
        if (
          ((value59 = lookup.repos), value59 != null && !h.failed(value59)) &&
          ((repos = value59), true) &&
          !h.is_empty(repos) &&
          this.host.boolean("section")
        ) {
          uiLib.set_slot_for("profile.section", lookup.person, card(arrange(h.clone(repos), shown)));
        }
      }
      return;
    }

    let owner = h.otherwise(h.clone(lookup.login), () => h.clone(lookup.name));
    let rows = [];
    if (lookup.in_dialog) {
      rows = h.append(rows, uiLib.row([uiLib.title(`${owner}'s GitHub Repositories`)]));
    }

    {
      let value60;
      let problem;
      if (((value60 = lookup.problem), value60 != null) && ((problem = value60), true)) {
        rows = h.append(
          rows,
          uiLib.row([
            (() => {
              if (lookup.in_dialog) {
                return uiLib.empty_state("link", problem, "");
              } else {
                return uiLib.muted(problem);
              }
            })(),
          ]),
        );
      } else {
        const value61 = lookup.repos;
        if (value61 == null) {
          rows = h.append(rows, uiLib.row([uiLib.spinner("Loading repositories...")]));
        } else if (value61 != null && h.failed(value61)) {
          let why = value61.failure;
          rows = h.append(rows, uiLib.row([uiLib.muted(`Error: ${why}`)]));
        } else if (value61 != null && !h.failed(value61)) {
          let repos = value61;
          {
            let groups = [[h.clone(lookup.login) ?? "", arrange(h.clone(repos), shown)]];
            let orgs = h.collect(
              h.map(
                h.filter(h.iter(lookup.org_repos), (arg64) => {
                  let repos65 = arg64[1];
                  return !h.is_empty(repos65);
                }),
                (arg62) => {
                  let org = arg62[0];
                  let repos63 = arg62[1];
                  return [h.clone(org), arrange(h.clone(repos63), shown)];
                },
              ),
            );
            let alpha = h.otherwise(this.org_alpha, () => h.equal(this.host.string("org_sort"), "alpha"));
            if (alpha) {
              h.sort_by_key(orgs, (arg66) => {
                let org = arg66[0];
                return org.toLowerCase();
              });
            } else {
              h.sort_by_key(orgs, (arg67) => {
                let repos68 = arg67[1];
                return -h.len(repos68);
              });
            }

            groups = h.extended(groups, orgs);
            h.truncate(groups, 8);
            if (h.len(groups) > 2) {
              let value69 = (() => {
                if (alpha) {
                  return ["A-Z", "Sorted A-Z. Click to sort by repo count"];
                } else {
                  return ["Most repos", "Sorted by repo count. Click to sort A-Z"];
                }
              })();
              let words = value69[0];
              let tip = value69[1];
              rows = h.append(
                rows,
                uiLib.row([uiLib.at_end(uiLib.tip(uiLib.small(uiLib.ghost("sort", words)), tip))]),
              );
            }

            if (h.equal(h.len(groups), 1)) {
              rows = h.extended(rows, group_rows(groups[0][1], shown, BUDGET, urls));
            } else {
              let room = BUDGET / h.len(groups);
              let tabs = h.collect(
                h.map(h.iter(groups), (arg70) => {
                  let label = arg70[0];
                  let repos71 = arg70[1];
                  return {
                    label: uiLib.clip(`${label} ${h.len(repos71)}`, 64),
                    rows: group_rows(repos71, shown, room, urls),
                  };
                }),
              );
              rows = h.append(rows, uiLib.row([{ kind: "tabs", id: "groups", tabs: tabs }]));
            }

            if (lookup.waiting > 0) {
              rows = h.append(rows, uiLib.row([uiLib.spinner("Loading organisations")]));
            }
          }
        }
      }
    }
    {
      let value72;
      let rate;
      if (this.rate_out && ((value72 = this.rate), value72 != null) && ((rate = value72), true)) {
        rows = h.append(rows, uiLib.row([uiLib.muted(rate)]));
      }
    }
    let refresh = () => {
      const value73 = this.rate;
      if (value73 != null) {
        let rate = value73;
        return uiLib.tip(uiLib.small(uiLib.secondary("refresh", "Refresh")), rate);
      } else if (value73 == null) {
        return uiLib.small(uiLib.secondary("refresh", "Refresh"));
      }
    };
    if (lookup.in_dialog) {
      let buttons = [refresh()];
      if (lookup.login != null) {
        buttons = h.append(buttons, uiLib.at_end(uiLib.link_button("github", "View on GitHub")));
      }

      buttons = h.append(buttons, uiLib.at_end(uiLib.secondary("close", "Close")));
      rows = h.append(rows, uiLib.row(buttons));
    } else {
      rows = h.append(rows, uiLib.end_buttons([refresh()]));
    }

    this.urls = urls;
    let tree = uiLib.tree(rows);
    if (lookup.in_dialog) {
      uiLib.dialog_about(lookup.person, tree);
    } else {
      if (this.host.boolean("section")) {
        if (lookup.auto && lookup.login == null) {
          if (lookup.problem != null) {
            uiLib.clear_slot_for("profile.section", lookup.person);
          }
        } else {
          uiLib.set_slot_for("profile.section", lookup.person, tree);
        }
      }
    }
  }
  $open_url(url) {
    let value74;
    let reason;
    if (
      ((value74 = h.call_send("open.url", { url: url })),
      !h.failed(value74) && (h.has(value74, "denied") || h.has(value74, "error"))) &&
      ((reason = value74.error?.message ?? value74.denied?.reason), true)
    ) {
      uiLib.toast(`Couldn't open the link: ${reason}`);
    }
  }
  $pressed(id) {
    {
      let value75;
      let index;
      if (
        ((value75 = h.and_then(h.strip_prefix(id, "repo."), (index) => h.ok(h.parse(index)))),
        value75 != null) &&
        ((index = value75), true)
      ) {
        let url = h.clone(h.get(this.urls, index));
        {
          let url77 = url;
          if (url77 != null) {
            this.$open_url(url77);
          }
        }
        return true;
      }
    }
    {
      const value78 = id;
      if (value78 === "sort") {
        let alpha = h.otherwise(this.org_alpha, () => h.equal(this.host.string("org_sort"), "alpha"));
        this.org_alpha = !alpha;
        this.$draw();
      } else if (value78 === "github") {
        let value79;
        let login;
        if (
          ((value79 = h.and_then(this.lookup, (lookup) => h.clone(lookup.login))), value79 != null) &&
          ((login = value79), true)
        ) {
          this.$open_url(`https://github.com/${login}?tab=repositories`);
        }
      } else if (value78 === "close") {
        uiLib.clear_slot("dialog");
        if (h.is_some_and(this.lookup, (lookup) => lookup.in_dialog)) {
          this.lookup = undefined;
        }
      } else {
        return false;
      }
    }
    return true;
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $event(_ctx, event) {
    this.$start();
    {
      let opened = indexLib.ProfileOpen.of(event);
      if (opened != null) {
        this.$profile_opened(opened.person, opened.large);
      }
    }
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw_page();
      this.$draw_idle();
      this.$draw();
    }

    for (const item81 of h.items(answers.replies)) {
      let tag = item81[0];
      let answer = item81[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value82 = input;
      if (
        value82?.kind === "menu" &&
        (() => {
          let action = value82.action;
          let target = value82.target;
          return h.equal(action, "repos");
        })()
      ) {
        let action = value82.action;
        let target = value82.target;
        this.$show(target, true, false);
      } else if (
        value82?.kind === "widget" &&
        (() => {
          let slot = value82.slot;
          let id = value82.id;
          let subject = value82.subject;
          return h.equal(slot, "profile.section");
        })()
      ) {
        let slot = value82.slot;
        let id = value82.id;
        let subject = value82.subject;
        {
          const value83 = h.as_str(id);
          if (value83 === "show") {
            this.$show(subject, true, false);
          } else if (
            true &&
            (() => {
              let other = value83;
              return this.$pressed(other);
            })()
          ) {
            let other = value83;
          } else if (value83 === "refresh") {
            let person = h.map_or(this.lookup, subject, (lookup) => h.clone(lookup.person));
            this.$show(person, false, true);
          } else {
          }
        }
      } else if (
        value82?.kind === "widget" &&
        (() => {
          let slot = value82.slot;
          let id = value82.id;
          let subject = value82.subject;
          return h.equal(slot, "dialog") && h.equal(id, "refresh");
        })()
      ) {
        let slot = value82.slot;
        let id = value82.id;
        let subject = value82.subject;
        this.$show(subject, true, true);
      } else if (
        value82?.kind === "widget" &&
        (() => {
          let slot = value82.slot;
          let id = value82.id;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value82.slot;
        let id = value82.id;

        this.$pressed(id);
      } else if (
        value82?.kind === "dismissed" &&
        (() => {
          let slot = value82.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value82.slot;

        if (h.is_some_and(this.lookup, (lookup) => lookup.in_dialog)) {
          this.lookup = undefined;
        }
      } else if (
        value82?.kind === "widget" &&
        (() => {
          let slot = value82.slot;
          let id = value82.id;
          return h.equal(slot, "settings.page") && h.equal(id, "#opened");
        })()
      ) {
        let slot = value82.slot;
        let id = value82.id;
        this.$draw_page();
      } else {
      }
    }
  }
}
const plugin = new GithubRepos();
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
