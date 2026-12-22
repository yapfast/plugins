import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asArray,
  asString,
  equal,
  failure,
  isFailure,
  getField,
  hasField,
  parseInteger,
  answerReason,
  stripPrefix,
  addUnique,
  removeValue,
} from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { Role, bare, hex, permissionNames, rolesOf } from "./roles";
import { roleMention, roleTarget } from "../../kit/text";
import * as ui from "../../kit/ui";
export const FRESH_MS = 60_000;
export const NAMES_SHOWN = 40;
export const ADMINISTRATOR = 1 << 3;
export const MANAGE_ROLES = 1 << 28;

/** Whether a server's permission bits (a decimal string) let the account edit roles; none when they're missing, which doesn't mean it may not. */
export function mayManageRoles(permissions: string) {
  const bits = parseInteger(permissions.trim());
  if (bits == null) return;
  return (bits & (ADMINISTRATOR | MANAGE_ROLES)) !== 0;
}

/** A colour in the format the person chose. */
export function colourText(colour: number, format: string) {
  const [r, g, b] = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255] as const;
  if (format === "bare") return `${(colour & 0xff_ffff).toString(16).padStart(6, "0")}`;
  if (format === "rgb") return `rgb(${r}, ${g}, ${b})`;
  if (format === "number") return String(colour & 0xff_ffff);
  return hex(colour);
}

