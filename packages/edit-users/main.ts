import { register, type Answer, type Batch, type Person } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored, settingField, settingRows } from "../../kit/host";
import { refresh_identity } from "../../kit/index";
import * as peopleLib from "../../kit/people";
import { marker, migrate } from "../../kit/settings";
import { colour as textColour } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const PLACES = [
  ["Message", "in_messages"],
  ["Mention", "in_mentions"],
  ["MemberList", "in_members"],
  ["Voice", "in_voice"],
  ["Typing", "in_typing"],
  ["Profile", "in_profile"],
];

/** The places switched on: `undefined` when all are (the answer then names none), an empty list when none is. */
export function chosenPlaces(on: (value: string) => boolean) {
  const chosen = h.collect(
    h.map(
      h.filter(h.iter(PLACES), (item) => {
        const key = item[1];
        return on(key);
      }),
      (item) => item[0],
    ),
  );
  return !h.equal(chosen.length, PLACES.length) ? chosen : undefined;
}

/** Yapfast's tabs cell (the kit has no builder for it): one tab per `(label, rows)`. */
export function tabs(id: string, pages: any) {
  const nextPages = h.collect(
    h.map(h.iter(pages), (item) => {
      const [label, rows] = item;
      return {
        label,
        rows,
      };
    }),
  );
  return {
    kind: "tabs",
    id,
    tabs: nextPages,
  };
}

/** What an edit changes, for its row on the page. */
export function summary(edit: Edit) {
  let parts = [];
  if (edit.name.trim().length !== 0) {
    parts.push(`Name ${uiLib.clip(edit.name.trim(), 32)}`);
  }
  const hexColourResult = uiLib.hex_colour(edit.colour);
  if (hexColourResult != null) {
    const colour = hexColourResult;
    parts.push(colour);
  }
  for (const item of [
    ["avatar", edit.avatar],
    ["banner", edit.banner],
  ]) {
    const [what, value] = item;
    if (!h.is_empty(value)) {
      parts.push(what);
    }
  }
  if (edit.pronouns.trim().length !== 0) {
    parts.push(uiLib.clip(edit.pronouns.trim(), 24));
  }
  return parts.join(" \u{b7} ");
}

export class Edit {
  name = "";
  colour = "";
  avatar = "";
  banner = "";
  pronouns = "";

  /** The identity answer: only what was set. */
  answer() {
    const out = h.json_Map_new();
    if (this.name.trim().length !== 0) {
      h.insert(out, "display_name", uiLib.clip(this.name.trim(), 64));
    }
    const colourResult = textColour(this.colour);
    if (colourResult != null) {
      const colour = colourResult;
      h.insert(out, "name_colour", colour);
    }
    for (const item of [
      ["avatar", this.avatar],
      ["banner", this.banner],
    ]) {
      const [key, value] = item;
      if (h.starts_with(value, "https://") && h.len(value) <= 2048) {
        h.insert(out, key, value);
      }
    }
    if (this.pronouns.trim().length !== 0) {
      h.insert(out, "pronouns", uiLib.clip(this.pronouns.trim(), 64));
    }
    return !h.is_empty(out) ? out : undefined;
  }
}

export class EditUsers {
  host = new Host();

  /** Whom the open dialog edits, and what it holds so far. */
  editing: [string, Edit] | undefined = undefined;

  /** The edited person's name and avatar, as `people.get` answered. */
  who: [string, string] | undefined = undefined;

  /** The changed people, by name with their avatars (their edits are in storage `edits`); also offers people to edit. */
  changed = peopleLib.Picker.defaults();

  /** Whether the dialog asks to reset everyone. */
  confirming = false;

