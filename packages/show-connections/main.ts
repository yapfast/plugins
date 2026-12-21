import { register, type Answer, type Batch, type Event, type Fields, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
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
import { url_encode } from "../../kit/text";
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
export function serviceKey(kind: string) {
  const nextKind = kind.trim().toLowerCase();
  const kind2 =
    h.otherwise(h.strip_suffix(nextKind, "_legacy"), () => h.strip_suffix(nextKind, "-stg")) ?? nextKind;
  if (
    h.any(h.chain(h.iter(KNOWN), NAMED), (item) => {
      const key = item[0];
      return h.equal(key, kind2);
    })
  )
    return kind2;
  return "other";
}

/** The service's name: Discord's for the ones it lists, else the kind, capitalised. */
export function serviceName(kind: string) {
  const key = serviceKey(kind);
  const findResult = h.find(h.chain(h.iter(KNOWN), NAMED), (item) => {
    const known = item[0];
    return h.equal(known, key);
  });
  if (findResult != null) {
    const name = findResult[1];
    return name;
  }
  const chars = h.chars(kind.trim());
  const first = chars.next();
  if (first != null) {
    return h.joinText(h.chain(h.chars(first.toUpperCase()), chars));
  } else return "Account";
}

/** The logo variant for a theme: the light logos are for light themes, the dark ones (also what an unknown answer gets) for dark. */
export function variant(theme: string) {
  if (h.eq_ignore_ascii_case(theme, "light")) return "light";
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
    return `https://www.xbox.com/en-US/play/user/${url_encode(name)}`;
  } else if (url == null) return;
}
export const MAX_KEPT_ORGS = 64;

/** Keeps `orgs` for `login` in the one kept map, dropping the oldest accounts beyond [`MAX_KEPT_ORGS`]. */
export function keepOrgs(kept: Record<string, KeptOrgs>, login: string, entry: KeptOrgs) {
  h.insert(kept, login.toLowerCase(), entry);
  while (h.len(kept) > MAX_KEPT_ORGS) {
    const mapResult = h.map(
      h.min_by_key(h.iter(kept), (item) => {
        const nextEntry = item[1];
        return nextEntry.at;
      }),
      (item) => {
        const nextLogin = item[0];
        return h.clone(nextLogin);
      },
    );
    if (mapResult == null) break;
    const oldest = mapResult;
    h.remove(kept, oldest);
  }
}

/** What the person chose of the services: all, only the listed, or all but them. */
export function allowed(mode: string, listed: string[], kind: string) {
  const key = serviceKey(kind);
  if (mode === "only") return h.contains(listed, key);
  if (mode === "hide") return !h.contains(listed, key);
  return true;
}

/** Accounts in the chosen order: as the profile lists them, by service name or by the account's own name (each stable). */
export function arrange(conns: Conn[], order: string) {
  if (order === "service") {
    h.sort_by_key(conns, (conn) => serviceName(conn.kind).toLowerCase());
  } else if (order === "name") {
    h.sort_by_key(conns, (conn) => conn.name.toLowerCase());
  }
  return conns;
}

