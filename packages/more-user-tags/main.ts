import { register, type Batch, type Message, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  bitAnd,
  clone,
  entry as kitEntry,
  equal as deepEqual,
  get as getField,
  hydrate,
  insert,
  map_or as mapOr,
  object as isRecord,
  parse as parseInteger,
  remove,
  retain,
  to_owned as toOwned,
} from "../../kit/helpers";
import { Host, getStored, putStored, removeStored } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  redecorate,
  redecorate_members,
  tone_or,
} from "../../kit/index";
import { Labels as PeopleLabels, Person, Picker as PeoplePicker } from "../../kit/people";
import { Labels as RolesLabels, Picker as RolesPicker, Role } from "../../kit/roles";
import { migrate } from "../../kit/settings";
import { discord_id, person_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const TAGS = [
  ["owner", "Owner Tag"],
  ["admin", "Admin Tag"],
  ["staff", "Staff Tag"],
  ["moderator", "Mod Tag"],
  ["vc_moderator", "VC Mod Tag"],
  ["chat_moderator", "Chat Mod Tag"],
];
export const TONES = [
  ["normal", "Plain"],
  ["muted", "Grey"],
  ["accent", "Accent"],
  ["success", "Green"],
  ["warning", "Yellow"],
  ["danger", "Red"],
];
export const MEMBERS = 5000;

/** Which of the six tags fits, in MoreUserTags' order. */
export function fitting(member: Member) {
  const ADMINISTRATOR = 1 << 3;
  const STAFF = (1 << 5) | (1 << 4) | (1 << 28);
  const MODERATOR = (1 << 13) | (1 << 1) | (1 << 2);
  const VOICE_MODERATOR = (1 << 24) | (1 << 22) | (1 << 23);
  const CHAT_MODERATOR = 2 ** 40;
  const bits = member.bits;
  const matches: [string, boolean][] = [
    ["owner", member.owner],
    ["admin", (bits & ADMINISTRATOR) !== 0],
    ["staff", (bits & STAFF) !== 0],
    ["moderator", (bits & MODERATOR) !== 0],
    ["vc_moderator", (bits & VOICE_MODERATOR) !== 0],
    ["chat_moderator", bitAnd(bits, CHAT_MODERATOR) !== 0],
  ];
  return matches.filter(([, matches]) => matches).map(([key]) => key);
}

export function toneValue(label: string) {
  return mapOr(
    TONES.find((item) => {
      const name = item[1];
      return name === label;
    }),
    "normal",
    (item) => item[0],
  );
}

export function toneLabel(value: string) {
  return mapOr(
    TONES.find((item) => {
      const tone = item[0];
      return tone === value;
    }),
    "Plain",
    (item) => item[1],
  );
}

/** A tag's badge: (words, tone), none for empty words. */
export function tag(text: string, tone: string) {
  const nextText = text.trim();
  return nextText.length !== 0 ? [ui.clip(nextText, 16), tone.length === 0 ? "normal" : tone] : undefined;
}

/** The server of a conversation id (`discord:<server>:<channel>`), none in a DM. */
export function serverOf(room: string) {
  const [, server, channel] = room.split(":");
  return server && server !== "@me" && channel !== undefined ? server : undefined;
}
export const MENU_TAGGED = "menu_tagged";

export function defaultTone(what: string) {
  if (what === "tag_roles") return "warning";
  return "success";
}

export class Look {
  tag = "";
  tone = "";
}

export class Member {
  id = "";
  own = false;
  bot = false;
  owner = false;
  bits = 0;
  roles: string[] = [];
}
const host = new Host();

/** Roles with a tag of their own, by name. */
const roles = RolesPicker.named("tag_roles")
  .withLabels(
    Object.assign(RolesLabels.defaults(), {
      list: "Role Tags",
      add: "Tag a role",
      empty_except: "No role has a tag yet. The first listed role a member has gives the tag.",
    }),
  )
  .withFixed(false);

/** People with a tag of their own, by name with their avatars. */
const people = PeoplePicker.named("tag_people")
  .withLabels(
    Object.assign(PeopleLabels.defaults(), {
      list: "Tags for People",
      add: "Tag a person",
      empty_except: "Nobody has a tag yet.",
    }),
  )
  .withFixed(false);

/** Members the member list showed, by (server, member), for chat. */
let currentMembers: Record<string, Member> = Object.create(null);

function loadLooks(what: string) {
  return getStored(host, `${what}_looks`) ?? Object.create(null);
}

function tagFor(member: Member, place: string) {
  const custom = place === "Members" || host.boolean("custom_messages");
  if (custom && people.listed(member.id)) {
    const look = getField(loadLooks("tag_people"), member.id);
    const badge = look && tag(look.tag, look.tone);
    if (badge) return badge;
  }
  if (custom && menuTagged().includes(member.id)) return tag(host.string("picked"), "success");
  if (member.own) {
    const badge = tag(host.string("you"), "accent");
    if (badge) return badge;
  }
  if (member.bot && host.boolean("dont_show_for_bots")) return;
  const crowned = member.owner && place === "Members";
  if (!crowned && !(member.own && host.boolean("ignore_myself"))) {
    const suffix = place === "Members" ? "members" : "messages";
    const key = fitting(member).find((key) => host.boolean(`${key}_${suffix}`));
    if (key) {
      const badge = tag(host.string(key), "accent");
      if (badge) return badge;
    }
  }
  if (!custom) return;
  const looks = loadLooks("tag_roles");
  for (const role of roles.roles.roles) {
    if (!member.roles.includes(role.id)) continue;
    const look = getField(looks, role.id);
    const badge = look && tag(look.tag, look.tone);
    if (badge) return badge;
  }
}

/** The plugin's page: MoreUserTags' options and a card for each of its tags, the port's own tags, then the roles and people with a tag of their own. */
function drawPage() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = [form(["dont_show_for_bots", "ignore_myself"])];
  const examples = TAGS.map(([key, title]) => {
    const text = host.string(key);
    const nextText = text.trim().length === 0 ? "None" : ui.clip(text.trim(), 16);
    return ui.tip(ui.badge(nextText, "accent"), title);
  });
  rows.push(...ui.group("Preview", [ui.row(examples)]));
  for (const [key, title] of TAGS) {
    const entry = [`${key}_messages`, `${key}_members`] as const;
    const [messages, members] = entry;
    const keys = key === "owner" ? [key, messages] : [key, messages, members];
    rows.push(...ui.group(title, [form(keys)]));
  }
  rows.push(...ui.group("More tags", [form(["you", "picked", "custom_messages"])]));
  rows.push(...listRows("tag_roles"));
  rows.push(...listRows("tag_people"));
  ui.set_slot("settings.page", ui.tree(rows));
}

