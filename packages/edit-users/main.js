import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const PLACES = [
  ["Message", "in_messages"],
  ["Mention", "in_mentions"],
  ["MemberList", "in_members"],
  ["Voice", "in_voice"],
  ["Typing", "in_typing"],
  ["Profile", "in_profile"],
];
export function chosen_places(on) {
  let chosen = h.collect(
    h.map(
      h.filter(h.iter(PLACES), (arg2) => {
        let key = arg2[1];
        return on(key);
      }),
      (arg1) => {
        let place = arg1[0];
        return place;
      },
    ),
  );
  return !h.equal(h.len(chosen), h.len(PLACES)) ? chosen : undefined;
}
export function tabs(id, pages) {
  let pages4 = h.collect(
    h.map(h.iter(pages), (arg3) => {
      let label = arg3[0];
      let rows = arg3[1];
      return { label: label, rows: rows };
    }),
  );
  return { kind: "tabs", id: id, tabs: pages4 };
}
export function summary(edit) {
  let parts = [];
  if (!h.is_empty(edit.name.trim())) {
    parts = h.append(parts, `Name ${uiLib.clip(edit.name.trim(), 32)}`);
  }

  {
    let value5;
    let colour;
    if (((value5 = uiLib.hex_colour(edit.colour)), value5 != null) && ((colour = value5), true)) {
      parts = h.append(parts, colour);
    }
  }
  for (const item6 of h.items([
    ["avatar", edit.avatar],
    ["banner", edit.banner],
  ])) {
    let what = item6[0];
    let value = item6[1];
    if (!h.is_empty(value)) {
      parts = h.append(parts, what);
    }
  }
  if (!h.is_empty(edit.pronouns.trim())) {
    parts = h.append(parts, uiLib.clip(edit.pronouns.trim(), 24));
  }

  return parts.join(" \u{b7} ");
}
export class Edit {
  name = "";
  colour = "";
  avatar = "";
  banner = "";
  pronouns = "";
  $answer() {
    let out = h.json_Map_new();
    if (!h.is_empty(this.name.trim())) {
      h.insert(out, "display_name", uiLib.clip(this.name.trim(), 64));
    }

    {
      let value7;
      let colour;
      if (((value7 = textLib.colour(this.colour)), value7 != null) && ((colour = value7), true)) {
        h.insert(out, "name_colour", colour);
      }
    }
    for (const item8 of h.items([
      ["avatar", this.avatar],
      ["banner", this.banner],
    ])) {
      let key = item8[0];
      let value = item8[1];
      if (h.starts_with(value, "https://") && h.len(value) <= 2048) {
        h.insert(out, key, value);
      }
    }
    if (!h.is_empty(this.pronouns.trim())) {
      h.insert(out, "pronouns", uiLib.clip(this.pronouns.trim(), 64));
    }

    return !h.is_empty(out) ? out : undefined;
  }
}
export class EditUsers {
  host = new hostLib.Host();
  editing = undefined;
  who = undefined;
  changed = peopleLib.Picker.default_();
  confirming = false;
  static default_() {
    return Object.assign(new EditUsers(), {
      host: new hostLib.Host(),
      editing: undefined,
      who: undefined,
      changed: peopleLib.Picker.named("changed")
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Changed Users",
            add: "Edit a person",
            empty_except:
              "Nobody changed yet. Pick someone below, or choose Local user settings in a person's menu.",
          }),
        )
        .$fixed(false),
      confirming: false,
    });
  }
  $edits() {
    let all = h.records(hostLib.get(this.host, "edits"), Edit);
    let moved = hostLib.get(this.host, settingsLib.marker("people", "people_rows")) ?? false;
    for (const item9 of h.items(
      (() => {
        if (moved) {
          return [];
        } else {
          return hostLib.rows(this.host, "people");
        }
      })(),
    )) {
      let row = item9;
      let id = hostLib.field(row, "id");
      if (h.is_empty(id)) {
        continue;
      }

      h.insert(
        all,
        id,
        Object.assign(new Edit(), {
          name: hostLib.field(row, "name"),
          colour: hostLib.field(row, "colour"),
          avatar: hostLib.field(row, "avatar"),
          banner: hostLib.field(row, "banner"),
          pronouns: hostLib.field(row, "pronouns"),
        }),
      );
    }
    return all;
  }
  $draw_dialog() {
    let value10 = this.editing;
    if (!(value10 != null)) {
      return;
    }
    let person = value10[0];
    let edit = value10[1];
    let placeholder = `User ${person}`;
    let known = h.otherwise(
      h.map(this.who, (arg11) => {
        let name = arg11[0];
        return h.clone(name);
      }),
      () =>
        h.filter(
          h.map(
            h.find(h.iter(this.changed.people.people), (listed) => h.equal(listed.id, person)),
            (listed) => h.clone(listed.name),
          ),
          (name) => !h.is_empty(name) && !h.equal(name, placeholder),
        ),
    );
    let name = h.otherwise(h.clone(known), () => "Their name");
    let avatar =
      h.filter(
        h.map(this.who, (arg12) => {
          let avatar = arg12[1];
          return h.as_str(avatar);
        }),
        (avatar) => !h.is_empty(avatar),
      ) ?? "https://…";
    let user = uiLib.group("Local Username", [
      uiLib.row([uiLib.input("name", uiLib.clip(name, 64), edit.name)]),
    ]);
    user = h.extended(
      user,
      uiLib.group("Avatar", [uiLib.row([uiLib.input("avatar", uiLib.clip(avatar, 64), edit.avatar)])]),
    );
    user = h.extended(
      user,
      uiLib.group("Banner", [uiLib.row([uiLib.input("banner", "https://…", edit.banner)])]),
    );
    user = h.extended(
      user,
      uiLib.group("Pronouns", [uiLib.row([uiLib.input("pronouns", "", edit.pronouns)])]),
    );
    let colour = uiLib.group("Name Color", [uiLib.row([uiLib.color("colour", edit.colour)])]);
    let rows = [uiLib.row([uiLib.title("Local user settings")])];
    {
      let known14 = known;
      if (known14 != null) {
        rows = h.append(rows, uiLib.row([uiLib.muted(known14)]));
      }
    }
    rows = h.append(
      rows,
      uiLib.row([
        tabs("tab", [
          ["User", user],
          ["Name Color", colour],
        ]),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.end_buttons([uiLib.danger("reset", "Reset user"), uiLib.primary("save", "Save")]),
    );
    uiLib.dialog(uiLib.tree(rows));
  }
  $person_answered(answer) {
    let value15 = answer;
    if (!h.has(value15, "ok")) {
      return;
    }
    let person = value15.ok;
    if (person == null) {
      return;
    }

    let name =
      h.filter(h.as_str(person?.["display_name"]), (name) => !h.is_empty(name)) ??
      h.as_str(person?.["name"]) ??
      "";
    if (h.is_empty(name)) {
      return;
    }

    let avatar = h.filter(h.as_str(person?.["avatar"]), (avatar) => h.starts_with(avatar, "https://")) ?? "";
    this.who = [name, avatar];
  }
  $draw_page() {
    let edits = this.$edits();
    let rows = [
      uiLib.row([uiLib.settings_form(["servers", "dms"])]),
      uiLib.row([uiLib.caption("Change users in")]),
      uiLib.row([
        uiLib.settings_form([
          "in_messages",
          "in_mentions",
          "in_members",
          "in_voice",
          "in_typing",
          "in_profile",
        ]),
      ]),
    ];
    let listed = this.changed.people.people;
    let caption16;
    if (h.is_empty(listed)) {
      caption16 = "Changed Users";
    } else {
      caption16 = `Changed Users · ${h.len(listed)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption16)]));
    if (h.is_empty(listed)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.changed.labels.empty_except)]));
    }

    for (const item17 of h.items(h.enumerate(h.iter(listed)))) {
      let index = item17[0];
      let person = item17[1];
      let sub = h.map(h.get(edits, person.id), summary) ?? "";
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(person.avatar, person.name, sub, true, [
            uiLib.ghost(`open.${index}`, "Edit"),
            uiLib.ghost(`changed.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    let skip = 1 + Math.max(h.len(listed), 1);
    rows = h.extended(rows, h.skip(h.iter(this.changed.$rows("")), skip));
    if (!h.is_empty(listed)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            "Reset all",
            "Every changed user goes back to how Discord shows them.",
            uiLib.small(uiLib.secondary("reset_all", "Reset")),
          ),
        ]),
      );
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $settle() {
    settingsLib.migrate(this.host, "people", "people_rows", h.to_owned);
    let all = h.records(hostLib.get(this.host, "edits"), Edit);
    {
      let value18;
      let rows;
      if (
        ((value18 = hostLib.get(this.host, "people_rows")), value18 != null && Array.isArray(value18)) &&
        ((rows = value18), true)
      ) {
        for (const item19 of h.items(rows)) {
          let row = item19;
          let id = (h.as_str(row?.["id"]) ?? "").trim();
          if (h.is_empty(id)) {
            continue;
          }

          let text = (key) => h.as_str(row[key]) ?? "";
          let edit = Object.assign(new Edit(), {
            name: text("name"),
            colour: text("colour"),
            avatar: text("avatar"),
            banner: text("banner"),
            pronouns: text("pronouns"),
          });
          if (edit.$answer() != null) {
            h.insert(all, id, edit);
          }
        }
        hostLib.put(this.host, "edits", all);
        hostLib.put(this.host, "people_rows", null);
      }
    }
    let all20 = this.$edits();
    let before = h.clone(this.changed.people);
    h.retain(this.changed.people.people, (person) => h.contains_key(all20, person.id));
    for (const item21 of h.items(h.keys(all20))) {
      let id = item21;
      if (!this.changed.$listed(id)) {
        this.changed.people.people = h.append(
          this.changed.people.people,
          Object.assign(new peopleLib.Person(), { id: h.clone(id), name: `User ${id}` }),
        );
      }
    }
    if (!h.equal(this.changed.people, before)) {
      let list = h.clone(this.changed.people);
      hostLib.put(this.host, "changed", list);
    }
  }
  $open(person) {
    let edit = h.clone(h.get(this.$edits(), person)) ?? new Edit();
    this.who = undefined;
    this.confirming = false;
    {
      let answer = this.host.ask("people.get", { person: person }, "person");
      if (answer != null) {
        this.$person_answered(answer);
      }
    }
    this.editing = [person, edit];
    this.$draw_dialog();
  }
  $relist(person, saved) {
    if (!saved) {
      this.changed.$remove(this.host, person);
      return;
    }

    let value23 = h.clone(this.who) ?? "";
    let name = value23[0];
    let avatar = value23[1];
    {
      const value24 = h.find(h.iter(this.changed.people.people), (listed) => h.equal(listed.id, person));
      if (value24 != null) {
        let listed = value24;

        if (!h.is_empty(name)) {
          listed.name = name;
        }

        if (!h.is_empty(avatar)) {
          listed.avatar = avatar;
        }
      } else if (value24 == null) {
        this.changed.people.people = h.append(
          this.changed.people.people,
          Object.assign(new peopleLib.Person(), {
            id: person,
            name: (() => {
              if (h.is_empty(name)) {
                return `User ${person}`;
              } else {
                return name;
              }
            })(),
            avatar: avatar,
          }),
        );
      }
    }
    let list = h.clone(this.changed.people);
    hostLib.put(this.host, "changed", list);
  }
  $reset_all() {
    hostLib.put(this.host, "edits", Object.create(null));
    this.changed.people.people = h.clear(this.changed.people.people);
    let list = h.clone(this.changed.people);
    hostLib.put(this.host, "changed", list);
    indexLib.refresh_identity(undefined);
    uiLib.toast("Reset every changed user");
  }
  $identity(request) {
    try {
      if (request.server != null && !this.host.boolean("servers")) {
        return undefined;
      }

      if (request.server == null && !this.host.boolean("dms")) {
        return undefined;
      }

      let places = chosen_places((key) => this.host.boolean(key));
      if (h.is_some_and(places, h.is_empty)) {
        return undefined;
      }

      let answer = h.requireValue(h.and_then(h.get(this.$edits(), request.person), (v) => v.$answer()));
      {
        let places26 = places;
        if (places26 != null) {
          answer["places"] = h.collect(h.map(h.iter(places26), (place) => h.enumName(place)));
        }
      }
      return answer;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.changed.$load(this.host);
    this.$settle();
    this.$draw_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw_page();
    }

    for (const item27 of h.items(answers.replies)) {
      let tag = item27[0];
      let answer = item27[1];
      if (this.changed.$answered(tag, answer)) {
        this.$draw_page();
      } else {
        if (h.equal(tag, "person") && this.editing != null) {
          this.$person_answered(answer);
          this.$draw_dialog();
        }
      }
    }
  }
  $input(_ctx, input) {
    const value28 = input;
    if (
      value28?.kind === "menu" &&
      (() => {
        let action = value28.action;
        let target = value28.target;
        return h.equal(action, "edit");
      })()
    ) {
      let action = value28.action;
      let target = value28.target;
      this.$open(target);
    } else if (
      value28?.kind === "widget" &&
      (() => {
        let slot = value28.slot;
        let id = value28.id;
        let value = value28.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value28.slot;
      let id = value28.id;
      let value = value28.value;

      if (h.equal(id, "#opened")) {
        this.changed.$refresh(this.host);
        this.$draw_page();
      } else {
        if (h.equal(id, "reset_all")) {
          this.editing = undefined;
          this.confirming = true;
          uiLib.dialog(
            uiLib.tree([
              uiLib.row([uiLib.title("Reset all")]),
              uiLib.row([uiLib.text("Are you sure you want to reset all Users?")]),
              uiLib.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
            ]),
          );
        } else {
          let value29;
          let index;
          if (
            ((value29 = h.and_then(h.strip_prefix(id, "open."), (index) => h.ok(h.parse(index)))),
            value29 != null) &&
            ((index = value29), true)
          ) {
            let value30;
            let person;
            if (
              ((value30 = h.map(h.get(this.changed.people.people, index), (person) => h.clone(person.id))),
              value30 != null) &&
              ((person = value30), true)
            ) {
              this.$open(person);
            }
          } else {
            let before = h.collect(h.map(h.iter(this.changed.people.people), (person) => h.clone(person.id)));
            if (this.changed.$input(this.host, id, value)) {
              let now = h.collect(h.map(h.iter(this.changed.people.people), (person) => h.clone(person.id)));
              {
                let value31;
                let added;
                if (
                  ((value31 = h.clone(h.find(h.iter(now), (id32) => !h.contains(before, id32)))),
                  value31 != null) &&
                  ((added = value31), true)
                ) {
                  this.changed.$remove(this.host, added);
                  this.$open(added);
                } else {
                  let all = h.records(hostLib.get(this.host, "edits"), Edit);
                  h.retain(all, (person, arg33) => h.contains(now, person));
                  hostLib.put(this.host, "edits", all);
                  indexLib.refresh_identity(undefined);
                }
              }
              this.$draw_page();
            } else {
              if (this.changed.$take_redraw()) {
                this.$draw_page();
              }
            }
          }
        }
      }
    } else if (
      value28?.kind === "widget" &&
      (() => {
        let slot = value28.slot;
        let id = value28.id;
        return h.equal(slot, "dialog") && this.confirming;
      })()
    ) {
      let slot = value28.slot;
      let id = value28.id;

      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (h.equal(id, "reset_all_yes")) {
        this.$reset_all();
        this.$draw_page();
      }
    } else if (
      value28?.kind === "widget" &&
      (() => {
        let slot = value28.slot;
        let id = value28.id;
        let value = value28.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value28.slot;
      let id = value28.id;
      let value = value28.value;
      {
        let value34 = this.editing;
        if (!(value34 != null)) {
          return;
        }
        let person = value34[0];
        let edit = value34[1];
        {
          const value35 = h.as_str(id);
          if (value35 === "name") {
            edit.name = value;
          } else if (value35 === "colour") {
            let colour = uiLib.hex_colour(value);
            if (colour != null) {
              edit.colour = colour;
            } else {
              if (h.is_empty(value.trim())) {
                edit.colour = h.clear(edit.colour);
              }
            }
          } else if (value35 === "avatar") {
            edit.avatar = value;
          } else if (value35 === "banner") {
            edit.banner = value;
          } else if (value35 === "pronouns") {
            edit.pronouns = value;
          } else if (value35 === "save" || value35 === "reset") {
            let person37 = h.clone(person);
            let all = h.records(hostLib.get(this.host, "edits"), Edit);
            let saved = h.equal(id, "save") && edit.$answer() != null;
            if (saved) {
              h.insert(all, h.clone(person37), h.clone(edit));
            } else {
              h.remove(all, person37);
            }

            hostLib.put(this.host, "edits", all);
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            this.$relist(person37, saved);
            this.$draw_page();
            let name = h.otherwise(
              h.map(
                h.take(this.who, (v) => (this.who = undefined)),
                (arg38) => {
                  let name = arg38[0];
                  return name;
                },
              ),
              () => "them",
            );
            uiLib.toast(
              (() => {
                if (saved) {
                  return `Saved ${name}'s Local user settings: they show the next time their profile opens`;
                } else {
                  return `Reset ${name}`;
                }
              })(),
            );
          } else {
          }
        }
      }
    } else if (
      value28?.kind === "dismissed" &&
      (() => {
        let slot = value28.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value28.slot;

      this.editing = undefined;
      this.confirming = false;
    } else {
    }
  }
}
const plugin = EditUsers.default_();
register({
  identity(request) {
    return plugin.$identity(request);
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