/** A GitHub login is letters, digits and single hyphens. */
export function validLogin(login: string) {
  return (
    login.length !== 0 &&
    login.length <= 39 &&
    h.all(h.bytes(login), (byte) => h.is_ascii_alphanumeric(byte) || byte === "-".charCodeAt(0))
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

export class ShowConnections {
  host = new Host();
  started = false;

  /** `light` or `dark`, as `app.theme_mode` last said. */
  theme = "";
  loaded: Record<string, Loaded> = Object.create(null);

  /** What each person's drawn logos do, by place. */
  targets: Record<string, any> = Object.create(null);

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    uiLib.clear_slot("profile.section");
    showForm(undefined, SECTIONS);
    this.readTheme();
  }

  /** Asks the application for its theme (a read of what it knows, answered at once, no capability needed): at start and on each profile opened. */
  readTheme() {
    const askResult = this.host.ask("app.theme_mode", {}, "theme:now");
    if (askResult != null && h.has(askResult, "ok")) {
      const value = askResult.ok;
      this.setTheme(value);
    }
  }

  setTheme(value: Json) {
    const mode = h.otherwise(h.as_str(h.get(value, "theme_mode")), () => h.as_str(value));
    if (mode != null) {
      this.theme = variant(mode);
    }
  }

  listed() {
    return h.collect(
      h.filter(
        h.map(h.iter(settingRows(this.host, "services")), (row) => settingField(row, "service")),
        (key) => key.length !== 0,
      ),
    );
  }

  /** A profile opened: read their accounts as the setting says, or leave a button for that person. */
  profileOpened(person: string, server: string | undefined, large: boolean, besideDm: boolean) {
    this.readTheme();
    const on =
      this.host.boolean("section") &&
      surfaceOn(large, besideDm, this.host.boolean("show_popout"), this.host.boolean("show_sidebar"));
    if (!on) {
      uiLib.clear_slot_for("profile.section", person);
      h.remove(this.loaded, person);
      return;
    }
    const entry = Object.assign(new Loaded(), {
      beside_dm: besideDm,
      server,
    });
    const go = this.host.string("load") !== "button";
    if (go) {
      this.read(person, entry);
    } else {
      h.insert(this.loaded, person, entry);
      uiLib.set_slot_for("profile.section", person, buttonTree());
    }
  }

  /** Reads the accounts: kept ones if recent, else `people.profile`. */
  read(person: string, entry: Loaded) {
    const minutes = Math.trunc(Math.max(integerSetting(this.host, "cache_minutes"), 0));
    const now = appNowMs();
    const filterResult = h.filter(
      h.get(this.loaded, person),
      (kept) => kept.problem == null && kept.at !== 0 && h.saturating_sub(now, kept.at) < minutes * 60_000,
    );
    if (filterResult != null) {
      const kept = filterResult;
      entry.at = kept.at;
      entry.conns = h.clone(kept.conns);
      entry.orgs = h.clone(kept.orgs);
      h.insert(this.loaded, person, entry);
      this.finish(person);
      return;
    }
    if (h.len(this.loaded) > 64) {
      this.loaded = h.clear(this.loaded);
    }
    const payload: Fields = {
      person,
    };
    const nextServer = entry.server;
    if (nextServer != null) {
      payload.server = nextServer;
    }
    h.insert(this.loaded, person, entry);
    const tag = `profile:${person}`;
    const answer = this.host.ask("people.profile", payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      const splitOnceResult = h.split_once(tag, ":");
      if (splitOnceResult == null) return;
      const [kind, rest] = splitOnceResult;
      if (kind === "theme") {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          this.setTheme(value);
        }
      } else if (kind === "profile") {
        const getMutResult = h.get_mut(this.loaded, rest);
        if (getMutResult == null) return;
        if (h.has(answer, "ok")) {
          const profile = answer.ok;
          getMutResult.conns = h.collect(
            h.filter_map(h.iter(h.as_array(h.get(profile, "connections"))), (c) => {
              try {
                const name = h.requireValue(h.as_str(c?.name)).trim();
                return !h.is_empty(name)
                  ? Object.assign(new Conn(), {
                      kind: h.as_str(c?.kind) ?? "",
                      name,
                      verified: h.as_bool(c?.verified) ?? false,
                      url: h.filter(h.as_str(c?.url), (url) => h.starts_with(url, "http")),
                    })
                  : undefined;
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          getMutResult.at = appNowMs();
        } else if (answer === "unsupported") {
          getMutResult.problem = "This Yapfast can't read profiles yet.";
        } else if (h.has(answer, "error")) {
          const message = h.reason(answer);
          getMutResult.problem = `Their profile couldn't be read: ${message}`;
        } else if (h.has(answer, "denied")) {
          const reason = h.reason(answer);
          getMutResult.problem = reason;
        } else {
          getMutResult.problem = "Yapfast gave an answer this plugin didn't expect.";
        }
        this.finish(rest);
      } else if (kind === "orgs") {
        const nextSplitOnceResult = h.split_once(rest, "|");
        if (nextSplitOnceResult == null) return;
        const [person, login] = nextSplitOnceResult;
        const orgs = this.orgsOf(answer);
        if (orgs != null) {
          const kept = getStored(this.host, "orgs") ?? Object.create(null);
          keepOrgs(
            kept,
            login,
            Object.assign(new KeptOrgs(), {
              at: appNowMs(),
              orgs: h.clone(orgs),
            }),
          );
          putStored(this.host, "orgs", kept);
          const entry = h.get_mut(this.loaded, person);
          if (entry != null) {
            entry.orgs = orgs;
          }
          this.draw(person);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The organisations of a GitHub answer; nothing when it failed (quietly). */
  orgsOf(answer: Answer) {
    try {
      if (!h.has(answer, "ok")) return;
      const value = answer.ok;
      const response = h.requireValue(h.ok(value));
      if (response.status !== 200) return;
      const body = h.requireValue(h.ok(h.http_body(response)));
      const list = h.requireValue(h.ok(h.json_from_slice(body)));
      return h.collect(
        h.filter(
          h.filter_map(h.iter(list), (org) => h.as_str(org?.login)),
          (login) => validLogin(login),
        ),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Accounts are known: ask for the organisations if wanted, then draw. */
  finish(person: string) {
    this.draw(person);
    if (!this.host.boolean("show_github_orgs")) return;
    const getResult = h.get(this.loaded, person);
    if (getResult == null) return;
    if (!h.is_empty(getResult.orgs)) return;
    const listed = this.listed();
    const mode = this.host.string("service_mode");
    const filterResult = h.filter(
      h.map(
        h.find(
          h.iter(getResult.conns),
          (conn) => serviceKey(conn.kind) === "github" && allowed(mode, listed, conn.kind),
        ),
        (conn) => h.clone(conn.name),
      ),
      (login) => validLogin(login),
    );
    if (filterResult == null) return;
    const login = filterResult;
    const minutes = Math.trunc(Math.max(integerSetting(this.host, "cache_minutes"), 0));
    const now = appNowMs();
    const kept = h.and_then(getStored(this.host, "orgs"), (item) => {
      const all = item;
      return h.remove(all, login.toLowerCase());
    });
    const nextFilterResult = h.filter(
      kept,
      (nextKept) => h.saturating_sub(now, nextKept.at) < minutes * 60_000,
    );
    if (nextFilterResult != null) {
      const nextEntry = h.get_mut(this.loaded, person);
      if (nextEntry != null) {
        nextEntry.orgs = nextFilterResult.orgs;
      }
      this.draw(person);
      return;
    }
    const request = h
      .http_HttpRequest_get(`https://api.github.com/users/${login}/orgs`)
      .withHeader("Accept", "application/vnd.github+json");
    const tag = `orgs:${person}|${login}`;
    const answer = this.host.ask("http.fetch", request, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** Draws a person's section from what is loaded. */
  draw(person: string) {
    const getResult = h.get(this.loaded, person);
    if (getResult == null) return;
    const nextProblem = getResult.problem;
    if (nextProblem != null) {
      if (getResult.manual) {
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
    const listed = this.listed();
    const mode = this.host.string("service_mode");
    const shown = arrange(
      h.collect(h.clone(h.filter(h.iter(getResult.conns), (conn) => allowed(mode, listed, conn.kind)))),
      this.host.string("order"),
    );
    if (shown.length === 0) {
      if (getResult.manual) {
        const words = h.is_empty(getResult.conns)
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
    const orgs = this.host.boolean("show_github_orgs") ? getResult.orgs : [];
    const treeResult = this.tree(shown, orgs);
    const [tree, targets] = treeResult;
    h.insert(this.targets, person, targets);
    uiLib.set_slot_for("profile.section", person, tree);
  }

  tree(shown: Conn[], orgs: string[]) {
    const verified = this.host.boolean("show_verified");
    const service = this.host.boolean("tooltip_service");
    const copyAll = this.host.string("click") === "copy";
    const max = Math.trunc(Math.max(integerSetting(this.host, "max_shown"), 0));
    const entry = max > 0 && shown.length > max ? h.split_at(shown, max) : [shown, [].slice(0, undefined)];
    const [visible, rest] = entry;
    let targets = [];
    let rows = [uiLib.row([uiLib.heading("Connections")])];
    const theme = this.theme;
    if (this.host.string("layout") === "list") {
      for (const item of h.items(visible)) {
        const conn = item;
        const copies = copyAll || openTarget(conn.kind, conn.name, conn.url) == null;
        const sub = serviceName(conn.kind);
        let actions = [];
        if (verified && conn.verified) {
          actions.push(uiLib.icon_badge("check", "Verified", "success"));
        }
        actions.push(uiLib.icon_button(`copy.${h.len(targets)}`, "copy", "Copy name"));
        if (conn.url != null) {
          actions.push(uiLib.icon_button(`link.${h.len(targets)}`, "chain", "Copy link"));
        }
        const row = uiLib.list_row(logo(conn.kind, theme) ?? "", conn.name, sub, false, actions);
        row.id = `c.${h.len(targets)}`;
        row.width = 32;
        row.tooltip = uiLib.clip(tooltip(conn, false, false, copies), 256);
        targets = h.append(
          targets,
          Object.assign(new Target(), {
            url: openTarget(conn.kind, conn.name, conn.url),
            name: h.clone(conn.name),
          }),
        );
        rows.push(uiLib.row([row]));
      }
      for (const item of orgs) {
        const org = item;
        const row = uiLib.list_row(logo("github", theme) ?? "", org, "GitHub organisation", false, []);
        row.id = `c.${h.len(targets)}`;
        row.width = 32;
        targets = h.append(
          targets,
          Object.assign(new Target(), {
            url: `https://github.com/${org}`,
            name: h.clone(org),
          }),
        );
        rows.push(uiLib.row([row]));
      }
      if (!h.is_empty(rest)) {
        rows.push(uiLib.row([uiLib.tip(uiLib.muted(`+${h.len(rest)} more`), namesOf(rest))]));
      }
    } else {
      const size = h.clamp(integerSetting(this.host, "icon_size"), 8, 128);
      const between = spacers(this.host.string("icon_spacing"));
      let cells = [];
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
      for (const item of h.items(visible)) {
        const conn = item;
        const copies = copyAll || openTarget(conn.kind, conn.name, conn.url) == null;
        const hover = tooltip(conn, service, verified, copies);
        cells.push(
          logoCell(
            logo(conn.kind, theme),
            conn.name,
            `c.${h.len(targets)}`,
            hover,
            verified && conn.verified,
          ),
        );
        targets = h.append(
          targets,
          Object.assign(new Target(), {
            url: openTarget(conn.kind, conn.name, conn.url),
            name: h.clone(conn.name),
          }),
        );
      }
      for (const item of orgs) {
        const org = item;
        cells.push(
          logoCell(logo("github", theme), org, `c.${h.len(targets)}`, `GitHub organisation: ${org}`, false),
        );
        targets = h.append(
          targets,
          Object.assign(new Target(), {
            url: `https://github.com/${org}`,
            name: h.clone(org),
          }),
        );
      }
      let row = [];
      for (const item of h.items(h.enumerate(h.iter(cells)))) {
        const [index, cell] = item;
        if (index > 0) {
          row = h.extended(
            row,
            h.map(h.range(0, between), (nextItem) => uiLib.spacer()),
          );
        }
        row = h.append(row, h.clone(cell));
      }
      if (!h.is_empty(row)) {
        rows.push(uiLib.row(row));
      }
      if (!h.is_empty(rest)) {
        rows.push(uiLib.row([uiLib.tip(uiLib.muted(`+${h.len(rest)} more`), namesOf(rest))]));
      }
    }
    return [uiLib.tree(rows), targets];
  }

  openUrl(url: string) {
    const callSendResult = h.call_send("open.url", {
      url,
    });
    if (!h.failed(callSendResult) && (h.has(callSendResult, "denied") || h.has(callSendResult, "error"))) {
      const reason = h.reason(callSendResult);
      uiLib.toast(`Couldn't open the link: ${reason}`);
    }
  }

  copy(text: string, what: string) {
    const clipboardWriteResult = h.clipboard_write(text);
    if (!h.failed(clipboardWriteResult)) {
      uiLib.toast_icon(`Copied ${what}`, "check");
    } else if (h.failed(clipboardWriteResult)) {
      const error = clipboardWriteResult.failure;
      uiLib.toast(`Couldn't copy ${what}: ${error}`);
    }
  }

  pressed(person: string, id: string) {
    if (id === "show") {
      const entry = h.clone(h.get(this.loaded, person)) ?? "";
      this.read(
        person,
        Object.assign(entry, {
          manual: true,
        }),
      );
      return;
    }
    const splitOnceResult = h.split_once(id, ".");
    if (splitOnceResult == null) return;
    const [kind, index] = splitOnceResult;
    const parseResult = h.parse(index);
    if (parseResult == null) return;
    const target = h.clone(h.and_then(h.get(this.targets, person), (list) => h.get(list, parseResult)));
    if (target == null) return;
    if (kind === "copy") {
      this.copy(target.name, target.name);
    } else if (kind === "link") {
      const nextUrl = target.url;
      if (nextUrl != null) {
        this.copy(nextUrl, "the link");
      }
    } else {
      const nextUrl = target.url;
      if (nextUrl != null && this.host.string("click") !== "copy") {
        this.openUrl(nextUrl);
      } else {
        this.copy(target.name, target.name);
      }
    }
  }

  /** A setting changed: every drawn profile is drawn again from what it holds. */
  redrawAll() {
    const people = h.collect(h.clone(h.keys(this.loaded)));
    for (const person of people) {
      const on =
        this.host.boolean("section") &&
        h.is_some_and(h.get(this.loaded, person), (e) =>
          surfaceOn(false, e.beside_dm, this.host.boolean("show_popout"), this.host.boolean("show_sidebar")),
        );
      if (!on) {
        uiLib.clear_slot_for("profile.section", person);
        continue;
      }
      if (h.is_some_and(h.get(this.loaded, person), (e) => e.at !== 0 || e.problem != null)) {
        this.finish(person);
      }
    }
  }

  activate() {
    this.start();
  }

  handleEvent(event: Event) {
    this.start();
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      this.profileOpened(opened.person, opened.server, opened.large, opened.beside_dm);
    }
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.redrawAll();
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const subject = input.subject;
      if (slot === "profile.section") {
        this.pressed(subject, id);
      }
    }
  }
}

const plugin = new ShowConnections();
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