/** A picker's list as rows of its own: each entry's picture and name, its tag's words and colour, and Remove; then the picker's pick and Add. */
function listRows(what: string) {
  const looks = loadLooks(what);
  const forRoles = what === "tag_roles";
  const picker = forRoles ? roles : people;
  const caption = picker.labels.list;
  const entries = forRoles
    ? roles.roles.roles.map((role) => [role.id, role.icon, role.name, role.server_name, false] as const)
    : people.people.people.map(
        (person) =>
          [
            person.id,
            person.avatar,
            person.name,
            person.username ? `@${person.username}` : "",
            true,
          ] as const,
      );
  const pickerRows = picker.rows("");
  const rows: Row[] = [];
  const nextCaption = !entries?.length ? caption : `${caption} · ${entries.length}`;
  rows.push(ui.row([ui.caption(nextCaption)]));
  const toneNames = TONES.map((item) => item[1]);
  for (const [index, [id, picture, name, sub, round]] of entries.entries()) {
    const look = getField(looks, id) ?? "";
    rows.push(
      ui.row([ui.list_row(picture, name, sub, round, [ui.ghost(`${what}.remove.${index}`, "Remove")])]),
    );
    rows.push(
      ui.row([
        ui.input(`look.${what}.tag.${index}`, "Text on tag", look.tag),
        ui.dropdown(`look.${what}.tone.${index}`, "", toneNames, toneLabel(look.tone)),
      ]),
    );
  }
  rows.push(...pickerRows.slice(1 + Math.max(entries.length, 1)));
  return rows;
}

/** A tag's words or colour typed on the page. */
function setLook(id: string, value: string) {
  if (!id.startsWith("look.")) return false;
  const [what, field, raw, ...extra] = id.slice(5).split(".");
  const index = parseInteger(raw);
  if (index == null || extra.length) return false;
  const entryKey =
    what === "tag_roles"
      ? roles.roles.roles[index]?.id
      : what === "tag_people"
        ? people.people.people[index]?.id
        : undefined;
  if (entryKey == null) return false;
  const looks = loadLooks(what);
  const look = kitEntry(looks, entryKey).orInsertWith(() =>
    Object.assign(new Look(), {
      tag: "",
      tone: defaultTone(what),
    }),
  );
  if (field === "tag") {
    look.tag = ui.clip(value, 16);
  } else if (field === "tone") {
    look.tone = toneValue(value);
  } else {
    return false;
  }
  putStored(host, `${what}_looks`, looks);
  return true;
}

/** People tagged from their menu. Its own key: the label setting is `picked`, and an ID set under that key was read as the label's store. */
function menuTagged() {
  return getStored(host, MENU_TAGGED) ?? [];
}

function dropOldPicked() {
  const stored = getStored(host, "picked");
  if (stored != null && (Array.isArray(stored) || isRecord(stored))) removeStored(host, "picked");
  if (host.setting("picked") === "PICKED") host.set("picked", "TAGGED");
}

