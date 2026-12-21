import { register, type Answer, type Batch, type Event, type Fields, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  isHttpResponse,
  eq_ignore_ascii_case as equalIgnoreCase,
  insert,
  sort_by_key as sortByKey,
  all as allMatch,
  bytes,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  has as hasField,
  as_str as asString,
  get as getField,
  remove,
  filter as filterValue,
  clone,
  len as lengthOf,
  clear,
  split_once as splitOnce,
  as_array as asArray,
  requireValue,
  is_empty as isEmpty,
  as_bool as asBoolean,
  propagate,
  reason as answerReason,
  ok as success,
  http_body as httpBody,
  json_from_slice as jsonFromSlice,
  collect,
  and_then as andThen,
  http_HttpRequest_get as httpGet,
  split_at as splitAt,
  items,
  clamp,
  call_send as callHost,
  failed,
  clipboard_write as writeClipboard,
  parse as parseInteger,
  keys as keysOf,
  is_some_and as matchesValue,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import {
  Host,
  appNowMs,
  getStored,
  integerSetting,
  putStored,
  settingField,
  settingRows,
} from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import { url_encode as urlEncode } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Where", ["section", "show_popout", "show_sidebar", "load", "cache_minutes"]],
  ["Look", ["layout", "icon_size", "icon_spacing", "max_shown", "order"]],
  ["Each account", ["tooltip_service", "show_verified", "click", "show_github_orgs"]],
  ["Services", ["service_mode", "services"]],
];
export const KNOWN = [
  ["battlenet", "Battle.net"],
  ["bluesky", "Bluesky"],
  ["bungie", "Bungie.net"],
  ["crunchyroll", "Crunchyroll"],
  ["ebay", "eBay"],
  ["epicgames", "Epic Games"],
  ["facebook", "Facebook"],
  ["github", "GitHub"],
  ["instagram", "Instagram"],
  ["leagueoflegends", "League of Legends"],
  ["paypal", "PayPal"],
  ["playstation", "PlayStation Network"],
  ["reddit", "Reddit"],
  ["riotgames", "Riot Games"],
  ["roblox", "Roblox"],
  ["spotify", "Spotify"],
  ["steam", "Steam"],
  ["tiktok", "TikTok"],
  ["twitch", "Twitch"],
  ["twitter", "X (Twitter)"],
  ["xbox", "Xbox"],
  ["youtube", "YouTube"],
];
export const NAMED = [
  ["amazon-music", "Amazon Music"],
  ["domain", "Website"],
  ["mastodon", "Mastodon"],
  ["skype", "Skype"],
];

/** A connection's kind as the services list knows it: Discord's `twitter_legacy` and `playstation-stg` are Twitter and PlayStation; a kind the list has no name for is `other`. */
const serviceNames = new Map([...KNOWN, ...NAMED].map(([key, name]) => [key, name]));

export function serviceKey(kind: string) {
  const key = kind
    .trim()
    .toLowerCase()
    .replace(/(_legacy|-stg)$/, "");
  return serviceNames.has(key) ? key : "other";
}

export function serviceName(kind: string) {
  const name = serviceNames.get(serviceKey(kind));
  if (name) return name;
  const [first, ...rest] = kind.trim();
  return first ? first.toUpperCase() + rest.join("") : "Account";
}

/** The logo variant for a theme: the light logos are for light themes, the dark ones (also what an unknown answer gets) for dark. */
export function variant(theme: string) {
  if (equalIgnoreCase(theme, "light")) return "light";
  return "dark";
}

/** The logo's asset for a service in a theme (a transparent picture of that service's logo, light or dark): `undefined` for a service with no logo of its own, which is drawn as Yapfast's chain glyph. */
export function logo(kind: string, theme: string) {
  const key = serviceKey(kind);
  return KNOWN.some((item) => {
    const known = item[0];
    return known === key;
  })
    ? `asset:assets/services/${key}-${variant(theme)}.png`
    : undefined;
}