/** A role icon's address in the format and size chosen: the CDN takes the extension and `size` as asked. */
export function iconAddress(icon: string, format: string, size: string) {
  const base = icon.split(/[?#]/, 1)[0];
  const nextStem = base.replace(/\.[^./]*$/, "");
  const nextFormat = format === "webp" || format === "jpg" ? format : "png";
  const nextSize = parseInteger(size);
  if (!isFailure(nextSize) && (nextSize ?? 0) > 0) {
    return `${nextStem}.${nextFormat}?size=${nextSize}`;
  } else {
    return `${nextStem}.${nextFormat}`;
  }
}
export type Search = {
  role: string;
  action: string;
  queue: string[];
  tried: string[];
  listed: boolean /** The menu named the role's server: no other is looked in. */;
  named: boolean /** The server whose roles are being read now. */;
  waiting: string | undefined;
};
const host = new Host();
/** Each server's roles, and when they were read. */
const currentRoles: Record<string, [number, Role[]]> = Object.create(null);
const currentNames: Record<string, string> = Object.create(null);
/** What the account may do in each server, as `servers.details` said. */
const currentPermissions: Record<string, string> = Object.create(null);
let currentSearch: Search | undefined;
/** The role the open details dialog shows, and its server. */
let shown: [string, Role] | undefined;
function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
/** The open conversation's server, when it is in one. */
function selectedServer() {
  const reply = host.ask("rooms.selected", {}, "selected");
  if (reply == null) return;
  if (hasField(reply, "ok")) {
    const room = reply.ok;
    const matchedValue = asString(getField(room, "server")) || undefined;
    return matchedValue == null ? undefined : bare(matchedValue);
  } else {
    return;
  }
}
function fresh(server: string) {
  const cached = currentRoles[server];
  if (!cached) return;
  const [at, roles] = cached;
  const now = appNowMs();
  if (!now || now - at < FRESH_MS) return roles;
}
function start(action: string, target: string) {
  const [named, role] = roleTarget(target);
  const nextRole = bare(role);
  if (action === "edit") {
    const mapped = named == null ? undefined : bare(named);
    if (mapped != null) {
      edit(mapped, nextRole);
    } else {
      ui.toast("Open the role from a server's profile to edit it");
    }
    return;
  }
  const search: Search = {
    queue: [],
    tried: [],
    listed: false,
    named: false,
    waiting: undefined,
    role: nextRole,
    action,
  };
  if (named != null) {
    search.queue.push(bare(named));
    search.named = true;
    search.listed = true;
  } else {
    const server = selectedServer();
    if (server != null) {
      search.queue.push(server);
    }
  }
  currentSearch = search;
  advance();
}
/** The role in its server's settings, unless the account is known not to manage roles there. */
function edit(server: string, role: string) {
  if (
    (currentPermissions[server] == null ? undefined : mayManageRoles(currentPermissions[server])) === false
  ) {
    ui.toast("Couldn't open the role: editing it needs Manage Roles in that server");
    return;
  }
  const opened = ui.openRoleSettings(server, role);
  if (hasField(opened, "denied")) {
    const reason = answerReason(opened);
    ui.toast(`Couldn't open the role's settings: ${reason}`);
  } else if (hasField(opened, "error")) {
    const message = answerReason(opened);
    ui.toast(`Couldn't open the role's settings: ${message}`);
  }
}
/** Looks in the next server, until the role is found or none is left. */
function advance() {
  while (true) {
    const nextSearch = currentSearch;
    if (nextSearch == null) return;
    if (nextSearch.waiting != null) return;
    const roleId = nextSearch.role;
    const server = nextSearch.queue.shift();
    if (server != null) {
      if (!addUnique(nextSearch.tried, server)) continue;
      const found =
        roleId === server ? Role.everyone(server) : fresh(server)?.find((role) => role.id === roleId);
      if (found != null) {
        const action = currentSearch?.action ?? "";
        currentSearch = undefined;
        act(action, server, found);
        return;
      } else if (fresh(server) != null) {
        continue;
      } else if (found == null) {
        const pendingSearch = currentSearch;
        if (pendingSearch != null) {
          pendingSearch.waiting = server;
        }
        ask(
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
      ask("servers.list", {}, "list");
      return;
    }
    const named = nextSearch.named;
    currentSearch = undefined;
    ui.toast(
      named
        ? "Couldn't find the role: it isn't in its server any more"
        : "Couldn't find the role: it isn't in any server Yapfast holds",
    );
    return;
  }
}
function handleReply(tag: string, answer: Answer) {
  {
    const server = stripPrefix(tag, "details:");
    if (server != null) {
      let roles;
      if (answer !== "unsupported" && "ok" in answer) {
        const details = answer.ok;
        const match = asString(getField(details, "permissions")) || undefined;
        if (match != null) {
          currentPermissions[server] = match;
        }
        roles = rolesOf(details);
      } else {
        roles = [];
      }
      currentRoles[server] = [appNowMs(), roles];
      const nextSearch = currentSearch;
      if (nextSearch != null) {
        if (nextSearch.waiting === server) {
          nextSearch.waiting = undefined;
          removeValue(nextSearch.tried, server);
          nextSearch.queue.unshift(server);
          advance();
        }
      }
      return;
    }
  }
  if (tag === "list") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const servers = answer.ok;
      for (const server of servers) {
        if (!server || typeof server !== "object" || Array.isArray(server)) continue;
        const entry = [asString(server?.id), asString(server?.name)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, name] = entry;
          currentNames[bare(id)] = name;
        }
      }
      const pendingRole = currentSearch;
      if (pendingRole != null) {
        for (const server of servers
          .map((server) => asString(getField(server, "id")))
          .filter((value) => value != null)) {
          pendingRole.queue.push(bare(server));
        }
      }
    }
    const nextSearch = currentSearch;
    if (nextSearch != null) {
      nextSearch.waiting = undefined;
    }
    advance();
  }
}
function copy(text: string, what: string) {
  const reply = host.ask(
    "clipboard.write",
    {
      text,
    },
    "copy",
  );
  if (reply != null && hasField(reply, "denied")) return false;
  if (reply != null && hasField(reply, "error")) {
    const message = answerReason(reply);
    ui.toast(`Couldn't copy: ${message}`);
    return true;
  } else {
    if (host.boolean("toast")) {
      ui.toast(`Copied ${what}: ${text}`);
    }
    return true;
  }
}
function act(action: string, server: string, role: Role) {
  let done;
  if (action === "copy-colour") {
    const nextColour = role.colour;
    if (nextColour != null) {
      done = copy(colourText(nextColour, host.string("colour_format")), `${role.name}'s colour`);
    } else {
      ui.toast(`${role.name} has no colour`);
      done = true;
    }
  } else if (action === "copy-id") {
    done = copy(role.id, `${role.name}'s ID`);
  } else if (action === "copy-mention") {
    const mention = role.id === server ? "@everyone" : (roleMention(role.id) ?? `<@&${role.id}>`);
    done = copy(mention, `${role.name}'s mention`);
  } else if (action === "edit") {
    edit(server, role.id);
    done = true;
  } else if (action === "view-icon" || action === "copy-icon" || action === "open-icon") {
    const nextIcon = role.icon;
    if (nextIcon != null) {
      const address = iconAddress(nextIcon, host.string("icon_format"), host.string("icon_size"));
      if (action === "copy-icon") {
        done = copy(address, `${role.name}'s icon address`);
      } else if (action === "open-icon") {
        const reply = host.ask(
          "open.url",
          {
            url: address,
          },
          "open",
        );
        done = reply == null || reply === "unsupported" || !("denied" in reply);
      } else {
        const picture = ui.image(
          iconAddress(nextIcon, host.string("icon_format"), "128"),
          `${role.name}'s icon`,
        );
        picture.width = 128;
        picture.height = 128;
        shown = [server, role];
        ui.dialog(ui.tree([ui.row([picture]), ui.row([ui.linkButton("open-icon", "Open in browser")])]));
        done = true;
      }
    } else {
      ui.toast(`${role.name} has no icon`);
      done = true;
    }
  } else if (action === "members") {
    showMembers(server, role);
    done = true;
  } else if (action.startsWith("open.")) {
    const opened = ui.openProfile(action.slice("open.".length), server);
    if (hasField(opened, "denied") || hasField(opened, "error")) {
      const reason = answerReason(opened);
      ui.toast(`Couldn't open the profile: ${reason}`);
    }
    done = true;
  } else {
    done = false;
  }
  if (!done) {
    showDetails(server, role);
  }
}
/** Who in the open member list has the role, when that list is this server's: `(name and avatar of each, how many)`, or why it can't say. */
function holders(server: string, role: Role) {
  if (selectedServer() !== server) return failure("Open one of this server's channels to see who has it.");
  let nextMembers;
  const reply = host.ask("people.members", {}, "members");
  if (reply != null && hasField(reply, "ok") && Array.isArray(reply.ok)) {
    const members = reply.ok;
    nextMembers = members;
  } else {
    return failure("The member list isn't open.");
  }
  const everyone = role.id === server;
  const names = nextMembers
    .filter(
      (member) =>
        everyone ||
        asArray(getField(member, "roles"))?.some((id) => {
          const matchedValue2 = asString(id);
          return equal(matchedValue2 == null ? undefined : bare(matchedValue2), role.id);
        }),
    )
    .map((member) => {
      const name = asString(getField(member, "name"));
      if (name == null) return;
      const matchedAvatar = asString(getField(member, "avatar"));
      const avatar =
        (matchedAvatar != null && matchedAvatar.startsWith("https://") ? matchedAvatar : undefined) ?? "";
      const rawId = asString(getField(member, "id"));
      const id = (rawId == null ? undefined : bare(rawId)) ?? "";
      return [id, name, avatar];
    })
    .filter((value) => value != null);
  const count = names.length;
  return [names, count] as const;
}
/** The role's dialog, as Yapfast's own: its name, one line of context, its colour and icon as rows with their actions, its permissions and holders under captions, and the buttons at the end. */
function showDetails(server: string, role: Role) {
  let pictureCell = undefined;
  const nextIcon = role.icon;
  if (nextIcon != null) {
    const picture = ui.image(iconAddress(nextIcon, "png", "64"), `${role.name}'s icon`);
    picture.width = 32;
    picture.height = 32;
    pictureCell = picture;
  }
  const rows = [ui.row([ui.title(role.name)])];
  const context = [];
  {
    const name = currentNames[server];
    if (name != null) {
      context.push(`In ${name}`);
    }
  }
  if (role.id !== server) {
    context.push(`Position ${role.position}`);
  }
  if (role.mentionable) {
    context.push("Mentionable");
  }
  if (role.managed) {
    context.push("Managed by a bot or an integration");
  }
  if (context.length !== 0) {
    const label = ui.muted(context.join(" · "));
    rows.push(ui.row(pictureCell ? [pictureCell, label] : [label]));
    pictureCell = undefined;
  }
  {
    const picture = pictureCell;
    if (picture != null) {
      rows.push(ui.row([picture]));
    }
  }
  const colour = role.colour == null ? undefined : hex(role.colour);
  const colourRow = colour
    ? ui.settingWith("Colour", "", [ui.swatch(colour, colour), ui.small(ui.secondary("copy-colour", "Copy"))])
    : ui.setting("Colour", "", ui.badge("No colour", "muted"));
  rows.push(ui.row([colourRow]));
  if (role.icon != null) {
    rows.push(
      ui.row([
        ui.settingWith("Icon", "", [
          ui.small(ui.secondary("view-icon", "View icon")),
          ui.small(ui.secondary("copy-icon", "Copy address")),
        ]),
      ]),
    );
  }
  const granted = permissionNames(parseInteger(role.permissions.trim()) ?? 0);
  const permissions = granted.length
    ? ui.text(granted.join(", "))
    : ui.muted(
        role.id === server
          ? "Discord doesn't tell Yapfast what @everyone may do here."
          : "None of its own: it grants nothing beyond @everyone.",
      );
  rows.push(...ui.group("Permissions", [ui.row([permissions])]));
  const buttons = [
    ui.small(ui.secondary("copy-id", "Copy ID")),
    ui.small(ui.secondary("copy-mention", "Copy mention")),
  ];
  if (
    role.id !== server &&
    (currentPermissions[server] == null ? undefined : mayManageRoles(currentPermissions[server])) !== false
  ) {
    buttons.push(ui.tip(ui.primary("edit", "Edit role"), "Opens it in the server's settings"));
  }
  rows.push(ui.endButtons(buttons));
  shown = [server, role];
  ui.dialog(ui.tree(rows));
}
/** View role members: Discord's role member popout, as a dialog: the role's name and count, then who has it, each with their avatar, a click opening their profile. */
function showMembers(server: string, role: Role) {
  const rows = [];
  const members = holders(server, role);
  if (!isFailure(members)) {
    const [people, count] = members;
    rows.push(ui.row([ui.title(`${role.name}: ${count}`)]));
    if (!people?.length) {
      rows.push(ui.row([ui.muted("Nobody the member list holds has it.")]));
    }
    for (const [id, name, avatar] of people.slice(0, NAMES_SHOWN)) {
      rows.push(ui.row([ui.listChoice(`open.${id}`, avatar, name, "", true, false)]));
    }
    if (count > NAMES_SHOWN) {
      rows.push(ui.row([ui.muted(`And ${count - NAMES_SHOWN} more`)]));
    }
    rows.push(
      ui.row([
        ui.muted(
          "In a large server Discord sends the member list a part at a time, so people it hasn't sent (often those offline) aren't counted.",
        ),
      ]),
    );
  } else if (isFailure(members)) {
    const why = members.failure;
    rows.push(ui.row([ui.title(role.name)]));
    rows.push(ui.row([ui.muted(why)]));
  }
  shown = [server, role];
  ui.dialog(ui.tree(rows));
}
function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
register({
  activate() {
    host.load(manifest);
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      start(action, target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const selected = shown;
      if (selected != null) {
        const [server, role] = selected;
        act(id, server, role);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      shown = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
