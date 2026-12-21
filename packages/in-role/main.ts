import { register, type Answer, type Batch, type Command, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, post } from "../../kit/host";
import { Role, bare, rolesOf } from "./roles";
import { role_target, room_parts, user_mention } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const FRESH_MS = 60_000;
export const PAGE = 20;
export const HELD =
  "Only people in the member list Yapfast holds are listed. In a large server Discord sends it a part at a time, so people it hasn't sent, often those offline, are missing; friends always show.";
export const MOST_OPTIONS = 64;

/** The role ids a message mentions, `<@&id>`, in order, once each. */
export function mentionedRoles(body: string) {
  const found: string[] = [];
  let rest = body;
  let entry;
  let at;
  while (((entry = h.find(rest, "<@&")), entry != null) && ((at = entry), true)) {
    rest = rest.slice(at + 3);
    const findResult = h.find(rest, ">");
    if (findResult == null) break;
    const end = findResult;
    const id = rest.slice(0, end);
    if (id.length !== 0 && /^[0-9]*$/.test(id) && !found.some((f) => f === id)) {
      found.push(id);
    }
    rest = rest.slice(end);
  }
  return found;
}

/** The role a typed name, mention or ID means: the same ID, then the same name, then a name it starts, then one it is in, ignoring case. */
export function findRole(roles: Role[], typed: string) {
  const nextTyped = typed.trim();
  const typed4 = h.and_then(h.strip_prefix(nextTyped, "<@&"), (t) => h.strip_suffix(t, ">")) ?? nextTyped;
  const typed5 = (h.strip_prefix(typed4, "@") ?? typed4).trim();
  if (h.is_empty(typed5)) return;
  const lower = typed5.toLowerCase();
  return h.otherwise(
    h.otherwise(
      h.otherwise(
        roles.find((role) => h.equal(role.id, typed5)),
        () => roles.find((role) => h.equal(role.name.toLowerCase(), lower)),
      ),
      () => roles.find((role) => h.starts_with(role.name.toLowerCase(), lower)),
    ),
    () => roles.find((role) => h.contains(role.name.toLowerCase(), lower)),
  );
}

