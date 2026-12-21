import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as rolesLib from "./roles";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const FRESH_MS = 60_000;
export const PAGE = 20;
export const HELD =
  "Only people in the member list Yapfast holds are listed. In a large server Discord sends it a part at a time, so people it hasn't sent, often those offline, are missing; friends always show.";
export const MOST_OPTIONS = 64;
export function mentioned_roles(body) {
  let found = [];
  let rest = body;
  {
    let value1;
    let at;
    while (((value1 = h.find(rest, "<@&")), value1 != null) && ((at = value1), true)) {
      rest = rest.slice(at + 3, undefined);
      let value2 = h.find(rest, ">");
      if (!(value2 != null)) {
        break;
      }
      let end = value2;
      let id = rest.slice(0, end);
      if (
        !h.is_empty(id) &&
        h.bytes(id).all((b) => h.is_ascii_digit(b)) &&
        !h.iter(found).any((f) => h.equal(f, id))
      ) {
        found = h.append(found, id);
      }

      rest = rest.slice(end, undefined);
    }
  }
  return found;
}
export function find_role(roles, typed) {
  let typed3 = typed.trim();
  let typed4 = h.and_then(h.strip_prefix(typed3, "<@&"), (t) => h.strip_suffix(t, ">")) ?? typed3;
  let typed5 = (h.strip_prefix(typed4, "@") ?? typed4).trim();
  if (h.is_empty(typed5)) {
    return undefined;
  }

  let lower = typed5.toLowerCase();
  return h.otherwise(
    h.otherwise(
      h.otherwise(
        h.find(h.iter(roles), (role) => h.equal(role.id, typed5)),
        () => h.find(h.iter(roles), (role) => h.equal(role.name.toLowerCase(), lower)),
      ),
      () => h.find(h.iter(roles), (role) => h.starts_with(role.name.toLowerCase(), lower)),
    ),
    () => h.find(h.iter(roles), (role) => h.contains(role.name.toLowerCase(), lower)),
  );
}
export function labels(roles) {
  let seen = Object.create(null);
  return h.collect(
    h.map(h.iter(roles), (arg6) => {
      let role = arg6[0];
      let count = arg6[1];
      let base = uiLib.clip(role.name, 48);
      const times = seen[base] = (seen[base] ?? 0) + 1;
      let label7;
      if (times > 1) {
        label7 = `${base} (${times})`;
      } else {
        label7 = base;
      }

      {
        let count9 = count;
        if (count9 != null) {
          label7 += ` · ${count9}`;
        }
      }
      return label7;
    }),
  );
}
export class Member {
  id = "";
  name = "";
  bot = false;
  offline = false;
  roles = [];
  avatar = "";
  static of(value) {
    try {
      let id = h.requireValue(h.as_str(value?.["id"]) ?? h.as_str(value?.["person"]));
      return Object.assign(new Member(), {
        id: rolesLib.bare(id),
        name: h.as_str(value?.["name"]) ?? id,
        bot: h.as_bool(value?.["bot"]) ?? false,
        offline: h.is_some_and(h.as_str(value?.["presence"]), (presence) => h.equal(presence, "offline")),
        roles: h.collect(
          h.map(h.iter(h.as_array(value?.["roles"])).filter_map(h.as_str), (id10) => rolesLib.bare(id10)),
        ),
        avatar: h.filter(h.as_str(value?.["avatar"]), (avatar) => h.starts_with(avatar, "https://")) ?? "",
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
  $has(role, server) {
    return h.equal(role, server) || h.iter(this.roles).any((id) => h.equal(id, role));
  }
}
export class Want {
  server = "";
  role = undefined;
  typed = undefined;
  mentioned = [];
}
export class View {
  server = "";
  role = "";
  search = "";
  find_role = "";
  page = 0;
  mentioned = [];
  note = "";
  labels = [];
}
export class InRole {
  host = new hostLib.Host();
  roles = Object.create(null);
  want = undefined;
  view = undefined;
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $selected() {
    const value12 = this.host.ask("rooms.selected", {}, "selected");
    if (value12 != null && h.has(value12, "ok")) {
      let room = value12.ok;
      return [
        h.map(h.as_str(room?.["id"]), h.to_owned),
        h.map(
          h.filter(h.as_str(room?.["server"]), (server) => !h.is_empty(server)),
          (server) => rolesLib.bare(server),
        ),
      ];
    } else {
      return [undefined, undefined];
    }
  }
  $fresh(server) {
    let now = hostLib.now_ms();
    return h.map(
      h.filter(h.get(this.roles, server), (arg14) => {
        let at = arg14[0];
        return h.equal(now, 0) || h.saturating_sub(now, at) < FRESH_MS;
      }),
      (arg13) => {
        let roles = arg13[1];
        return h.clone(roles);
      },
    );
  }
  $request(want) {
    let server = h.clone(want.server);
    if (this.$fresh(server) != null) {
      this.$open(want);
      return;
    }

    this.want = want;
    this.$ask("servers.details", { server: server }, `details:${server}`);
  }
  $reply(tag, answer) {
    let value15 = h.strip_prefix(tag, "details:");
    if (!(value15 != null)) {
      return;
    }
    let server = value15;
    let roles16;
    {
      const value17 = answer;
      if (h.has(value17, "ok")) {
        let details = value17.ok;
        roles16 = rolesLib.roles_of(details);
      } else {
        roles16 = [];
      }
    }
    h.insert(this.roles, server, [hostLib.now_ms(), roles16]);
    if (h.is_some_and(this.want, (want) => h.equal(want.server, server))) {
      let want = h.take(this.want, (v) => (this.want = undefined)) ?? "";
      this.$open(want);
    }
  }
  $open(want) {
    let roles = this.$fresh(want.server) ?? "";
    let note = "";
    let role18;
    {
      const value19 = [want.role, want.typed];
      if (
        value19[0] != null &&
        (() => {
          let id = value19[0];
          return h.equal(id, want.server) || h.iter(roles).any((role) => h.equal(role.id, id));
        })()
      ) {
        let id = value19[0];
        role18 = h.clone(id);
      } else if (value19[0] != null) {
        note = "That role isn't in the open server; pick one of its roles below.";
        role18 = h.otherwise(
          h.map(h.first(roles), (role) => h.clone(role.id)),
          () => h.clone(want.server),
        );
      } else if (value19[0] == null && value19[1] != null) {
        let typed = value19[1];
        {
          const value20 = find_role(roles, typed);
          if (value20 != null) {
            let role = value20;
            role18 = h.clone(role.id);
          } else if (value20 == null && (() => h.contains(["everyone", "@everyone"], typed.trim()))()) {
            role18 = h.clone(want.server);
          } else if (value20 == null) {
            note = `No role is called “${uiLib.clip(typed.trim(), 40)}” here; pick one below.`;
            role18 = h.otherwise(
              h.map(h.first(roles), (role) => h.clone(role.id)),
              () => h.clone(want.server),
            );
          }
        }
      } else if (value19[0] == null && value19[1] == null) {
        role18 = h.otherwise(
          h.map(h.first(roles), (role) => h.clone(role.id)),
          () => h.clone(want.server),
        );
      }
    }
    this.view = Object.assign(new View(), {
      server: want.server,
      role: role18,
      mentioned: want.mentioned,
      note: note,
    });
    this.$draw();
  }
  $members(server) {
    let value21 = this.$selected();
    let open = value21[1];
    if (!h.equal(open, server)) {
      return h.error(
        "Open one of this server's channels: the member list Yapfast holds is the open conversation's.",
      );
    }

    {
      const value22 = this.host.ask("people.members", {}, "members");
      if (value22 != null && h.has(value22, "ok") && Array.isArray(value22.ok)) {
        let members = value22.ok;
        return h.collect(h.iter(members).filter_map(Member.of));
      } else {
        return h.error("The member list isn't open: open the server's member list and try again.");
      }
    }
  }
  $listed(view, members) {
    let bots = this.host.boolean("bots");
    let offline = this.host.boolean("offline");
    let search = view.search.trim().toLowerCase();
    let listed = h.collect(
      h.clone(
        h.filter(
          h.filter(
            h.filter(
              h.filter(h.iter(members), (member) => member.$has(view.role, view.server)),
              (member) => bots || !member.bot,
            ),
            (member) => offline || !member.offline,
          ),
          (member) =>
            h.is_empty(search) || h.contains(member.name.toLowerCase(), search) || h.equal(member.id, search),
        ),
      ),
    );
    if (h.equal(this.host.string("sort"), "name")) {
      h.sort_by_key(listed, (member) => member.name.toLowerCase());
    }

    return listed;
  }
  $draw() {
    let value23 = h.clone(this.view);
    if (!(value23 != null)) {
      return;
    }
    let view = value23;
    let roles = this.$fresh(view.server) ?? "";
    let role24;
    if (h.equal(view.role, view.server)) {
      role24 = rolesLib.Role.everyone(view.server);
    } else {
      role24 = h.otherwise(h.clone(h.find(h.iter(roles), (role) => h.equal(role.id, view.role))), () =>
        Object.assign(new rolesLib.Role(), { id: h.clone(view.role), name: "Unknown role" }),
      );
    }

    let members = this.$members(view.server);
    let counts = this.host.boolean("counts");
    let server = h.clone(view.server);
    let count_of = (role25) =>
      h.map(h.ok(members), (members26) =>
        h.filter(h.iter(members26), (member) => member.$has(role25.id, server)).count(),
      );
    let choices = [];
    for (const item27 of h.items(view.mentioned)) {
      let id = item27;
      {
        let value28;
        let role30;
        if (
          ((value28 = h.find(h.iter(roles), (role29) => h.equal(role29.id, id))), value28 != null) &&
          ((role30 = value28), true)
        ) {
          choices = h.append(choices, h.clone(role30));
        }
      }
    }
    for (const item31 of h.items(roles)) {
      let role32 = item31;
      if (!h.iter(choices).any((chosen) => h.equal(chosen.id, role32.id))) {
        choices = h.append(choices, h.clone(role32));
      }
    }
    choices = h.append(choices, rolesLib.Role.everyone(view.server));
    let finding = view.find_role.trim().toLowerCase();
    if (!h.is_empty(finding)) {
      h.retain(
        choices,
        (choice) => h.contains(choice.name.toLowerCase(), finding) || h.equal(choice.id, role24.id),
      );
    }

    if (h.len(choices) > MOST_OPTIONS) {
      let kept = h.collect(h.clone(h.iter(choices).take(MOST_OPTIONS - 1)));
      if (!h.iter(kept).any((choice) => h.equal(choice.id, role24.id))) {
        kept = h.append(kept, h.clone(role24));
      } else {
        kept = h.extended(kept, h.clone(h.get(choices, MOST_OPTIONS - 1)));
      }

      choices = kept;
    }

    let with_counts = h.collect(
      h.map(h.iter(choices), (choice) => [
        h.clone(choice),
        (() => {
          if (counts) {
            return count_of(choice);
          } else {
            return undefined;
          }
        })(),
      ]),
    );
    let shown = labels(with_counts);
    view.labels = h.collect(
      h.zip(
        h.clone(h.iter(shown)),
        h.map(h.iter(choices), (choice) => h.clone(choice.id)),
      ),
    );
    let chosen =
      h.map(
        h.find(h.iter(view.labels), (arg34) => {
          let id = arg34[1];
          return h.equal(id, role24.id);
        }),
        (arg33) => {
          let label = arg33[0];
          return h.clone(label);
        },
      ) ?? "";
    let rows = [];
    let listed_count = h.ok(h.map(members, (members35) => h.len(this.$listed(view, members35))));
    let title = `Members of role @${role24.name}`;
    {
      let count = listed_count;
      if (count != null) {
        title += ` (${count})`;
      }
    }
    rows = h.append(rows, uiLib.row([uiLib.tip(uiLib.title(title), HELD)]));
    if (!h.is_empty(view.note)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(view.note)]));
    }

    let labels_ref = h.collect(h.map(h.iter(shown), h.as_str));
    rows = h.append(
      rows,
      uiLib.row([uiLib.setting("Role", "", uiLib.dropdown("pick", "", labels_ref, chosen))]),
    );
    if (h.len(roles) + 1 > MOST_OPTIONS || !h.is_empty(view.find_role)) {
      rows = h.append(rows, uiLib.row([uiLib.input("find-role", "Find a role", view.find_role)]));
    }

    {
      const value37 = members;
      if (h.failed(value37)) {
        let why = value37.failure;
        rows = h.append(rows, uiLib.row([uiLib.muted(why)]));
      } else if (!h.failed(value37)) {
        let members38 = value37;
        {
          let listed = this.$listed(view, members38);
          let pages = Math.max(h.div_ceil(h.len(listed), PAGE), 1);
          view.page = Math.min(view.page, pages - 1);
          rows = h.append(rows, uiLib.row([uiLib.input("search", "Find a member", view.search)]));
          if (h.is_empty(listed)) {
            rows = h.append(
              rows,
              uiLib.row([
                uiLib.empty_state(
                  "users",
                  "Looks like no online cached members with that role were found",
                  `Try scrolling down on your member list to cache more users! ${HELD}`,
                ),
              ]),
            );
          } else {
            for (const item39 of h.items(
              h
                .iter(listed)
                .skip(view.page * PAGE)
                .take(PAGE),
            )) {
              let member = item39;
              let person = uiLib.list_choice(
                `open.${member.id}`,
                member.avatar,
                member.name,
                "",
                true,
                false,
              );
              person["tooltip"] = "Open their profile";
              person["width"] = 24;
              rows = h.append(rows, uiLib.row([person]));
            }
            if (pages > 1) {
              rows = h.append(
                rows,
                uiLib.row([
                  uiLib.muted(`Page ${view.page + 1} of ${pages}`),
                  uiLib.at_end(
                    uiLib.enabled(uiLib.small(uiLib.secondary("prev", "Previous")), view.page > 0),
                  ),
                  uiLib.at_end(
                    uiLib.enabled(uiLib.small(uiLib.secondary("next", "Next")), view.page + 1 < pages),
                  ),
                ]),
              );
            }
          }

          if (!h.is_empty(listed)) {
            rows = h.append(
              rows,
              uiLib.end_buttons([
                uiLib.small(uiLib.ghost("copy-names", "Copy names")),
                uiLib.small(uiLib.ghost("copy-mentions", "Copy mentions")),
                uiLib.small(uiLib.ghost("copy-ids", "Copy IDs")),
              ]),
            );
            rows = h.append(rows, uiLib.end_buttons([uiLib.primary("insert", "Mention them")]));
          }
        }
      }
    }
    this.view = view;
    uiLib.dialog(uiLib.tree(rows));
  }
  $action(id, value) {
    let value40 = h.clone(this.view);
    if (!(value40 != null)) {
      return;
    }
    let view = value40;
    {
      const value41 = id;
      if (value41 === "pick") {
        let value42;
        let role;
        if (
          ((value42 = h.find(h.iter(view.labels), (arg43) => {
            let label = arg43[0];
            return h.equal(label, value);
          })),
          value42 != null) &&
          ((role = value42[1]), true)
        ) {
          view.role = h.clone(role);
          view.page = 0;
          view.note = h.clear(view.note);
        }
      } else if (value41 === "find-role") {
        view.find_role = value;
      } else if (true && (() => h.starts_with(id, "open."))()) {
        let person = id.slice(h.len("open."), undefined);
        {
          let value44;
          let reason;
          if (
            ((value44 = uiLib.open_profile(person, view.server)), h.has(value44, "denied")) &&
            ((reason = value44.error?.message ?? value44.denied?.reason), true)
          ) {
            uiLib.toast(`Couldn't open the profile: ${reason}`);
          }
        }
        return;
      } else if (value41 === "search") {
        view.search = value;
        view.page = 0;
      } else if (value41 === "prev") {
        view.page = h.saturating_sub(view.page, 1);
      } else if (value41 === "next") {
        view.page += 1;
      } else if (
        value41 === "copy-names" ||
        value41 === "copy-mentions" ||
        value41 === "copy-ids" ||
        value41 === "insert"
      ) {
        let value45 = this.$members(view.server);
        if (!!h.failed(value45)) {
          return;
        }
        let members = value45;
        let listed = this.$listed(view, members);
        let text46;
        {
          const value47 = id;
          if (value47 === "copy-names") {
            text46 = h.collect(h.map(h.iter(listed), (member) => h.as_str(member.name))).join(", ");
          } else if (value47 === "copy-ids") {
            text46 = h.collect(h.map(h.iter(listed), (member) => h.as_str(member.id))).join("\n");
          } else {
            text46 = h
              .collect(
                h.map(h.iter(listed), (member) =>
                  h.otherwise(textLib.user_mention(member.id), () => `<@${member.id}>`),
                ),
              )
              .join(" ");
          }
        }
        if (h.is_empty(text46)) {
          return;
        }

        if (h.equal(id, "insert")) {
          let value48 = this.$selected();
          let room = value48[0];
          {
            let room50 = room;
            if (room50 != null) {
              hostLib.post("composer.insert", { room: room50, text: `${text46} ` });
            }
          }
        } else {
          hostLib.post("clipboard.write", { text: text46 });
          uiLib.toast(
            `Copied ${h.len(listed)} ${(() => {
              if (h.equal(h.len(listed), 1)) {
                return "person";
              } else {
                return "people";
              }
            })()}`,
          );
        }

        return;
      } else {
        return;
      }
    }
    this.view = view;
    this.$draw();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item51 of h.items(answers.replies)) {
      let tag = item51[0];
      let answer = item51[1];
      this.$reply(tag, answer);
    }
    if (touched && this.view != null) {
      this.$draw();
    }
  }
  $command(_ctx, command) {
    let room = h.clone(command.room) ?? "";
    let server52;
    {
      const value53 = textLib.room_parts(room);
      if (
        value53 != null &&
        (() => {
          let server = value53[0];
          return !h.equal(server, "@me");
        })()
      ) {
        let server = value53[0];
        server52 = server;
      } else {
        const value54 = this.$selected();
        if (
          value54[1] != null &&
          (() => {
            let server = value54[1];
            return command.room == null;
          })()
        ) {
          let server = value54[1];
          server52 = server;
        } else {
          return { notice: { text: "Make sure that you are in a server." } };
        }
      }
    }
    let typed = h.filter(h.map(command.options["role"], h.to_owned), (typed) => !h.is_empty(typed.trim()));
    this.$request(Object.assign(new Want(), { server: server52, typed: typed }));
    return "none";
  }
  $input(_ctx, input) {
    const value55 = input;
    if (value55?.kind === "menu") {
      let action = value55.action;
      let target = value55.target;
      {
        const value56 = h.as_str(action);
        if (value56 === "members") {
          let value57 = textLib.role_target(target);
          let named = value57[0];
          let role = value57[1];
          let server58;
          {
            const value59 = named;
            if (value59 != null) {
              let server = value59;
              server58 = rolesLib.bare(server);
            } else if (value59 == null) {
              server58 = this.$selected()[1];
            }
          }
          {
            const value60 = server58;
            if (value60 != null) {
              let server61 = value60;
              this.$request(Object.assign(new Want(), { server: server61, role: rolesLib.bare(role) }));
            } else if (value60 == null) {
              uiLib.toast("Open one of the role's server's channels first");
            }
          }
        } else if (value56 === "server") {
          this.$request(Object.assign(new Want(), { server: rolesLib.bare(target) }));
        } else if (value56 === "message") {
          let value62 = this.$selected();
          let room = value62[0];
          let server = value62[1];
          let value63 = [room, server];
          if (!(value63[0] != null && value63[1] != null)) {
            uiLib.toast("That message isn't in a server");
            return;
          }
          let room64 = value63[0];
          let server65 = value63[1];
          let body66;
          {
            const value67 = this.host.ask("messages.get", { room: room64, message: target }, "message");
            if (value67 != null && h.has(value67, "ok")) {
              let message = value67.ok;
              body66 =
                h.filter(h.as_str(message?.["body_raw"]), (raw) => !h.is_empty(raw)) ??
                h.as_str(message?.["body"]) ??
                "";
            } else {
              body66 = "";
            }
          }
          let mentioned = mentioned_roles(body66);
          if (h.is_empty(mentioned)) {
            uiLib.toast("That message mentions no role");
            return;
          }

          this.$request(
            Object.assign(new Want(), {
              server: server65,
              role: h.clone(h.first(mentioned)),
              mentioned: mentioned,
            }),
          );
        } else {
        }
      }
    } else if (
      value55?.kind === "widget" &&
      (() => {
        let slot = value55.slot;
        let id = value55.id;
        let value = value55.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value55.slot;
      let id = value55.id;
      let value = value55.value;
      this.$action(id, value);
    } else if (
      value55?.kind === "dismissed" &&
      (() => {
        let slot = value55.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value55.slot;
      this.view = undefined;
    } else {
    }
  }
}
const plugin = new InRole();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