/** Where a press on an account goes: its own address, or for an Xbox account with none, its page on xbox.com (as Equicord does). */
export function openTarget(kind: string, name: string, url: string | undefined) {
  if (url != null) {
    return url;
  } else if (url == null && serviceKey(kind) === "xbox") {
    return `https://www.xbox.com/en-US/play/user/${urlEncode(name)}`;
  } else if (url == null) return;
}
export const MAX_KEPT_ORGS = 64;

/** Keeps `orgs` for `login` in the one kept map, dropping the oldest accounts beyond [`MAX_KEPT_ORGS`]. */
export function keepOrgs(kept: Record<string, KeptOrgs>, login: string, entry: KeptOrgs) {
  insert(kept, login.toLowerCase(), entry);
  const keys = Object.keys(kept);
  if (keys.length <= MAX_KEPT_ORGS) return;
  keys.sort((a, b) => kept[a].at - kept[b].at);
  for (const key of keys.slice(0, keys.length - MAX_KEPT_ORGS)) delete kept[key];
}

/** What the person chose of the services: all, only the listed, or all but them. */
export function allowed(mode: string, listed: string[], kind: string) {
  const key = serviceKey(kind);
  if (mode === "only") return listed.includes(key);
  if (mode === "hide") return !listed.includes(key);
  return true;
}

/** Accounts in the chosen order: as the profile lists them, by service name or by the account's own name (each stable). */
export function arrange(conns: Conn[], order: string) {
  if (order === "service") {
    sortByKey(conns, (conn) => serviceName(conn.kind).toLowerCase());
  } else if (order === "name") {
    sortByKey(conns, (conn) => conn.name.toLowerCase());
  }
  return conns;
}

/** A GitHub login is letters, digits and single hyphens. */
export function validLogin(login: string) {
  return (
    login.length !== 0 &&
    login.length <= 39 &&
    allMatch(bytes(login), (byte) => isAsciiAlphanumeric(byte) || byte === "-".charCodeAt(0))
  );
}

/** The hover words of an account. */
export function tooltip(conn: Conn, service: boolean, verified: boolean, copies: boolean) {
  let words = service ? `${serviceName(conn.kind)}: ${conn.name}` : conn.name;
  if (verified && conn.verified) {
    words += " (verified)";
  }
  words += copies ? " \u{b7} Click to copy" : " \u{b7} Click to open";
  return words;
}

/** Whether the profile's surface is one the person wants it on. Never the full profile (`large`): Yapfast lists connections there itself. */
export function surfaceOn(large: boolean, besideDm: boolean, popout: boolean, sidebar: boolean) {
  if (large) return false;
  if (besideDm) return sidebar;
  return popout;
}

/** The spacer cells between two logos for a spacing choice. */
export function spacers(spacing: string) {
  if (spacing === "compact") return 0;
  if (spacing === "roomy") return 2;
  return 1;
}

export function namesOf(rest: Conn[]) {
  return rest.map((conn) => `${serviceName(conn.kind)}: ${conn.name}`).join(", ");
}

/** What a profile that isn't read yet shows: the section's title and a button. */
export function buttonTree() {
  return uiLib.tree([
    uiLib.row([uiLib.heading("Connections")]),
    uiLib.row([uiLib.small(uiLib.secondary("show", "Show connections"))]),
  ]);
}

export class Conn {
  kind = "";
  name = "";
  verified = false;
  url: string | undefined = undefined;
}

export class KeptOrgs {
  at = 0;
  orgs: string[] = [];
}

export class Loaded {
  at = 0;
  conns: Conn[] = [];
  orgs: string[] = [];
  beside_dm = false;
  server: string | undefined = undefined;

  /** Pressed for by hand: nothing found says so, rather than drawing nothing. */
  manual = false;

  /** The profile couldn't be read. */
  problem: string | undefined = undefined;
}

