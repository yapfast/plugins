import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as rolesLib from "./roles";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const FRESH_MS = 60_000;
export const NAMES_SHOWN = 40;
export const ADMINISTRATOR = 1 << 3;
export const MANAGE_ROLES = 1 << 28;
export function may_manage_roles(permissions) {
  try {
    let bits = h.requireValue(h.ok(h.parse(permissions.trim())));
    return !h.equal(bits & (ADMINISTRATOR | MANAGE_ROLES), 0);
  } catch (error) {
    return h.propagate(error);
  }
}
export function colour_text(colour, format) {
  let value1 = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255];
  let r = value1[0];
  let g = value1[1];
  let b = value1[2];
  {
    const value2 = format;
    if (value2 === "bare") {
      return `${h.format(colour & 0xff_ffff, "06x")}`;
    } else if (value2 === "rgb") {
      return `rgb(${r}, ${g}, ${b})`;
    } else if (value2 === "number") {
      return h.to_string(colour & 0xff_ffff);
    } else {
      return rolesLib.hex(colour);
    }
  }
}
export function icon_address(icon, format, size) {
  let base = h.split(icon, ["?", "#"]).next() ?? icon;
  let stem3;
  {
    const value4 = h.rsplit_once(base, ".");
    if (
      value4 != null &&
      (() => {
        let stem = value4[0];
        let kind = value4[1];
        return !h.contains(kind, "/");
      })()
    ) {
      let stem = value4[0];
      let kind = value4[1];
      stem3 = stem;
    } else {
      stem3 = base;
    }
  }
  let format5;
  {
    const value6 = format;
    if (value6 === "webp" || value6 === "jpg") {
      format5 = format;
    } else {
      format5 = "png";
    }
  }
  {
    const value7 = h.parse(size);
    if (
      !h.failed(value7) &&
      (() => {
        let size8 = value7;
        return size8 > 0;
      })()
    ) {
      let size8 = value7;
      return `${stem3}.${format5}?size=${size8}`;
    } else {
      return `${stem3}.${format5}`;
    }
  }
}
export class Search {
  role = "";
  action = "";
  queue = [];
  tried = [];
  listed = false;
  named = false;
  waiting = undefined;
}
export class RoleContext {
  host = new hostLib.Host();
  roles = Object.create(null);
  names = Object.create(null);
  permissions = Object.create(null);
  search = undefined;
  shown = undefined;
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $selected_server() {
    try {
      const value10 = h.requireValue(this.host.ask("rooms.selected", {}, "selected"));
      if (h.has(value10, "ok")) {
        let room = value10.ok;
        return h.map(
          h.filter(h.as_str(room?.["server"]), (server) => !h.is_empty(server)),
          (server) => rolesLib.bare(server),
        );
      } else {
        return undefined;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $fresh(server) {
    let now = hostLib.now_ms();
    return h.map(
      h.filter(h.get(this.roles, server), (arg12) => {
        let at = arg12[0];
        return h.saturating_sub(now, at) < FRESH_MS || h.equal(now, 0);
      }),
      (arg11) => {
        let roles = arg11[1];
        return roles;
      },
    );
  }
  $start(action, target) {
    let value13 = textLib.role_target(target);
    let named = value13[0];
    let role = value13[1];
    let role14 = rolesLib.bare(role);
    if (h.equal(action, "edit")) {
      {
        const value15 = h.map(named, (server) => rolesLib.bare(server));
        if (value15 != null) {
          let server = value15;
          this.$edit(server, role14);
        } else if (value15 == null) {
          uiLib.toast("Open the role from a server's profile to edit it");
        }
      }
      return;
    }

    let search = Object.assign(new Search(), { role: role14, action: action });
    {
      const value16 = named;
      if (value16 != null) {
        let server = value16;

        h.push_back(search.queue, rolesLib.bare(server));
        search.named = true;
        search.listed = true;
      } else if (value16 == null) {
        let server = this.$selected_server();
        if (server != null) {
          h.push_back(search.queue, server);
        }
      }
    }
    this.search = search;
    this.$advance();
  }
  $edit(server, role) {
    if (
      h.equal(
        h.and_then(h.get(this.permissions, server), (bits) => may_manage_roles(bits)),
        false,
      )
    ) {
      uiLib.toast("Couldn't open the role: editing it needs Manage Roles in that server");
      return;
    }

    {
      const value18 = uiLib.open_role_settings(server, role);
      if (h.has(value18, "denied")) {
        let reason = value18.error?.message ?? value18.denied?.reason;
        uiLib.toast(`Couldn't open the role's settings: ${reason}`);
      } else if (h.has(value18, "error")) {
        let message = value18.error?.message ?? value18.denied?.reason;
        uiLib.toast(`Couldn't open the role's settings: ${message}`);
      } else {
      }
    }
  }
  $advance() {
    while (true) {
      let value19 = this.search;
      if (!(value19 != null)) {
        return;
      }
      let search = value19;
      if (search.waiting != null) {
        return;
      }

      let role_id = h.clone(search.role);
      {
        let server = h.pop_front(search.queue);
        if (server != null) {
          if (!h.insert(search.tried, h.clone(server))) {
            continue;
          }

          let found21;
          if (h.equal(role_id, server)) {
            found21 = rolesLib.Role.everyone(server);
          } else {
            found21 = h.map(this.$fresh(server), (roles) =>
              h.clone(h.find(h.iter(roles), (role) => h.equal(role.id, role_id))),
            );
          }

          {
            const value22 = found21;
            if (value22 != null && value22 != null) {
              let role = value22;
              {
                let action =
                  h.map(
                    h.take(this.search, (v) => (this.search = undefined)),
                    (search23) => search23.action,
                  ) ?? "";
                this.$act(action, server, role);
                return;
              }
            } else if (this.$fresh(server) != null) {
              continue;
            } else if (value22 == null) {
              {
                let search25 = this.search;
                if (search25 != null) {
                  search25.waiting = h.clone(server);
                }
              }
              this.$ask("servers.details", { server: server }, `details:${server}`);
              return;
            }
          }
        }
      }
      if (!search.listed) {
        search.listed = true;
        search.waiting = "";
        this.$ask("servers.list", {}, "list");
        return;
      }

      let named = search.named;
      this.search = undefined;
      uiLib.toast(
        (() => {
          if (named) {
            return "Couldn't find the role: it isn't in its server any more";
          } else {
            return "Couldn't find the role: it isn't in any server Yapfast holds";
          }
        })(),
      );
      return;
    }
  }
  $reply(tag, answer) {
    {
      let server = h.strip_prefix(tag, "details:");
      if (server != null) {
        let roles27;
        {
          const value28 = answer;
          if (h.has(value28, "ok")) {
            let details = value28.ok;

            {
              let value29;
              let bits;
              if (
                ((value29 = h.filter(h.as_str(details?.["permissions"]), (bits) => !h.is_empty(bits))),
                value29 != null) &&
                ((bits = value29), true)
              ) {
                h.insert(this.permissions, server, bits);
              }
            }
            roles27 = rolesLib.roles_of(details);
          } else {
            roles27 = [];
          }
        }
        h.insert(this.roles, server, [hostLib.now_ms(), roles27]);
        {
          let value30;
          let search;
          if (
            ((value30 = this.search), value30 != null) &&
            ((search = value30), true) &&
            h.equal(search.waiting, server)
          ) {
            search.waiting = undefined;
            h.remove(search.tried, server);
            h.push_front(search.queue, server);
            this.$advance();
          }
        }
        return;
      }
    }
    if (h.equal(tag, "list")) {
      {
        let value31;
        let servers;
        if (
          ((value31 = answer), h.has(value31, "ok") && Array.isArray(value31.ok)) &&
          ((servers = value31.ok), true)
        ) {
          for (const item32 of h.items(servers)) {
            let server = item32;
            {
              let value33;
              let id;
              let name;
              if (
                ((value33 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
                value33[0] != null && value33[1] != null) &&
                ((id = value33[0]), true) &&
                ((name = value33[1]), true)
              ) {
                h.insert(this.names, rolesLib.bare(id), name);
              }
            }
          }
          {
            let value34;
            let search;
            if (((value34 = this.search), value34 != null) && ((search = value34), true)) {
              for (const item35 of h.items(
                h.filter_map(h.iter(servers), (server) => h.as_str(server?.["id"])),
              )) {
                let server = item35;
                h.push_back(search.queue, rolesLib.bare(server));
              }
            }
          }
        }
      }
      {
        let value36;
        let search;
        if (((value36 = this.search), value36 != null) && ((search = value36), true)) {
          search.waiting = undefined;
        }
      }
      this.$advance();
    }
  }
  $copy(text, what) {
    const value37 = this.host.ask("clipboard.write", { text: text }, "copy");
    if (value37 != null && h.has(value37, "denied")) {
      return false;
    } else if (value37 != null && h.has(value37, "error")) {
      let message = value37.error?.message ?? value37.denied?.reason;

      uiLib.toast(`Couldn't copy: ${message}`);
      return true;
    } else {
      if (this.host.boolean("toast")) {
        uiLib.toast(`Copied ${what}: ${text}`);
      }

      return true;
    }
  }
  $act(action, server, role) {
    let done38;
    {
      const value39 = action;
      if (value39 === "copy-colour") {
        const value40 = role.colour;
        if (value40 != null) {
          let colour = value40;
          done38 = this.$copy(
            colour_text(colour, this.host.string("colour_format")),
            `${role.name}'s colour`,
          );
        } else if (value40 == null) {
          uiLib.toast(`${role.name} has no colour`);
          done38 = true;
        }
      } else if (value39 === "copy-id") {
        done38 = this.$copy(role.id, `${role.name}'s ID`);
      } else if (value39 === "copy-mention") {
        let mention41;
        if (h.equal(role.id, server)) {
          mention41 = "@everyone";
        } else {
          mention41 = h.otherwise(textLib.role_mention(role.id), () => `<@&${role.id}>`);
        }

        done38 = this.$copy(mention41, `${role.name}'s mention`);
      } else if (value39 === "edit") {
        this.$edit(server, role.id);
        done38 = true;
      } else if (value39 === "view-icon" || value39 === "copy-icon" || value39 === "open-icon") {
        const value42 = role.icon;
        if (value42 != null) {
          let icon = value42;
          {
            let address = icon_address(icon, this.host.string("icon_format"), this.host.string("icon_size"));
            {
              const value43 = action;
              if (value43 === "copy-icon") {
                done38 = this.$copy(address, `${role.name}'s icon address`);
              } else if (value43 === "open-icon") {
                done38 = !(() => {
                  const value44 = this.host.ask("open.url", { url: address }, "open");
                  if (value44 != null && h.has(value44, "denied")) {
                    return true;
                  } else {
                    return false;
                  }
                })();
              } else {
                let picture = uiLib.image(
                  icon_address(icon, this.host.string("icon_format"), "128"),
                  `${role.name}'s icon`,
                );
                picture["width"] = 128;
                picture["height"] = 128;
                this.shown = [server, h.clone(role)];
                uiLib.dialog(
                  uiLib.tree([
                    uiLib.row([picture]),
                    uiLib.row([uiLib.link_button("open-icon", "Open in browser")]),
                  ]),
                );
                done38 = true;
              }
            }
          }
        } else if (value42 == null) {
          uiLib.toast(`${role.name} has no icon`);
          done38 = true;
        }
      } else if (value39 === "members") {
        this.$members(server, h.clone(role));
        done38 = true;
      } else if (true && (() => h.starts_with(action, "open."))()) {
        {
          let value45;
          let reason;
          if (
            ((value45 = uiLib.open_profile(action.slice(h.len("open."), undefined), server)),
            h.has(value45, "denied") || h.has(value45, "error")) &&
            ((reason = value45.error?.message ?? value45.denied?.reason), true)
          ) {
            uiLib.toast(`Couldn't open the profile: ${reason}`);
          }
        }
        done38 = true;
      } else {
        done38 = false;
      }
    }
    if (!done38) {
      this.$details(server, role);
    }
  }
  $holders(server, role) {
    try {
      if (!h.equal(this.$selected_server(), server)) {
        return h.error("Open one of this server's channels to see who has it.");
      }

      let members46;
      {
        const value47 = this.host.ask("people.members", {}, "members");
        if (value47 != null && h.has(value47, "ok") && Array.isArray(value47.ok)) {
          let members = value47.ok;
          members46 = members;
        } else {
          return h.error("The member list isn't open.");
        }
      }
      let everyone = h.equal(role.id, server);
      let names = h.collect(
        h.filter_map(
          h.filter(
            h.iter(members46),
            (member) =>
              everyone ||
              h.is_some_and(h.as_array(member?.["roles"]), (roles) =>
                h.any(h.iter(roles), (id) => h.equal(h.map(h.as_str(id), rolesLib.bare), h.as_str(role.id))),
              ),
          ),
          (member) => {
            try {
              let name = h.requireValue(h.as_str(member?.["name"]));
              let avatar =
                h.filter(h.as_str(member?.["avatar"]), (avatar) => h.starts_with(avatar, "https://")) ?? "";
              let id = h.map(h.as_str(member?.["id"]), rolesLib.bare) ?? "";
              return [id, name, avatar];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
      let count = h.len(names);
      return [names, count];
    } catch (error) {
      return h.propagate(error);
    }
  }
  $details(server, role) {
    let picture_cell = undefined;
    {
      let value48;
      let icon;
      if (((value48 = role.icon), value48 != null) && ((icon = value48), true)) {
        let picture = uiLib.image(icon_address(icon, "png", "64"), `${role.name}'s icon`);
        picture["width"] = 32;
        picture["height"] = 32;
        picture_cell = picture;
      }
    }
    let rows = [uiLib.row([uiLib.title(role.name)])];
    let context = [];
    {
      let name = h.get(this.names, server);
      if (name != null) {
        context = h.append(context, `In ${name}`);
      }
    }
    if (!h.equal(role.id, server)) {
      context = h.append(context, `Position ${role.position}`);
    }

    if (role.mentionable) {
      context = h.append(context, "Mentionable");
    }

    if (role.managed) {
      context = h.append(context, "Managed by a bot or an integration");
    }

    if (!h.is_empty(context)) {
      rows = h.append(
        rows,
        uiLib.row(
          h.chain(h.optional(h.take(picture_cell, (v) => (picture_cell = undefined))), [
            uiLib.muted(context.join(" \u{b7} ")),
          ]),
        ),
      );
    }

    {
      let picture = picture_cell;
      if (picture != null) {
        rows = h.append(rows, uiLib.row([picture]));
      }
    }
    rows = h.append(
      rows,
      uiLib.row([
        (() => {
          const value51 = role.colour;
          if (value51 != null) {
            let colour = value51;
            return uiLib.setting_with("Colour", "", [
              uiLib.swatch(rolesLib.hex(colour), rolesLib.hex(colour)),
              uiLib.small(uiLib.secondary("copy-colour", "Copy")),
            ]);
          } else if (value51 == null) {
            return uiLib.setting("Colour", "", uiLib.badge("No colour", "muted"));
          }
        })(),
      ]),
    );
    if (role.icon != null) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Icon", "", [
            uiLib.small(uiLib.secondary("view-icon", "View icon")),
            uiLib.small(uiLib.secondary("copy-icon", "Copy address")),
          ]),
        ]),
      );
    }

    let granted = rolesLib.permission_names(rolesLib.Role.prototype.$bits.call(role));
    rows = h.extended(
      rows,
      uiLib.group("Permissions", [
        uiLib.row([
          (() => {
            if (h.equal(role.id, server) && h.is_empty(granted)) {
              return uiLib.muted("Discord doesn't tell Yapfast what @everyone may do here.");
            } else {
              if (h.is_empty(granted)) {
                return uiLib.muted("None of its own: it grants nothing beyond @everyone.");
              } else {
                return uiLib.text(granted.join(", "));
              }
            }
          })(),
        ]),
      ]),
    );
    let buttons = [
      uiLib.small(uiLib.secondary("copy-id", "Copy ID")),
      uiLib.small(uiLib.secondary("copy-mention", "Copy mention")),
    ];
    if (
      !h.equal(role.id, server) &&
      !h.equal(
        h.and_then(h.get(this.permissions, server), (bits) => may_manage_roles(bits)),
        false,
      )
    ) {
      buttons = h.append(
        buttons,
        uiLib.tip(uiLib.primary("edit", "Edit role"), "Opens it in the server's settings"),
      );
    }

    rows = h.append(rows, uiLib.end_buttons(buttons));
    this.shown = [server, role];
    uiLib.dialog(uiLib.tree(rows));
  }
  $members(server, role) {
    let rows = [];
    {
      const value52 = this.$holders(server, role);
      if (!h.failed(value52)) {
        let people = value52[0];
        let count = value52[1];

        rows = h.append(rows, uiLib.row([uiLib.title(`${role.name}: ${count}`)]));
        if (h.is_empty(people)) {
          rows = h.append(rows, uiLib.row([uiLib.muted("Nobody the member list holds has it.")]));
        }

        for (const item53 of h.items(h.iter(people).take(NAMES_SHOWN))) {
          let id = item53[0];
          let name = item53[1];
          let avatar = item53[2];
          rows = h.append(rows, uiLib.row([uiLib.list_choice(`open.${id}`, avatar, name, "", true, false)]));
        }
        if (count > NAMES_SHOWN) {
          rows = h.append(rows, uiLib.row([uiLib.muted(`And ${count - NAMES_SHOWN} more`)]));
        }

        rows = h.append(
          rows,
          uiLib.row([
            uiLib.muted(
              "In a large server Discord sends the member list a part at a time, so people it hasn't sent (often those offline) aren't counted.",
            ),
          ]),
        );
      } else if (h.failed(value52)) {
        let why = value52.failure;

        rows = h.append(rows, uiLib.row([uiLib.title(role.name)]));
        rows = h.append(rows, uiLib.row([uiLib.muted(why)]));
      }
    }
    this.shown = [server, role];
    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item54 of h.items(answers.replies)) {
      let tag = item54[0];
      let answer = item54[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    const value55 = input;
    if (value55?.kind === "menu") {
      let action = value55.action;
      let target = value55.target;
      this.$start(action, target);
    } else if (
      value55?.kind === "widget" &&
      (() => {
        let slot = value55.slot;
        let id = value55.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value55.slot;
      let id = value55.id;

      let value56;
      let server;
      let role;
      if (
        ((value56 = h.clone(this.shown)), value56 != null) &&
        ((server = value56[0]), true) &&
        ((role = value56[1]), true)
      ) {
        this.$act(id, server, role);
      }
    } else if (
      value55?.kind === "dismissed" &&
      (() => {
        let slot = value55.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value55.slot;
      this.shown = undefined;
    } else {
    }
  }
}
const plugin = new RoleContext();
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
