import { register, type Batch, type Message, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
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
import * as peopleLib from "../../kit/people";
import * as rolesLib from "../../kit/roles";
import { migrate } from "../../kit/settings";
import { discord_id, person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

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
  return h.collect(
    h.map(
      h.filter(
        h.iter([
          ["owner", member.owner],
          ["admin", (bits & ADMINISTRATOR) !== 0],
          ["staff", (bits & STAFF) !== 0],
          ["moderator", (bits & MODERATOR) !== 0],
          ["vc_moderator", (bits & VOICE_MODERATOR) !== 0],
          ["chat_moderator", h.bitAnd(bits, CHAT_MODERATOR) !== 0],
        ]),
        (item) => item[1],
      ),
      (item) => item[0],
    ),
  );
}

export function toneValue(label: string) {
  return h.map_or(
    TONES.find((item) => {
      const name = item[1];
      return name === label;
    }),
    "normal",
    (item) => item[0],
  );
}

export function toneLabel(value: string) {
  return h.map_or(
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
  return nextText.length !== 0 ? [uiLib.clip(nextText, 16), tone.length === 0 ? "normal" : tone] : undefined;
}

/** The server of a conversation id (`discord:<server>:<channel>`), none in a DM. */
export function serverOf(room: string) {
  try {
    const parts = h.split(room, ":");
    const entry = [h.requireValue(parts.next()), h.requireValue(parts.next())] as const;
    const server = entry[1];
    return !h.is_empty(server) && server !== "@me" && parts.next() != null ? server : undefined;
  } catch (error) {
    return h.propagate(error);
  }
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

export class Tags {
  host = new Host();

  /** Roles with a tag of their own, by name. */
  roles = rolesLib.Picker.defaults();

  /** People with a tag of their own, by name with their avatars. */
  people = peopleLib.Picker.defaults();

  /** Members the member list showed, by (server, member), for chat. */
  members: Record<string, any> = Object.create(null);

  static defaults() {
    return Object.assign(new Tags(), {
      host: new Host(),
      roles: rolesLib.Picker.named("tag_roles")
        .withLabels(
          Object.assign(rolesLib.Labels.defaults(), {
            list: "Role Tags",
            add: "Tag a role",
            empty_except: "No role has a tag yet. The first listed role a member has gives the tag.",
          }),
        )
        .withFixed(false),
      people: peopleLib.Picker.named("tag_people")
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Tags for People",
            add: "Tag a person",
            empty_except: "Nobody has a tag yet.",
          }),
        )
        .withFixed(false),
      members: Object.create(null),
    });
  }

  looks(what: string) {
    return getStored(this.host, `${what}_looks`) ?? Object.create(null);
  }

  tagFor(member: Member, place: string) {
    const custom = place === "Members" || this.host.boolean("custom_messages");
    {
      let entry;
      let found;
      if (
        custom &&
        this.people.listed(member.id) &&
        ((entry = h.and_then(h.get(this.looks("tag_people"), member.id), (look) => tag(look.tag, look.tone))),
        entry != null) &&
        ((found = entry), true)
      )
        return found;
    }
    if (custom && h.contains(this.menuTagged(), member.id)) return tag(this.host.string("picked"), "success");
    {
      let entry;
      let found;
      if (
        member.own &&
        ((entry = tag(this.host.string("you"), "accent")), entry != null) &&
        ((found = entry), true)
      )
        return found;
    }
    if (member.bot && this.host.boolean("dont_show_for_bots")) return;
    const crowned = member.owner && place === "Members";
    if (!crowned && !(member.own && this.host.boolean("ignore_myself"))) {
      const suffix = place === "Members" ? "members" : "messages";
      const findResult = fitting(member).find((key) => this.host.boolean(`${key}_${suffix}`));
      let entry;
      let found;
      if (findResult != null) {
        const key = findResult;
        if (((entry = tag(this.host.string(key), "accent")), entry != null) && ((found = entry), true))
          return found;
      }
    }
    if (custom) {
      const looks = this.looks("tag_roles");
      for (const role of this.roles.roles.roles) {
        let entry;
        let found;
        if (
          h.contains(member.roles, role.id) &&
          ((entry = h.and_then(h.get(looks, role.id), (look) => tag(look.tag, look.tone))), entry != null) &&
          ((found = entry), true)
        )
          return found;
      }
    }
  }

  /** The plugin's page: MoreUserTags' options and a card for each of its tags, the port's own tags, then the roles and people with a tag of their own. */
  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [form(["dont_show_for_bots", "ignore_myself"])];
    const examples = TAGS.map((item) => {
      const [key, title] = item;
      const text = this.host.string(key);
      const nextText = text.trim().length === 0 ? "None" : uiLib.clip(text.trim(), 16);
      return uiLib.tip(uiLib.badge(nextText, "accent"), title);
    });
    rows = h.extended(rows, uiLib.group("Preview", [uiLib.row(examples)]));
    for (const item of TAGS) {
      const [key, title] = item;
      const entry = [`${key}_messages`, `${key}_members`] as const;
      const [messages, members] = entry;
      const keys = key === "owner" ? [key, messages] : [key, messages, members];
      rows = h.extended(rows, uiLib.group(title, [form(keys)]));
    }
    rows = h.extended(rows, uiLib.group("More tags", [form(["you", "picked", "custom_messages"])]));
    rows = h.extended(rows, this.listRows("tag_roles"));
    rows = h.extended(rows, this.listRows("tag_people"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** A picker's list as rows of its own: each entry's picture and name, its tag's words and colour, and Remove; then the picker's pick and Add. */
  listRows(what: string) {
    const looks = this.looks(what);
    const result = (() => {
      if (what === "tag_roles") {
        const list = this.roles.roles.roles;
        return [
          this.roles.labels.list,
          list.map((role) => [
            h.clone(role.id),
            h.clone(role.icon),
            h.clone(role.name),
            h.clone(role.server_name),
            false,
          ]),
          this.roles.rows(""),
        ];
      } else {
        const list = this.people.people.people;
        return [
          this.people.labels.list,
          list.map((person) => {
            const sub = h.is_empty(person.username) ? "" : `@${person.username}`;
            return [h.clone(person.id), h.clone(person.avatar), h.clone(person.name), sub, true];
          }),
          this.people.rows(""),
        ];
      }
    })();
    const caption = result[0];
    const entries = result[1];
    const pickerRows = result[2];
    let rows: Row[] = [];
    const nextCaption = h.is_empty(entries) ? caption : `${caption} · ${h.len(entries)}`;
    rows.push(uiLib.row([uiLib.caption(nextCaption)]));
    const toneNames = TONES.map((item) => item[1]);
    for (const item of h.items(h.enumerate(h.iter(entries)))) {
      const index = item[0];
      const id = item[1][0];
      const picture = item[1][1];
      const name = item[1][2];
      const sub = item[1][3];
      const round = item[1][4];
      const look = h.clone(h.get(looks, id)) ?? "";
      rows.push(
        uiLib.row([
          uiLib.list_row(picture, name, sub, round, [uiLib.ghost(`${what}.remove.${index}`, "Remove")]),
        ]),
      );
      rows.push(
        uiLib.row([
          uiLib.input(`look.${what}.tag.${index}`, "Text on tag", look.tag),
          uiLib.dropdown(`look.${what}.tone.${index}`, "", toneNames, toneLabel(look.tone)),
        ]),
      );
    }
    rows = h.extended(rows, h.skip(h.iter(pickerRows), 1 + Math.max(h.len(entries), 1)));
    return rows;
  }

  /** A tag's words or colour typed on the page. */
  setLook(id: string, value: string) {
    const stripPrefixResult = h.strip_prefix(id, "look.");
    if (stripPrefixResult == null) return false;
    const rest = stripPrefixResult;
    const parts = h.splitn(rest, 3, ".");
    const entry = [parts.next(), parts.next(), h.and_then(parts.next(), (i) => h.ok(h.parse(i)))] as const;
    if (!(entry[0] != null && entry[1] != null && entry[2] != null)) return false;
    const what = entry[0];
    const field = entry[1];
    const index = entry[2];
    let nextEntry;
    if (what === "tag_roles") {
      nextEntry = h.map(h.get(this.roles.roles.roles, index), (role) => h.clone(role.id));
    } else if (what === "tag_people") {
      nextEntry = h.map(h.get(this.people.people.people, index), (person) => h.clone(person.id));
    } else {
      nextEntry = undefined;
    }
    const value30 = nextEntry;
    if (value30 == null) return false;
    const looks = this.looks(what);
    const look = h.entry(looks, value30).orInsertWith(() =>
      Object.assign(new Look(), {
        tag: "",
        tone: defaultTone(what),
      }),
    );
    if (field === "tag") {
      look.tag = uiLib.clip(value, 16);
    } else if (field === "tone") {
      look.tone = toneValue(value);
    } else {
      return false;
    }
    putStored(this.host, `${what}_looks`, looks);
    return true;
  }

  /** People tagged from their menu. Its own key: the label setting is `picked`, and an ID set under that key was read as the label's store. */
  menuTagged() {
    return getStored(this.host, MENU_TAGGED) ?? [];
  }

  dropOldPicked() {
    if (
      (() => {
        const getResult = getStored(this.host, "picked");
        return getResult != null && (Array.isArray(getResult) || h.object(getResult));
      })()
    ) {
      removeStored(this.host, "picked");
    }
    if (
      (() => {
        const settingResult = this.host.setting("picked");
        if (settingResult != null && typeof settingResult === "string" && settingResult === "PICKED") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      this.host.set("picked", "TAGGED");
    }
  }

  /** New entries get a tag to start from: a role its name, a person the picked-from-menu tag; entries gone lose theirs. */
  settleLooks() {
    for (const what of ["tag_roles", "tag_people"]) {
      const looks = this.looks(what);
      const before = h.clone(looks);
      const entries =
        what === "tag_roles"
          ? this.roles.roles.roles.map((role) => [h.clone(role.id), role.name.toUpperCase()])
          : this.people.people.people.map((person) => [h.clone(person.id), this.host.string("picked")]);
      h.retain(looks, (id, nextItem) =>
        entries.some((arg38) => {
          const entry = arg38[0];
          return h.equal(entry, id);
        }),
      );
      for (const nextItem of entries) {
        const [id, name] = nextItem;
        h.entry(looks, id).orInsertWith(() =>
          Object.assign(new Look(), {
            tag: uiLib.clip(name, 16),
            tone: defaultTone(what),
          }),
        );
      }
      if (!h.equal(looks, before)) {
        putStored(this.host, `${what}_looks`, looks);
      }
    }
  }

  /** Once: the old typed-ID lists move into the pickers and their tags. */
  migrate() {
    migrate(this.host, "roles", "roles_rows", h.to_owned);
    migrate(this.host, "people", "people_rows", h.to_owned);
    for (const item of [
      ["roles_rows", "tag_roles"],
      ["people_rows", "tag_people"],
    ]) {
      const [old, what] = item;
      const getResult = getStored(this.host, old);
      if (!(getResult != null && Array.isArray(getResult))) continue;
      const rows = getResult;
      const looks = this.looks(what);
      for (const row of rows) {
        const id = (h.as_str(row[what === "tag_roles" ? "role" : "id"]) ?? "").trim();
        if (h.is_empty(id)) continue;
        const look = Object.assign(new Look(), {
          tag: h.as_str(row?.tag) ?? "",
          tone: h.filter(h.as_str(row?.tone), (tone) => !h.is_empty(tone)) ?? defaultTone(what),
        });
        if (what === "tag_roles") {
          if (!this.roles.roles.roles.some((role) => h.equal(role.id, id))) {
            this.roles.roles.roles.push(
              Object.assign(new rolesLib.Role(), {
                id: h.clone(id),
                name: `Role ${id}`,
              }),
            );
          }
        } else if (!this.people.listed(id)) {
          this.people.people.people.push(
            Object.assign(new peopleLib.Person(), {
              id: h.clone(id),
              name: `User ${id}`,
            }),
          );
        }
        h.insert(looks, id, look);
      }
      putStored(this.host, `${what}_looks`, looks);
      if (what === "tag_roles") {
        const list = h.clone(this.roles.roles);
        putStored(this.host, what, list);
      } else {
        const list = h.clone(this.people.people);
        putStored(this.host, what, list);
      }
      putStored(this.host, old, null);
    }
  }

  refreshPage() {
    this.roles.refresh(this.host);
    this.people.refresh(this.host);
    this.drawPage();
  }

  changed() {
    this.settleLooks();
    redecorate_members();
    redecorate();
    this.drawPage();
  }

  member(request: MemberRequest) {
    try {
      const member = Object.assign(new Member(), {
        id: discord_id(request.member) ?? request.member,
        own: request.own,
        bot: request.bot,
        owner: request.owner,
        bits: request.permissionBits(),
        roles: h.clone(request.roles),
      });
      if (h.len(this.members) >= MEMBERS) {
        this.members = h.clear(this.members);
      }
      h.insert(this.members, [request.server, h.clone(member.id)], h.clone(member));
      const requireValueResult = h.requireValue(this.tagFor(member, "Members"));
      const [text, tone] = requireValueResult;
      return {
        text,
        tone,
      };
    } catch (error) {
      return h.propagate(error);
    }
  }

  decorate(row: Message) {
    try {
      const id = person_id(row.author);
      const member =
        h.and_then(serverOf(row.room), (server) => h.clone(h.get(this.members, [server, id]))) ??
        Object.assign(new Member(), {
          id,
          own: row.own,
        });
      const requireValueResult = h.requireValue(this.tagFor(member, "Messages"));
      const [text, tone] = requireValueResult;
      return Decoration.author([AuthorBadge.create(text, tone_or(tone, "normal"))]).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.roles.load(this.host);
    this.people.load(this.host);
    this.dropOldPicked();
    this.migrate();
    this.settleLooks();
    this.drawPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    if (answers.touched()) {
      redecorate_members();
      redecorate();
      redraw = true;
    }
    for (const item of answers.replies) {
      const [nextTag, answer] = item;
      redraw =
        [this.roles.handleResults(nextTag, answer), this.people.handleResults(nextTag, answer)].some(
          Boolean,
        ) || redraw;
    }
    if (redraw) {
      this.drawPage();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "tag") {
      const target = input.target;
      const id = discord_id(target) ?? target;
      const picked = this.menuTagged();
      const tagged = !h.remove(picked, id);
      if (tagged) {
        h.insert(picked, id);
      }
      putStored(this.host, MENU_TAGGED, picked);
      redecorate_members();
      redecorate();
      uiLib.toast(tagged ? "Tagged" : "Tag removed");
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.refreshPage();
      } else if (this.setLook(id, value)) {
        redecorate_members();
        redecorate();
      } else if (
        [this.roles.handleInput(this.host, id, value), this.people.handleInput(this.host, id, value)].some(
          Boolean,
        )
      ) {
        this.changed();
      } else if (this.roles.takeRedraw() | this.people.takeRedraw()) {
        this.drawPage();
      }
    }
  }
}

const plugin = Tags.defaults();
register({
  member_decorate(request) {
    return plugin.member(h.hydrate(new MemberRequest(), request));
  },

  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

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
