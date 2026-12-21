import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as rolesLib from "../../kit/roles";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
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
export function fitting(member) {
  const ADMINISTRATOR = 1 << 3;
  const STAFF = (1 << 5) | (1 << 4) | (1 << 28);
  const MODERATOR = (1 << 13) | (1 << 1) | (1 << 2);
  const VOICE_MODERATOR = (1 << 24) | (1 << 22) | (1 << 23);
  const CHAT_MODERATOR = 2 ** 40;
  let bits = member.bits;
  return h.collect(
    h.map(
      h.filter(
        h.iter([
          ["owner", member.owner],
          ["admin", !h.equal(bits & ADMINISTRATOR, 0)],
          ["staff", !h.equal(bits & STAFF, 0)],
          ["moderator", !h.equal(bits & MODERATOR, 0)],
          ["vc_moderator", !h.equal(bits & VOICE_MODERATOR, 0)],
          ["chat_moderator", !h.equal(h.bitAnd(bits, CHAT_MODERATOR), 0)],
        ]),
        (arg2) => {
          let fits = arg2[1];
          return fits;
        },
      ),
      (arg1) => {
        let key = arg1[0];
        return key;
      },
    ),
  );
}
export function tone_value(label) {
  return h.map_or(
    h.find(h.iter(TONES), (arg4) => {
      let name = arg4[1];
      return h.equal(name, label);
    }),
    "normal",
    (arg3) => {
      let value = arg3[0];
      return value;
    },
  );
}
export function tone_label(value) {
  return h.map_or(
    h.find(h.iter(TONES), (arg6) => {
      let tone = arg6[0];
      return h.equal(tone, value);
    }),
    "Plain",
    (arg5) => {
      let label = arg5[1];
      return label;
    },
  );
}
export function tag(text, tone) {
  let text7 = text.trim();
  return !h.is_empty(text7)
    ? (() => [
        uiLib.clip(text7, 16),
        (() => {
          if (h.is_empty(tone)) {
            return "normal";
          } else {
            return tone;
          }
        })(),
      ])()
    : undefined;
}
export function server_of(room) {
  try {
    let parts = h.split(room, ":");
    let value8 = [h.requireValue(parts.next()), h.requireValue(parts.next())];
    let server = value8[1];
    return !h.is_empty(server) && !h.equal(server, "@me") && parts.next() != null ? server : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export const MENU_TAGGED = "menu_tagged";
export function default_tone(what) {
  if (h.equal(what, "tag_roles")) {
    return "warning";
  } else {
    return "success";
  }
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
  roles = [];
}
export class Tags {
  host = new hostLib.Host();
  roles = rolesLib.Picker.default_();
  people = peopleLib.Picker.default_();
  members = Object.create(null);
  static default_() {
    return Object.assign(new Tags(), {
      host: new hostLib.Host(),
      roles: rolesLib.Picker.named("tag_roles")
        .$labels(
          Object.assign(rolesLib.Labels.default_(), {
            list: "Role Tags",
            add: "Tag a role",
            empty_except: "No role has a tag yet. The first listed role a member has gives the tag.",
          }),
        )
        .$fixed(false),
      people: peopleLib.Picker.named("tag_people")
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Tags for People",
            add: "Tag a person",
            empty_except: "Nobody has a tag yet.",
          }),
        )
        .$fixed(false),
      members: Object.create(null),
    });
  }
  $looks(what) {
    return hostLib.get(this.host, `${what}_looks`) ?? Object.create(null);
  }
  $tag_for(member, place) {
    let custom = h.equal(place, "Members") || this.host.boolean("custom_messages");
    {
      let value9;
      let found;
      if (
        custom &&
        this.people.$listed(member.id) &&
        ((value9 = h.and_then(h.get(this.$looks("tag_people"), member.id), (look) =>
          tag(look.tag, look.tone),
        )),
        value9 != null) &&
        ((found = value9), true)
      ) {
        return found;
      }
    }
    if (custom && h.contains(this.$menu_tagged(), member.id)) {
      return tag(this.host.string("picked"), "success");
    }

    {
      let value10;
      let found;
      if (
        member.own &&
        ((value10 = tag(this.host.string("you"), "accent")), value10 != null) &&
        ((found = value10), true)
      ) {
        return found;
      }
    }
    if (member.bot && this.host.boolean("dont_show_for_bots")) {
      return undefined;
    }

    let crowned = member.owner && h.equal(place, "Members");
    if (!crowned && !(member.own && this.host.boolean("ignore_myself"))) {
      let suffix11;
      if (h.equal(place, "Members")) {
        suffix11 = "members";
      } else {
        suffix11 = "messages";
      }

      {
        let value12;
        let key;
        let value13;
        let found;
        if (
          ((value12 = h.find(h.iter(fitting(member)), (key) => this.host.boolean(`${key}_${suffix11}`))),
          value12 != null) &&
          ((key = value12), true) &&
          ((value13 = tag(this.host.string(key), "accent")), value13 != null) &&
          ((found = value13), true)
        ) {
          return found;
        }
      }
    }

    if (custom) {
      let looks = this.$looks("tag_roles");
      for (const item14 of h.items(this.roles.roles.roles)) {
        let role = item14;
        {
          let value15;
          let found;
          if (
            h.contains(member.roles, role.id) &&
            ((value15 = h.and_then(h.get(looks, role.id), (look) => tag(look.tag, look.tone))),
            value15 != null) &&
            ((found = value15), true)
          ) {
            return found;
          }
        }
      }
    }

    return undefined;
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [form(["dont_show_for_bots", "ignore_myself"])];
    let examples = h.collect(
      h.map(h.iter(TAGS), (arg16) => {
        let key = arg16[0];
        let title = arg16[1];
        let text = this.host.string(key);
        let text17;
        if (h.is_empty(text.trim())) {
          text17 = "None";
        } else {
          text17 = uiLib.clip(text.trim(), 16);
        }

        return uiLib.tip(uiLib.badge(text17, "accent"), title);
      }),
    );
    rows = h.extended(rows, uiLib.group("Preview", [uiLib.row(examples)]));
    for (const item18 of h.items(TAGS)) {
      let key = item18[0];
      let title = item18[1];
      let value19 = [`${key}_messages`, `${key}_members`];
      let messages = value19[0];
      let members = value19[1];
      let keys20;
      if (h.equal(key, "owner")) {
        keys20 = [key, messages];
      } else {
        keys20 = [key, messages, members];
      }

      rows = h.extended(rows, uiLib.group(title, [form(keys20)]));
    }
    rows = h.extended(rows, uiLib.group("More tags", [form(["you", "picked", "custom_messages"])]));
    rows = h.extended(rows, this.$list_rows("tag_roles"));
    rows = h.extended(rows, this.$list_rows("tag_people"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $list_rows(what) {
    let looks = this.$looks(what);
    let value22 = (() => {
      if (h.equal(what, "tag_roles")) {
        let list = this.roles.roles.roles;
        return [
          h.clone(this.roles.labels.list),
          h.collect(
            h.map(h.iter(list), (role) => [
              h.clone(role.id),
              h.clone(role.icon),
              h.clone(role.name),
              h.clone(role.server_name),
              false,
            ]),
          ),
          this.roles.$rows(""),
        ];
      } else {
        let list = this.people.people.people;
        return [
          h.clone(this.people.labels.list),
          h.collect(
            h.map(h.iter(list), (person) => {
              let sub21;
              if (h.is_empty(person.username)) {
                sub21 = "";
              } else {
                sub21 = `@${person.username}`;
              }

              return [h.clone(person.id), h.clone(person.avatar), h.clone(person.name), sub21, true];
            }),
          ),
          this.people.$rows(""),
        ];
      }
    })();
    let caption = value22[0];
    let entries = value22[1];
    let picker_rows = value22[2];
    let rows = [];
    let caption23;
    if (h.is_empty(entries)) {
      caption23 = caption;
    } else {
      caption23 = `${caption} · ${h.len(entries)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption23)]));
    let tone_names = h.collect(
      h.map(h.iter(TONES), (arg24) => {
        let label = arg24[1];
        return label;
      }),
    );
    for (const item25 of h.items(h.enumerate(h.iter(entries)))) {
      let index = item25[0];
      let id = item25[1][0];
      let picture = item25[1][1];
      let name = item25[1][2];
      let sub = item25[1][3];
      let round = item25[1][4];
      let look = h.clone(h.get(looks, id)) ?? "";
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(picture, name, sub, round, [uiLib.ghost(`${what}.remove.${index}`, "Remove")]),
        ]),
      );
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.input(`look.${what}.tag.${index}`, "Text on tag", look.tag),
          uiLib.dropdown(`look.${what}.tone.${index}`, "", tone_names, tone_label(look.tone)),
        ]),
      );
    }
    rows = h.extended(rows, h.skip(h.iter(picker_rows), 1 + Math.max(h.len(entries), 1)));
    return rows;
  }
  $set_look(id, value) {
    let value26 = h.strip_prefix(id, "look.");
    if (!(value26 != null)) {
      return false;
    }
    let rest = value26;
    let parts = h.splitn(rest, 3, ".");
    let value27 = [parts.next(), parts.next(), h.and_then(parts.next(), (i) => h.ok(h.parse(i)))];
    if (!(value27[0] != null && value27[1] != null && value27[2] != null)) {
      return false;
    }
    let what = value27[0];
    let field = value27[1];
    let index = value27[2];
    let entry28;
    {
      const value29 = what;
      if (value29 === "tag_roles") {
        entry28 = h.map(h.get(this.roles.roles.roles, index), (role) => h.clone(role.id));
      } else if (value29 === "tag_people") {
        entry28 = h.map(h.get(this.people.people.people, index), (person) => h.clone(person.id));
      } else {
        entry28 = undefined;
      }
    }
    let value30 = entry28;
    if (!(value30 != null)) {
      return false;
    }
    let entry31 = value30;
    let looks = this.$looks(what);
    let look = h
      .entry(looks, entry31)
      .$or_insert_with(() => Object.assign(new Look(), { tag: "", tone: default_tone(what) }));
    {
      const value32 = field;
      if (value32 === "tag") {
        look.tag = uiLib.clip(value, 16);
      } else if (value32 === "tone") {
        look.tone = tone_value(value);
      } else {
        return false;
      }
    }
    hostLib.put(this.host, `${what}_looks`, looks);
    return true;
  }
  $menu_tagged() {
    return hostLib.get(this.host, MENU_TAGGED) ?? [];
  }
  $drop_old_picked() {
    if (
      (() => {
        const value33 = hostLib.get(this.host, "picked");
        if (value33 != null && (Array.isArray(value33) || h.object(value33))) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      hostLib.remove(this.host, "picked");
    }

    if (
      (() => {
        const value34 = this.host.setting("picked");
        if (
          value34 != null &&
          typeof value34 === "string" &&
          (() => {
            let label = value34;
            return h.equal(label, "PICKED");
          })()
        ) {
          let label = value34;
          return true;
        } else {
          return false;
        }
      })()
    ) {
      this.host.set("picked", "TAGGED");
    }
  }
  $settle_looks() {
    for (const item35 of h.items(["tag_roles", "tag_people"])) {
      let what = item35;
      let looks = this.$looks(what);
      let before = h.clone(looks);
      let entries36;
      if (h.equal(what, "tag_roles")) {
        entries36 = h.collect(
          h.map(h.iter(this.roles.roles.roles), (role) => [h.clone(role.id), role.name.toUpperCase()]),
        );
      } else {
        entries36 = h.collect(
          h.map(h.iter(this.people.people.people), (person) => [
            h.clone(person.id),
            this.host.string("picked"),
          ]),
        );
      }

      h.retain(looks, (id, arg37) =>
        h.any(h.iter(entries36), (arg38) => {
          let entry = arg38[0];
          return h.equal(entry, id);
        }),
      );
      for (const item39 of h.items(entries36)) {
        let id = item39[0];
        let name = item39[1];
        h.entry(looks, id).$or_insert_with(() =>
          Object.assign(new Look(), { tag: uiLib.clip(name, 16), tone: default_tone(what) }),
        );
      }
      if (!h.equal(looks, before)) {
        hostLib.put(this.host, `${what}_looks`, looks);
      }
    }
  }
  $migrate() {
    settingsLib.migrate(this.host, "roles", "roles_rows", h.to_owned);
    settingsLib.migrate(this.host, "people", "people_rows", h.to_owned);
    for (const item40 of h.items([
      ["roles_rows", "tag_roles"],
      ["people_rows", "tag_people"],
    ])) {
      let old = item40[0];
      let what = item40[1];
      let value41 = hostLib.get(this.host, old);
      if (!(value41 != null && Array.isArray(value41))) {
        continue;
      }
      let rows = value41;
      let looks = this.$looks(what);
      for (const item42 of h.items(rows)) {
        let row = item42;
        let id = (
          h.as_str(
            row[
              (() => {
                if (h.equal(what, "tag_roles")) {
                  return "role";
                } else {
                  return "id";
                }
              })()
            ],
          ) ?? ""
        ).trim();
        if (h.is_empty(id)) {
          continue;
        }

        let look = Object.assign(new Look(), {
          tag: h.as_str(row?.["tag"]) ?? "",
          tone: h.filter(h.as_str(row?.["tone"]), (tone) => !h.is_empty(tone)) ?? default_tone(what),
        });
        if (h.equal(what, "tag_roles")) {
          if (!h.any(h.iter(this.roles.roles.roles), (role) => h.equal(role.id, id))) {
            this.roles.roles.roles = h.append(
              this.roles.roles.roles,
              Object.assign(new rolesLib.Role(), { id: h.clone(id), name: `Role ${id}` }),
            );
          }
        } else {
          if (!this.people.$listed(id)) {
            this.people.people.people = h.append(
              this.people.people.people,
              Object.assign(new peopleLib.Person(), { id: h.clone(id), name: `User ${id}` }),
            );
          }
        }

        h.insert(looks, id, look);
      }
      hostLib.put(this.host, `${what}_looks`, looks);
      if (h.equal(what, "tag_roles")) {
        let list = h.clone(this.roles.roles);
        hostLib.put(this.host, what, list);
      } else {
        let list = h.clone(this.people.people);
        hostLib.put(this.host, what, list);
      }

      hostLib.put(this.host, old, null);
    }
  }
  $refresh_page() {
    this.roles.$refresh(this.host);
    this.people.$refresh(this.host);
    this.$draw_page();
  }
  $changed() {
    this.$settle_looks();
    indexLib.redecorate_members();
    indexLib.redecorate();
    this.$draw_page();
  }
  $member(request) {
    try {
      let member = Object.assign(new Member(), {
        id: textLib.discord_id(request.member) ?? request.member,
        own: request.own,
        bot: request.bot,
        owner: request.owner,
        bits: request.$permission_bits(),
        roles: h.clone(request.roles),
      });
      if (h.len(this.members) >= MEMBERS) {
        this.members = h.clear(this.members);
      }

      h.insert(this.members, [h.clone(request.server), h.clone(member.id)], h.clone(member));
      let value43 = h.requireValue(this.$tag_for(member, "Members"));
      let text = value43[0];
      let tone = value43[1];
      return { text: text, tone: tone };
    } catch (error) {
      return h.propagate(error);
    }
  }
  $decorate(row) {
    try {
      let id = textLib.person_id(row.author);
      let member =
        h.and_then(server_of(row.room), (server) => h.clone(h.get(this.members, [server, h.clone(id)]))) ??
        Object.assign(new Member(), { id: id, own: row.own });
      let value44 = h.requireValue(this.$tag_for(member, "Messages"));
      let text = value44[0];
      let tone = value44[1];
      return indexLib.Decoration.author([
        indexLib.AuthorBadge.new_(text, indexLib.tone_or(tone, "normal")),
      ]).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.roles.$load(this.host);
    this.people.$load(this.host);
    this.$drop_old_picked();
    this.$migrate();
    this.$settle_looks();
    this.$draw_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    if (answers.touched()) {
      indexLib.redecorate_members();
      indexLib.redecorate();
      redraw = true;
    }

    for (const item45 of h.items(answers.replies)) {
      let tag46 = item45[0];
      let answer = item45[1];
      redraw |= this.roles.$answered(tag46, answer) | this.people.$answered(tag46, answer);
    }
    if (redraw) {
      this.$draw_page();
    }
  }
  $input(_ctx, input) {
    const value47 = input;
    if (
      value47?.kind === "menu" &&
      (() => {
        let action = value47.action;
        let target = value47.target;
        return h.equal(action, "tag");
      })()
    ) {
      let action = value47.action;
      let target = value47.target;
      {
        let id = textLib.discord_id(target) ?? target;
        let picked = this.$menu_tagged();
        let tagged = !h.remove(picked, id);
        if (tagged) {
          h.insert(picked, id);
        }

        hostLib.put(this.host, MENU_TAGGED, picked);
        indexLib.redecorate_members();
        indexLib.redecorate();
        uiLib.toast(
          (() => {
            if (tagged) {
              return "Tagged";
            } else {
              return "Tag removed";
            }
          })(),
        );
      }
    } else if (
      value47?.kind === "widget" &&
      (() => {
        let slot = value47.slot;
        let id = value47.id;
        let value = value47.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value47.slot;
      let id = value47.id;
      let value = value47.value;

      if (h.equal(id, "#opened")) {
        this.$refresh_page();
      } else {
        if (this.$set_look(id, value)) {
          indexLib.redecorate_members();
          indexLib.redecorate();
        } else {
          if (this.roles.$input(this.host, id, value) | this.people.$input(this.host, id, value)) {
            this.$changed();
          } else {
            if (this.roles.$take_redraw() | this.people.$take_redraw()) {
              this.$draw_page();
            }
          }
        }
      }
    } else {
    }
  }
}
const plugin = Tags.default_();
register({
  member_decorate(request) {
    return plugin.$member(h.hydrate(new indexLib.MemberRequest(), request));
  },
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
