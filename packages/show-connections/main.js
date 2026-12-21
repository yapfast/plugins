import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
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
export function service_key(kind) {
  let kind1 = kind.trim().toLowerCase();
  let kind2 = h.otherwise(h.strip_suffix(kind1, "_legacy"), () => h.strip_suffix(kind1, "-stg")) ?? kind1;
  if (
    h.any(h.chain(h.iter(KNOWN), NAMED), (arg3) => {
      let key = arg3[0];
      return h.equal(key, kind2);
    })
  ) {
    return kind2;
  } else {
    return "other";
  }
}
export function service_name(kind) {
  let key = service_key(kind);
  {
    let value4;
    let name;
    if (
      ((value4 = h.find(h.chain(h.iter(KNOWN), NAMED), (arg5) => {
        let known = arg5[0];
        return h.equal(known, key);
      })),
      value4 != null) &&
      ((name = value4[1]), true)
    ) {
      return name;
    }
  }
  let chars = h.chars(kind.trim());
  {
    const value6 = chars.next();
    if (value6 != null) {
      let first = value6;
      return h.joinText(h.chain(h.chars(first.toUpperCase()), chars));
    } else if (value6 == null) {
      return "Account";
    }
  }
}
export function variant(theme) {
  if (h.eq_ignore_ascii_case(theme, "light")) {
    return "light";
  } else {
    return "dark";
  }
}
export function logo(kind, theme) {
  let key = service_key(kind);
  return h.any(h.iter(KNOWN), (arg7) => {
    let known = arg7[0];
    return h.equal(known, key);
  })
    ? (() => `asset:assets/services/${key}-${variant(theme)}.png`)()
    : undefined;
}
export function open_target(kind, name, url) {
  const value8 = url;
  if (value8 != null) {
    let url9 = value8;
    return url9;
  } else if (value8 == null && (() => h.equal(service_key(kind), "xbox"))()) {
    return `https://www.xbox.com/en-US/play/user/${textLib.url_encode(name)}`;
  } else if (value8 == null) {
    return undefined;
  }
}
export const MAX_KEPT_ORGS = 64;
export function keep_orgs(kept, login, entry) {
  h.insert(kept, login.toLowerCase(), entry);
  while (h.len(kept) > MAX_KEPT_ORGS) {
    let value14 = h.map(
      h.min_by_key(h.iter(kept), (arg12) => {
        let entry13 = arg12[1];
        return entry13.at;
      }),
      (arg10) => {
        let login11 = arg10[0];
        return h.clone(login11);
      },
    );
    if (!(value14 != null)) {
      break;
    }
    let oldest = value14;
    h.remove(kept, oldest);
  }
}
export function allowed(mode, listed, kind) {
  let key = service_key(kind);
  {
    const value15 = mode;
    if (value15 === "only") {
      return h.contains(listed, key);
    } else if (value15 === "hide") {
      return !h.contains(listed, key);
    } else {
      return true;
    }
  }
}
export function arrange(conns, order) {
  {
    const value16 = order;
    if (value16 === "service") {
      h.sort_by_key(conns, (conn) => service_name(conn.kind).toLowerCase());
    } else if (value16 === "name") {
      h.sort_by_key(conns, (conn) => conn.name.toLowerCase());
    } else {
    }
  }
  return conns;
}
export function valid_login(login) {
  return (
    !h.is_empty(login) &&
    h.len(login) <= 39 &&
    h.all(h.bytes(login), (byte) => h.is_ascii_alphanumeric(byte) || h.equal(byte, "-".charCodeAt(0)))
  );
}
export function tooltip(conn, service, verified, copies) {
  let words17;
  if (service) {
    words17 = `${service_name(conn.kind)}: ${conn.name}`;
  } else {
    words17 = h.clone(conn.name);
  }

  if (verified && conn.verified) {
    words17 += " (verified)";
  }

  words17 += (() => {
    if (copies) {
      return " \u{b7} Click to copy";
    } else {
      return " \u{b7} Click to open";
    }
  })();
  return words17;
}
export function surface_on(large, beside_dm, popout, sidebar) {
  if (large) {
    return false;
  } else {
    if (beside_dm) {
      return sidebar;
    } else {
      return popout;
    }
  }
}
export function spacers(spacing) {
  const value18 = spacing;
  if (value18 === "compact") {
    return 0;
  } else if (value18 === "roomy") {
    return 2;
  } else {
    return 1;
  }
}
export function names_of(rest) {
  return h.collect(h.map(h.iter(rest), (conn) => `${service_name(conn.kind)}: ${conn.name}`)).join(", ");
}
export function button_tree() {
  return uiLib.tree([
    uiLib.row([uiLib.heading("Connections")]),
    uiLib.row([uiLib.small(uiLib.secondary("show", "Show connections"))]),
  ]);
}
export class Conn {
  kind = "";
  name = "";
  verified = false;
  url = undefined;
}
export class KeptOrgs {
  at = 0;
  orgs = [];
}
export class Loaded {
  at = 0;
  conns = [];
  orgs = [];
  beside_dm = false;
  server = undefined;
  manual = false;
  problem = undefined;
}
export class Target {
  url = undefined;
  name = "";
}
export class ShowConnections {
  host = new hostLib.Host();
  started = false;
  theme = "";
  loaded = Object.create(null);
  targets = Object.create(null);
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    uiLib.clear_slot("profile.section");
    formLib.show(undefined, SECTIONS);
    this.$read_theme();
  }
  $read_theme() {
    let value19;
    let value;
    if (
      ((value19 = this.host.ask("app.theme_mode", {}, "theme:now")),
      value19 != null && h.has(value19, "ok")) &&
      ((value = value19.ok), true)
    ) {
      this.$set_theme(value);
    }
  }
  $set_theme(value) {
    let value20;
    let mode;
    if (
      ((value20 = h.otherwise(h.as_str(value?.["theme_mode"]), () => h.as_str(value))), value20 != null) &&
      ((mode = value20), true)
    ) {
      this.theme = variant(mode);
    }
  }
  $listed() {
    return h.collect(
      h.filter(
        h.map(h.iter(hostLib.rows(this.host, "services")), (row) => hostLib.field(row, "service")),
        (key) => !h.is_empty(key),
      ),
    );
  }
  $profile_opened(person, server, large, beside_dm) {
    this.$read_theme();
    let on =
      this.host.boolean("section") &&
      surface_on(large, beside_dm, this.host.boolean("show_popout"), this.host.boolean("show_sidebar"));
    if (!on) {
      uiLib.clear_slot_for("profile.section", person);
      h.remove(this.loaded, person);
      return;
    }

    let entry = Object.assign(new Loaded(), { beside_dm: beside_dm, server: server });
    let go = !h.equal(this.host.string("load"), "button");
    if (go) {
      this.$read(person, entry);
    } else {
      h.insert(this.loaded, person, entry);
      uiLib.set_slot_for("profile.section", person, button_tree());
    }
  }
  $read(person, entry) {
    let minutes = h.integer(Math.max(hostLib.integer(this.host, "cache_minutes"), 0));
    let now = hostLib.now_ms();
    {
      let value21;
      let kept;
      if (
        ((value21 = h.filter(
          h.get(this.loaded, person),
          (kept) =>
            kept.problem == null && !h.equal(kept.at, 0) && h.saturating_sub(now, kept.at) < minutes * 60_000,
        )),
        value21 != null) &&
        ((kept = value21), true)
      ) {
        entry.at = kept.at;
        entry.conns = h.clone(kept.conns);
        entry.orgs = h.clone(kept.orgs);
        h.insert(this.loaded, person, entry);
        this.$finish(person);
        return;
      }
    }
    if (h.len(this.loaded) > 64) {
      this.loaded = h.clear(this.loaded);
    }

    let payload = { person: person };
    {
      let value22;
      let server;
      if (((value22 = entry.server), value22 != null) && ((server = value22), true)) {
        payload["server"] = server;
      }
    }
    h.insert(this.loaded, person, entry);
    let tag = `profile:${person}`;
    {
      let answer = this.host.ask("people.profile", payload, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      let value24 = h.split_once(tag, ":");
      if (!(value24 != null)) {
        return;
      }
      let kind = value24[0];
      let rest = value24[1];
      {
        const value25 = kind;
        if (value25 === "theme") {
          let value26;
          let value;
          if (((value26 = answer), h.has(value26, "ok")) && ((value = value26.ok), true)) {
            this.$set_theme(value);
          }
        } else if (value25 === "profile") {
          let person = rest;
          let value27 = h.get_mut(this.loaded, person);
          if (!(value27 != null)) {
            return;
          }
          let entry = value27;
          {
            const value28 = answer;
            if (h.has(value28, "ok")) {
              let profile = value28.ok;

              entry.conns = h.collect(
                h.filter_map(h.iter(h.as_array(profile?.["connections"])), (c) => {
                  try {
                    let name = h.requireValue(h.as_str(c?.["name"])).trim();
                    return !h.is_empty(name)
                      ? (() =>
                          Object.assign(new Conn(), {
                            kind: h.as_str(c?.["kind"]) ?? "",
                            name: name,
                            verified: h.as_bool(c?.["verified"]) ?? false,
                            url: h.map(
                              h.filter(h.as_str(c?.["url"]), (url) => h.starts_with(url, "http")),
                              h.to_owned,
                            ),
                          }))()
                      : undefined;
                  } catch (error) {
                    return h.propagate(error);
                  }
                }),
              );
              entry.at = hostLib.now_ms();
            } else if (value28 === "unsupported") {
              entry.problem = "This Yapfast can't read profiles yet.";
            } else if (h.has(value28, "error")) {
              let message = value28.error?.message ?? value28.denied?.reason;
              entry.problem = `Their profile couldn't be read: ${message}`;
            } else if (h.has(value28, "denied")) {
              let reason = value28.error?.message ?? value28.denied?.reason;
              entry.problem = reason;
            } else {
              entry.problem = "Yapfast gave an answer this plugin didn't expect.";
            }
          }
          this.$finish(person);
        } else if (value25 === "orgs") {
          let value29 = h.split_once(rest, "|");
          if (!(value29 != null)) {
            return;
          }
          let person = value29[0];
          let login = value29[1];
          let orgs = this.$orgs_of(answer);
          {
            let orgs31 = orgs;
            if (orgs31 != null) {
              let kept = hostLib.get(this.host, "orgs") ?? Object.create(null);
              keep_orgs(
                kept,
                login,
                Object.assign(new KeptOrgs(), { at: hostLib.now_ms(), orgs: h.clone(orgs31) }),
              );
              hostLib.put(this.host, "orgs", kept);
              {
                let entry = h.get_mut(this.loaded, person);
                if (entry != null) {
                  entry.orgs = orgs31;
                }
              }
              this.$draw(person);
            }
          }
        } else {
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $orgs_of(answer) {
    try {
      let value33 = answer;
      if (!h.has(value33, "ok")) {
        return undefined;
      }
      let value = value33.ok;
      let response = h.requireValue(h.ok(value));
      if (!h.equal(response.status, 200)) {
        return undefined;
      }

      let body = h.requireValue(h.ok(h.http_body(response)));
      let list = h.requireValue(h.ok(h.json_from_slice(body)));
      return h.collect(
        h.map(
          h.filter(
            h.filter_map(h.iter(list), (org) => h.as_str(org?.["login"])),
            (login) => valid_login(login),
          ),
          h.to_owned,
        ),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }
  $finish(person) {
    this.$draw(person);
    if (!this.host.boolean("show_github_orgs")) {
      return;
    }

    let value34 = h.get(this.loaded, person);
    if (!(value34 != null)) {
      return;
    }
    let entry = value34;
    if (!h.is_empty(entry.orgs)) {
      return;
    }

    let listed = this.$listed();
    let mode = this.host.string("service_mode");
    let value35 = h.filter(
      h.map(
        h.find(
          h.iter(entry.conns),
          (conn) => h.equal(service_key(conn.kind), "github") && allowed(mode, listed, conn.kind),
        ),
        (conn) => h.clone(conn.name),
      ),
      (login) => valid_login(login),
    );
    if (!(value35 != null)) {
      return;
    }
    let login = value35;
    let minutes = h.integer(Math.max(hostLib.integer(this.host, "cache_minutes"), 0));
    let now = hostLib.now_ms();
    let kept = h.and_then(hostLib.get(this.host, "orgs"), (arg36) => {
      let all = arg36;
      return h.remove(all, login.toLowerCase());
    });
    {
      let value37;
      let kept39;
      if (
        ((value37 = h.filter(kept, (kept38) => h.saturating_sub(now, kept38.at) < minutes * 60_000)),
        value37 != null) &&
        ((kept39 = value37), true)
      ) {
        {
          let entry41 = h.get_mut(this.loaded, person);
          if (entry41 != null) {
            entry41.orgs = kept39.orgs;
          }
        }
        this.$draw(person);
        return;
      }
    }
    let request = h
      .http_HttpRequest_get(`https://api.github.com/users/${login}/orgs`)
      .$with_header("Accept", "application/vnd.github+json");
    let tag = `orgs:${person}|${login}`;
    {
      let answer = this.host.ask("http.fetch", request, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $draw(person) {
    let value43 = h.get(this.loaded, person);
    if (!(value43 != null)) {
      return;
    }
    let entry = value43;
    {
      let value44;
      let problem;
      if (((value44 = entry.problem), value44 != null) && ((problem = value44), true)) {
        if (entry.manual) {
          uiLib.set_slot_for(
            "profile.section",
            person,
            uiLib.tree([uiLib.row([uiLib.heading("Connections")]), uiLib.row([uiLib.muted(problem)])]),
          );
        } else {
          uiLib.clear_slot_for("profile.section", person);
        }

        return;
      }
    }
    let listed = this.$listed();
    let mode = this.host.string("service_mode");
    let shown = arrange(
      h.collect(h.clone(h.filter(h.iter(entry.conns), (conn) => allowed(mode, listed, conn.kind)))),
      this.host.string("order"),
    );
    if (h.is_empty(shown)) {
      if (entry.manual) {
        let words45;
        if (h.is_empty(entry.conns)) {
          words45 = "No linked accounts.";
        } else {
          words45 = "None of their linked accounts are shown by your service choice.";
        }

        uiLib.set_slot_for(
          "profile.section",
          person,
          uiLib.tree([uiLib.row([uiLib.heading("Connections")]), uiLib.row([uiLib.muted(words45)])]),
        );
      } else {
        uiLib.clear_slot_for("profile.section", person);
      }

      return;
    }

    let orgs46;
    if (this.host.boolean("show_github_orgs")) {
      orgs46 = entry.orgs;
    } else {
      orgs46 = [];
    }

    let value47 = this.$tree(shown, orgs46);
    let tree = value47[0];
    let targets = value47[1];
    h.insert(this.targets, person, targets);
    uiLib.set_slot_for("profile.section", person, tree);
  }
  $tree(shown, orgs) {
    let verified = this.host.boolean("show_verified");
    let service = this.host.boolean("tooltip_service");
    let copy_all = h.equal(this.host.string("click"), "copy");
    let max = h.integer(Math.max(hostLib.integer(this.host, "max_shown"), 0));
    let value48 = (() => {
      if (max > 0 && h.len(shown) > max) {
        return h.split_at(shown, max);
      } else {
        return [shown, [].slice(0, undefined)];
      }
    })();
    let visible = value48[0];
    let rest = value48[1];
    let targets = [];
    let rows = [uiLib.row([uiLib.heading("Connections")])];
    let theme = h.as_str(this.theme);
    if (h.equal(this.host.string("layout"), "list")) {
      for (const item49 of h.items(visible)) {
        let conn = item49;
        let copies = copy_all || open_target(conn.kind, conn.name, conn.url) == null;
        let sub = service_name(conn.kind);
        let actions = [];
        if (verified && conn.verified) {
          actions = h.append(actions, uiLib.icon_badge("check", "Verified", "success"));
        }

        actions = h.append(actions, uiLib.icon_button(`copy.${h.len(targets)}`, "copy", "Copy name"));
        if (conn.url != null) {
          actions = h.append(actions, uiLib.icon_button(`link.${h.len(targets)}`, "chain", "Copy link"));
        }

        let row = uiLib.list_row(logo(conn.kind, theme) ?? "", conn.name, sub, false, actions);
        row["id"] = `c.${h.len(targets)}`;
        row["width"] = 32;
        row["tooltip"] = uiLib.clip(tooltip(conn, false, false, copies), 256);
        targets = h.append(
          targets,
          Object.assign(new Target(), {
            url: open_target(conn.kind, conn.name, conn.url),
            name: h.clone(conn.name),
          }),
        );
        rows = h.append(rows, uiLib.row([row]));
      }
      for (const item50 of h.items(orgs)) {
        let org = item50;
        let row = uiLib.list_row(logo("github", theme) ?? "", org, "GitHub organisation", false, []);
        row["id"] = `c.${h.len(targets)}`;
        row["width"] = 32;
        targets = h.append(
          targets,
          Object.assign(new Target(), { url: `https://github.com/${org}`, name: h.clone(org) }),
        );
        rows = h.append(rows, uiLib.row([row]));
      }
      if (!h.is_empty(rest)) {
        rows = h.append(rows, uiLib.row([uiLib.tip(uiLib.muted(`+${h.len(rest)} more`), names_of(rest))]));
      }
    } else {
      let size = h.clamp(hostLib.integer(this.host, "icon_size"), 8, 128);
      let between = spacers(this.host.string("icon_spacing"));
      let cells = [];
      let logo_cell = (src, alt, id, hover, ring) => {
        let cell51;
        {
          const value52 = src;
          if (value52 != null) {
            let src53 = value52;
            {
              let image = uiLib.tip(uiLib.image(src53, alt), hover);
              image["width"] = size;
              image["height"] = size;
              cell51 = image;
            }
          } else if (value52 == null) {
            cell51 = uiLib.tip(uiLib.icon_button(id, "chain", alt), hover);
          }
        }
        cell51["id"] = id;
        if (ring) {
          cell51["selected"] = true;
        }

        return cell51;
      };
      for (const item54 of h.items(visible)) {
        let conn = item54;
        let copies = copy_all || open_target(conn.kind, conn.name, conn.url) == null;
        let hover = tooltip(conn, service, verified, copies);
        cells = h.append(
          cells,
          logo_cell(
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
            url: open_target(conn.kind, conn.name, conn.url),
            name: h.clone(conn.name),
          }),
        );
      }
      for (const item55 of h.items(orgs)) {
        let org = item55;
        cells = h.append(
          cells,
          logo_cell(logo("github", theme), org, `c.${h.len(targets)}`, `GitHub organisation: ${org}`, false),
        );
        targets = h.append(
          targets,
          Object.assign(new Target(), { url: `https://github.com/${org}`, name: h.clone(org) }),
        );
      }
      let row = [];
      for (const item56 of h.items(h.enumerate(h.iter(cells)))) {
        let index = item56[0];
        let cell = item56[1];
        if (index > 0) {
          row = h.extended(
            row,
            h.map(h.range(0, between), (arg57) => uiLib.spacer()),
          );
        }

        row = h.append(row, h.clone(cell));
      }
      if (!h.is_empty(row)) {
        rows = h.append(rows, uiLib.row(row));
      }

      if (!h.is_empty(rest)) {
        rows = h.append(rows, uiLib.row([uiLib.tip(uiLib.muted(`+${h.len(rest)} more`), names_of(rest))]));
      }
    }

    return [uiLib.tree(rows), targets];
  }
  $open_url(url) {
    let value58;
    let reason;
    if (
      ((value58 = h.call_send("open.url", { url: url })),
      !h.failed(value58) && (h.has(value58, "denied") || h.has(value58, "error"))) &&
      ((reason = value58.error?.message ?? value58.denied?.reason), true)
    ) {
      uiLib.toast(`Couldn't open the link: ${reason}`);
    }
  }
  $copy(text, what) {
    const value59 = h.clipboard_write(text);
    if (!h.failed(value59)) {
      uiLib.toast_icon(`Copied ${what}`, "check");
    } else if (h.failed(value59)) {
      let error = value59.failure;
      uiLib.toast(`Couldn't copy ${what}: ${error}`);
    }
  }
  $pressed(person, id) {
    if (h.equal(id, "show")) {
      let entry = h.clone(h.get(this.loaded, person)) ?? "";
      this.$read(person, Object.assign(entry, { manual: true }));
      return;
    }

    let value60 = h.split_once(id, ".");
    if (!(value60 != null)) {
      return;
    }
    let kind = value60[0];
    let index = value60[1];
    let value61 = h.parse(index);
    if (!!h.failed(value61)) {
      return;
    }
    let index62 = value61;
    let target = h.clone(h.and_then(h.get(this.targets, person), (list) => h.get(list, index62)));
    let value63 = target;
    if (!(value63 != null)) {
      return;
    }
    let target64 = value63;
    {
      const value65 = kind;
      if (value65 === "copy") {
        this.$copy(target64.name, target64.name);
      } else if (value65 === "link") {
        let value66;
        let url;
        if (((value66 = target64.url), value66 != null) && ((url = value66), true)) {
          this.$copy(url, "the link");
        }
      } else {
        const value67 = target64.url;
        if (
          value67 != null &&
          (() => {
            let url = value67;
            return !h.equal(this.host.string("click"), "copy");
          })()
        ) {
          let url = value67;
          this.$open_url(url);
        } else {
          this.$copy(target64.name, target64.name);
        }
      }
    }
  }
  $redraw_all() {
    let people = h.collect(h.clone(h.keys(this.loaded)));
    for (const item68 of h.items(people)) {
      let person = item68;
      let on =
        this.host.boolean("section") &&
        h.is_some_and(h.get(this.loaded, person), (e) =>
          surface_on(false, e.beside_dm, this.host.boolean("show_popout"), this.host.boolean("show_sidebar")),
        );
      if (!on) {
        uiLib.clear_slot_for("profile.section", person);
        continue;
      }

      if (h.is_some_and(h.get(this.loaded, person), (e) => !h.equal(e.at, 0) || e.problem != null)) {
        this.$finish(person);
      }
    }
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
        this.$profile_opened(opened.person, opened.server, opened.large, opened.beside_dm);
      }
    }
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item70 of h.items(answers.replies)) {
      let tag = item70[0];
      let answer = item70[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$redraw_all();
    }
  }
  $input(_ctx, input) {
    this.$start();
    {
      let value71;
      let slot;
      let id;
      let subject;
      if (
        ((value71 = input), value71?.kind === "widget") &&
        ((slot = value71.slot), true) &&
        ((id = value71.id), true) &&
        ((subject = value71.subject), true) &&
        h.equal(slot, "profile.section")
      ) {
        this.$pressed(subject, id);
      }
    }
  }
}
const plugin = new ShowConnections();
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
