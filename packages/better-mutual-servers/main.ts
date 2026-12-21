import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  and_then as andThen,
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  clamp,
  entry as entryFor,
  equal,
  error as failure,
  failed,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  integer as integerValue,
  pop_front as popFront,
  reason as answerReason,
  rsplit_once as rsplitOnce,
  saturating_add_signed as saturatingAddSigned,
  sort_by_key as sortByKey,
  split as splitText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

export const PAGE = 18;

/** `3 Mar 2024` for Unix milliseconds, shifted by `offset_minutes`. */
export function date(ms: number, offsetMinutes: number) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const days = Math.floor((Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60) / 86_400);
  const z = days + 719_468;
  const era = Math.floor(z / 146_097);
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
  const bare = splitText(address, ["?", "#"]).next() ?? address;
  return `${bare}?size=64`;
}

export function serverRows(shared: Shared, options: Options, colours: Record<string, number> | undefined) {
  const icon = options.icons ? (andThen(shared.icon, iconSrc) ?? "") : "";
  const server = ui.list_row(icon, shared.name, "", false, []);
  if (options.icons) {
    server.width = 32;
  }
  const rows = [ui.row([server])];
  const line = [];
  const roleLine = [];
  const member = shared.member;
  if (member != null)
    if (member != null && failed(member)) {
      const why = member.failure;
      line.push(ui.tip(ui.muted("Couldn't be read"), why));
    } else if (member != null && !failed(member)) {
      const [joined, roles] = member;
      if (options.joined && joined != null)
        line.push(ui.muted(`Joined ${date(joined, options.offset_minutes)}`));
      const shown = Math.min(roles.length, options.max_roles);
      const hidden = roles.slice(shown);
      for (const [index, role] of roles.slice(0, shown).entries()) {
        const colour = filterValue(
          andThen(colours, (nextColours) => getField(nextColours, role)),
          (colour) => colour !== 0,
        );
        const last = index + 1 === shown && !!hidden?.length;
        const label = last ? `${role} +${hidden.length}` : role;
        const cell = options.dots
          ? ui.swatch(
              andThen(colour, (nextColour) => `#${nextColour.toString(16).padStart(6, "0")}`) ?? "",
              label,
            )
          : ui.muted(label);
        roleLine.push(last ? ui.tip(cell, hidden.join(", ")) : cell);
      }
      if (shown === 0 && !!hidden?.length) {
        roleLine.push(ui.tip(ui.muted(`+${hidden.length}`), hidden.join(", ")));
      }
    }
  let lines;
  if (roleLine.length >= 2) {
    lines = [line, roleLine];
  } else {
    line.push(...roleLine);
    lines = [line];
  }
  for (const item of lines.filter((nextLine) => !!nextLine?.length)) {
    const roleRow = ui.row(item);
    if (options.icons) {
      roleRow.indent = 3;
    }
    rows.push(roleRow);
  }
  return rows;
}