/** Unique labels for a drop-down, in the roles' order: a second role of the same name is told apart by a number. */
export function labels(roles: [Role, number | undefined][]) {
  const seen = Object.create(null);
  return roles.map((item) => {
    const [role, count] = item;
    const base = uiLib.clip(role.name, 48);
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
    try {
      const id = h.requireValue(h.as_str(h.get(value, "id")) ?? h.as_str(h.get(value, "person")));
      return Object.assign(new Member(), {
        id: bare(id),
        name: h.as_str(h.get(value, "name")) ?? id,
        bot: h.as_bool(h.get(value, "bot")) ?? false,
        offline: h.is_some_and(h.as_str(h.get(value, "presence")), (presence) => presence === "offline"),
        roles: h.collect(
          h.map(h.filter_map(h.iter(h.as_array(h.get(value, "roles"))), h.as_str), (nextId) => bare(nextId)),
        ),
        avatar:
          h.filter(h.as_str(h.get(value, "avatar")), (avatar) => h.starts_with(avatar, "https://")) ?? "",
      });
    } catch (error) {
      return h.propagate(error);
    }
  }

  has(role: string, server: string) {
    return role === server || this.roles.some((id) => id === role);
  }
}

export class Want {
  server = "";
  role: string | undefined = undefined;
  typed: string | undefined = undefined;
  mentioned: string[] = [];
}

export class View {
  server = "";
  role = "";
  search = "";
  find_role = "";
  page = 0;
  mentioned: string[] = [];
  note = "";

  /** The labels drawn in the drop-down, with their role ids. */
  labels: [string, string][] = [];
}

export class InRole {
  host = new Host();
  roles: Record<string, [number, Role[]]> = Object.create(null);
  want: Want | undefined = undefined;
  view: View | undefined = undefined;

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** The open conversation, and its server when it is in one. */
  selected() {
    const askResult = this.host.ask("rooms.selected", {}, "selected");
    if (askResult != null && h.has(askResult, "ok")) {
      const room = askResult.ok;
      return [
        h.as_str(h.get(room, "id")),
        h.map(
          h.filter(h.as_str(h.get(room, "server")), (server) => !h.is_empty(server)),
          (server) => bare(server),
        ),
      ];
    } else {
      return [undefined, undefined];
    }
  }

  fresh(server: string) {
    const now = appNowMs();
    return h.map(
      h.filter(h.get(this.roles, server), (item) => {
        const at = item[0];
        return now === 0 || h.saturating_sub(now, at) < FRESH_MS;
      }),
      (item) => {
        const roles = item[1];
        return h.clone(roles);
      },
    );
  }

  /** Opens the dialog for `want` once the server's roles are known. */
  request(want: Want) {
    const server = want.server;
    if (this.fresh(server) != null) {
      this.open(want);
      return;
    }
    this.want = want;
    this.ask(
      "servers.details",
      {
        server,
      },
      `details:${server}`,
    );
  }

  handleReply(tag: string, answer: Answer) {
    const stripPrefixResult = h.strip_prefix(tag, "details:");
    if (stripPrefixResult == null) return;
    const server = stripPrefixResult;
    let roles;
    if (h.has(answer, "ok")) {
      const details = answer.ok;
      roles = rolesOf(details);
    } else {
      roles = [];
    }
    h.insert(this.roles, server, [appNowMs(), roles]);
    if (h.is_some_and(this.want, (want) => want.server === server)) {
      const want = h.take(this.want, (v) => (this.want = undefined)) ?? "";
      this.open(want);
    }
  }

  open(want: Want) {
    const roles = this.fresh(want.server) ?? "";
    let note = "";
    let nextRole;
    const entry = [want.role, want.typed] as const;
    if (
      entry[0] != null &&
      (() => {
        const id = entry[0];
        return id === want.server || h.any(h.iter(roles), (role) => h.equal(role.id, id));
      })()
    ) {
      const id = entry[0];
      nextRole = id;
    } else if (entry[0] != null) {
      note = "That role isn't in the open server; pick one of its roles below.";
      nextRole = h.otherwise(
        h.map(h.first(roles), (role) => h.clone(role.id)),
        () => want.server,
      );
    } else if (entry[0] == null && entry[1] != null) {
      const typed = entry[1];
      const findRoleResult = findRole(roles, typed);
      if (findRoleResult != null) {
        const role = findRoleResult;
        nextRole = h.clone(role.id);
      } else if (findRoleResult == null && h.contains(["everyone", "@everyone"], typed.trim())) {
        nextRole = want.server;
      } else if (findRoleResult == null) {
        note = `No role is called “${uiLib.clip(typed.trim(), 40)}” here; pick one below.`;
        nextRole = h.otherwise(
          h.map(h.first(roles), (role) => h.clone(role.id)),
          () => want.server,
        );
      }
    } else if (entry[0] == null && entry[1] == null) {
      nextRole = h.otherwise(
        h.map(h.first(roles), (role) => h.clone(role.id)),
        () => want.server,
      );
    }
    this.view = Object.assign(new View(), {
      server: want.server,
      role: nextRole,
      mentioned: want.mentioned,
      note,
    });
    this.draw();
  }

  /** The open member list, when it is `server`'s. */
  members(server: string):
    | Member[]
    | {
        failure: string;
      } {
    const selectedResult = this.selected();
    const open = selectedResult[1];
    if (!h.equal(open, server))
      return h.error(
        "Open one of this server's channels: the member list Yapfast holds is the open conversation's.",
      );
    const askResult = this.host.ask("people.members", {}, "members");
    if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
      const members = askResult.ok;
      return h.collect(h.filter_map(h.iter(members), Member.of));
    } else {
      return h.error("The member list isn't open: open the server's member list and try again.");
    }
  }

  /** Who the view lists: with the role, as the settings and search say. */
  listed(view: View, members: Member[]) {
    const bots = this.host.boolean("bots");
    const offline = this.host.boolean("offline");
    const search = view.search.trim().toLowerCase();
    const listed = h.collect(
      h.clone(
        h.filter(
          h.filter(
            h.filter(
              h.filter(h.iter(members), (member) => member.has(view.role, view.server)),
              (member) => bots || !member.bot,
            ),
            (member) => offline || !member.offline,
          ),
          (member) =>
            search.length === 0 || h.contains(member.name.toLowerCase(), search) || member.id === search,
        ),
      ),
    );
    if (this.host.string("sort") === "name") {
      h.sort_by_key(listed, (member) => member.name.toLowerCase());
    }
    return listed;
  }

  draw() {
    const cloneResult = h.clone(this.view);
    if (cloneResult == null) return;
    const view = cloneResult;
    const roles = this.fresh(view.server) ?? "";
    const nextRole = h.equal(view.role, view.server)
      ? Role.everyone(view.server)
      : h.otherwise(h.clone(h.find(h.iter(roles), (role) => h.equal(role.id, view.role))), () =>
          Object.assign(new Role(), {
            id: h.clone(view.role),
            name: "Unknown role",
          }),
        );
    const members = this.members(view.server);
    const counts = this.host.boolean("counts");
    const server = h.clone(view.server);
    const countOf = (role: { id: string }) =>
      h.map(h.ok(members), (nextMembers) =>
        h.filter(h.iter(nextMembers), (member) => member.has(role.id, server)).count(),
      );
    let choices = [];
    for (const item of h.items(view.mentioned)) {
      const id = item;
      const findResult = h.find(h.iter(roles), (role) => h.equal(role.id, id));
      if (findResult != null) {
        const role = findResult;
        choices.push(h.clone(role));
      }
    }
    for (const item of h.items(roles)) {
      const role = item;
      if (!choices.some((chosen) => h.equal(chosen.id, role.id))) {
        choices.push(h.clone(role));
      }
    }
    choices.push(Role.everyone(view.server));
    const finding = view.find_role.trim().toLowerCase();
    if (!h.is_empty(finding)) {
      h.retain(
        choices,
        (choice) => h.contains(choice.name.toLowerCase(), finding) || h.equal(choice.id, nextRole.id),
      );
    }
    if (choices.length > MOST_OPTIONS) {
      let kept = h.collect(h.clone(h.iter(choices).take(MOST_OPTIONS - 1)));
      if (!kept.some((choice) => h.equal(choice.id, nextRole.id))) {
        kept = h.append(kept, h.clone(nextRole));
      } else {
        kept = h.extended(kept, h.clone(h.get(choices, MOST_OPTIONS - 1)));
      }
      choices = kept;
    }
    const withCounts: [Role, number | undefined][] = choices.map((choice) => [
      h.clone(choice),
      counts ? countOf(choice) : undefined,
    ]);
    const shown = labels(withCounts);
    view.labels = h.collect(
      h.zip(
        h.clone(h.iter(shown)),
        h.map(h.iter(choices), (choice) => h.clone(choice.id)),
      ),
    );
    const chosen =
      h.map(
        h.find(h.iter(view.labels), (item) => {
          const id = item[1];
          return h.equal(id, nextRole.id);
        }),
        (item) => {
          const label = item[0];
          return h.clone(label);
        },
      ) ?? "";
    let rows = [];
    const listedCount = Array.isArray(members) ? this.listed(view, members).length : undefined;
    let title = `Members of role @${nextRole.name}`;
    {
      if (listedCount != null) {
        title += ` (${listedCount})`;
      }
    }
    rows.push(uiLib.row([uiLib.tip(uiLib.title(title), HELD)]));
    if (!h.is_empty(view.note)) {
      rows.push(uiLib.row([uiLib.muted(view.note)]));
    }
    const labelsRef = h.collect(h.map(h.iter(shown), h.as_str));
    rows.push(uiLib.row([uiLib.setting("Role", "", uiLib.dropdown("pick", "", labelsRef, chosen))]));
    if (h.len(roles) + 1 > MOST_OPTIONS || !h.is_empty(view.find_role)) {
      rows.push(uiLib.row([uiLib.input("find-role", "Find a role", view.find_role)]));
    }
    if (h.failed(members)) {
      const why = members.failure;
      rows.push(uiLib.row([uiLib.muted(why)]));
    } else if (!h.failed(members)) {
      const listed = this.listed(view, members);
      const pages = Math.max(h.div_ceil(listed.length, PAGE), 1);
      view.page = Math.min(view.page, pages - 1);
      rows.push(uiLib.row([uiLib.input("search", "Find a member", view.search)]));
      if (listed.length === 0) {
        rows.push(
          uiLib.row([
            uiLib.empty_state(
              "users",
              "Looks like no online cached members with that role were found",
              `Try scrolling down on your member list to cache more users! ${HELD}`,
            ),
          ]),
        );
      } else {
        for (const item of h.items(h.skip(h.iter(listed), view.page * PAGE).take(PAGE))) {
          const member = item;
          const person = uiLib.list_choice(`open.${member.id}`, member.avatar, member.name, "", true, false);
          person.tooltip = "Open their profile";
          person.width = 24;
          rows.push(uiLib.row([person]));
        }
        if (pages > 1) {
          rows.push(
            uiLib.row([
              uiLib.muted(`Page ${view.page + 1} of ${pages}`),
              uiLib.at_end(uiLib.enabled(uiLib.small(uiLib.secondary("prev", "Previous")), view.page > 0)),
              uiLib.at_end(
                uiLib.enabled(uiLib.small(uiLib.secondary("next", "Next")), view.page + 1 < pages),
              ),
            ]),
          );
        }
      }
      if (listed.length !== 0) {
        rows.push(
          uiLib.end_buttons([
            uiLib.small(uiLib.ghost("copy-names", "Copy names")),
            uiLib.small(uiLib.ghost("copy-mentions", "Copy mentions")),
            uiLib.small(uiLib.ghost("copy-ids", "Copy IDs")),
          ]),
        );
        rows.push(uiLib.end_buttons([uiLib.primary("insert", "Mention them")]));
      }
    }
    this.view = view;
    uiLib.dialog(uiLib.tree(rows));
  }

  withAction(id: string, value: string) {
    const cloneResult = h.clone(this.view);
    if (cloneResult == null) return;
    const view = cloneResult;
    if (id === "pick") {
      const findResult = h.find(h.iter(view.labels), (item) => {
        const label = item[0];
        return h.equal(label, value);
      });
      if (findResult != null) {
        const role = findResult[1];
        view.role = h.clone(role);
        view.page = 0;
        view.note = h.clear(view.note);
      }
    } else if (id === "find-role") {
      view.find_role = value;
    } else if (id.startsWith("open.")) {
      const person = id.slice("open.".length, undefined);
      const openProfileResult = uiLib.open_profile(person, view.server);
      if (h.has(openProfileResult, "denied")) {
        const reason = h.reason(openProfileResult);
        uiLib.toast(`Couldn't open the profile: ${reason}`);
      }
      return;
    } else if (id === "search") {
      view.search = value;
      view.page = 0;
    } else if (id === "prev") {
      view.page = h.saturating_sub(view.page, 1);
    } else if (id === "next") {
      view.page += 1;
    } else if (id === "copy-names" || id === "copy-mentions" || id === "copy-ids" || id === "insert") {
      const membersResult = this.members(view.server);
      if (h.failed(membersResult)) return;
      const members = membersResult;
      const listed = this.listed(view, members);
      let text;
      if (id === "copy-names") {
        text = listed.map((member) => h.as_str(member.name)).join(", ");
      } else if (id === "copy-ids") {
        text = listed.map((member) => h.as_str(member.id)).join("\n");
      } else {
        text = listed
          .map((member) => h.otherwise(user_mention(member.id), () => `<@${member.id}>`))
          .join(" ");
      }
      if (text.length === 0) return;
      if (id === "insert") {
        const selectedResult = this.selected();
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
        uiLib.toast(`Copied ${listed.length} ${listed.length === 1 ? "person" : "people"}`);
      }
      return;
    } else {
      return;
    }
    this.view = view;
    this.draw();
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched && this.view != null) {
      this.draw();
    }
  }

  handleCommand(command: Command) {
    const room = h.clone(command.room) ?? "";
    let nextServer;
    const roomPartsResult = room_parts(room);
    if (roomPartsResult != null && roomPartsResult[0] !== "@me") {
      const server = roomPartsResult[0];
      nextServer = server;
    } else {
      const selectedResult = this.selected();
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
    const typed = h.filter(h.as_str(command.options.role), (typed) => !h.is_empty(typed.trim()));
    this.request(
      Object.assign(new Want(), {
        server: nextServer,
        typed,
      }),
    );
    return "none";
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "members") {
        const roleTargetResult = role_target(target);
        const [named, role] = roleTargetResult;
        let nextServer;
        if (named != null) {
          nextServer = bare(named);
        } else {
          nextServer = this.selected()[1];
        }
        const entry = nextServer;
        if (entry != null) {
          const server = entry;
          this.request(
            Object.assign(new Want(), {
              server,
              role: bare(role),
            }),
          );
        } else {
          uiLib.toast("Open one of the role's server's channels first");
        }
      } else if (action === "server") {
        this.request(
          Object.assign(new Want(), {
            server: bare(target),
          }),
        );
      } else if (action === "message") {
        const selectedResult = this.selected();
        const [room, server] = selectedResult;
        const entry = [room, server] as const;
        if (!(entry[0] != null && entry[1] != null)) {
          uiLib.toast("That message isn't in a server");
          return;
        }
        const [nextRoom, nextServer] = entry;
        let body;
        const askResult = this.host.ask(
          "messages.get",
          {
            room: nextRoom,
            message: target,
          },
          "message",
        );
        if (askResult != null && h.has(askResult, "ok")) {
          const message = askResult.ok;
          body =
            h.filter(h.as_str(h.get(message, "body_raw")), (raw) => !h.is_empty(raw)) ??
            h.as_str(h.get(message, "body")) ??
            "";
        } else {
          body = "";
        }
        const mentioned = mentionedRoles(body);
        if (mentioned.length === 0) {
          uiLib.toast("That message mentions no role");
          return;
        }
        this.request(
          Object.assign(new Want(), {
            server: nextServer,
            role: h.clone(h.first(mentioned)),
            mentioned,
          }),
        );
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      this.withAction(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.view = undefined;
    }
  }
}

const plugin = new InRole();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
