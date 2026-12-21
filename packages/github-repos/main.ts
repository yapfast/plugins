import { register, type Answer, type Batch, type Event, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  isHttpResponse,
  and_then as andThen,
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  call_send as callHost,
  cmp,
  error as failure,
  failed,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  header,
  http_HttpRequest_get as httpGet,
  http_body as httpBody,
  insert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  items as entriesOf,
  json_from_slice as jsonFromSlice,
  len as lengthOf,
  map as mapValue,
  map_err as mapErr,
  map_or as mapOr,
  parse as parseInteger,
  range,
  reason as answerReason,
  rem_euclid as remEuclid,
  remove,
  retain,
  sort_by_key as sortByKey,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  to_string as toString,
  trim,
  truncate,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import * as ui from "../../kit/ui";
export const API = "https://api.github.com";
export const BUDGET = 236;

/** Repositories in the chosen order, forks left out if asked, at most `count`. */
export function arrange(repos: Repo[], shown: Shown) {
  if (shown.hide_forks) {
    retain(repos, (repo) => !repo.fork);
  }
  const mode = shown.sort;
  if (mode === "name") {
    sortByKey(repos, (repo) => repo.name.toLowerCase());
  } else if (mode === "pushed") {
    repos.sort((a, b) => cmp(b.pushed_at, a.pushed_at));
  } else if (mode === "forks") {
    repos.sort((a, b) => cmp(b.forks_count, a.forks_count) || cmp(b.stargazers_count, a.stargazers_count));
  } else {
    repos.sort(
      (a, b) =>
        cmp(b.stargazers_count, a.stargazers_count) || cmp(a.name.toLowerCase(), b.name.toLowerCase()),
    );
  }
  truncate(repos, Math.max(shown.count, 1));
  return repos;
}

/** One repository as the original's card: its name, its description under it, its language and stars at the end; pressing it opens the repository (`id`). */
export function repoRow(repo: Repo, shown: Shown, id: string) {
  const marks = [];
  if (shown.language) {
    const entry = repo.language;
    if (entry != null) {
      const language = entry;
      marks.push(ui.badge(language, "muted"));
    }
  }
  if (shown.stars) {
    marks.push(ui.tip(ui.badge(`⭐ ${repo.stargazers_count}`, "muted"), "Stars"));
  }
  if (shown.forks) {
    marks.push(ui.tip(ui.badge(`⑂ ${repo.forks_count}`, "muted"), "Forks"));
  }
  if (repo.fork) {
    marks.push(ui.badge("fork", "muted"));
  }
  if (repo.archived) {
    marks.push(ui.badge("archived", "warning"));
  }
  const under = [];
  if (shown.description) {
    const nextEntry = filterValue(mapValue(repo.description, trim), (text) => !isEmpty(text));
    if (nextEntry != null) {
      const description = nextEntry;
      under.push(ui.clip(description, 300));
    }
  }
  if (shown.updated) {
    const pushedDate = andThen(repo.pushed_at, (at) => getField(at, range(0, 10)));
    if (pushedDate != null) {
      const pushed = pushedDate;
      under.push(`Pushed ${pushed}`);
    }
  }
  const row = ui.list_row("", repo.name, under.join(" \u{b7} "), false, marks);
  if (repo.html_url.startsWith("https://github.com/")) {
    row.id = id;
    row.tooltip = ui.clip(repo.html_url, 256);
  }
  return ui.row([row]);
}

/** How many rows and cells a tree's part takes, as Yapfast counts them. */
export function nodes(value: Json | undefined): number {
  if (!value || typeof value !== "object") return 0;
  if (Array.isArray(value)) return value.reduce<number>((sum, child) => sum + nodes(child), 0);
  const own = Number("kind" in value || "cells" in value);
  const items = Array.isArray(value.items) ? value.items.length : 0;
  const tabs = Array.isArray(value.tabs) ? value.tabs.length : 0;
  const cells = Array.isArray(value.table)
    ? value.table.reduce<number>((sum, row) => sum + (Array.isArray(row) ? row.length : 0), 0)
    : 0;
  return own + items + tabs + cells + nodes(value.cells) + nodes(value.rows) + nodes(value.tabs);
}

/** A group's tab: the repositories as rows, as many as `room` takes; each pressable one's address is added to `urls`, its id its place there. */
export function groupRows(repos: Repo[], shown: Shown, room: number, urls: string[]) {
  const rows = [];
  let used = 0;
  for (const [index, repo] of repos.entries()) {
    const row = repoRow(repo, shown, `repo.${urls.length}`);
    const cost = nodes(row);
    if (used + cost + 2 > room) {
      rows.push(ui.row([ui.muted(`${repos.length - index} more not shown here.`)]));
      break;
    }
    used += cost;
    urls.push(repo.html_url);
    rows.push(row);
  }
  if (repos.length === 0) {
    rows.push(ui.row([ui.muted("No public repositories.")]));
  }
  return rows;
}

/** The original's profile card: "GitHub Repositories" and the first four repositories' languages, the fourth "+N" when there are more; pressing it opens the repositories. */
export function card(repos: Repo[] | undefined) {
  const marks = [];
  if (repos != null) {
    for (const [index, repo] of repos.slice(0, 4).entries()) {
      if (index === 3 && repos.length > 4) {
        marks.push(ui.muted(`+${repos.length - 4}`));
        break;
      }
      marks.push(ui.badge(repo.language ?? "GitHub", "muted"));
    }
  }
  const row = ui.list_row("", "GitHub Repositories", "", false, marks);
  row.id = "show";
  return ui.tree([ui.card([row])]);
}

/** What GitHub's headers say of its limit, in words, given this computer's offset from UTC in minutes. */
export function rateWords(response: unknown, offsetMinutes: number) {
  const remaining = parseInteger(header(response, "x-ratelimit-remaining")?.trim());
  if (remaining == null) return;
  const limit = andThen(header(response, "x-ratelimit-limit"), (limit) => parseInteger(limit.trim())) ?? 60;
  const reset = andThen(header(response, "x-ratelimit-reset"), (reset) => parseInteger(reset.trim())) ?? 0;
  const local = remEuclid(reset + offsetMinutes * 60, 86_400);
  const at = `${format(Math.trunc(local / 3600), "02")}:${format(Math.trunc((local % 3600) / 60), "02")}`;
  return remaining === 0
    ? `GitHub's limit of ${limit} unsigned lookups an hour is used up; it starts again at ${at}.`
    : `${remaining} of GitHub's ${limit} unsigned lookups an hour left (they start again at ${at}).`;
}

/** A GitHub login is letters, digits and single hyphens. */
export function validLogin(login: string) {
  return /^[a-z0-9-]{1,39}$/i.test(login);
}

export type Repo = {
  name: string;
  html_url: string;
  description: string | undefined;
  stargazers_count: number;
  forks_count: number;
  language: string | undefined;
  fork: boolean;
  archived: boolean;
  pushed_at: string | undefined;
};

export type Shown = {
  sort: string;
  count: number;
  hide_forks: boolean;
  stars: boolean;
  language: boolean;
  forks: boolean;
  description: boolean;
  updated: boolean;
};

export type Kept = {
  at: number;
  avatar: string;
  public_repos: number;
  repos: Repo[];
  orgs: [string, Repo[]][];
};

export type Lookup = {
  person: string;
  name: string;
  in_dialog: boolean;
  /** Opened by a profile opening, not a press: someone with no GitHub linked gets nothing drawn rather than a line saying so. */
  auto: boolean;
  /** Whether to ask GitHub again rather than use what was kept. */
  fresh: boolean;
  login: string | undefined;
  problem: string | undefined;
  avatar: string;
  public_repos: number;
  repos: Repo[] | { failure: string } | undefined;
  orgs: string[] | undefined;
  org_repos: Record<string, Repo[]>;
  waiting: number;
  /** Drawn as the profile card rather than the list. */
  card: boolean;
};

const host = new Host();
let started = false;
let currentLookup: Lookup | undefined;
const currentKept: Record<string, Kept> = Object.create(null);
/** The addresses of the repositories drawn, by their row's place. */
let currentUrls: string[] = [];
/** The organisations' order the toggle chose: A-Z, or most repositories first. */
let orgAlpha: boolean | undefined;
let currentRate: string | undefined;
/** Whether GitHub's last answer said the hour's lookups are used up. */
let rateOut = false;
let currentOffsetMinutes = 0;

function withShown() {
  return {
    sort: host.string("sort"),
    count: Math.trunc(Math.min(100, Math.max(1, integerSetting(host, "count")))),
    hide_forks: host.boolean("hide_forks"),
    stars: host.boolean("show_stars"),
    language: host.boolean("show_language"),
    forks: host.boolean("show_forks"),
    description: host.boolean("show_description"),
    updated: host.boolean("show_updated"),
  };
}

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const locale = reply.ok;
    currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
  }
  drawIdle();
  drawPage();
}
/** What every profile says before its own is drawn: a button, in the button mode; otherwise nothing (each profile that opens is drawn for). */
function drawIdle() {
  if (!host.boolean("section") || host.string("when") !== "button") {
    ui.clear_slot("profile.section");
    return;
  }
  ui.set_slot("profile.section", card(undefined));
}

