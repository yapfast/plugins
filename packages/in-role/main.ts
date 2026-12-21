import { post, register, type Answer, type Command, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  clear,
  contains,
  error as failure,
  failed,
  filter as filterValue,
  get as getField,
  has as hasField,
  insert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  items,
  len as lengthOf,
  map as mapValue,
  reason as answerReason,
  retain,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
  strip_suffix as stripSuffix,
} from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { Role, bare, rolesOf } from "./roles";
import { role_target, room_parts, user_mention as userMention } from "../../kit/text";
import * as ui from "../../kit/ui";
export const FRESH_MS = 60_000;
export const PAGE = 20;
export const HELD =
  "Only people in the member list Yapfast holds are listed. In a large server Discord sends it a part at a time, so people it hasn't sent, often those offline, are missing; friends always show.";
export const MOST_OPTIONS = 64;

/** The role ids a message mentions, `<@&id>`, in order, once each. */
export function mentionedRoles(body: string) {
  const roles = new Set<string>();
  for (const match of body.matchAll(/<@&(\d+)>/g)) roles.add(match[1]);
  return [...roles];
}

/** The role a typed name, mention or ID means: the same ID, then the same name, then a name it starts, then one it is in, ignoring case. */
export function findRole(roles: Role[], typed: string) {
  const nextTyped = typed.trim();
  const unwrapped = andThen(stripPrefix(nextTyped, "<@&"), (t) => stripSuffix(t, ">")) ?? nextTyped;
  const roleName = (stripPrefix(unwrapped, "@") ?? unwrapped).trim();
  if (isEmpty(roleName)) return;
  const lower = roleName.toLowerCase();
  return (
    roles.find((role) => role.id === roleName) ??
    roles.find((role) => role.name.toLowerCase() === lower) ??
    roles.find((role) => role.name.toLowerCase().startsWith(lower)) ??
    roles.find((role) => role.name.toLowerCase().includes(lower))
  );
}

/** Unique labels for a drop-down, in the roles' order: a second role of the same name is told apart by a number. */
export function labels(roles: [Role, number | undefined][]) {
  const seen = Object.create(null);
  return roles.map(([role, count]) => {
    const base = ui.clip(role.name, 48);
    const times = (seen[base] = (seen[base] ?? 0) + 1);
    let label = times > 1 ? `${base} (${times})` : base;
    if (count != null) {
      label += ` · ${count}`;
    }
    return label;
  });
}

export class Member {
  id = "";
  name = "";
  bot = false;
  offline = false;
  roles: string[] = [];

  /** Their avatar, when it is a picture a list row may draw. */
  avatar = "";
  static of(value: Json) {
    const id = asString(getField(value, "id")) ?? asString(getField(value, "person"));
    if (id == null) return;
    return Object.assign(new Member(), {
      id: bare(id),
      name: asString(getField(value, "name")) ?? id,
      bot: asBoolean(getField(value, "bot")) ?? false,
      offline: matchesValue(asString(getField(value, "presence")), (presence) => presence === "offline"),
      roles: (asArray(getField(value, "roles")) ?? [])
        .map(asString)
        .filter((value) => value != null)
        .map((nextId) => bare(nextId)),
      avatar:
        filterValue(asString(getField(value, "avatar")), (avatar) => avatar.startsWith("https://")) ?? "",
    });
  }
  has(role: string, server: string) {
    return role === server || this.roles.some((id) => id === role);
  }
}

export type Want = {
  server: string;
  role: string | undefined;
  typed: string | undefined;
  mentioned: string[];
};

export type View = {
  server: string;
  role: string;
  search: string;
  find_role: string;
  page: number;
  mentioned: string[];
  note: string;
  /** The labels drawn in the drop-down, with their role ids. */
  labels: [string, string][];
};

const host = new Host();
const currentRoles: Record<string, [number, Role[]]> = Object.create(null);
let currentWant: Want | undefined;
let currentView: View | undefined;