export class Target {
  url: string | undefined = undefined;
  name = "";
}
const host = new Host();
let started = false;

/** `light` or `dark`, as `app.theme_mode` last said. */
let currentTheme = "";
let loaded: Record<string, Loaded> = Object.create(null);

/** What each person's drawn logos do, by place. */
const currentTargets: Record<string, any> = Object.create(null);

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  uiLib.clear_slot("profile.section");
  showForm(undefined, SECTIONS);
  readTheme();
}

/** Asks the application for its theme (a read of what it knows, answered at once, no capability needed): at start and on each profile opened. */
function readTheme() {
  const reply = host.ask("app.theme_mode", {}, "theme:now");
  if (reply != null && hasField(reply, "ok")) {
    const value = reply.ok;
    setTheme(value);
  }
}

function setTheme(value: Json) {
  const mode = asString(getField(value, "theme_mode")) ?? asString(value);
  if (mode != null) {
    currentTheme = variant(mode);
  }
}

function getListed() {
  return settingRows(host, "services")
    .map((row) => settingField(row, "service"))
    .filter((key) => key.length !== 0);
}

/** A profile opened: read their accounts as the setting says, or leave a button for that person. */
function profileOpened(person: string, server: string | undefined, large: boolean, besideDm: boolean) {
  readTheme();
  const on =
    host.boolean("section") &&
    surfaceOn(large, besideDm, host.boolean("show_popout"), host.boolean("show_sidebar"));
  if (!on) {
    uiLib.clear_slot_for("profile.section", person);
    remove(loaded, person);
    return;
  }
  const entry = Object.assign(new Loaded(), {
    beside_dm: besideDm,
    server,
  });
  const go = host.string("load") !== "button";
  if (go) {
    read(person, entry);
  } else {
    insert(loaded, person, entry);
    uiLib.set_slot_for("profile.section", person, buttonTree());
  }
}