  static defaults() {
    return Object.assign(new EditUsers(), {
      host: new Host(),
      editing: undefined,
      who: undefined,
      changed: peopleLib.Picker.named("changed")
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Changed Users",
            add: "Edit a person",
            empty_except:
              "Nobody changed yet. Pick someone below, or choose Local user settings in a person's menu.",
          }),
        )
        .withFixed(false),
      confirming: false,
    });
  }

  edits() {
    const all = h.records(getStored(this.host, "edits"), Edit);
    const moved = getStored(this.host, marker("people", "people_rows")) ?? false;
    for (const row of moved ? [] : settingRows(this.host, "people")) {
      const id = settingField(row, "id");
      if (id.length === 0) continue;
      h.insert(
        all,
        id,
        Object.assign(new Edit(), {
          name: settingField(row, "name"),
          colour: settingField(row, "colour"),
          avatar: settingField(row, "avatar"),
          banner: settingField(row, "banner"),
          pronouns: settingField(row, "pronouns"),
        }),
      );
    }
    return all;
  }

  /** EditUsers' "Local user settings" window: the person's name under the header, a User tab and a Name Color tab, and Save. */
  drawDialog() {
    const editing = this.editing;
    if (editing == null) return;
    const [person, edit] = editing;
    const placeholder = `User ${person}`;
    const known = h.otherwise(
      h.map(this.who, (item) => {
        const name = item[0];
        return name;
      }),
      () =>
        h.filter(
          h.map(
            this.changed.people.people.find((listed) => h.equal(listed.id, person)),
            (listed) => h.clone(listed.name),
          ),
          (name) => !h.is_empty(name) && !h.equal(name, placeholder),
        ),
    );
    const name = h.otherwise(h.clone(known), () => "Their name");
    const avatar =
      h.filter(
        h.map(this.who, (item) => {
          const avatar = item[1];
          return avatar;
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
    const colour = uiLib.group("Name Color", [uiLib.row([uiLib.color("colour", edit.colour)])]);
    let rows = [uiLib.row([uiLib.title("Local user settings")])];
    if (known != null) {
      rows.push(uiLib.row([uiLib.muted(known)]));
    }
    rows.push(
      uiLib.row([
        tabs("tab", [
          ["User", user],
          ["Name Color", colour],
        ]),
      ]),
    );
    rows.push(uiLib.end_buttons([uiLib.danger("reset", "Reset user"), uiLib.primary("save", "Save")]));
    uiLib.dialog(uiLib.tree(rows));
  }

  /** `people.get`'s answer: the name and avatar the dialog shows. */
  personAnswered(answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const person = answer.ok;
    if (person == null) return;
    const name =
      h.filter(h.as_str(h.get(person, "display_name")), (name) => !h.is_empty(name)) ??
      h.as_str(h.get(person, "name")) ??
      "";
    if (h.is_empty(name)) return;
    const avatar =
      h.filter(h.as_str(h.get(person, "avatar")), (avatar) => h.starts_with(avatar, "https://")) ?? "";
    this.who = [name, avatar];
  }

  /** The plugin's page: where it changes people (Equicord's setting, BetterDiscord's Change Users in), then BetterDiscord's Changed Users, each a row with Edit and Remove, with Reset all; then a person to edit. */
  drawPage() {
    const edits = this.edits();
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
    const listed = this.changed.people.people;
    const caption = listed.length === 0 ? "Changed Users" : `Changed Users · ${listed.length}`;
    rows.push(uiLib.row([uiLib.caption(caption)]));
    if (listed.length === 0) {
      rows.push(uiLib.row([uiLib.muted(this.changed.labels.empty_except)]));
    }
    for (const item of h.items(h.enumerate(h.iter(listed)))) {
      const [index, person] = item;
      const sub = h.map(h.get(edits, person.id), summary) ?? "";
      rows.push(
        uiLib.row([
          uiLib.list_row(person.avatar, person.name, sub, true, [
            uiLib.ghost(`open.${index}`, "Edit"),
            uiLib.ghost(`changed.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    const skip = 1 + Math.max(listed.length, 1);
    rows = h.extended(rows, h.skip(h.iter(this.changed.rows("")), skip));
    if (listed.length !== 0) {
      rows.push(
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

  /** Once: the old typed list's rows join `edits`; then the picker lists exactly the people who have an edit. */
  settle() {
    migrate(this.host, "people", "people_rows", h.to_owned);
    const all = h.records(getStored(this.host, "edits"), Edit);
    const rows = getStored(this.host, "people_rows");
    if (rows != null && Array.isArray(rows)) {
      for (const row of rows) {
        const id = (h.as_str(row?.id) ?? "").trim();
        if (h.is_empty(id)) continue;
        const text = (key: string) => h.as_str(row[key]) ?? "";
        const edit = Object.assign(new Edit(), {
          name: text("name"),
          colour: text("colour"),
          avatar: text("avatar"),
          banner: text("banner"),
          pronouns: text("pronouns"),
        });
        if (edit.answer() != null) {
          h.insert(all, id, edit);
        }
      }
      putStored(this.host, "edits", all);
      putStored(this.host, "people_rows", null);
    }
    const nextAll = this.edits();
    const before = h.clone(this.changed.people);
    h.retain(this.changed.people.people, (person) => h.contains_key(nextAll, person.id));
    for (const item of h.items(h.keys(nextAll))) {
      const id = item;
      if (!this.changed.listed(id)) {
        this.changed.people.people.push(
          Object.assign(new peopleLib.Person(), {
            id: h.clone(id),
            name: `User ${id}`,
          }),
        );
      }
    }
    if (!h.equal(this.changed.people, before)) {
      const list = h.clone(this.changed.people);
      putStored(this.host, "changed", list);
    }
  }

  /** The Local user settings window for `person`. */
  open(person: string) {
    const edit = h.clone(h.get(this.edits(), person)) ?? new Edit();
    this.who = undefined;
    this.confirming = false;
    const answer = this.host.ask(
      "people.get",
      {
        person,
      },
      "person",
    );
    if (answer != null) {
      this.personAnswered(answer);
    }
    this.editing = [person, edit];
    this.drawDialog();
  }

  /** A saved or reset person: listed or not, with the name and avatar `people.get` gave. */
  relist(person: string, saved: boolean) {
    if (!saved) {
      this.changed.remove(this.host, person);
      return;
    }
    const entry = h.clone(this.who) ?? "";
    const [name, avatar] = entry;
    const findResult = this.changed.people.people.find((listed) => h.equal(listed.id, person));
    if (findResult != null) {
      const listed = findResult;
      if (!h.is_empty(name)) {
        listed.name = name;
      }
      if (!h.is_empty(avatar)) {
        listed.avatar = avatar;
      }
    } else {
      this.changed.people.people.push(
        Object.assign(new peopleLib.Person(), {
          id: person,
          name: h.is_empty(name) ? `User ${person}` : name,
          avatar,
        }),
      );
    }
    const list = h.clone(this.changed.people);
    putStored(this.host, "changed", list);
  }

  resetAll() {
    putStored(this.host, "edits", Object.create(null));
    this.changed.people.people = h.clear(this.changed.people.people);
    const list = h.clone(this.changed.people);
    putStored(this.host, "changed", list);
    refresh_identity(undefined);
    uiLib.toast("Reset every changed user");
  }

  identity(request: Person) {
    try {
      if (request.server != null && !this.host.boolean("servers")) return;
      if (request.server == null && !this.host.boolean("dms")) return;
      const places = chosenPlaces((key) => this.host.boolean(key));
      if (h.is_some_and(places, h.is_empty)) return;
      const answer = h.requireValue(h.and_then(h.get(this.edits(), request.person), (v) => v.answer()));
      if (places != null) {
        answer.places = places.map((place) => h.enumName(place));
      }
      return answer;
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.changed.load(this.host);
    this.settle();
    this.drawPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.drawPage();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.changed.handleResults(tag, answer)) {
        this.drawPage();
      } else if (tag === "person" && this.editing != null) {
        this.personAnswered(answer);
        this.drawDialog();
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "edit") {
      const target = input.target;
      this.open(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.changed.refresh(this.host);
        this.drawPage();
      } else if (id === "reset_all") {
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
        const andThenResult = h.and_then(h.strip_prefix(id, "open."), (index) => h.ok(h.parse(index)));
        if (andThenResult != null) {
          const index = andThenResult;
          const mapResult = h.map(h.get(this.changed.people.people, index), (person) => h.clone(person.id));
          if (mapResult != null) {
            const person = mapResult;
            this.open(person);
          }
        } else {
          const before = this.changed.people.people.map((person) => h.clone(person.id));
          if (this.changed.handleInput(this.host, id, value)) {
            const now = this.changed.people.people.map((person) => h.clone(person.id));
            const added = h.clone(now.find((nextId) => !h.contains(before, nextId)));
            if (added != null) {
              this.changed.remove(this.host, added);
              this.open(added);
            } else {
              const all = h.records(getStored(this.host, "edits"), Edit);
              h.retain(all, (person, item) => h.contains(now, person));
              putStored(this.host, "edits", all);
              refresh_identity(undefined);
            }
            this.drawPage();
          } else if (this.changed.takeRedraw()) {
            this.drawPage();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && this.confirming) {
      const id = input.id;
      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (id === "reset_all_yes") {
        this.resetAll();
        this.drawPage();
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = this.editing;
      if (editing == null) return;
      const [person, edit] = editing;
      if (id === "name") {
        edit.name = value;
      } else if (id === "colour") {
        const colour = uiLib.hex_colour(value);
        if (colour != null) {
          edit.colour = colour;
        } else if (value.trim().length === 0) {
          edit.colour = h.clear(edit.colour);
        }
      } else if (id === "avatar") {
        edit.avatar = value;
      } else if (id === "banner") {
        edit.banner = value;
      } else if (id === "pronouns") {
        edit.pronouns = value;
      } else if (id === "save" || id === "reset") {
        const all = h.records(getStored(this.host, "edits"), Edit);
        const saved = id === "save" && edit.answer() != null;
        if (saved) {
          h.insert(all, h.clone(person), h.clone(edit));
        } else {
          h.remove(all, person);
        }
        putStored(this.host, "edits", all);
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        this.relist(person, saved);
        this.drawPage();
        const name = h.otherwise(
          h.map(
            h.take(this.who, (v) => (this.who = undefined)),
            (item) => item[0],
          ),
          () => "them",
        );
        uiLib.toast(
          saved
            ? `Saved ${name}'s Local user settings: they show the next time their profile opens`
            : `Reset ${name}`,
        );
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.editing = undefined;
      this.confirming = false;
    }
  }
}

const plugin = EditUsers.defaults();
register({
  identity(request) {
    return plugin.identity(request);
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