function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
/** The open conversation, and its server when it is in one. */
function selected() {
  const reply = host.ask("rooms.selected", {}, "selected");
  if (reply != null && hasField(reply, "ok")) {
    const room = reply.ok;
    return [
      asString(getField(room, "id")),
      mapValue(asString(getField(room, "server")) || undefined, (server) => bare(server)),
    ];
  } else {
    return [undefined, undefined];
  }
}

function fresh(server: string): Role[] | undefined {
  const cached = currentRoles[server];
  if (!cached) return;
  const [at, roles] = cached;
  const now = appNowMs();
  if (!now || now - at < FRESH_MS) return roles;
}
/** Opens the dialog for `want` once the server's roles are known. */
function request(want: Want) {
  const server = want.server;
  if (fresh(server) != null) {
    openRole(want);
    return;
  }
  currentWant = want;
  ask(
    "servers.details",
    {
      server,
    },
    `details:${server}`,
  );
}

function handleReply(tag: string, answer: Answer) {
  const server = stripPrefix(tag, "details:");
  if (server == null) return;
  let roles: Role[];
  if (answer !== "unsupported" && "ok" in answer) {
    const details = answer.ok;
    roles = rolesOf(details);
  } else {
    roles = [];
  }
  insert(currentRoles, server, [appNowMs(), roles]);
  if (currentWant && currentWant.server === server) {
    const want = currentWant;
    currentWant = undefined;
    openRole(want);
  }
}

function openRole(want: Want) {
  const roles = fresh(want.server) ?? [];
  let note = "";
  let nextRole = roles[0]?.id ?? want.server;
  if (want.role != null) {
    if (want.role === want.server || roles.some((role) => role.id === want.role)) nextRole = want.role;
    else note = "That role isn't in the open server; pick one of its roles below.";
  } else if (want.typed != null) {
    const typed = want.typed.trim();
    const role = findRole(roles, typed);
    if (role) nextRole = role.id;
    else if (["everyone", "@everyone"].includes(typed)) nextRole = want.server;
    else note = `No role is called “${ui.clip(typed, 40)}” here; pick one below.`;
  }
  currentView = {
    search: "",
    find_role: "",
    page: 0,
    labels: [],
    server: want.server,
    role: nextRole,
    mentioned: want.mentioned,
    note,
  };
  draw();
}
/** The open member list, when it is `server`'s. */
function membersFor(server: string):
  | Member[]
  | {
      failure: string;
    } {
  const selection = selected();
  const open = selection[1];
  if (open !== server)
    return failure(
      "Open one of this server's channels: the member list Yapfast holds is the open conversation's.",
    );
  const reply = host.ask("people.members", {}, "members");
  if (reply != null && hasField(reply, "ok") && Array.isArray(reply.ok)) {
    const members = reply.ok;
    return members.map(Member.of).filter((value) => value != null);
  } else {
    return failure("The member list isn't open: open the server's member list and try again.");
  }
}
/** Who the view lists: with the role, as the settings and search say. */
function listedPeople(view: View, members: Member[]) {
  const bots = host.boolean("bots");
  const offline = host.boolean("offline");
  const search = view.search.trim().toLowerCase();
  const listed = members.filter(
    (member) =>
      member.has(view.role, view.server) &&
      (bots || !member.bot) &&
      (offline || !member.offline) &&
      (!search || member.name.toLowerCase().includes(search) || member.id === search),
  );
  if (host.string("sort") === "name") {
    sortByKey(listed, (member) => member.name.toLowerCase());
  }
  return listed;
}