/** Reads the accounts: kept ones if recent, else `people.profile`. */
function read(person: string, entry: Loaded) {
  const minutes = Math.trunc(Math.max(integerSetting(host, "cache_minutes"), 0));
  const now = appNowMs();
  const kept = filterValue(
    getField(loaded, person),
    (kept) => kept.problem == null && kept.at !== 0 && Math.max(0, now - kept.at) < minutes * 60_000,
  );
  if (kept != null) {
    entry.at = kept.at;
    entry.conns = clone(kept.conns);
    entry.orgs = clone(kept.orgs);
    insert(loaded, person, entry);
    finish(person);
    return;
  }
  if (lengthOf(loaded) > 64) {
    loaded = clear(loaded);
  }
  const payload: Fields = {
    person,
  };
  const nextServer = entry.server;
  if (nextServer != null) {
    payload.server = nextServer;
  }
  insert(loaded, person, entry);
  const tag = `profile:${person}`;
  const answer = host.ask("people.profile", payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  try {
    const parts = splitOnce(tag, ":");
    if (parts == null) return;
    const [kind, rest] = parts;
    if (kind === "theme") {
      if (answer !== "unsupported" && "ok" in answer) {
        const value = answer.ok;
        setTheme(value);
      }
    } else if (kind === "profile") {
      const record = getField(loaded, rest);
      if (record == null) return;
      if (answer !== "unsupported" && "ok" in answer) {
        const profile = answer.ok;
        record.conns = (asArray(getField(profile, "connections")) ?? [])
          .map((c) => {
            try {
              const name = requireValue(asString(c?.name)).trim();
              return !isEmpty(name)
                ? Object.assign(new Conn(), {
                    kind: asString(c?.kind) ?? "",
                    name,
                    verified: asBoolean(c?.verified) ?? false,
                    url: filterValue(asString(c?.url), (url) => url.startsWith("http")),
                  })
                : undefined;
            } catch (error) {
              return propagate(error);
            }
          })
          .filter((value) => value != null);
        record.at = appNowMs();
      } else if (answer === "unsupported") {
        record.problem = "This Yapfast can't read profiles yet.";
      } else if (hasField(answer, "error")) {
        const message = answerReason(answer);
        record.problem = `Their profile couldn't be read: ${message}`;
      } else if (hasField(answer, "denied")) {
        const reason = answerReason(answer);
        record.problem = reason;
      } else {
        record.problem = "Yapfast gave an answer this plugin didn't expect.";
      }
      finish(rest);
    } else if (kind === "orgs") {
      const nextSplitOnce = splitOnce(rest, "|");
      if (nextSplitOnce == null) return;
      const [person, login] = nextSplitOnce;
      const orgs = orgsOf(answer);
      if (orgs != null) {
        const kept = getStored(host, "orgs") ?? Object.create(null);
        keepOrgs(
          kept,
          login,
          Object.assign(new KeptOrgs(), {
            at: appNowMs(),
            orgs: clone(orgs),
          }),
        );
        putStored(host, "orgs", kept);
        const entry = getField(loaded, person);
        if (entry != null) {
          entry.orgs = orgs;
        }
        draw(person);
      }
    }
  } catch (error) {
    return propagate(error);
  }
}

/** The organisations of a GitHub answer; nothing when it failed (quietly). */
function orgsOf(answer: Answer) {
  try {
    if (!(answer !== "unsupported" && "ok" in answer)) return;
    const value = answer.ok;
    const response = requireValue(success(value));
    if (!isHttpResponse(response) || response.status !== 200) return;
    const body = requireValue(success(httpBody(response)));
    const list = requireValue(success(jsonFromSlice(body)));
    return Array.isArray(list)
      ? list.map((org) => org?.login).filter((login) => typeof login === "string" && validLogin(login))
      : [];
  } catch (error) {
    return propagate(error);
  }
}

/** Accounts are known: ask for the organisations if wanted, then draw. */
function finish(person: string) {
  draw(person);
  if (!host.boolean("show_github_orgs")) return;
  const record = getField(loaded, person);
  if (record == null) return;
  if (!isEmpty(record.orgs)) return;
  const listed = getListed();
  const mode = host.string("service_mode");
  const match = filterValue(
    record.conns.find((conn: Conn) => serviceKey(conn.kind) === "github" && allowed(mode, listed, conn.kind))
      ?.name,
    (login) => validLogin(login),
  );
  if (match == null) return;
  const login = match;
  const minutes = Math.trunc(Math.max(integerSetting(host, "cache_minutes"), 0));
  const now = appNowMs();
  const kept = andThen(getStored(host, "orgs"), (all) => remove(all, login.toLowerCase()));
  const nextFilter = filterValue(kept, (nextKept) => Math.max(0, now - nextKept.at) < minutes * 60_000);
  if (nextFilter != null) {
    const nextEntry = getField(loaded, person);
    if (nextEntry != null) {
      nextEntry.orgs = nextFilter.orgs;
    }
    draw(person);
    return;
  }
  const request = httpGet(`https://api.github.com/users/${login}/orgs`).withHeader(
    "Accept",
    "application/vnd.github+json",
  );
  const tag = `orgs:${person}|${login}`;
  const answer = host.ask("http.fetch", request, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

/** Draws a person's section from what is loaded. */
function draw(person: string) {
  const record = getField(loaded, person);
  if (record == null) return;
  const nextProblem = record.problem;
  if (nextProblem != null) {
    if (record.manual) {
      uiLib.set_slot_for(
        "profile.section",
        person,
        uiLib.tree([uiLib.row([uiLib.heading("Connections")]), uiLib.row([uiLib.muted(nextProblem)])]),
      );
    } else {
      uiLib.clear_slot_for("profile.section", person);
    }
    return;
  }
  const listed = getListed();
  const mode = host.string("service_mode");
  const shown = arrange(
    record.conns.filter((conn: Conn) => allowed(mode, listed, conn.kind)),
    host.string("order"),
  );
  if (shown.length === 0) {
    if (record.manual) {
      const words = isEmpty(record.conns)
        ? "No linked accounts."
        : "None of their linked accounts are shown by your service choice.";
      uiLib.set_slot_for(
        "profile.section",
        person,
        uiLib.tree([uiLib.row([uiLib.heading("Connections")]), uiLib.row([uiLib.muted(words)])]),
      );
    } else {
      uiLib.clear_slot_for("profile.section", person);
    }
    return;
  }
  const orgs = host.boolean("show_github_orgs") ? record.orgs : [];
  const [tree, targets] = getTree(shown, orgs);
  insert(currentTargets, person, targets);
  uiLib.set_slot_for("profile.section", person, tree);
}

function getTree(shown: Conn[], orgs: string[]) {
  const verified = host.boolean("show_verified");
  const service = host.boolean("tooltip_service");
  const copyAll = host.string("click") === "copy";
  const max = Math.trunc(Math.max(integerSetting(host, "max_shown"), 0));
  const [visible, rest] =
    max > 0 && shown.length > max ? splitAt(shown, max) : [shown, [].slice(0, undefined)];
  const targets = [];
  const rows = [uiLib.row([uiLib.heading("Connections")])];
  const theme = currentTheme;
  if (host.string("layout") === "list") {
    for (const conn of items(visible)) {
      const copies = copyAll || openTarget(conn.kind, conn.name, conn.url) == null;
      const sub = serviceName(conn.kind);
      const actions = [];
      if (verified && conn.verified) {
        actions.push(uiLib.icon_badge("check", "Verified", "success"));
      }
      actions.push(uiLib.icon_button(`copy.${lengthOf(targets)}`, "copy", "Copy name"));
      if (conn.url != null) {
        actions.push(uiLib.icon_button(`link.${lengthOf(targets)}`, "chain", "Copy link"));
      }
      const row = uiLib.list_row(logo(conn.kind, theme) ?? "", conn.name, sub, false, actions);
      row.id = `c.${lengthOf(targets)}`;
      row.width = 32;
      row.tooltip = uiLib.clip(tooltip(conn, false, false, copies), 256);
      targets.push(
        Object.assign(new Target(), {
          url: openTarget(conn.kind, conn.name, conn.url),
          name: conn.name,
        }),
      );
      rows.push(uiLib.row([row]));
    }
    for (const org of orgs) {
      const row = uiLib.list_row(logo("github", theme) ?? "", org, "GitHub organisation", false, []);
      row.id = `c.${lengthOf(targets)}`;
      row.width = 32;
      targets.push(
        Object.assign(new Target(), {
          url: `https://github.com/${org}`,
          name: org,
        }),
      );
      rows.push(uiLib.row([row]));
    }
    if (!isEmpty(rest)) {
      rows.push(uiLib.row([uiLib.tip(uiLib.muted(`+${lengthOf(rest)} more`), namesOf(rest))]));
    }
  } else {
    const size = clamp(integerSetting(host, "icon_size"), 8, 128);
    const between = spacers(host.string("icon_spacing"));
    const cells = [];
    const logoCell = (
      src: string | undefined,
      alt: string,
      id: string,
      hover: string | undefined,
      ring: boolean,
    ) => {
      let cell;
      if (src != null) {
        const image = uiLib.tip(uiLib.image(src, alt), hover);
        image.width = size;
        image.height = size;
        cell = image;
      } else {
        cell = uiLib.tip(uiLib.icon_button(id, "chain", alt), hover);
      }
      cell.id = id;
      if (ring) {
        cell.selected = true;
      }
      return cell;
    };
    for (const conn of items(visible)) {
      const copies = copyAll || openTarget(conn.kind, conn.name, conn.url) == null;
      const hover = tooltip(conn, service, verified, copies);
      cells.push(
        logoCell(
          logo(conn.kind, theme),
          conn.name,
          `c.${lengthOf(targets)}`,
          hover,
          verified && conn.verified,
        ),
      );
      targets.push(
        Object.assign(new Target(), {
          url: openTarget(conn.kind, conn.name, conn.url),
          name: conn.name,
        }),
      );
    }
    for (const org of orgs) {
      cells.push(
        logoCell(logo("github", theme), org, `c.${lengthOf(targets)}`, `GitHub organisation: ${org}`, false),
      );
      targets.push(
        Object.assign(new Target(), {
          url: `https://github.com/${org}`,
          name: org,
        }),
      );
    }
    const row = [];
    for (const [index, cell] of cells.entries()) {
      if (index > 0) {
        for (let gap = 0; gap < between; gap++) row.push(uiLib.spacer());
      }
      row.push(clone(cell));
    }
    if (!isEmpty(row)) {
      rows.push(uiLib.row(row));
    }
    if (!isEmpty(rest)) {
      rows.push(uiLib.row([uiLib.tip(uiLib.muted(`+${lengthOf(rest)} more`), namesOf(rest))]));
    }
  }
  return [uiLib.tree(rows), targets] as const;
}

function openUrl(url: string) {
  const reply = callHost("open.url", {
    url,
  });
  if (!failed(reply) && (hasField(reply, "denied") || hasField(reply, "error"))) {
    const reason = answerReason(reply);
    uiLib.toast(`Couldn't open the link: ${reason}`);
  }
}

function copy(text: string, what: string) {
  const clipboardWrite = writeClipboard(text);
  if (!failed(clipboardWrite)) {
    uiLib.toast_icon(`Copied ${what}`, "check");
  } else if (failed(clipboardWrite)) {
    const error = clipboardWrite.failure;
    uiLib.toast(`Couldn't copy ${what}: ${error}`);
  }
}

function pressed(person: string, id: string) {
  if (id === "show") {
    const entry = clone(getField(loaded, person)) ?? "";
    read(
      person,
      Object.assign(entry, {
        manual: true,
      }),
    );
    return;
  }
  const parts = splitOnce(id, ".");
  if (parts == null) return;
  const [kind, index] = parts;
  const parsed = parseInteger(index);
  if (parsed == null) return;
  const target = clone(andThen(getField(currentTargets, person), (list) => getField(list, parsed)));
  if (target == null) return;
  if (kind === "copy") {
    copy(target.name, target.name);
  } else if (kind === "link") {
    const nextUrl = target.url;
    if (nextUrl != null) {
      copy(nextUrl, "the link");
    }
  } else {
    const nextUrl = target.url;
    if (nextUrl != null && host.string("click") !== "copy") {
      openUrl(nextUrl);
    } else {
      copy(target.name, target.name);
    }
  }
}

/** A setting changed: every drawn profile is drawn again from what it holds. */
function redrawAll() {
  const people = collect(clone(keysOf(loaded)));
  for (const person of people) {
    const on =
      host.boolean("section") &&
      matchesValue(getField(loaded, person), (e) =>
        surfaceOn(false, e.beside_dm, host.boolean("show_popout"), host.boolean("show_sidebar")),
      );
    if (!on) {
      uiLib.clear_slot_for("profile.section", person);
      continue;
    }
    if (matchesValue(getField(loaded, person), (e) => e.at !== 0 || e.problem != null)) {
      finish(person);
    }
  }
}

function handleEvent(event: Event) {
  start();
  const opened = ProfileOpen.of(event);
  if (opened != null) {
    profileOpened(opened.person, opened.server, opened.large, opened.beside_dm);
  }
}

function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    redrawAll();
  }
}

register({
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const subject = input.subject;
      if (slot === "profile.section") {
        pressed(subject, id);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