/** New entries get a tag to start from: a role its name, a person the picked-from-menu tag; entries gone lose theirs. */
function settleLooks() {
  for (const what of ["tag_roles", "tag_people"]) {
    const looks = loadLooks(what);
    const before = clone(looks);
    const entries =
      what === "tag_roles"
        ? roles.roles.roles.map((role) => [role.id, role.name.toUpperCase()])
        : people.people.people.map((person) => [person.id, host.string("picked")]);
    retain(looks, (id, nextItem) =>
      entries.some((pair) => {
        const entry = pair[0];
        return entry === id;
      }),
    );
    for (const [id, name] of entries) {
      kitEntry(looks, id).orInsertWith(() =>
        Object.assign(new Look(), {
          tag: ui.clip(name, 16),
          tone: defaultTone(what),
        }),
      );
    }
    if (!deepEqual(looks, before)) {
      putStored(host, `${what}_looks`, looks);
    }
  }
}

/** Once: the old typed-ID lists move into the pickers and their tags. */
function migrateSettings() {
  migrate(host, "roles", "roles_rows", toOwned);
  migrate(host, "people", "people_rows", toOwned);
  for (const [old, what] of [
    ["roles_rows", "tag_roles"],
    ["people_rows", "tag_people"],
  ]) {
    const stored = getStored(host, old);
    if (!(stored != null && Array.isArray(stored))) continue;
    const rows = stored;
    const looks = loadLooks(what);
    for (const row of rows) {
      const id = (asString(row[what === "tag_roles" ? "role" : "id"]) ?? "").trim();
      if (!id?.length) continue;
      const look = Object.assign(new Look(), {
        tag: asString(row?.tag) ?? "",
        tone: (asString(row?.tone) || undefined) ?? defaultTone(what),
      });
      if (what === "tag_roles") {
        if (!roles.roles.roles.some((role) => role.id === id)) {
          roles.roles.roles.push(
            Object.assign(new Role(), {
              id,
              name: `Role ${id}`,
            }),
          );
        }
      } else if (!people.listed(id)) {
        people.people.people.push(
          Object.assign(new Person(), {
            id,
            name: `User ${id}`,
          }),
        );
      }
      insert(looks, id, look);
    }
    putStored(host, `${what}_looks`, looks);
    if (what === "tag_roles") {
      const list = roles.roles;
      putStored(host, what, list);
    } else {
      const list = people.people;
      putStored(host, what, list);
    }
    putStored(host, old, null);
  }
}

function refreshPage() {
  roles.refresh(host);
  people.refresh(host);
  drawPage();
}

function changed() {
  settleLooks();
  redecorate_members();
  redecorate();
  drawPage();
}

function decorateMember(request: MemberRequest) {
  const member = Object.assign(new Member(), {
    id: discord_id(request.member) ?? request.member,
    own: request.own,
    bot: request.bot,
    owner: request.owner,
    bits: request.permissionBits(),
    roles: request.roles,
  });
  if (Object.keys(currentMembers).length >= MEMBERS) {
    currentMembers = Object.create(null);
  }
  insert(currentMembers, [request.server, member.id], member);
  const result = tagFor(member, "Members");
  if (result == null) return;
  const [text, tone] = result;
  return {
    text,
    tone,
  };
}

function decorate(row: Message) {
  const id = person_id(row.author);
  const member =
    andThen(serverOf(row.room), (server) => getField(currentMembers, [server, id])) ??
    Object.assign(new Member(), {
      id,
      own: row.own,
    });
  const result = tagFor(member, "Messages");
  if (result == null) return;
  const [text, tone] = result;
  return Decoration.author([AuthorBadge.create(text, tone_or(tone, "normal"))]).intoAnswer();
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  roles.load(host);
  people.load(host);
  dropOldPicked();
  migrateSettings();
  settleLooks();
  drawPage();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  if (answers.touched()) {
    redecorate_members();
    redecorate();
    redraw = true;
  }
  for (const [nextTag, answer] of answers.replies) {
    redraw =
      [roles.handleResults(nextTag, answer), people.handleResults(nextTag, answer)].some(Boolean) || redraw;
  }
  if (redraw) {
    drawPage();
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "menu" && input.action === "tag") {
    const target = input.target;
    const id = discord_id(target) ?? target;
    const picked = menuTagged();
    const tagged = !remove(picked, id);
    if (tagged) {
      insert(picked, id);
    }
    putStored(host, MENU_TAGGED, picked);
    redecorate_members();
    redecorate();
    ui.toast(tagged ? "Tagged" : "Tag removed");
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    if (id === "#opened") {
      refreshPage();
    } else if (setLook(id, value)) {
      redecorate_members();
      redecorate();
    } else if ([roles.handleInput(host, id, value), people.handleInput(host, id, value)].some(Boolean)) {
      changed();
    } else if ([roles.takeRedraw(), people.takeRedraw()].some(Boolean)) {
      drawPage();
    }
  }
}

register({
  member_decorate(request) {
    return decorateMember(hydrate(new MemberRequest(), request));
  },
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
