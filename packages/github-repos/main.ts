import { register, type Answer, type Batch, type Event, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import * as uiLib from "../../kit/ui";

export const API = "https://api.github.com";
export const BUDGET = 236;

/** Repositories in the chosen order, forks left out if asked, at most `count`. */
export function arrange(repos: Repo[], shown: Shown) {
  if (shown.hide_forks) {
    h.retain(repos, (repo) => !repo.fork);
  }
  const asStrResult = shown.sort;
  if (asStrResult === "name") {
    h.sort_by_key(repos, (repo) => repo.name.toLowerCase());
  } else if (asStrResult === "pushed") {
    h.sort_by(repos, (a, b) => h.cmp(b.pushed_at, a.pushed_at));
  } else if (asStrResult === "forks") {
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
  h.truncate(repos, Math.max(shown.count, 1));
  return repos;
}

/** One repository as the original's card: its name, its description under it, its language and stars at the end; pressing it opens the repository (`id`). */
export function repoRow(repo: Repo, shown: Shown, id: string) {
  let marks = [];
  let entry;
  let language;
  if (shown.language && ((entry = repo.language), entry != null) && ((language = entry), true)) {
    marks.push(uiLib.badge(language, "muted"));
  }
  if (shown.stars) {
    marks.push(uiLib.tip(uiLib.badge(`⭐ ${repo.stargazers_count}`, "muted"), "Stars"));
  }
  if (shown.forks) {
    marks.push(uiLib.tip(uiLib.badge(`⑂ ${repo.forks_count}`, "muted"), "Forks"));
  }
  if (repo.fork) {
    marks.push(uiLib.badge("fork", "muted"));
  }
  if (repo.archived) {
    marks.push(uiLib.badge("archived", "warning"));
  }
  let under = [];
  let nextEntry;
  let description;
  if (
    shown.description &&
    ((nextEntry = h.filter(h.map(repo.description, h.trim), (text) => !h.is_empty(text))),
    nextEntry != null) &&
    ((description = nextEntry), true)
  ) {
    under.push(uiLib.clip(description, 300));
  }
  let value4;
  let pushed;
  if (
    shown.updated &&
    ((value4 = h.and_then(repo.pushed_at, (at) => h.get(at, h.range(0, 10)))), value4 != null) &&
    ((pushed = value4), true)
  ) {
    under.push(`Pushed ${pushed}`);
  }
  const row = uiLib.list_row("", repo.name, under.join(" \u{b7} "), false, marks);
  if (repo.html_url.startsWith("https://github.com/")) {
    row.id = id;
    row.tooltip = uiLib.clip(repo.html_url, 256);
  }
  return uiLib.row([row]);
}

/** How many rows and cells a tree's part takes, as Yapfast counts them. */
export function nodes(value: Json): number {
  if (h.object(value)) {
    const map = value;
    const own = Number(h.contains_key(map, "kind") || h.contains_key(map, "cells"));
    const items = h.map_or(h.and_then(h.get(map, "items"), h.as_array), 0, h.len);
    const table = h.map_or(h.and_then(h.get(map, "table"), h.as_array), 0, (rows) =>
      h.sum(h.map(h.iter(rows), (row) => h.map_or(h.as_array(row), 0, h.len))),
    );
    const tabs = h.map_or(h.and_then(h.get(map, "tabs"), h.as_array), 0, h.len);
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
  } else if (Array.isArray(value)) {
    const values = value;
    return h.sum(h.map(h.iter(values), nodes));
  } else {
    return 0;
  }
}

/** A group's tab: the repositories as rows, as many as `room` takes; each pressable one's address is added to `urls`, its id its place there. */
export function groupRows(repos: Repo[], shown: Shown, room: number, urls: string[]) {
  let rows = [];
  let used = 0;
  for (const item of h.items(h.enumerate(h.iter(repos)))) {
    const [index, repo] = item;
    const row = repoRow(repo, shown, `repo.${urls.length}`);
    const cost = nodes(row);
    if (used + cost + 2 > room) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`${repos.length - index} more not shown here.`)]));
      break;
    }
    used += cost;
    urls.push(h.clone(repo.html_url));
    rows = h.append(rows, row);
  }
  if (repos.length === 0) {
    rows = h.append(rows, uiLib.row([uiLib.muted("No public repositories.")]));
  }
  return rows;
}