function draw() {
  const view = currentView;
  if (view == null) return;
  const roles = fresh(view.server) ?? [];
  const nextRole =
    view.role === view.server
      ? Role.everyone(view.server)
      : (roles.find((role) => role.id === view.role) ??
        Object.assign(new Role(), {
          id: view.role,
          name: "Unknown role",
        }));
  const members = membersFor(view.server);
  const counts = host.boolean("counts");
  const server = view.server;
  const countOf = (role: { id: string }) =>
    Array.isArray(members) ? members.filter((member) => member.has(role.id, server)).length : undefined;
  let choices = [];
  for (const id of items(view.mentioned)) {
    const found = roles.find((role) => role.id === id);
    if (found != null) {
      const role = found;
      choices.push(role);
    }
  }
  for (const role of roles) {
    if (!choices.some((chosen) => chosen.id === role.id)) {
      choices.push(role);
    }
  }
  choices.push(Role.everyone(view.server));
  const finding = view.find_role.trim().toLowerCase();
  if (!isEmpty(finding)) {
    retain(choices, (choice) => contains(choice.name.toLowerCase(), finding) || choice.id === nextRole.id);
  }
  if (choices.length > MOST_OPTIONS) {
    const kept = choices.slice(0, MOST_OPTIONS - 1);
    if (!kept.some((choice) => choice.id === nextRole.id)) {
      kept.push(nextRole);
    } else {
      kept.push(choices[MOST_OPTIONS - 1]);
    }
    choices = kept;
  }
  const withCounts: [Role, number | undefined][] = choices.map((choice) => [
    choice,
    counts ? countOf(choice) : undefined,
  ]);
  const shown = labels(withCounts);
  view.labels = shown.map((name, index) => [name, choices[index].id]);
  const chosen =
    mapValue(
      view.labels.find((item) => {
        const id = item[1];
        return id === nextRole.id;
      }),
      (item) => {
        const label = item[0];
        return label;
      },
    ) ?? "";
  const rows = [];
  const listedCount = Array.isArray(members) ? listedPeople(view, members).length : undefined;
  let title = `Members of role @${nextRole.name}`;
  {
    if (listedCount != null) {
      title += ` (${listedCount})`;
    }
  }
  rows.push(ui.row([ui.tip(ui.title(title), HELD)]));
  if (!isEmpty(view.note)) {
    rows.push(ui.row([ui.muted(view.note)]));
  }
  const labelsRef = shown.map(asString);
  rows.push(ui.row([ui.setting("Role", "", ui.dropdown("pick", "", labelsRef, chosen))]));
  if (lengthOf(roles) + 1 > MOST_OPTIONS || !isEmpty(view.find_role)) {
    rows.push(ui.row([ui.input("find-role", "Find a role", view.find_role)]));
  }
  if (failed(members)) {
    const why = members.failure;
    rows.push(ui.row([ui.muted(why)]));
  } else if (!failed(members)) {
    const listed = listedPeople(view, members);
    const pages = Math.max(Math.ceil(listed.length / PAGE), 1);
    view.page = Math.min(view.page, pages - 1);
    rows.push(ui.row([ui.input("search", "Find a member", view.search)]));
    if (listed.length === 0) {
      rows.push(
        ui.row([
          ui.empty_state(
            "users",
            "Looks like no online cached members with that role were found",
            `Try scrolling down on your member list to cache more users! ${HELD}`,
          ),
        ]),
      );
    } else {
      for (const member of listed.slice(view.page * PAGE).slice(0, PAGE)) {
        const person = ui.list_choice(`open.${member.id}`, member.avatar, member.name, "", true, false);
        person.tooltip = "Open their profile";
        person.width = 24;
        rows.push(ui.row([person]));
      }
      if (pages > 1) {
        rows.push(
          ui.row([
            ui.muted(`Page ${view.page + 1} of ${pages}`),
            ui.at_end(ui.enabled(ui.small(ui.secondary("prev", "Previous")), view.page > 0)),
            ui.at_end(ui.enabled(ui.small(ui.secondary("next", "Next")), view.page + 1 < pages)),
          ]),
        );
      }
    }
    if (listed.length !== 0) {
      rows.push(
        ui.end_buttons([
          ui.small(ui.ghost("copy-names", "Copy names")),
          ui.small(ui.ghost("copy-mentions", "Copy mentions")),
          ui.small(ui.ghost("copy-ids", "Copy IDs")),
        ]),
      );
      rows.push(ui.end_buttons([ui.primary("insert", "Mention them")]));
    }
  }
  currentView = view;
  ui.dialog(ui.tree(rows));
}

