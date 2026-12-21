import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const PAGE = 18;
export function date(ms, offset_minutes) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let days = h.div_euclid(Math.trunc(h.integer(ms) / 1000) + offset_minutes * 60, 86_400);
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month1;
  if (mp < 10) {
    month1 = mp + 3;
  } else {
    month1 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month1 <= 2);
  return `${day} ${MONTHS[h.integer(month1 - 1)]} ${year}`;
}
export function icon_src(address) {
  let lower = address.toLowerCase();
  if (
    !(
      h.starts_with(lower, "https://cdn.discordapp.com/") ||
      h.starts_with(lower, "https://media.discordapp.net/")
    ) ||
    h.len(address) > 2000
  ) {
    return undefined;
  }

  let bare = h.split(address, ["?", "#"]).next() ?? address;
  return `${bare}?size=64`;
}
export function server_rows(shared, options, colours) {
  let icon2;
  if (options.icons) {
    icon2 = h.and_then(shared.icon, icon_src) ?? "";
  } else {
    icon2 = "";
  }

  let server = uiLib.list_row(icon2, shared.name, "", false, []);
  if (options.icons) {
    server["width"] = 32;
  }

  let rows = [uiLib.row([server])];
  let line = [];
  let role_line = [];
  {
    const value3 = shared.member;
    if (value3 == null) {
    } else if (value3 != null && h.failed(value3)) {
      let why = value3.failure;
      line = h.append(line, uiLib.tip(uiLib.muted("Couldn't be read"), why));
    } else if (value3 != null && !h.failed(value3)) {
      let joined = value3[0];
      let roles = value3[1];
      {
        {
          let value4;
          let joined5;
          if (options.joined && ((value4 = joined), value4 != null) && ((joined5 = value4), true)) {
            line = h.append(line, uiLib.muted(`Joined ${date(joined5, options.offset_minutes)}`));
          }
        }
        let shown = Math.min(h.len(roles), options.max_roles);
        let hidden = roles.slice(shown, undefined);
        for (const item6 of h.items(h.iter(roles).take(shown).enumerate())) {
          let index = item6[0];
          let role = item6[1];
          let colour = h.filter(
            h.and_then(colours, (colours7) => h.get(colours7, role)),
            (colour) => !h.equal(colour, 0),
          );
          let last = h.equal(index + 1, shown) && !h.is_empty(hidden);
          let label8;
          if (last) {
            label8 = `${role} +${h.len(hidden)}`;
          } else {
            label8 = h.clone(role);
          }

          let cell9;
          if (options.dots) {
            cell9 = uiLib.swatch(h.map(colour, (colour10) => `#${h.format(colour10, "06x")}`) ?? "", label8);
          } else {
            cell9 = uiLib.muted(label8);
          }

          role_line = h.append(
            role_line,
            (() => {
              if (last) {
                return uiLib.tip(cell9, hidden.join(", "));
              } else {
                return cell9;
              }
            })(),
          );
        }
        if (h.equal(shown, 0) && !h.is_empty(hidden)) {
          role_line = h.append(role_line, uiLib.tip(uiLib.muted(`+${h.len(hidden)}`), hidden.join(", ")));
        }
      }
    }
  }
  let lines11;
  if (h.len(role_line) >= 2) {
    lines11 = [line, role_line];
  } else {
    line = h.extended(line, role_line);
    lines11 = [line];
  }

  for (const item13 of h.items(h.filter(h.iter(lines11), (line12) => !h.is_empty(line12)))) {
    let line14 = item13;
    let line15 = uiLib.row(line14);
    if (options.icons) {
      line15["indent"] = 3;
    }

    rows = h.append(rows, line15);
  }
  return rows;
}
export function order(servers, how) {
  const value16 = how;
  if (value16 === "name") {
    h.sort_by_key(servers, (shared) => shared.name.toLowerCase());
  } else if (value16 === "joined") {
    h.sort_by_key(servers, (shared) => {
      const value17 = shared.member;
      if (value17 != null && !h.failed(value17) && value17[0] != null) {
        let joined = value17[0];
        return joined;
      } else {
        return h.MAX;
      }
    });
  } else if (value16 === "roles") {
    h.sort_by_key(servers, (shared) => {
      const value18 = shared.member;
      if (value18 != null && !h.failed(value18)) {
        let roles = value18[1];
        return h.MAX - h.len(roles);
      } else {
        return h.MAX;
      }
    });
  } else {
  }
}
export const SECTIONS = [
  ["The list", ["sort", "icons"]],
  ["Join dates and roles", ["joined", "dots", "max_roles"]],
];
export function draw_page() {
  formLib.show(undefined, SECTIONS);
}
export class Shared {
  id = "";
  name = "";
  icon = undefined;
  member = undefined;
}
export class Options {
  max_roles = 0;
  joined = false;
  dots = false;
  icons = false;
  offset_minutes = 0;
}
export class Look {
  person = "";
  name = "";
  problem = undefined;
  servers = undefined;
  page = 0;
  queue = [];
  asking = false;
}
export class MutualServers {
  host = new hostLib.Host();
  started = false;
  look = undefined;
  server_names = Object.create(null);
  server_icons = Object.create(null);
  colours = Object.create(null);
  offset_minutes = 0;
  $options() {
    return Object.assign(new Options(), {
      max_roles: h.integer(h.clamp(this.host.integer("max_roles"), 0, 250)),
      joined: this.host.boolean("joined"),
      dots: this.host.boolean("dots"),
      icons: this.host.boolean("icons"),
      offset_minutes: this.offset_minutes,
    });
  }
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    {
      let value19;
      let locale;
      if (
        ((value19 = this.host.ask("app.locale", {}, "locale")), value19 != null && h.has(value19, "ok")) &&
        ((locale = value19.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    draw_page();
  }
  $show(person) {
    let name20;
    {
      const value21 = this.host.ask("people.get", { person: person }, "name");
      if (value21 != null && h.has(value21, "ok")) {
        let found = value21.ok;
        name20 = h.as_str(found?.["display_name"]) ?? h.as_str(found?.["name"]) ?? "them";
      } else {
        name20 = "them";
      }
    }
    this.look = Object.assign(new Look(), { person: person, name: name20 });
    {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.$reply("servers", answer);
      }
    }
    this.$draw();
    let tag = `profile:${person}`;
    {
      let answer = this.host.ask("people.profile", { person: person }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $next() {
    let value24 = this.look;
    if (!(value24 != null)) {
      return;
    }
    let look = value24;
    if (look.asking) {
      return;
    }

    let value25 = h.pop_front(look.queue);
    if (!(value25 != null)) {
      return;
    }
    let server = value25;
    look.asking = true;
    let tag = `member:${look.person}:${server}`;
    let payload = { person: look.person, server: server };
    if (this.host.boolean("dots") && !h.contains_key(this.colours, server)) {
      let details = `details:${server}`;
      {
        let answer = this.host.ask("servers.details", { server: server }, details);
        if (answer != null) {
          this.$reply(details, answer);
        }
      }
    }

    {
      let answer = this.host.ask("people.profile", payload, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $queue_page() {
    let order_by = this.host.string("sort");
    let value28 = this.look;
    if (!(value28 != null)) {
      return;
    }
    let look = value28;
    let value29 = look.servers;
    if (!(value29 != null)) {
      return;
    }
    let servers = value29;
    order(servers, order_by);
    look.queue = h.collect(
      h.map(
        h.filter(
          h
            .iter(servers)
            .skip(look.page * PAGE)
            .take(PAGE),
          (shared) => shared.member == null,
        ),
        (shared) => h.clone(shared.id),
      ),
    );
    this.$next();
  }
  $reply(tag, answer) {
    try {
      let words = (answer30) => {
        const value31 = answer30;
        if (value31 === "unsupported") {
          return "This Yapfast can't read profiles yet (people.profile).";
        } else if (h.has(value31, "error")) {
          let message = value31.error?.message ?? value31.denied?.reason;
          return h.clone(message);
        } else if (h.has(value31, "denied")) {
          let reason = value31.error?.message ?? value31.denied?.reason;
          return h.clone(reason);
        } else {
          let other = value31;
          return `${h.format(other, "?")}`;
        }
      };
      if (h.equal(tag, "servers")) {
        {
          let value32;
          let servers;
          if (
            ((value32 = answer), h.has(value32, "ok") && Array.isArray(value32.ok)) &&
            ((servers = value32.ok), true)
          ) {
            for (const item33 of h.items(servers)) {
              let server = item33;
              {
                let value34;
                let id;
                let name;
                if (
                  ((value34 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
                  value34[0] != null && value34[1] != null) &&
                  ((id = value34[0]), true) &&
                  ((name = value34[1]), true)
                ) {
                  h.insert(this.server_names, id, name);
                  {
                    let value35;
                    let icon;
                    if (
                      ((value35 = h.filter(h.as_str(server?.["icon"]), (icon) => !h.is_empty(icon))),
                      value35 != null) &&
                      ((icon = value35), true)
                    ) {
                      h.insert(this.server_icons, id, icon);
                    }
                  }
                }
              }
            }
          }
        }
        let renamed = false;
        {
          let value36;
          let servers;
          if (
            ((value36 = h.and_then(this.look, (look) => look.servers)), value36 != null) &&
            ((servers = value36), true)
          ) {
            for (const item37 of h.items(h.iter(servers))) {
              let shared = item37;
              {
                let value38;
                let name;
                if (
                  ((value38 = h.get(this.server_names, shared.id)), value38 != null) &&
                  ((name = value38), true) &&
                  !h.equal(name, shared.name)
                ) {
                  shared.name = h.clone(name);
                  renamed = true;
                }
              }
              if (shared.icon == null && h.contains_key(this.server_icons, shared.id)) {
                shared.icon = h.clone(h.get(this.server_icons, shared.id));
                renamed = true;
              }
            }
          }
        }
        if (renamed) {
          this.$draw();
        }

        return;
      }

      {
        let server = h.strip_prefix(tag, "details:");
        if (server != null) {
          let colours = Object.create(null);
          {
            let value40;
            let details;
            if (((value40 = answer), h.has(value40, "ok")) && ((details = value40.ok), true)) {
              for (const item41 of h.items(h.iter(h.as_array(details?.["roles"])))) {
                let role = item41;
                {
                  let value42;
                  let name;
                  let colour;
                  if (
                    ((value42 = [h.as_str(role?.["name"]), h.as_u64(role?.["colour"])]),
                    value42[0] != null && value42[1] != null) &&
                    ((name = value42[0]), true) &&
                    ((colour = value42[1]), true)
                  ) {
                    h.entry(colours, name).$or_insert(h.integer(colour));
                  }
                }
              }
            }
          }
          h.insert(this.colours, server, colours);
          this.$draw();
          return;
        }
      }
      let value43 = this.look;
      if (!(value43 != null)) {
        return;
      }
      let look = value43;
      {
        let person = h.strip_prefix(tag, "profile:");
        if (person != null) {
          if (!h.equal(person, look.person)) {
            return;
          }

          {
            const value45 = answer;
            if (h.has(value45, "ok")) {
              let profile = value45.ok;
              {
                let servers = h.collect(
                  h.iter(h.as_array(profile?.["mutual_servers"])).filter_map((server) => {
                    try {
                      let id = h.requireValue(h.as_str(server?.["id"]));
                      return Object.assign(new Shared(), {
                        name: h.otherwise(h.clone(h.get(this.server_names, id)), () => `Server ${id}`),
                        icon: h.clone(h.get(this.server_icons, id)),
                        id: id,
                        member: undefined,
                      });
                    } catch (error) {
                      return h.propagate(error);
                    }
                  }),
                );
                look.servers = servers;
                this.$queue_page();
              }
            } else {
              let other = value45;
              look.problem = words(other);
            }
          }
          this.$draw();
          return;
        }
      }
      {
        let value46;
        let rest;
        let value47;
        let person;
        let server;
        if (
          ((value46 = h.strip_prefix(tag, "member:")), value46 != null) &&
          ((rest = value46), true) &&
          ((value47 = h.rsplit_once(rest, ":")), value47 != null) &&
          ((person = value47[0]), true) &&
          ((server = value47[1]), true)
        ) {
          if (!h.equal(person, look.person)) {
            return;
          }

          look.asking = false;
          let member48;
          {
            const value49 = answer;
            if (h.has(value49, "ok")) {
              let profile = value49.ok;
              member48 = [
                h.as_u64(profile?.["joined_ms"]),
                h.collect(
                  h
                    .iter(h.as_array(profile?.["role_names"]))
                    .filter_map((role) => h.map(h.as_str(role), h.to_owned)),
                ),
              ];
            } else {
              let other = value49;
              member48 = h.error(words(other));
            }
          }
          {
            let value50;
            let shared;
            if (
              ((value50 = h.find(h.iter(look.servers).flatten(), (shared) => h.equal(shared.id, server))),
              value50 != null) &&
              ((shared = value50), true)
            ) {
              shared.member = member48;
            }
          }
          this.$next();
          this.$draw();
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw() {
    let value51 = this.look;
    if (!(value51 != null)) {
      return;
    }
    let look = value51;
    let options = this.$options();
    let rows = [uiLib.row([uiLib.title(`Mutual Servers with ${look.name}`)])];
    {
      let value52;
      let problem;
      if (((value52 = look.problem), value52 != null) && ((problem = value52), true)) {
        rows = h.append(rows, uiLib.row([uiLib.muted(problem)]));
      } else {
        const value53 = look.servers;
        if (value53 == null) {
          rows = h.append(rows, uiLib.row([{ kind: "spinner", text: "Reading their profile" }]));
        } else if (
          value53 != null &&
          (() => {
            let servers = value53;
            return h.is_empty(servers);
          })()
        ) {
          let servers = value53;

          rows = h.append(
            rows,
            uiLib.row([
              uiLib.empty_state(
                "users",
                "No servers in common",
                "You and they aren't in any of the same servers.",
              ),
            ]),
          );
        } else if (value53 != null) {
          let servers = value53;
          {
            let servers54 = h.clone(servers);
            order(servers54, this.host.string("sort"));
            let pages = h.div_ceil(h.len(servers54), PAGE);
            let page = Math.min(look.page, pages - 1);
            for (const item55 of h.items(
              h
                .iter(servers54)
                .skip(page * PAGE)
                .take(PAGE),
            )) {
              let shared = item55;
              rows = h.extended(rows, server_rows(shared, options, h.get(this.colours, shared.id)));
            }
            let done = h.filter(h.iter(servers54), (shared) => shared.member != null).count();
            let foot = [uiLib.muted(`${h.len(servers54)} servers`)];
            if (!h.is_empty(look.queue) || look.asking) {
              foot = h.append(foot, { kind: "spinner", text: `Asking Discord, ${done} read` });
            }

            if (page > 0) {
              foot = h.append(foot, uiLib.at_end(uiLib.small(uiLib.secondary("previous", "Previous"))));
            }

            if (page + 1 < pages) {
              foot = h.append(
                foot,
                uiLib.at_end(
                  uiLib.small(
                    uiLib.secondary("more", `Next ${Math.min(h.len(servers54) - (page + 1) * PAGE, PAGE)}`),
                  ),
                ),
              );
            }

            if (!h.is_empty(foot)) {
              rows = h.append(rows, uiLib.row(foot));
            }
          }
        }
      }
    }
    uiLib.dialog_about(look.person, uiLib.tree(rows));
  }
  $turn(by) {
    {
      let value56;
      let look;
      if (((value56 = this.look), value56 != null) && ((look = value56), true)) {
        look.page = h.saturating_add_signed(look.page, by);
      }
    }
    this.$queue_page();
    this.$draw();
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }

    for (const item57 of h.items(answers.replies)) {
      let tag = item57[0];
      let answer = item57[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value58 = input;
      if (
        value58?.kind === "menu" &&
        (() => {
          let action = value58.action;
          let target = value58.target;
          return h.equal(action, "mutual");
        })()
      ) {
        let action = value58.action;
        let target = value58.target;
        {
          let person = textLib.discord_id(target) ?? target;
          this.$show(person);
        }
      } else if (
        value58?.kind === "widget" &&
        (() => {
          let slot = value58.slot;
          let id = value58.id;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value58.slot;
        let id = value58.id;
        {
          const value59 = h.as_str(id);
          if (value59 === "more") {
            this.$turn(1);
          } else if (value59 === "previous") {
            this.$turn(-1);
          } else {
          }
        }
      } else if (
        value58?.kind === "widget" &&
        (() => {
          let slot = value58.slot;
          let id = value58.id;
          return h.equal(slot, "settings.page") && h.equal(id, "#opened");
        })()
      ) {
        let slot = value58.slot;
        let id = value58.id;
        draw_page();
      } else if (
        value58?.kind === "dismissed" &&
        (() => {
          let slot = value58.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value58.slot;
        this.look = undefined;
      } else {
      }
    }
  }
}
const plugin = new MutualServers();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