/** The original's profile card: "GitHub Repositories" and the first four repositories' languages, the fourth "+N" when there are more; pressing it opens the repositories. */
export function card(repos: Repo[] | undefined) {
  let marks = [];
  if (repos != null) {
    for (const item of h.items(h.enumerate(h.iter(repos).take(4)))) {
      const [index, repo] = item;
      if (index === 3 && repos.length > 4) {
        marks.push(uiLib.muted(`+${repos.length - 4}`));
        break;
      }
      marks.push(uiLib.badge(repo.language ?? "GitHub", "muted"));
    }
  }
  const row = uiLib.list_row("", "GitHub Repositories", "", false, marks);
  row.id = "show";
  return uiLib.tree([uiLib.card([row])]);
}

/** What GitHub's headers say of its limit, in words, given this computer's offset from UTC in minutes. */
export function rateWords(response: any, offsetMinutes: number) {
  try {
    const remaining = h.requireValue(
      h.ok(h.parse(h.requireValue(h.header(response, "x-ratelimit-remaining")).trim())),
    );
    const limit =
      h.and_then(h.header(response, "x-ratelimit-limit"), (limit) => h.ok(h.parse(limit.trim()))) ?? 60;
    const reset =
      h.and_then(h.header(response, "x-ratelimit-reset"), (reset) => h.ok(h.parse(reset.trim()))) ?? 0;
    const local = h.rem_euclid(reset + offsetMinutes * 60, 86_400);
    const at = `${h.format(Math.trunc(local / 3600), "02")}:${h.format(Math.trunc((local % 3600) / 60), "02")}`;
    return remaining === 0
      ? `GitHub's limit of ${limit} unsigned lookups an hour is used up; it starts again at ${at}.`
      : `${remaining} of GitHub's ${limit} unsigned lookups an hour left (they start again at ${at}).`;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A GitHub login is letters, digits and single hyphens. */
export function validLogin(login: string) {
  return (
    login.length !== 0 &&
    login.length <= 39 &&
    h.all(h.bytes(login), (byte) => h.is_ascii_alphanumeric(byte) || byte === "-".charCodeAt(0))
  );
}

export class Repo {
  name = "";
  html_url = "";
  description: string | undefined = undefined;
  stargazers_count = 0;
  forks_count = 0;
  language: string | undefined = undefined;
  fork = false;
  archived = false;
  pushed_at: string | undefined = undefined;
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
  repos: Repo[] = [];
  orgs: [string, Repo[]][] = [];
}

export class Lookup {
  person = "";
  name = "";
  in_dialog = false;

  /** Opened by a profile opening, not a press: someone with no GitHub linked gets nothing drawn rather than a line saying so. */
  auto = false;

  /** Whether to ask GitHub again rather than use what was kept. */
  fresh = false;
  login: string | undefined = undefined;
  problem: string | undefined = undefined;
  avatar = "";
  public_repos = 0;
  repos: any = undefined;
  orgs: string[] | undefined = undefined;
  org_repos: Record<string, Repo[]> = Object.create(null);
  waiting = 0;

  /** Drawn as the profile card rather than the list. */
  card = false;
}

export class GithubRepos {
  host = new Host();
  started = false;
  lookup: Lookup | undefined = undefined;
  kept: Record<string, Kept> = Object.create(null);

  /** The addresses of the repositories drawn, by their row's place. */
  urls: Record<string, any> = Object.create(null);

  /** The organisations' order the toggle chose: A-Z, or most repositories first. */
  org_alpha: boolean | undefined = undefined;
  rate: string | undefined = undefined;

  /** Whether GitHub's last answer said the hour's lookups are used up. */
  rate_out = false;
  offset_minutes = 0;

  withShown() {
    return Object.assign(new Shown(), {
      sort: this.host.string("sort"),
      count: Math.trunc(h.clamp(integerSetting(this.host, "count"), 1, 100)),
      hide_forks: this.host.boolean("hide_forks"),
      stars: this.host.boolean("show_stars"),
      language: this.host.boolean("show_language"),
      forks: this.host.boolean("show_forks"),
      description: this.host.boolean("show_description"),
      updated: this.host.boolean("show_updated"),
    });
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.drawIdle();
    this.drawPage();
  }

  /** What every profile says before its own is drawn: a button, in the button mode; otherwise nothing (each profile that opens is drawn for). */
  drawIdle() {
    if (!this.host.boolean("section") || this.host.string("when") !== "button") {
      uiLib.clear_slot("profile.section");
      return;
    }
    uiLib.set_slot("profile.section", card(undefined));
  }

  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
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
    const nextRate = this.rate;
    if (nextRate != null) {
      limit.push(uiLib.row([uiLib.muted(nextRate)]));
    }
    rows = h.extended(rows, uiLib.group("GitHub's limit", limit));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** A profile opened: its repositories at once (a lookup is 3 requests to GitHub, which allows 60 an hour), on the full profile or on any as the setting says; otherwise a button for that person. */
  profileOpened(person: string, large: boolean) {
    if (!this.host.boolean("section")) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }
    const asStrResult = this.host.string("when");
    if (asStrResult === "always") {
      this.lookUp(person, false, false, true, !large);
    } else if (asStrResult === "full" && large) {
      this.lookUp(person, false, false, true, false);
    } else if (asStrResult === "full") {
      uiLib.set_slot_for("profile.section", person, card(undefined));
    }
  }

  show(person: string, inDialog: boolean, fresh: boolean) {
    this.lookUp(person, inDialog, fresh, false, false);
  }

  lookUp(person: string, inDialog: boolean, fresh: boolean, auto: boolean, asCard: boolean) {
    let name;
    const askResult = this.host.ask(
      "people.get",
      {
        person,
      },
      "name",
    );
    if (askResult != null && h.has(askResult, "ok")) {
      const found = askResult.ok;
      name = h.as_str(h.get(found, "display_name")) ?? h.as_str(h.get(found, "name")) ?? "them";
    } else {
      name = "them";
    }
    this.lookup = Object.assign(new Lookup(), {
      person,
      name,
      in_dialog: inDialog,
      auto,
      fresh,
      card: asCard,
    });
    this.draw();
    const answer = this.host.ask(
      "people.profile",
      {
        person,
      },
      `profile:${person}`,
    );
    if (answer != null) {
      this.handleReply(`profile:${person}`, answer);
    }
  }

  fetch(url: string, tag: string) {
    const nextLookup = this.lookup;
    if (nextLookup != null) {
      nextLookup.waiting += 1;
    }
    const request = h
      .http_HttpRequest_get(url)
      .withHeader("Accept", "application/vnd.github+json")
      .withHeader("X-GitHub-Api-Version", "2022-11-28");
    const answer = this.host.ask("http.fetch", request, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** An HTTP answer as JSON, keeping what it says of the limit. */
  jsonOf(answer: Answer) {
    try {
      let entry;
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        entry = value;
      } else if (h.has(answer, "error")) {
        const message = h.reason(answer);
        return h.error(message);
      } else if (h.has(answer, "denied")) {
        const reason = h.reason(answer);
        return h.error(reason);
      } else if (answer === "unsupported") {
        return h.error("this Yapfast can't make the request");
      } else {
        return h.error("Yapfast gave an answer this plugin didn't expect");
      }
      const response = h.requireValue(
        h.map_err(entry, (error: unknown) => `the answer made no sense: ${error}`),
      );
      const words = rateWords(response, this.offset_minutes);
      if (words != null) {
        this.rate = words;
        this.rate_out = h.is_some_and(
          h.header(response, "x-ratelimit-remaining"),
          (left) => left.trim() === "0",
        );
      }
      const body = h.requireValue(h.map_err(h.http_body(response), (error: unknown) => h.to_string(error)));
      const nextStatus = response.status;
      if (nextStatus === 200)
        return h.map_err(
          h.json_from_slice(body),
          (error: unknown) => `GitHub's answer made no sense: ${error}`,
        );
      if (nextStatus === 404) return h.error("GitHub has no such account.");
      if (
        (nextStatus === 403 || nextStatus === 429) &&
        h.is_some_and(h.header(response, "x-ratelimit-remaining"), (left) => left.trim() === "0")
      )
        return h.error(h.otherwise(h.clone(this.rate), () => "GitHub's hourly limit is used up."));
      {
        return h.error(`GitHub answered with error ${nextStatus}.`);
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [kind, rest] = splitOnceResult;
    const nextLookup = this.lookup;
    if (nextLookup == null) return;
    if (kind === "profile") {
      if (!h.equal(rest, nextLookup.person)) return;
      let nextLogin;
      if (h.has(answer, "ok")) {
        const profile = answer.ok;
        const connection = h.find(h.iter(h.as_array(h.get(profile, "connections"))), (connection) =>
          h.is_some_and(h.as_str(connection?.kind), (nextKind) => h.eq_ignore_ascii_case(nextKind, "github")),
        );
        const andThenResult = h.and_then(connection, (nextConnection) => h.as_str(nextConnection?.name));
        if (andThenResult != null && validLogin(andThenResult)) {
          const login = andThenResult;
          nextLogin = login;
        } else if (andThenResult != null) {
          nextLogin = h.error("The GitHub account on this profile has a name GitHub wouldn't give.");
        } else {
          nextLogin = h.error(`${nextLookup.name} hasn't linked a GitHub account on their profile.`);
        }
      } else if (answer === "unsupported") {
        nextLogin = h.error("This Yapfast can't read profiles yet (people.profile).");
      } else if (h.has(answer, "error")) {
        const message = h.reason(answer);
        nextLogin = h.error(`Their profile couldn't be read: ${message}`);
      } else if (h.has(answer, "denied")) {
        const reason = h.reason(answer);
        nextLogin = h.error(reason);
      } else {
        nextLogin = h.error("Yapfast gave an answer this plugin didn't expect.");
      }
      const entry = nextLogin;
      if (!h.failed(entry)) {
        const login = entry;
        this.load(login);
      } else if (h.failed(entry)) {
        const problem = entry.failure;
        const lookup33 = this.lookup;
        if (lookup33 != null) {
          lookup33.problem = problem;
        }
        this.draw();
      }
    } else if (kind === "user" || kind === "repos" || kind === "orgs" || kind === "org") {
      const result = (() => {
        const nextSplitOnceResult = h.split_once(rest, ":");
        if (nextSplitOnceResult != null) {
          const [login, org] = nextSplitOnceResult;
          return [login, org];
        } else return [rest, undefined];
      })();
      const [login, org] = result;
      if (!h.equal(nextLookup.login, h.as_str(login))) return;
      const parsed = this.jsonOf(answer);
      let follow = [];
      const value36 = this.lookup;
      if (value36 == null) return;
      const lookup37 = value36;
      lookup37.waiting = h.saturating_sub(lookup37.waiting, 1);
      const entry = [kind, parsed] as const;
      if (entry[0] === "user" && !h.failed(entry[1])) {
        const user = entry[1];
        lookup37.avatar =
          h.filter(h.as_str(user?.avatar_url), (url) =>
            h.starts_with(url, "https://avatars.githubusercontent.com/"),
          ) ?? "";
        lookup37.public_repos = h.as_u64(user?.public_repos) ?? 0;
      } else if (entry[0] === "repos" && !h.failed(entry[1])) {
        const repos = entry[1];
        lookup37.repos = h.map_err(repos, (error: unknown) => `GitHub's list made no sense: ${error}`);
      } else if (entry[0] === "repos" && h.failed(entry[1])) {
        const why = entry[1].failure;
        lookup37.repos = h.error(why);
      } else if (entry[0] === "orgs" && !h.failed(entry[1])) {
        const orgs = entry[1];
        const names = h.collect(
          h
            .filter(
              h.filter_map(h.iter(h.as_array(orgs)), (nextOrg) => h.as_str(nextOrg?.login)),
              (nextOrg) => validLogin(nextOrg),
            )
            .take(7),
        );
        follow = h.clone(names);
        lookup37.orgs = names;
      } else if (entry[0] === "orgs" && h.failed(entry[1])) {
        lookup37.orgs = [];
      } else if (entry[0] === "org" && !h.failed(entry[1])) {
        const repos = entry[1];
        const nextEntry = [org, repos] as const;
        if (nextEntry[0] != null && !h.failed(nextEntry[1])) {
          const [nextOrg, nextRepos] = nextEntry;
          h.insert(lookup37.org_repos, nextOrg, nextRepos);
        }
      }
      for (const item of h.items(follow)) {
        this.fetch(`${API}/orgs/${item}/repos?per_page=100&type=public`, `org:${login}:${item}`);
      }
      if (h.is_some_and(this.lookup, (lookup46) => lookup46.waiting === 0)) {
        this.keep();
      }
      this.draw();
    }
  }

  load(login: string) {
    const minutes = Math.trunc(Math.max(integerSetting(this.host, "cache_minutes"), 0));
    const now = appNowMs();
    const kept = h.otherwise(h.clone(h.get(this.kept, login)), () =>
      getStored(this.host, `gh:${login.toLowerCase()}`),
    );
    const nextLookup = this.lookup;
    if (nextLookup == null) return;
    nextLookup.login = login;
    let entry;
    let nextKept;
    if (
      !nextLookup.fresh &&
      ((entry = h.filter(kept, (kept49) => h.saturating_sub(now, kept49.at) < minutes * 60_000)),
      entry != null) &&
      ((nextKept = entry), true)
    ) {
      nextLookup.avatar = nextKept.avatar;
      nextLookup.public_repos = nextKept.public_repos;
      nextLookup.repos = nextKept.repos;
      nextLookup.orgs = h.collect(
        h.map(h.iter(nextKept.orgs), (item) => {
          const org = item[0];
          return h.clone(org);
        }),
      );
      nextLookup.org_repos = Object.fromEntries(nextKept.orgs);
      this.draw();
      return;
    }
    this.fetch(`${API}/users/${login}`, `user:${login}`);
    this.fetch(`${API}/users/${login}/repos?per_page=100&type=owner&sort=pushed`, `repos:${login}`);
    if (this.host.boolean("orgs")) {
      this.fetch(`${API}/users/${login}/orgs`, `orgs:${login}`);
    } else {
      const lookup53 = this.lookup;
      if (lookup53 != null) {
        lookup53.orgs = [];
      }
    }
    this.draw();
  }

  /** Keeps a finished lookup, here and in storage. */
  keep() {
    const nextLookup = this.lookup;
    if (nextLookup == null) return;
    const entry = [nextLookup.login, nextLookup.repos] as const;
    if (!(entry[0] != null && entry[1] != null && !h.failed(entry[1]))) return;
    const [login, repos] = entry;
    const kept = Object.assign(new Kept(), {
      at: appNowMs(),
      avatar: nextLookup.avatar,
      public_repos: nextLookup.public_repos,
      repos: h.clone(repos),
      orgs: h.collect(
        h.map(h.iter(nextLookup.org_repos), (item) => {
          const [org, nextRepos] = item;
          return [org, h.clone(nextRepos)];
        }),
      ),
    });
    const key = `gh:${login.toLowerCase()}`;
    putStored(this.host, key, kept);
    h.insert(this.kept, login, kept);
    let order = getStored(this.host, "order") ?? [];
    h.retain(order, (old) => !h.equal(old, key));
    order = h.append(order, key);
    while (h.len(order) > 20) {
      const old = h.remove(order, 0);
      removeStored(this.host, old);
    }
    putStored(this.host, "order", order);
  }

  draw() {
    const nextLookup = this.lookup;
    if (nextLookup == null) return;
    const shown = this.withShown();
    const urls: string[] = [];
    if (nextLookup.card && !nextLookup.in_dialog) {
      const nextRepos = nextLookup.repos;
      if (nextRepos != null && !h.failed(nextRepos)) {
        if (!h.is_empty(nextRepos) && this.host.boolean("section")) {
          uiLib.set_slot_for("profile.section", nextLookup.person, card(arrange(h.clone(nextRepos), shown)));
        }
      }
      return;
    }
    const owner = h.otherwise(h.clone(nextLookup.login), () => nextLookup.name);
    let rows: Row[] = [];
    if (nextLookup.in_dialog) {
      rows.push(uiLib.row([uiLib.title(`${owner}'s GitHub Repositories`)]));
    }
    const nextProblem = nextLookup.problem;
    if (nextProblem != null) {
      rows.push(
        uiLib.row([
          nextLookup.in_dialog ? uiLib.empty_state("link", nextProblem, "") : uiLib.muted(nextProblem),
        ]),
      );
    } else {
      const nextRepos = nextLookup.repos;
      if (nextRepos == null) {
        rows.push(uiLib.row([uiLib.spinner("Loading repositories...")]));
      } else if (nextRepos != null && h.failed(nextRepos)) {
        const why = nextRepos.failure;
        rows.push(uiLib.row([uiLib.muted(`Error: ${why}`)]));
      } else if (nextRepos != null && !h.failed(nextRepos)) {
        let groups = [[h.clone(nextLookup.login) ?? "", arrange(h.clone(nextRepos), shown)]];
        const orgs = h.collect(
          h.map(
            h.filter(h.iter(nextLookup.org_repos), (item) => {
              const repos65 = item[1];
              return repos65.length !== 0;
            }),
            (item) => {
              const [org, repos63] = item;
              return [org, arrange(h.clone(repos63), shown)];
            },
          ),
        );
        const alpha = h.otherwise(this.org_alpha, () => this.host.string("org_sort") === "alpha");
        if (alpha) {
          h.sort_by_key(orgs, (item) => {
            const org = item[0];
            return org.toLowerCase();
          });
        } else {
          h.sort_by_key(orgs, (item) => {
            const repos68 = item[1];
            return -h.len(repos68);
          });
        }
        groups = h.extended(groups, orgs);
        h.truncate(groups, 8);
        if (groups.length > 2) {
          const entry = alpha
            ? ["A-Z", "Sorted A-Z. Click to sort by repo count"]
            : ["Most repos", "Sorted by repo count. Click to sort A-Z"];
          const [words, tip] = entry;
          rows.push(uiLib.row([uiLib.at_end(uiLib.tip(uiLib.small(uiLib.ghost("sort", words)), tip))]));
        }
        if (groups.length === 1) {
          rows = h.extended(rows, groupRows(groups[0][1], shown, BUDGET, urls));
        } else {
          const room = BUDGET / groups.length;
          const tabs = groups.map((item) => {
            const [label, repos71] = item;
            return {
              label: uiLib.clip(`${label} ${h.len(repos71)}`, 64),
              rows: groupRows(repos71, shown, room, urls),
            };
          });
          rows.push(
            uiLib.row([
              {
                kind: "tabs",
                id: "groups",
                tabs,
              },
            ]),
          );
        }
        if (nextLookup.waiting > 0) {
          rows.push(uiLib.row([uiLib.spinner("Loading organisations")]));
        }
      }
    }
    {
      let entry;
      let rate;
      if (this.rate_out && ((entry = this.rate), entry != null) && ((rate = entry), true)) {
        rows.push(uiLib.row([uiLib.muted(rate)]));
      }
    }
    const refresh = () => {
      const nextRate = this.rate;
      if (nextRate != null) {
        return uiLib.tip(uiLib.small(uiLib.secondary("refresh", "Refresh")), nextRate);
      } else return uiLib.small(uiLib.secondary("refresh", "Refresh"));
    };
    if (nextLookup.in_dialog) {
      let buttons = [refresh()];
      if (nextLookup.login != null) {
        buttons.push(uiLib.at_end(uiLib.link_button("github", "View on GitHub")));
      }
      buttons.push(uiLib.at_end(uiLib.secondary("close", "Close")));
      rows.push(uiLib.row(buttons));
    } else {
      rows.push(uiLib.end_buttons([refresh()]));
    }
    this.urls = urls;
    const tree = uiLib.tree(rows);
    if (nextLookup.in_dialog) {
      uiLib.dialog_about(nextLookup.person, tree);
    } else if (this.host.boolean("section")) {
      if (nextLookup.auto && nextLookup.login == null) {
        if (nextLookup.problem != null) {
          uiLib.clear_slot_for("profile.section", nextLookup.person);
        }
      } else {
        uiLib.set_slot_for("profile.section", nextLookup.person, tree);
      }
    }
  }

  /** Opens a repository, or the account's repositories on GitHub, behind the press that asked. */
  openUrl(url: string) {
    const callSendResult = h.call_send("open.url", {
      url,
    });
    if (!h.failed(callSendResult) && (h.has(callSendResult, "denied") || h.has(callSendResult, "error"))) {
      const reason = h.reason(callSendResult);
      uiLib.toast(`Couldn't open the link: ${reason}`);
    }
  }

  /** A press on a drawn repository, the sort toggle, View on GitHub or Close: whether it was one of them. */
  pressed(id: string) {
    const andThenResult = h.and_then(h.strip_prefix(id, "repo."), (index) => h.ok(h.parse(index)));
    if (andThenResult != null) {
      const index = andThenResult;
      const url = h.clone(h.get(this.urls, index));
      if (url != null) {
        this.openUrl(url);
      }
      return true;
    }
    if (id === "sort") {
      const alpha = h.otherwise(this.org_alpha, () => this.host.string("org_sort") === "alpha");
      this.org_alpha = !alpha;
      this.draw();
    } else if (id === "github") {
      const nextAndThenResult = h.and_then(this.lookup, (lookup) => h.clone(lookup.login));
      if (nextAndThenResult != null) {
        const login = nextAndThenResult;
        this.openUrl(`https://github.com/${login}?tab=repositories`);
      }
    } else if (id === "close") {
      uiLib.clear_slot("dialog");
      if (h.is_some_and(this.lookup, (lookup) => lookup.in_dialog)) {
        this.lookup = undefined;
      }
    } else {
      return false;
    }
    return true;
  }

  activate() {
    this.start();
  }

  handleEvent(event: Event) {
    this.start();
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      this.profileOpened(opened.person, opened.large);
    }
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.drawPage();
      this.drawIdle();
      this.draw();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && input.action === "repos") {
      const target = input.target;
      this.show(target, true, false);
    } else if (input.kind === "widget" && input.slot === "profile.section") {
      const id = input.id;
      const subject = input.subject;
      if (id === "show") {
        this.show(subject, true, false);
      } else if (this.pressed(id)) {
      } else if (id === "refresh") {
        const person = h.map_or(this.lookup, subject, (lookup) => lookup.person);
        this.show(person, false, true);
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && input.id === "refresh") {
      const subject = input.subject;
      this.show(subject, true, true);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      this.pressed(id);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      if (h.is_some_and(this.lookup, (lookup) => lookup.in_dialog)) {
        this.lookup = undefined;
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      this.drawPage();
    }
  }
}

const plugin = new GithubRepos();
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