function withAction(id: string, value: string) {
  const view = currentView;
  if (view == null) return;
  if (id === "pick") {
    const found = view.labels.find((item) => {
      const label = item[0];
      return label === value;
    });
    if (found != null) {
      const role = found[1];
      view.role = role;
      view.page = 0;
      view.note = clear(view.note);
    }
  } else if (id === "find-role") {
    view.find_role = value;
  } else if (id.startsWith("open.")) {
    const person = id.slice("open.".length, undefined);
    const openProfile = ui.open_profile(person, view.server);
    if (hasField(openProfile, "denied")) {
      const reason = answerReason(openProfile);
      ui.toast(`Couldn't open the profile: ${reason}`);
    }
    return;
  } else if (id === "search") {
    view.search = value;
    view.page = 0;
  } else if (id === "prev") {
    view.page = Math.max(0, view.page - 1);
  } else if (id === "next") {
    view.page += 1;
  } else if (id === "copy-names" || id === "copy-mentions" || id === "copy-ids" || id === "insert") {
    const members = membersFor(view.server);
    if (failed(members)) return;
    const listed = listedPeople(view, members);
    let text;
    if (id === "copy-names") {
      text = listed.map((member) => asString(member.name)).join(", ");
    } else if (id === "copy-ids") {
      text = listed.map((member) => asString(member.id)).join("\n");
    } else {
      text = listed.map((member) => userMention(member.id) ?? `<@${member.id}>`).join(" ");
    }
    if (text.length === 0) return;
    if (id === "insert") {
      const selectedResult = selected();
      const room = selectedResult[0];
      if (room != null) {
        post("composer.insert", {
          room,
          text: `${text} `,
        });
      }
    } else {
      post("clipboard.write", {
        text,
      });
      ui.toast(`Copied ${listed.length} ${listed.length === 1 ? "person" : "people"}`);
    }
    return;
  } else {
    return;
  }
  currentView = view;
  draw();
}

register({
  activate() {
    host.load(manifest);
  },
  command(command: Command) {
    const room = command.room ?? "";
    let nextServer;
    const roomParts = room_parts(room);
    if (roomParts != null && roomParts[0] !== "@me") {
      const server = roomParts[0];
      nextServer = server;
    } else {
      const selectedResult = selected();
      if (selectedResult[1] != null && command.room == null) {
        const server = selectedResult[1];
        nextServer = server;
      } else {
        return {
          notice: {
            text: "Make sure that you are in a server.",
          },
        };
      }
    }
    const typed = filterValue(asString(command.options.role), (typed) => typed.trim() !== "");
    request({
      role: undefined,
      mentioned: [],
      server: nextServer,
      typed,
    });
    return "none";
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "members") {
        const roleTarget = role_target(target);
        const [named, role] = roleTarget;
        let nextServer;
        if (named != null) {
          nextServer = bare(named);
        } else {
          nextServer = selected()[1];
        }
        const entry = nextServer;
        if (entry != null) {
          const server = entry;
          request({
            typed: undefined,
            mentioned: [],
            server,
            role: bare(role),
          });
        } else {
          ui.toast("Open one of the role's server's channels first");
        }
      } else if (action === "server") {
        request({
          role: undefined,
          typed: undefined,
          mentioned: [],
          server: bare(target),
        });
      } else if (action === "message") {
        const [room, server] = selected();
        const entry = [room, server] as const;
        if (!(entry[0] != null && entry[1] != null)) {
          ui.toast("That message isn't in a server");
          return;
        }
        const [nextRoom, nextServer] = entry;
        let body;
        const reply = host.ask(
          "messages.get",
          {
            room: nextRoom,
            message: target,
          },
          "message",
        );
        if (reply != null && hasField(reply, "ok")) {
          const message = reply.ok;
          body =
            (asString(getField(message, "body_raw")) || undefined) ??
            asString(getField(message, "body")) ??
            "";
        } else {
          body = "";
        }
        const mentioned = mentionedRoles(body);
        if (mentioned.length === 0) {
          ui.toast("That message mentions no role");
          return;
        }
        request({
          typed: undefined,
          server: nextServer,
          role: mentioned?.[0],
          mentioned,
        });
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      withAction(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentView = undefined;
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    const touched = answers.touched();
    for (const [tag, answer] of answers.replies) {
      handleReply(tag, answer);
    }
    if (touched && currentView != null) {
      draw();
    }
  },
});