function drawPage() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Where", [form(["section", "when"])]);
  rows.push(...ui.group("Which repositories", [form(["sort", "count", "hide_forks", "orgs", "org_sort"])]));
  rows.push(
    ...ui.group("What each shows", [
      form(["show_stars", "show_language", "show_forks", "show_description", "show_updated"]),
    ]),
  );
  const limit = [form(["cache_minutes"])];
  const nextRate = currentRate;
  if (nextRate != null) {
    limit.push(ui.row([ui.muted(nextRate)]));
  }
  rows.push(...ui.group("GitHub's limit", limit));
  ui.set_slot("settings.page", ui.tree(rows));
}
/** A profile opened: its repositories at once (a lookup is 3 requests to GitHub, which allows 60 an hour), on the full profile or on any as the setting says; otherwise a button for that person. */
function profileOpened(person: string, large: boolean) {
  if (!host.boolean("section")) {
    ui.clear_slot_for("profile.section", person);
    return;
  }
  const when = host.string("when");
  if (when === "always") {
    lookUp(person, false, false, true, !large);
  } else if (when === "full" && large) {
    lookUp(person, false, false, true, false);
  } else if (when === "full") {
    ui.set_slot_for("profile.section", person, card(undefined));
  }
}

function show(person: string, inDialog: boolean, fresh: boolean) {
  lookUp(person, inDialog, fresh, false, false);
}

