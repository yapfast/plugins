import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const PAGE = 18;

/** `3 Mar 2024` for Unix milliseconds, shifted by `offset_minutes`. */
export function date(ms: number, offsetMinutes: number) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const days = h.div_euclid(Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60, 86_400);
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
  return `${day} ${MONTHS[Math.trunc(month - 1)]} ${year}`;
}

/** A server's icon, when it is a picture on Discord's CDN a list row may draw: its address at 64 px. */
export function iconSrc(address: string) {
  const lower = address.toLowerCase();
  if (
    !(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")) ||
    address.length > 2000
  )
    return;
  const bare = h.split(address, ["?", "#"]).next() ?? address;
  return `${bare}?size=64`;
}

export function serverRows(shared: Shared, options: Options, colours: Record<string, number> | undefined) {
  const icon = options.icons ? (h.and_then(shared.icon, iconSrc) ?? "") : "";
  const server = uiLib.list_row(icon, shared.name, "", false, []);
  if (options.icons) {
    server.width = 32;
  }
  let rows = [uiLib.row([server])];
  let line = [];
  let roleLine = [];
  const member = shared.member;
  if (member != null)
    if (member != null && h.failed(member)) {
      const why = member.failure;
      line.push(uiLib.tip(uiLib.muted("Couldn't be read"), why));
    } else if (member != null && !h.failed(member)) {
      const [joined, roles] = member;
      let entry;
      let nextJoined;
      if (options.joined && ((entry = joined), entry != null) && ((nextJoined = entry), true)) {
        line.push(uiLib.muted(`Joined ${date(nextJoined, options.offset_minutes)}`));
      }
      const shown = Math.min(h.len(roles), options.max_roles);
      const hidden = roles.slice(shown);
      for (const item of h.items(h.enumerate(h.iter(roles).take(shown)))) {
        const [index, role] = item;
        const colour = h.filter(
          h.and_then(colours, (nextColours) => h.get(nextColours, role)),
          (colour) => colour !== 0,
        );
        const last = h.equal(index + 1, shown) && !h.is_empty(hidden);
        const label = last ? `${role} +${h.len(hidden)}` : h.clone(role);
        const cell = options.dots
          ? uiLib.swatch(h.map(colour, (nextColour) => `#${h.format(nextColour, "06x")}`) ?? "", label)
          : uiLib.muted(label);
        roleLine.push(last ? uiLib.tip(cell, hidden.join(", ")) : cell);
      }
      if (shown === 0 && !h.is_empty(hidden)) {
        roleLine.push(uiLib.tip(uiLib.muted(`+${h.len(hidden)}`), hidden.join(", ")));
      }
    }
  let lines;
  if (roleLine.length >= 2) {
    lines = [line, roleLine];
  } else {
    line = h.extended(line, roleLine);
    lines = [line];
  }
  for (const item of h.items(h.filter(h.iter(lines), (nextLine) => !h.is_empty(nextLine)))) {
    const line15 = uiLib.row(item);
    if (options.icons) {
      line15.indent = 3;
    }
    rows = h.append(rows, line15);
  }
  return rows;
}

/** Orders the servers as asked: Discord's order, by name, by join date (the earliest first, the unknown last), or by how many roles. */
export function order(servers: Shared[], how: string) {
  if (how === "name") {
    h.sort_by_key(servers, (shared) => shared.name.toLowerCase());
  } else if (how === "joined") {
    h.sort_by_key(servers, (shared) => {
      const member = shared.member;
      if (member != null && !h.failed(member) && member[0] != null) {
        const joined = member[0];
        return joined;
      } else {
        return h.MAX;
      }
    });
  } else if (how === "roles") {
    h.sort_by_key(servers, (shared) => {
      const member = shared.member;
      if (member != null && !h.failed(member)) {
        const roles = member[1];
        return h.MAX - h.len(roles);
      } else {
        return h.MAX;
      }
    });
  }
}
export const SECTIONS = [
  ["The list", ["sort", "icons"]],
  ["Join dates and roles", ["joined", "dots", "max_roles"]],
];

export function drawPage() {
  showForm(undefined, SECTIONS);
}

export class Shared {
  id = "";
  name = "";

  /** Its icon's address on Discord's CDN, when it has one. */
  icon: string | undefined = undefined;

  /** `undefined` until asked; then the join date and roles, or why not. */
  member: any = undefined;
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
  problem: string | undefined = undefined;
  servers: Shared[] | undefined = undefined;
  page = 0;

  /** Servers still to ask about, by id; one is asked at a time. */
  queue: string[] = [];
  asking = false;
}

export class MutualServers {
  host = new Host();
  started = false;
  look: Look | undefined = undefined;
  server_names: Record<string, string> = Object.create(null);
  server_icons: Record<string, string> = Object.create(null);

  /** Each server's roles' colours, by role name. */
  colours: Record<string, Record<string, number>> = Object.create(null);
  offset_minutes = 0;

  options() {
    return Object.assign(new Options(), {
      max_roles: Math.trunc(h.clamp(integerSetting(this.host, "max_roles"), 0, 250)),
      joined: this.host.boolean("joined"),
      dots: this.host.boolean("dots"),
      icons: this.host.boolean("icons"),
      offset_minutes: this.offset_minutes,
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
    drawPage();
  }

  show(person: string) {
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
    this.look = Object.assign(new Look(), {
      person,
      name,
    });
    {
      const answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.handleReply("servers", answer);
      }
    }
    this.draw();
    const tag = `profile:${person}`;
    {
      const answer = this.host.ask(
        "people.profile",
        {
          person,
        },
        tag,
      );
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  /** Asks about the next server of the page shown, one at a time. */
  next() {
    const nextLook = this.look;
    if (nextLook == null) return;
    if (nextLook.asking) return;
    const popFrontResult = h.pop_front(nextLook.queue);
    if (popFrontResult == null) return;
    const server = popFrontResult;
    nextLook.asking = true;
    const tag = `member:${nextLook.person}:${server}`;
    const payload = {
      person: nextLook.person,
      server,
    };
    if (this.host.boolean("dots") && !h.contains_key(this.colours, server)) {
      const details = `details:${server}`;
      const answer = this.host.ask(
        "servers.details",
        {
          server,
        },
        details,
      );
      if (answer != null) {
        this.handleReply(details, answer);
      }
    }
    {
      const answer = this.host.ask("people.profile", payload, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  /** Queues the servers of the page shown that weren't asked about yet. */
  queuePage() {
    const orderBy = this.host.string("sort");
    const nextLook = this.look;
    if (nextLook == null) return;
    const nextServers = nextLook.servers;
    if (nextServers == null) return;
    order(nextServers, orderBy);
    nextLook.queue = h.collect(
      h.map(
        h.filter(
          h.skip(h.iter(nextServers), nextLook.page * PAGE).take(PAGE),
          (shared) => shared.member == null,
        ),
        (shared) => h.clone(shared.id),
      ),
    );
    this.next();
  }

  handleReply(tag: string, answer: Answer) {
    try {
      const words = (nextAnswer: Answer) => {
        if (nextAnswer === "unsupported") return "This Yapfast can't read profiles yet (people.profile).";
        if (h.has(nextAnswer, "error")) {
          const message = h.reason(nextAnswer);
          return h.clone(message);
        } else if (h.has(nextAnswer, "denied")) {
          const reason = h.reason(nextAnswer);
          return h.clone(reason);
        } else {
          return `${h.format(nextAnswer, "?")}`;
        }
      };
      if (tag === "servers") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const servers = answer.ok;
          for (const item of h.items(servers)) {
            const server = item;
            const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
            if (entry[0] != null && entry[1] != null) {
              const [id, name] = entry;
              h.insert(this.server_names, id, name);
              const filterResult = h.filter(h.as_str(server?.icon), (icon) => !h.is_empty(icon));
              if (filterResult != null) {
                const icon = filterResult;
                h.insert(this.server_icons, id, icon);
              }
            }
          }
        }
        let renamed = false;
        const andThenResult = h.and_then(this.look, (look) => look.servers);
        if (andThenResult != null) {
          const servers = andThenResult;
          for (const item of h.items(h.iter(servers))) {
            const shared = item;
            const getResult = h.get(this.server_names, shared.id);
            if (getResult != null) {
              const name = getResult;
              if (!h.equal(name, shared.name)) {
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
        if (renamed) {
          this.draw();
        }
        return;
      }
      {
        const server = h.strip_prefix(tag, "details:");
        if (server != null) {
          const colours = Object.create(null);
          if (h.has(answer, "ok")) {
            const details = answer.ok;
            for (const item of h.items(h.iter(h.as_array(h.get(details, "roles"))))) {
              const role = item;
              const entry = [h.as_str(role?.name), h.as_u64(role?.colour)] as const;
              if (entry[0] != null && entry[1] != null) {
                const [name, colour] = entry;
                h.entry(colours, name).orInsert(h.integer(colour));
              }
            }
          }
          h.insert(this.colours, server, colours);
          this.draw();
          return;
        }
      }
      const nextLook = this.look;
      if (nextLook == null) return;
      {
        const person = h.strip_prefix(tag, "profile:");
        if (person != null) {
          if (!h.equal(person, nextLook.person)) return;
          if (h.has(answer, "ok")) {
            const profile = answer.ok;
            const servers = h.collect(
              h.filter_map(h.iter(h.as_array(h.get(profile, "mutual_servers"))), (server) => {
                try {
                  const id = h.requireValue(h.as_str(server?.id));
                  return Object.assign(new Shared(), {
                    name: h.otherwise(h.clone(h.get(this.server_names, id)), () => `Server ${id}`),
                    icon: h.clone(h.get(this.server_icons, id)),
                    id,
                    member: undefined,
                  });
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            );
            nextLook.servers = servers;
            this.queuePage();
          } else {
            nextLook.problem = words(answer);
          }
          this.draw();
          return;
        }
      }
      {
        const rest = h.strip_prefix(tag, "member:");
        let entry;
        let person;
        let server: string | undefined;
        if (rest != null) {
          if (
            ((entry = h.rsplit_once(rest, ":")), entry != null) &&
            ((person = entry[0]), true) &&
            ((server = entry[1]), true)
          ) {
            if (!h.equal(person, nextLook.person)) return;
            nextLook.asking = false;
            let member;
            if (h.has(answer, "ok")) {
              const profile = answer.ok;
              member = [
                h.as_u64(h.get(profile, "joined_ms")),
                h.collect(
                  h.filter_map(h.iter(h.as_array(h.get(profile, "role_names"))), (role) => h.as_str(role)),
                ),
              ];
            } else {
              member = h.error(words(answer));
            }
            const findResult = h.find(h.flatten(h.iter(nextLook.servers)), (shared) =>
              h.equal(shared.id, server),
            );
            if (findResult != null) {
              const shared = findResult;
              shared.member = member;
            }
            this.next();
            this.draw();
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  draw() {
    const nextLook = this.look;
    if (nextLook == null) return;
    const options = this.options();
    let rows = [uiLib.row([uiLib.title(`Mutual Servers with ${nextLook.name}`)])];
    const nextProblem = nextLook.problem;
    if (nextProblem != null) {
      rows = h.append(rows, uiLib.row([uiLib.muted(nextProblem)]));
    } else {
      const nextServers = nextLook.servers;
      if (nextServers == null) {
        rows = h.append(
          rows,
          uiLib.row([
            {
              kind: "spinner",
              text: "Reading their profile",
            },
          ]),
        );
      } else if (nextServers != null && nextServers.length === 0) {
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
      } else if (nextServers != null) {
        const servers54 = h.clone(nextServers);
        order(servers54, this.host.string("sort"));
        const pages = h.div_ceil(h.len(servers54), PAGE);
        const page = Math.min(nextLook.page, pages - 1);
        for (const item of h.items(h.skip(h.iter(servers54), page * PAGE).take(PAGE))) {
          const shared = item;
          rows = h.extended(rows, serverRows(shared, options, h.get(this.colours, shared.id)));
        }
        const done = h.filter(h.iter(servers54), (shared) => shared.member != null).count();
        let foot = [uiLib.muted(`${h.len(servers54)} servers`)];
        if (nextLook.queue.length !== 0 || nextLook.asking) {
          foot = h.append(foot, {
            kind: "spinner",
            text: `Asking Discord, ${done} read`,
          });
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
        if (foot.length !== 0) {
          rows = h.append(rows, uiLib.row(foot));
        }
      }
    }
    uiLib.dialog_about(nextLook.person, uiLib.tree(rows));
  }

  turn(by: number) {
    const nextLook = this.look;
    if (nextLook != null) {
      nextLook.page = h.saturating_add_signed(nextLook.page, by);
    }
    this.queuePage();
    this.draw();
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && input.action === "mutual") {
      const target = input.target;
      const person = discord_id(target) ?? target;
      this.show(person);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "more") {
        this.turn(1);
      } else if (id === "previous") {
        this.turn(-1);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.look = undefined;
    }
  }
}

const plugin = new MutualServers();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
