import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { Role, bare, hex, permissionNames, rolesOf } from "./roles";
import { role_mention, role_target } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const FRESH_MS = 60_000;
export const NAMES_SHOWN = 40;
export const ADMINISTRATOR = 1 << 3;
export const MANAGE_ROLES = 1 << 28;

/** Whether a server's permission bits (a decimal string) let the account edit roles; none when they're missing, which doesn't mean it may not. */
export function mayManageRoles(permissions: string) {
  try {
    const bits = h.requireValue(h.ok(h.parse(permissions.trim())));
    return (bits & (ADMINISTRATOR | MANAGE_ROLES)) !== 0;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A colour in the format the person chose. */
export function colourText(colour: number, format: string) {
  const entry = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255] as const;
  const r = entry[0];
  const g = entry[1];
  const b = entry[2];
  if (format === "bare") return `${h.format(colour & 0xff_ffff, "06x")}`;
  if (format === "rgb") return `rgb(${r}, ${g}, ${b})`;
  if (format === "number") return h.to_string(colour & 0xff_ffff);
  return hex(colour);
}

/** A role icon's address in the format and size chosen: the CDN takes the extension and `size` as asked. */
export function iconAddress(icon: string, format: string, size: string) {
  const base = h.split(icon, ["?", "#"]).next() ?? icon;
  let nextStem;
  const rsplitOnceResult = h.rsplit_once(base, ".");
  if (
    rsplitOnceResult != null &&
    (() => {
      const [, kind] = rsplitOnceResult;
      return !h.contains(kind, "/");
    })()
  ) {
    const [stem] = rsplitOnceResult;
    nextStem = stem;
  } else {
    nextStem = base;
  }
  const nextFormat = format === "webp" || format === "jpg" ? format : "png";
  const nextSize = h.parse(size);
  if (!h.failed(nextSize) && (nextSize ?? 0) > 0) {
    return `${nextStem}.${nextFormat}?size=${nextSize}`;
  } else {
    return `${nextStem}.${nextFormat}`;
  }
}

export class Search {
  role = "";
  action = "";
  queue: string[] = [];
  tried: string[] = [];
  listed = false;

  /** The menu named the role's server: no other is looked in. */
  named = false;

  /** The server whose roles are being read now. */
  waiting: string | undefined = undefined;
}

export class RoleContext {
  host = new Host();

  /** Each server's roles, and when they were read. */
  roles: Record<string, [number, Role[]]> = Object.create(null);
  names: Record<string, string> = Object.create(null);

  /** What the account may do in each server, as `servers.details` said. */
  permissions: Record<string, string> = Object.create(null);
  search: Search | undefined = undefined;

  /** The role the open details dialog shows, and its server. */
  shown: [string, Role] | undefined = undefined;

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** The open conversation's server, when it is in one. */
  selectedServer() {
    try {
      const requireValueResult = h.requireValue(this.host.ask("rooms.selected", {}, "selected"));
      if (h.has(requireValueResult, "ok")) {
        const room = requireValueResult.ok;
        return h.map(
          h.filter(h.as_str(h.get(room, "server")), (server) => !h.is_empty(server)),
          (server) => bare(server),
        );
      } else {
        return;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  fresh(server: string) {
    const now = appNowMs();
    return h.map(
      h.filter(h.get(this.roles, server), (item) => {
        const at = item[0];
        return h.saturating_sub(now, at) < FRESH_MS || now === 0;
      }),
      (item) => item[1],
    );
  }

  start(action: string, target: string) {
    const roleTargetResult = role_target(target);
    const [named, role] = roleTargetResult;
    const nextRole = bare(role);
    if (action === "edit") {
      const mapResult = h.map(named, (server) => bare(server));
      if (mapResult != null) {
        const server = mapResult;
        this.edit(server, nextRole);
      } else {
        uiLib.toast("Open the role from a server's profile to edit it");
      }
      return;
    }
    const search = Object.assign(new Search(), {
      role: nextRole,
      action,
    });
    if (named != null) {
      h.push_back(search.queue, bare(named));
      search.named = true;
      search.listed = true;
    } else {
      const server = this.selectedServer();
      if (server != null) {
        h.push_back(search.queue, server);
      }
    }
    this.search = search;
    this.advance();
  }

  /** The role in its server's settings, unless the account is known not to manage roles there. */
  edit(server: string, role: string) {
    if (h.and_then(h.get(this.permissions, server), (bits) => mayManageRoles(bits)) === false) {
      uiLib.toast("Couldn't open the role: editing it needs Manage Roles in that server");
      return;
    }
    const openRoleSettingsResult = uiLib.open_role_settings(server, role);
    if (h.has(openRoleSettingsResult, "denied")) {
      const reason = h.reason(openRoleSettingsResult);
      uiLib.toast(`Couldn't open the role's settings: ${reason}`);
    } else if (h.has(openRoleSettingsResult, "error")) {
      const message = h.reason(openRoleSettingsResult);
      uiLib.toast(`Couldn't open the role's settings: ${message}`);
    }
  }

  /** Looks in the next server, until the role is found or none is left. */
  advance() {
    while (true) {
      const nextSearch = this.search;
      if (nextSearch == null) return;
      if (nextSearch.waiting != null) return;
      const roleId = nextSearch.role;
      const server = h.pop_front(nextSearch.queue);
      if (server != null) {
        if (!h.insert(nextSearch.tried, h.clone(server))) continue;
        const found = h.equal(roleId, server)
          ? Role.everyone(server)
          : h.map(this.fresh(server), (roles) =>
              h.clone(h.find(h.iter(roles), (role) => h.equal(role.id, roleId))),
            );
        if (found != null) {
          const action =
            h.map(
              h.take(this.search, (v) => (this.search = undefined)),
              (search23) => search23.action,
            ) ?? "";
          this.act(action, server, found);
          return;
        } else if (this.fresh(server) != null) {
          continue;
        } else if (found == null) {
          const search25 = this.search;
          if (search25 != null) {
            search25.waiting = h.clone(server);
          }
          this.ask(
            "servers.details",
            {
              server,
            },
            `details:${server}`,
          );
          return;
        }
      }
      if (!nextSearch.listed) {
        nextSearch.listed = true;
        nextSearch.waiting = "";
        this.ask("servers.list", {}, "list");
        return;
      }
      const named = nextSearch.named;
      this.search = undefined;
      uiLib.toast(
        named
          ? "Couldn't find the role: it isn't in its server any more"
          : "Couldn't find the role: it isn't in any server Yapfast holds",
      );
      return;
    }
  }

  handleReply(tag: string, answer: Answer) {
    {
      const server = h.strip_prefix(tag, "details:");
      if (server != null) {
        let roles;
        if (h.has(answer, "ok")) {
          const details = answer.ok;
          const filterResult = h.filter(h.as_str(h.get(details, "permissions")), (bits) => !h.is_empty(bits));
          if (filterResult != null) {
            const bits = filterResult;
            h.insert(this.permissions, server, bits);
          }
          roles = rolesOf(details);
        } else {
          roles = [];
        }
        h.insert(this.roles, server, [appNowMs(), roles]);
        const nextSearch = this.search;
        if (nextSearch != null) {
          if (h.equal(nextSearch.waiting, server)) {
            nextSearch.waiting = undefined;
            h.remove(nextSearch.tried, server);
            h.push_front(nextSearch.queue, server);
            this.advance();
          }
        }
        return;
      }
    }
    if (tag === "list") {
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const servers = answer.ok;
        for (const item of h.items(servers)) {
          const server = item;
          const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
          if (entry[0] != null && entry[1] != null) {
            const [id, name] = entry;
            h.insert(this.names, bare(id), name);
          }
        }
        const value34 = this.search;
        if (value34 != null) {
          const search = value34;
          for (const item of h.items(
            h.filter_map(h.iter(servers), (server) => h.as_str(h.get(server, "id"))),
          )) {
            const server = item;
            h.push_back(search.queue, bare(server));
          }
        }
      }
      const nextSearch = this.search;
      if (nextSearch != null) {
        nextSearch.waiting = undefined;
      }
      this.advance();
    }
  }

  copy(text: string, what: string) {
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    if (askResult != null && h.has(askResult, "denied")) return false;
    if (askResult != null && h.has(askResult, "error")) {
      const message = h.reason(askResult);
      uiLib.toast(`Couldn't copy: ${message}`);
      return true;
    } else {
      if (this.host.boolean("toast")) {
        uiLib.toast(`Copied ${what}: ${text}`);
      }
      return true;
    }
  }

  act(action: string, server: string, role: Role) {
    let done;
    if (action === "copy-colour") {
      const nextColour = role.colour;
      if (nextColour != null) {
        done = this.copy(colourText(nextColour, this.host.string("colour_format")), `${role.name}'s colour`);
      } else {
        uiLib.toast(`${role.name} has no colour`);
        done = true;
      }
    } else if (action === "copy-id") {
      done = this.copy(role.id, `${role.name}'s ID`);
    } else if (action === "copy-mention") {
      const mention = h.equal(role.id, server)
        ? "@everyone"
        : h.otherwise(role_mention(role.id), () => `<@&${role.id}>`);
      done = this.copy(mention, `${role.name}'s mention`);
    } else if (action === "edit") {
      this.edit(server, role.id);
      done = true;
    } else if (action === "view-icon" || action === "copy-icon" || action === "open-icon") {
      const nextIcon = role.icon;
      if (nextIcon != null) {
        const address = iconAddress(nextIcon, this.host.string("icon_format"), this.host.string("icon_size"));
        if (action === "copy-icon") {
          done = this.copy(address, `${role.name}'s icon address`);
        } else if (action === "open-icon") {
          done = !(() => {
            const askResult = this.host.ask(
              "open.url",
              {
                url: address,
              },
              "open",
            );
            return askResult != null && h.has(askResult, "denied");
          })();
        } else {
          const picture = uiLib.image(
            iconAddress(nextIcon, this.host.string("icon_format"), "128"),
            `${role.name}'s icon`,
          );
          picture.width = 128;
          picture.height = 128;
          this.shown = [server, h.clone(role)];
          uiLib.dialog(
            uiLib.tree([
              uiLib.row([picture]),
              uiLib.row([uiLib.link_button("open-icon", "Open in browser")]),
            ]),
          );
          done = true;
        }
      } else {
        uiLib.toast(`${role.name} has no icon`);
        done = true;
      }
    } else if (action === "members") {
      this.members(server, h.clone(role));
      done = true;
    } else if (action.startsWith("open.")) {
      const openProfileResult = uiLib.open_profile(action.slice("open.".length, undefined), server);
      if (h.has(openProfileResult, "denied") || h.has(openProfileResult, "error")) {
        const reason = h.reason(openProfileResult);
        uiLib.toast(`Couldn't open the profile: ${reason}`);
      }
      done = true;
    } else {
      done = false;
    }
    if (!done) {
      this.details(server, role);
    }
  }

  /** Who in the open member list has the role, when that list is this server's: `(name and avatar of each, how many)`, or why it can't say. */
  holders(server: string, role: Role) {
    try {
      if (!h.equal(this.selectedServer(), server))
        return h.error("Open one of this server's channels to see who has it.");
      let nextMembers;
      const askResult = this.host.ask("people.members", {}, "members");
      if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
        const members = askResult.ok;
        nextMembers = members;
      } else {
        return h.error("The member list isn't open.");
      }
      const everyone = h.equal(role.id, server);
      const names = h.collect(
        h.filter_map(
          h.filter(
            h.iter(nextMembers),
            (member) =>
              everyone ||
              h.is_some_and(h.as_array(h.get(member, "roles")), (roles) =>
                roles.some((id) => h.equal(h.map(h.as_str(id), bare), h.as_str(role.id))),
              ),
          ),
          (member) => {
            try {
              const name = h.requireValue(h.as_str(h.get(member, "name")));
              const avatar =
                h.filter(h.as_str(h.get(member, "avatar")), (avatar) => h.starts_with(avatar, "https://")) ??
                "";
              const id = h.map(h.as_str(h.get(member, "id")), bare) ?? "";
              return [id, name, avatar];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
      const count = names.length;
      return [names, count];
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The role's dialog, as Yapfast's own: its name, one line of context, its colour and icon as rows with their actions, its permissions and holders under captions, and the buttons at the end. */
  details(server: string, role: Role) {
    let pictureCell = undefined;
    const nextIcon = role.icon;
    if (nextIcon != null) {
      const picture = uiLib.image(iconAddress(nextIcon, "png", "64"), `${role.name}'s icon`);
      picture.width = 32;
      picture.height = 32;
      pictureCell = picture;
    }
    let rows = [uiLib.row([uiLib.title(role.name)])];
    let context = [];
    {
      const name = h.get(this.names, server);
      if (name != null) {
        context.push(`In ${name}`);
      }
    }
    if (!h.equal(role.id, server)) {
      context.push(`Position ${role.position}`);
    }
    if (role.mentionable) {
      context.push("Mentionable");
    }
    if (role.managed) {
      context.push("Managed by a bot or an integration");
    }
    if (context.length !== 0) {
      rows.push(
        uiLib.row(
          h.chain(h.optional(h.take(pictureCell, (v) => (pictureCell = undefined))), [
            uiLib.muted(context.join(" \u{b7} ")),
          ]),
        ),
      );
    }
    {
      const picture = pictureCell;
      if (picture != null) {
        rows.push(uiLib.row([picture]));
      }
    }
    rows = h.append(
      rows,
      uiLib.row([
        (() => {
          const nextColour = role.colour;
          if (nextColour != null) {
            return uiLib.setting_with("Colour", "", [
              uiLib.swatch(hex(nextColour), hex(nextColour)),
              uiLib.small(uiLib.secondary("copy-colour", "Copy")),
            ]);
          } else return uiLib.setting("Colour", "", uiLib.badge("No colour", "muted"));
        })(),
      ]),
    );
    if (role.icon != null) {
      rows.push(
        uiLib.row([
          uiLib.setting_with("Icon", "", [
            uiLib.small(uiLib.secondary("view-icon", "View icon")),
            uiLib.small(uiLib.secondary("copy-icon", "Copy address")),
          ]),
        ]),
      );
    }
    const granted = permissionNames(Role.prototype.bits.call(role));
    rows = h.extended(
      rows,
      uiLib.group("Permissions", [
        uiLib.row([
          (() => {
            if (h.equal(role.id, server) && granted.length === 0)
              return uiLib.muted("Discord doesn't tell Yapfast what @everyone may do here.");
            if (granted.length === 0)
              return uiLib.muted("None of its own: it grants nothing beyond @everyone.");
            return uiLib.text(granted.join(", "));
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
      h.and_then(h.get(this.permissions, server), (bits) => mayManageRoles(bits)) !== false
    ) {
      buttons = h.append(
        buttons,
        uiLib.tip(uiLib.primary("edit", "Edit role"), "Opens it in the server's settings"),
      );
    }
    rows.push(uiLib.end_buttons(buttons));
    this.shown = [server, role];
    uiLib.dialog(uiLib.tree(rows));
  }

  /** View role members: Discord's role member popout, as a dialog: the role's name and count, then who has it, each with their avatar, a click opening their profile. */
  members(server: string, role: Role) {
    let rows = [];
    const holdersResult = this.holders(server, role);
    if (!h.failed(holdersResult)) {
      const [people, count] = holdersResult;
      rows.push(uiLib.row([uiLib.title(`${role.name}: ${count}`)]));
      if (h.is_empty(people)) {
        rows.push(uiLib.row([uiLib.muted("Nobody the member list holds has it.")]));
      }
      for (const item of h.items(h.iter(people).take(NAMES_SHOWN))) {
        const id = item[0];
        const name = item[1];
        const avatar = item[2];
        rows.push(uiLib.row([uiLib.list_choice(`open.${id}`, avatar, name, "", true, false)]));
      }
      if (count > NAMES_SHOWN) {
        rows.push(uiLib.row([uiLib.muted(`And ${count - NAMES_SHOWN} more`)]));
      }
      rows.push(
        uiLib.row([
          uiLib.muted(
            "In a large server Discord sends the member list a part at a time, so people it hasn't sent (often those offline) aren't counted.",
          ),
        ]),
      );
    } else if (h.failed(holdersResult)) {
      const why = holdersResult.failure;
      rows.push(uiLib.row([uiLib.title(role.name)]));
      rows.push(uiLib.row([uiLib.muted(why)]));
    }
    this.shown = [server, role];
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.start(action, target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const cloneResult = h.clone(this.shown);
      if (cloneResult != null) {
        const [server, role] = cloneResult;
        this.act(id, server, role);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.shown = undefined;
    }
  }
}

const plugin = new RoleContext();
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