/** Orders the servers as asked: Discord's order, by name, by join date (the earliest first, the unknown last), or by how many roles. */
export function order(servers: Shared[], how: string) {
  if (how === "name") {
    sortByKey(servers, (shared) => shared.name.toLowerCase());
  } else if (how === "joined") {
    sortByKey(servers, (shared) => {
      const member = shared.member;
      if (member != null && !failed(member) && member[0] != null) {
        const joined = member[0];
        return joined;
      } else {
        return MAX;
      }
    });
  } else if (how === "roles") {
    sortByKey(servers, (shared) => {
      const member = shared.member;
      if (member != null && !failed(member)) {
        const roles = member[1];
        return MAX - roles.length;
      } else {
        return MAX;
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

export type Shared = {
  id: string;
  name: string /** Its icon's address on Discord's CDN, when it has one. */;
  icon: string | undefined /** `undefined` until asked; then the join date and roles, or why not. */;
  member: [number | undefined, string[]] | { failure: string } | undefined;
};

export type Options = {
  max_roles: number;
  joined: boolean;
  dots: boolean;
  icons: boolean;
  offset_minutes: number;
};

export type Look = {
  person: string;
  name: string;
  problem: string | undefined;
  servers: Shared[] | undefined;
  page: number /** Servers still to ask about, by id; one is asked at a time. */;
  queue: string[];
  asking: boolean;
};

const host = new Host();
let started = false;
let currentLook: Look | undefined;
const serverNames: Record<string, string> = Object.create(null);
const serverIcons: Record<string, string> = Object.create(null);
/** Each server's roles' colours, by role name. */
const currentColours: Record<string, Record<string, number>> = Object.create(null);
let currentOffsetMinutes = 0;

function readOptions(): Options {
  return {
    max_roles: Math.trunc(clamp(integerSetting(host, "max_roles"), 0, 250)),
    joined: host.boolean("joined"),
    dots: host.boolean("dots"),
    icons: host.boolean("icons"),
    offset_minutes: currentOffsetMinutes,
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
  drawPage();
}

function show(person: string) {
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
  currentLook = {
    problem: undefined,
    servers: undefined,
    page: 0,
    queue: [],
    asking: false,
    person,
    name,
  };
  {
    const answer = host.ask("servers.list", {}, "servers");
    if (answer != null) {
      handleReply("servers", answer);
    }
  }
  draw();
  const tag = `profile:${person}`;
  {
    const answer = host.ask(
      "people.profile",
      {
        person,
      },
      tag,
    );
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}
/** Asks about the next server of the page shown, one at a time. */
function next() {
  const nextLook = currentLook;
  if (nextLook == null) return;
  if (nextLook.asking) return;
  const server = popFront(nextLook.queue);
  if (server == null) return;
  nextLook.asking = true;
  const tag = `member:${nextLook.person}:${server}`;
  const payload = {
    person: nextLook.person,
    server,
  };
  if (host.boolean("dots") && !Object.hasOwn(currentColours, server)) {
    const details = `details:${server}`;
    const answer = host.ask(
      "servers.details",
      {
        server,
      },
      details,
    );
    if (answer != null) {
      handleReply(details, answer);
    }
  }
  {
    const answer = host.ask("people.profile", payload, tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}
/** Queues the servers of the page shown that weren't asked about yet. */
function queuePage() {
  const orderBy = host.string("sort");
  const nextLook = currentLook;
  if (nextLook == null) return;
  const nextServers = nextLook.servers;
  if (nextServers == null) return;
  order(nextServers, orderBy);
  const start = nextLook.page * PAGE;
  nextLook.queue = nextServers
    .slice(start, start + PAGE)
    .filter((shared) => shared.member == null)
    .map((shared) => shared.id);
  next();
}

function handleReply(tag: string, answer: Answer) {
  const words = (nextAnswer: Answer) => {
    if (nextAnswer === "unsupported") return "This Yapfast can't read profiles yet (people.profile).";
    if (hasField(nextAnswer, "error")) {
      const message = answerReason(nextAnswer);
      return message;
    } else if (hasField(nextAnswer, "denied")) {
      const reason = answerReason(nextAnswer);
      return reason;
    } else {
      return `${format(nextAnswer, "?")}`;
    }
  };
  if (tag === "servers") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const servers = answer.ok;
      for (const server of servers) {
        if (!server || typeof server !== "object" || Array.isArray(server)) continue;
        const entry = [asString(server?.id), asString(server?.name)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, name] = entry;
          serverNames[id] = name;
          const match = asString(server?.icon) || undefined;
          if (match != null) {
            serverIcons[id] = match;
          }
        }
      }
    }
    let renamed = false;
    const match = currentLook?.servers;
    if (match != null) {
      for (const shared of match) {
        const name = serverNames[shared.id];
        if (name != null) {
          if (!equal(name, shared.name)) {
            shared.name = name;
            renamed = true;
          }
        }
        if (shared.icon == null && Object.hasOwn(serverIcons, shared.id)) {
          shared.icon = serverIcons[shared.id];
          renamed = true;
        }
      }
    }
    if (renamed) {
      draw();
    }
    return;
  }
  {
    const server = stripPrefix(tag, "details:");
    if (server != null) {
      const colours = Object.create(null);
      if (answer !== "unsupported" && "ok" in answer) {
        const details = answer.ok;
        for (const role of asArray(getField(details, "roles")) ?? []) {
          const entry = [asString(role?.name), asUnsigned(role?.colour)] as const;
          if (entry[0] != null && entry[1] != null) {
            const [name, colour] = entry;
            entryFor(colours, name).orInsert(integerValue(colour));
          }
        }
      }
      currentColours[server] = colours;
      draw();
      return;
    }
  }
  const nextLook = currentLook;
  if (nextLook == null) return;
  {
    const person = stripPrefix(tag, "profile:");
    if (person != null) {
      if (person !== nextLook.person) return;
      if (answer !== "unsupported" && "ok" in answer) {
        const profile = answer.ok;
        const servers = (asArray(getField(profile, "mutual_servers")) ?? [])
          .map((server) => {
            const id = asString(server?.id);
            if (id == null) return;
            return {
              name: serverNames[id] ?? `Server ${id}`,
              icon: serverIcons[id],
              id,
              member: undefined,
            };
          })
          .filter((value) => value != null);
        nextLook.servers = servers;
        queuePage();
      } else {
        nextLook.problem = words(answer);
      }
      draw();
      return;
    }
  }
  {
    const rest = stripPrefix(tag, "member:");
    if (rest != null) {
      const target = rsplitOnce(rest, ":");
      if (target) {
        const [person, server] = target;
        if (person !== nextLook.person) return;
        nextLook.asking = false;
        let member: Shared["member"];
        if (answer !== "unsupported" && "ok" in answer) {
          const profile = answer.ok;
          member = [
            asUnsigned(getField(profile, "joined_ms")),
            (asArray(getField(profile, "role_names")) ?? [])
              .map((role) => asString(role))
              .filter((value) => value != null),
          ];
        } else {
          member = failure(words(answer));
        }
        const match = nextLook.servers?.find((shared) => shared.id === server);
        if (match != null) {
          match.member = member;
        }
        next();
        draw();
      }
    }
  }
}

function draw() {
  const nextLook = currentLook;
  if (nextLook == null) return;
  const options = readOptions();
  const rows = [ui.row([ui.title(`Mutual Servers with ${nextLook.name}`)])];
  const nextProblem = nextLook.problem;
  if (nextProblem != null) {
    rows.push(ui.row([ui.muted(nextProblem)]));
  } else {
    const nextServers = nextLook.servers;
    if (nextServers == null) {
      rows.push(
        ui.row([
          {
            kind: "spinner",
            text: "Reading their profile",
          },
        ]),
      );
    } else if (nextServers != null && nextServers.length === 0) {
      rows.push(
        ui.row([
          ui.empty_state("users", "No servers in common", "You and they aren't in any of the same servers."),
        ]),
      );
    } else if (nextServers != null) {
      const sorted = [...nextServers];
      order(sorted, host.string("sort"));
      const pages = Math.ceil(sorted.length / PAGE);
      const page = Math.min(nextLook.page, pages - 1);
      for (const shared of sorted.slice(page * PAGE, (page + 1) * PAGE)) {
        rows.push(...serverRows(shared, options, getField(currentColours, shared.id)));
      }
      const done = sorted.filter((shared) => shared.member != null).length;
      const foot = [ui.muted(`${sorted.length} servers`)];
      if (nextLook.queue.length !== 0 || nextLook.asking) {
        foot.push({
          kind: "spinner",
          text: `Asking Discord, ${done} read`,
        });
      }
      if (page > 0) {
        foot.push(ui.at_end(ui.small(ui.secondary("previous", "Previous"))));
      }
      if (page + 1 < pages) {
        foot.push(
          ui.at_end(
            ui.small(ui.secondary("more", `Next ${Math.min(sorted.length - (page + 1) * PAGE, PAGE)}`)),
          ),
        );
      }
      if (foot.length !== 0) {
        rows.push(ui.row(foot));
      }
    }
  }
  ui.dialog_about(nextLook.person, ui.tree(rows));
}

function turn(by: number) {
  const nextLook = currentLook;
  if (nextLook != null) {
    nextLook.page = saturatingAddSigned(nextLook.page, by);
  }
  queuePage();
  draw();
}

function handleResults(batch: Batch) {
  start();
  const answers = host.absorb(batch);
  if (answers.touched()) {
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
    if (input.kind === "menu" && input.action === "mutual") {
      const target = input.target;
      const person = discordId(target) ?? target;
      show(person);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "more") {
        turn(1);
      } else if (id === "previous") {
        turn(-1);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentLook = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