function lookUp(person: string, inDialog: boolean, fresh: boolean, auto: boolean, asCard: boolean) {
  let name;
  const reply = host.ask(
    "people.get",
    {
      person,
    },
    "name",
  );
  if (reply != null && hasField(reply, "ok")) {
    const found = reply.ok;
    name = asString(getField(found, "display_name")) ?? asString(getField(found, "name")) ?? "them";
  } else {
    name = "them";
  }
  currentLookup = {
    login: undefined,
    problem: undefined,
    avatar: "",
    public_repos: 0,
    repos: undefined,
    orgs: undefined,
    org_repos: Object.create(null),
    waiting: 0,
    person,
    name,
    in_dialog: inDialog,
    auto,
    fresh,
    card: asCard,
  };
  draw();
  const answer = host.ask(
    "people.profile",
    {
      person,
    },
    `profile:${person}`,
  );
  if (answer != null) {
    handleReply(`profile:${person}`, answer);
  }
}

function fetch(url: string, tag: string) {
  const nextLookup = currentLookup;
  if (nextLookup != null) {
    nextLookup.waiting += 1;
  }
  const request = httpGet(url)
    .withHeader("Accept", "application/vnd.github+json")
    .withHeader("X-GitHub-Api-Version", "2022-11-28");
  const answer = host.ask("http.fetch", request, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
/** An HTTP answer as JSON, keeping what it says of the limit. */
function jsonOf(answer: Answer) {
  if (answer === "unsupported") return failure("this Yapfast can't make the request");
  if (!("ok" in answer))
    return failure(answerReason(answer) ?? "Yapfast gave an answer this plugin didn't expect");
  const response = answer.ok;
  if (!isHttpResponse(response)) return failure("Invalid HTTP response");
  const words = rateWords(response, currentOffsetMinutes);
  if (words != null) {
    currentRate = words;
    rateOut = matchesValue(header(response, "x-ratelimit-remaining"), (left) => left.trim() === "0");
  }
  const body = mapErr(httpBody(response), (error: unknown) => toString(error));
  if ("failure" in body) return body;
  const nextStatus = response.status;
  if (nextStatus === 200)
    return mapErr(jsonFromSlice(body), (error: unknown) => `GitHub's answer made no sense: ${error}`);
  if (nextStatus === 404) return failure("GitHub has no such account.");
  if (
    (nextStatus === 403 || nextStatus === 429) &&
    matchesValue(header(response, "x-ratelimit-remaining"), (left) => left.trim() === "0")
  )
    return failure(currentRate ?? "GitHub's hourly limit is used up.");
  {
    return failure(`GitHub answered with error ${nextStatus}.`);
  }
}

function handleReply(tag: string, answer: Answer) {
  const parts = splitOnce(tag, ":");
  if (parts == null) return;
  const [kind, rest] = parts;
  const nextLookup = currentLookup;
  if (nextLookup == null) return;
  if (kind === "profile") {
    if (rest !== nextLookup.person) return;
    let nextLogin;
    if (answer !== "unsupported" && "ok" in answer) {
      const profile = answer.ok;
      const connection = (asArray(getField(profile, "connections")) ?? []).find((connection) =>
        matchesValue(
          asString(connection?.kind),
          (nextKind) => nextKind.toLowerCase() === "github".toLowerCase(),
        ),
      );
      const match = andThen(connection, (nextConnection) => asString(nextConnection?.name));
      if (match != null && validLogin(match)) {
        const login = match;
        nextLogin = login;
      } else if (match != null) {
        nextLogin = failure("The GitHub account on this profile has a name GitHub wouldn't give.");
      } else {
        nextLogin = failure(`${nextLookup.name} hasn't linked a GitHub account on their profile.`);
      }
    } else if (answer === "unsupported") {
      nextLogin = failure("This Yapfast can't read profiles yet (people.profile).");
    } else if (hasField(answer, "error")) {
      const message = answerReason(answer);
      nextLogin = failure(`Their profile couldn't be read: ${message}`);
    } else if (hasField(answer, "denied")) {
      const reason = answerReason(answer);
      nextLogin = failure(reason);
    } else {
      nextLogin = failure("Yapfast gave an answer this plugin didn't expect.");
    }
    const entry = nextLogin;
    if (!failed(entry)) {
      const login = entry;
      load(login);
    } else if (failed(entry)) {
      const problem = entry.failure;
      const pendingProfile = currentLookup;
      if (pendingProfile != null) {
        pendingProfile.problem = problem;
      }
      draw();
    }
  } else if (kind === "user" || kind === "repos" || kind === "orgs" || kind === "org") {
    const [login, org] = splitOnce(rest, ":") ?? [rest, undefined];
    if (nextLookup.login !== asString(login)) return;
    const parsed = jsonOf(answer);
    let follow: string[] = [];
    const profile = currentLookup;
    if (profile == null) return;
    profile.waiting = Math.max(0, profile.waiting - 1);
    const entry = [kind, parsed] as const;
    if (entry[0] === "user" && !failed(entry[1])) {
      const user = entry[1];
      profile.avatar =
        filterValue(asString(user?.avatar_url), (url) =>
          url.startsWith("https://avatars.githubusercontent.com/"),
        ) ?? "";
      profile.public_repos = asUnsigned(user?.public_repos) ?? 0;
    } else if (entry[0] === "repos" && !failed(entry[1])) {
      const repos = entry[1];
      profile.repos = mapErr(repos, (error: unknown) => `GitHub's list made no sense: ${error}`);
    } else if (entry[0] === "repos" && failed(entry[1])) {
      const why = entry[1].failure;
      profile.repos = failure(why);
    } else if (entry[0] === "orgs" && !failed(entry[1])) {
      const orgs = entry[1];
      const names = (asArray(orgs) ?? [])
        .map((nextOrg) => asString(nextOrg?.login))
        .filter((value) => value != null)
        .filter((nextOrg) => validLogin(nextOrg))
        .slice(0, 7);
      follow = names;
      profile.orgs = names;
    } else if (entry[0] === "orgs" && failed(entry[1])) {
      profile.orgs = [];
    } else if (entry[0] === "org" && !failed(entry[1])) {
      const repos = entry[1];
      const nextEntry = [org, repos] as const;
      if (nextEntry[0] != null && !failed(nextEntry[1])) {
        const [nextOrg, nextRepos] = nextEntry;
        insert(profile.org_repos, nextOrg, nextRepos);
      }
    }
    for (const item of entriesOf(follow)) {
      fetch(`${API}/orgs/${item}/repos?per_page=100&type=public`, `org:${login}:${item}`);
    }
    if (matchesValue(currentLookup, (lookup46) => lookup46.waiting === 0)) {
      keep();
    }
    draw();
  }
}

function load(login: string) {
  const minutes = Math.trunc(Math.max(integerSetting(host, "cache_minutes"), 0));
  const now = appNowMs();
  const kept = getField(currentKept, login) ?? getStored(host, `gh:${login.toLowerCase()}`);
  const nextLookup = currentLookup;
  if (nextLookup == null) return;
  nextLookup.login = login;
  if (!nextLookup.fresh) {
    const entry = filterValue(kept, (kept49) => Math.max(0, now - kept49.at) < minutes * 60_000);
    if (entry != null) {
      const nextKept = entry;
      nextLookup.avatar = nextKept.avatar;
      nextLookup.public_repos = nextKept.public_repos;
      nextLookup.repos = nextKept.repos;
      nextLookup.orgs = nextKept.orgs.map(([name]: [string, Repo[]]) => name);
      nextLookup.org_repos = Object.fromEntries(nextKept.orgs);
      draw();
      return;
    }
  }
  fetch(`${API}/users/${login}`, `user:${login}`);
  fetch(`${API}/users/${login}/repos?per_page=100&type=owner&sort=pushed`, `repos:${login}`);
  if (host.boolean("orgs")) {
    fetch(`${API}/users/${login}/orgs`, `orgs:${login}`);
  } else {
    const activeProfile = currentLookup;
    if (activeProfile != null) {
      activeProfile.orgs = [];
    }
  }
  draw();
}
/** Keeps a finished lookup, here and in storage. */
function keep() {
  const nextLookup = currentLookup;
  if (nextLookup == null) return;
  const entry = [nextLookup.login, nextLookup.repos] as const;
  if (!(entry[0] != null && entry[1] != null && !failed(entry[1]))) return;
  const [login, repos] = entry;
  const kept: Kept = {
    at: appNowMs(),
    avatar: nextLookup.avatar,
    public_repos: nextLookup.public_repos,
    repos: repos,
    orgs: Object.entries(nextLookup.org_repos).map(([org, nextRepos]) => [org, nextRepos]),
  };
  const key = `gh:${login.toLowerCase()}`;
  putStored(host, key, kept);
  insert(currentKept, login, kept);
  const order = getStored(host, "order") ?? [];
  retain(order, (old) => old !== key);
  order.push(key);
  while (lengthOf(order) > 20) {
    const old = remove(order, 0);
    removeStored(host, old);
  }
  putStored(host, "order", order);
}

function draw() {
  const nextLookup = currentLookup;
  if (nextLookup == null) return;
  const shown = withShown();
  const urls: string[] = [];
  if (nextLookup.card && !nextLookup.in_dialog) {
    const nextRepos = nextLookup.repos;
    if (nextRepos != null && !failed(nextRepos)) {
      if (!isEmpty(nextRepos) && host.boolean("section")) {
        ui.set_slot_for("profile.section", nextLookup.person, card(arrange(nextRepos.slice(), shown)));
      }
    }
    return;
  }
  const owner = nextLookup.login ?? nextLookup.name;
  const rows: Row[] = [];
  if (nextLookup.in_dialog) {
    rows.push(ui.row([ui.title(`${owner}'s GitHub Repositories`)]));
  }
  const nextProblem = nextLookup.problem;
  if (nextProblem != null) {
    rows.push(
      ui.row([nextLookup.in_dialog ? ui.empty_state("link", nextProblem, "") : ui.muted(nextProblem)]),
    );
  } else {
    const nextRepos = nextLookup.repos;
    if (nextRepos == null) {
      rows.push(ui.row([ui.spinner("Loading repositories...")]));
    } else if (nextRepos != null && failed(nextRepos)) {
      const why = nextRepos.failure;
      rows.push(ui.row([ui.muted(`Error: ${why}`)]));
    } else if (nextRepos != null && !failed(nextRepos)) {
      const groups: [string, Repo[]][] = [[nextLookup.login ?? "", arrange(nextRepos.slice(), shown)]];
      const orgs = Object.entries(nextLookup.org_repos)
        .filter((item) => {
          const publicRepos = item[1];
          return publicRepos.length !== 0;
        })
        .map(([org, repos]): [string, Repo[]] => [org, arrange(repos.slice(), shown)]);
      const alpha = orgAlpha ?? host.string("org_sort") === "alpha";
      if (alpha) {
        sortByKey(orgs, (item) => {
          const org = item[0];
          return org.toLowerCase();
        });
      } else {
        sortByKey(orgs, (item) => {
          const projects = item[1];
          return -lengthOf(projects);
        });
      }
      groups.push(...orgs);
      truncate(groups, 8);
      if (groups.length > 2) {
        const [words, tip] = alpha
          ? ["A-Z", "Sorted A-Z. Click to sort by repo count"]
          : ["Most repos", "Sorted by repo count. Click to sort A-Z"];
        rows.push(ui.row([ui.at_end(ui.tip(ui.small(ui.ghost("sort", words)), tip))]));
      }
      if (groups.length === 1) {
        rows.push(...groupRows(groups[0][1], shown, BUDGET, urls));
      } else {
        const room = BUDGET / groups.length;
        const tabs = groups.map(([label, repositories]) => ({
          label: ui.clip(`${label} ${lengthOf(repositories)}`, 64),
          rows: groupRows(repositories, shown, room, urls),
        }));
        rows.push(
          ui.row([
            {
              kind: "tabs",
              id: "groups",
              tabs,
            },
          ]),
        );
      }
      if (nextLookup.waiting > 0) {
        rows.push(ui.row([ui.spinner("Loading organisations")]));
      }
    }
  }
  {
    if (rateOut) {
      const entry = currentRate;
      if (entry != null) {
        const rate = entry;
        rows.push(ui.row([ui.muted(rate)]));
      }
    }
  }
  const refresh = () => {
    const nextRate = currentRate;
    if (nextRate != null) {
      return ui.tip(ui.small(ui.secondary("refresh", "Refresh")), nextRate);
    } else return ui.small(ui.secondary("refresh", "Refresh"));
  };
  if (nextLookup.in_dialog) {
    const buttons = [refresh()];
    if (nextLookup.login != null) {
      buttons.push(ui.at_end(ui.link_button("github", "View on GitHub")));
    }
    buttons.push(ui.at_end(ui.secondary("close", "Close")));
    rows.push(ui.row(buttons));
  } else {
    rows.push(ui.end_buttons([refresh()]));
  }
  currentUrls = urls;
  const tree = ui.tree(rows);
  if (nextLookup.in_dialog) {
    ui.dialog_about(nextLookup.person, tree);
  } else if (host.boolean("section")) {
    if (nextLookup.auto && nextLookup.login == null) {
      if (nextLookup.problem != null) {
        ui.clear_slot_for("profile.section", nextLookup.person);
      }
    } else {
      ui.set_slot_for("profile.section", nextLookup.person, tree);
    }
  }
}
/** Opens a repository, or the account's repositories on GitHub, behind the press that asked. */
function openUrl(url: string) {
  const response = callHost("open.url", {
    url,
  });
  if (!failed(response) && (hasField(response, "denied") || hasField(response, "error"))) {
    const reason = answerReason(response);
    ui.toast(`Couldn't open the link: ${reason}`);
  }
}
/** A press on a drawn repository, the sort toggle, View on GitHub or Close: whether it was one of them. */
function pressed(id: string) {
  const match = parseInteger(stripPrefix(id, "repo."));
  if (match != null) {
    const index = match;
    const url = currentUrls[index];
    if (url != null) {
      openUrl(url);
    }
    return true;
  }
  if (id === "sort") {
    const alpha = orgAlpha ?? host.string("org_sort") === "alpha";
    orgAlpha = !alpha;
    draw();
  } else if (id === "github") {
    const selection = currentLookup?.login;
    if (selection != null) {
      const login = selection;
      openUrl(`https://github.com/${login}?tab=repositories`);
    }
  } else if (id === "close") {
    ui.clear_slot("dialog");
    if (matchesValue(currentLookup, (lookup) => lookup.in_dialog)) {
      currentLookup = undefined;
    }
  } else {
    return false;
  }
  return true;
}

function handleEvent(event: Event) {
  start();
  const opened = ProfileOpen.of(event);
  if (opened != null) {
    profileOpened(opened.person, opened.large);
  }
}

function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    drawPage();
    drawIdle();
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

register({
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "menu" && input.action === "repos") {
      const target = input.target;
      show(target, true, false);
    } else if (input.kind === "widget" && input.slot === "profile.section") {
      const id = input.id;
      const subject = input.subject;
      if (id === "show") {
        show(subject, true, false);
      } else if (pressed(id)) {
      } else if (id === "refresh") {
        const person = mapOr(currentLookup, subject, (lookup) => lookup.person);
        show(person, false, true);
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && input.id === "refresh") {
      const subject = input.subject;
      show(subject, true, true);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      pressed(id);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      if (matchesValue(currentLookup, (lookup) => lookup.in_dialog)) {
        currentLookup = undefined;
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
