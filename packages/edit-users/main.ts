import { register, type Answer, type Person } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  clone,
  contains,
  enumName,
  equal,
  filter as filterValue,
  get as getField,
  insert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  json_Map_new as json_MapNew,
  map as mapValue,
  parse as parseInteger,
  records,
  remove,
  retain,
  strip_prefix as stripPrefix,
  to_owned as toOwned,
} from "../../kit/helpers";
import { Host, getStored, putStored, settingField, settingRows } from "../../kit/host";
import { refresh_identity as refreshIdentity } from "../../kit/index";
import { Picker, Labels, Person as peoplePerson } from "../../kit/people";
import { marker, migrate } from "../../kit/settings";
import { colour as textColour } from "../../kit/text";
import * as ui from "../../kit/ui";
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
  const chosen = PLACES.filter((item) => {
    const key = item[1];
    return on(key);
  }).map((item) => item[0]);
  return chosen.length !== PLACES.length ? chosen : undefined;
}

/** Yapfast's tabs cell (the kit has no builder for it): one tab per `(label, rows)`. */
export function tabs(id: string, pages: [string, unknown[]][]) {
  const nextPages = pages.map(([label, rows]) => ({
    label,
    rows,
  }));
  return {
    kind: "tabs",
    id,
    tabs: nextPages,
  };
}

/** What an edit changes, for its row on the page. */
export function summary(edit: Edit) {
  const parts = [];
  if (edit.name.trim().length !== 0) {
    parts.push(`Name ${ui.clip(edit.name.trim(), 32)}`);
  }
  const hexColour = ui.hex_colour(edit.colour);
  if (hexColour != null) {
    const colour = hexColour;
    parts.push(colour);
  }
  for (const [what, value] of [
    ["avatar", edit.avatar],
    ["banner", edit.banner],
  ]) {
    if (value.length !== 0) {
      parts.push(what);
    }
  }
  if (edit.pronouns.trim().length !== 0) {
    parts.push(ui.clip(edit.pronouns.trim(), 24));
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
    const out = json_MapNew();
    if (this.name.trim().length !== 0) {
      insert(out, "display_name", ui.clip(this.name.trim(), 64));
    }
    const colourResult = textColour(this.colour);
    if (colourResult != null) {
      const colour = colourResult;
      insert(out, "name_colour", colour);
    }
    for (const [key, value] of [
      ["avatar", this.avatar],
      ["banner", this.banner],
    ]) {
      if (value.startsWith("https://") && value.length <= 2048) {
        insert(out, key, value);
      }
    }
    if (this.pronouns.trim().length !== 0) {
      insert(out, "pronouns", ui.clip(this.pronouns.trim(), 64));
    }
    return !isEmpty(out) ? out : undefined;
  }
}

const host = new Host();
/** Whom the open dialog edits, and what it holds so far. */
let currentEditing: [string, Edit] | undefined;
/** The edited person's name and avatar, as `people.get` answered. */
let who: [string, string] | undefined;
/** The changed people, by name with their avatars (their edits are in storage `edits`); also offers people to edit. */
const changed = Picker.named("changed")
  .withLabels(
    Object.assign(Labels.defaults(), {
      list: "Changed Users",
      add: "Edit a person",
      empty_except:
        "Nobody changed yet. Pick someone below, or choose Local user settings in a person's menu.",
    }),
  )
  .withFixed(false);
/** Whether the dialog asks to reset everyone. */
let confirming = false;

function editsById() {
  const all = records(getStored(host, "edits"), Edit);
  const moved = getStored(host, marker("people", "people_rows")) ?? false;
  for (const row of moved ? [] : settingRows(host, "people")) {
    const id = settingField(row, "id");
    if (id.length === 0) continue;
    insert(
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
function drawDialog() {
  const editing = currentEditing;
  if (editing == null) return;
  const [person, edit] = editing;
  const placeholder = `User ${person}`;
  const known =
    mapValue(who, (item) => {
      const name = item[0];
      return name;
    }) ??
    filterValue(
      changed.people.people.find((listed) => listed.id === person)?.name,
      (name) => !isEmpty(name) && name !== placeholder,
    );
  const name = known ?? "Their name";
  const avatar =
    filterValue(
      mapValue(who, (item) => {
        const avatar = item[1];
        return avatar;
      }),
      (avatar) => avatar.length !== 0,
    ) ?? "https://…";
  const user = ui.group("Local Username", [ui.row([ui.input("name", ui.clip(name, 64), edit.name)])]);
  user.push(...ui.group("Avatar", [ui.row([ui.input("avatar", ui.clip(avatar, 64), edit.avatar)])]));
  user.push(...ui.group("Banner", [ui.row([ui.input("banner", "https://…", edit.banner)])]));
  user.push(...ui.group("Pronouns", [ui.row([ui.input("pronouns", "", edit.pronouns)])]));
  const colour = ui.group("Name Color", [ui.row([ui.color("colour", edit.colour)])]);
  const rows = [ui.row([ui.title("Local user settings")])];
  if (known != null) {
    rows.push(ui.row([ui.muted(known)]));
  }
  rows.push(
    ui.row([
      tabs("tab", [
        ["User", user],
        ["Name Color", colour],
      ]),
    ]),
  );
  rows.push(ui.end_buttons([ui.danger("reset", "Reset user"), ui.primary("save", "Save")]));
  ui.dialog(ui.tree(rows));
}
/** `people.get`'s answer: the name and avatar the dialog shows. */
function personAnswered(answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const person = answer.ok;
  if (person == null) return;
  const name =
    (asString(getField(person, "display_name")) || undefined) ?? asString(getField(person, "name")) ?? "";
  if (isEmpty(name)) return;
  const avatar =
    filterValue(asString(getField(person, "avatar")), (avatar) => avatar.startsWith("https://")) ?? "";
  who = [name, avatar];
}
/** The plugin's page: where it changes people (Equicord's setting, BetterDiscord's Change Users in), then BetterDiscord's Changed Users, each a row with Edit and Remove, with Reset all; then a person to edit. */
function drawPage() {
  const edits = editsById();
  const rows = [
    ui.row([ui.settings_form(["servers", "dms"])]),
    ui.row([ui.caption("Change users in")]),
    ui.row([
      ui.settings_form(["in_messages", "in_mentions", "in_members", "in_voice", "in_typing", "in_profile"]),
    ]),
  ];
  const listed = changed.people.people;
  const caption = listed.length === 0 ? "Changed Users" : `Changed Users · ${listed.length}`;
  rows.push(ui.row([ui.caption(caption)]));
  if (listed.length === 0) {
    rows.push(ui.row([ui.muted(changed.labels.empty_except)]));
  }
  for (const [index, person] of listed.entries()) {
    const sub = mapValue(getField(edits, person.id), summary) ?? "";
    rows.push(
      ui.row([
        ui.list_row(person.avatar, person.name, sub, true, [
          ui.ghost(`open.${index}`, "Edit"),
          ui.ghost(`changed.remove.${index}`, "Remove"),
        ]),
      ]),
    );
  }
  const skip = 1 + Math.max(listed.length, 1);
  rows.push(...changed.rows("").slice(skip));
  if (listed.length !== 0) {
    rows.push(
      ui.row([
        ui.setting(
          "Reset all",
          "Every changed user goes back to how Discord shows them.",
          ui.small(ui.secondary("reset_all", "Reset")),
        ),
      ]),
    );
  }
  ui.set_slot("settings.page", ui.tree(rows));
}
/** Once: the old typed list's rows join `edits`; then the picker lists exactly the people who have an edit. */
function settle() {
  migrate(host, "people", "people_rows", toOwned);
  const all = records(getStored(host, "edits"), Edit);
  const rows = getStored(host, "people_rows");
  if (rows != null && Array.isArray(rows)) {
    for (const row of rows) {
      const id = (asString(row?.id) ?? "").trim();
      if (isEmpty(id)) continue;
      const text = (key: string) => asString(row[key]) ?? "";
      const edit = Object.assign(new Edit(), {
        name: text("name"),
        colour: text("colour"),
        avatar: text("avatar"),
        banner: text("banner"),
        pronouns: text("pronouns"),
      });
      if (edit.answer() != null) {
        insert(all, id, edit);
      }
    }
    putStored(host, "edits", all);
    putStored(host, "people_rows", null);
  }
  const nextAll = editsById();
  const before = clone(changed.people);
  retain(changed.people.people, (person) => Object.hasOwn(nextAll, person.id));
  for (const id of Object.keys(nextAll)) {
    if (!changed.listed(id)) {
      changed.people.people.push(
        Object.assign(new peoplePerson(), {
          id,
          name: `User ${id}`,
        }),
      );
    }
  }
  if (!equal(changed.people, before)) {
    const list = clone(changed.people);
    putStored(host, "changed", list);
  }
}
/** The Local user settings window for `person`. */
function open(person: string) {
  const edit = getField(editsById(), person) ?? new Edit();
  who = undefined;
  confirming = false;
  const answer = host.ask(
    "people.get",
    {
      person,
    },
    "person",
  );
  if (answer != null) {
    personAnswered(answer);
  }
  currentEditing = [person, edit];
  drawDialog();
}
/** A saved or reset person: listed or not, with the name and avatar `people.get` gave. */
function relist(person: string, saved: boolean) {
  if (!saved) {
    changed.remove(host, person);
    return;
  }
  const [name, avatar] = who ?? "";
  const found = changed.people.people.find((listed) => listed.id === person);
  if (found != null) {
    const listed = found;
    if (!isEmpty(name)) {
      listed.name = name;
    }
    if (!isEmpty(avatar)) {
      listed.avatar = avatar;
    }
  } else {
    changed.people.people.push(
      Object.assign(new peoplePerson(), {
        id: person,
        name: isEmpty(name) ? `User ${person}` : name,
        avatar,
      }),
    );
  }
  const list = clone(changed.people);
  putStored(host, "changed", list);
}

function resetAll() {
  putStored(host, "edits", Object.create(null));
  changed.people.people = [];
  const list = clone(changed.people);
  putStored(host, "changed", list);
  refreshIdentity(undefined);
  ui.toast("Reset every changed user");
}

register({
  identity(request: Person) {
    if (request.server != null && !host.boolean("servers")) return;
    if (request.server == null && !host.boolean("dms")) return;
    const places = chosenPlaces((key) => host.boolean(key));
    if (matchesValue(places, isEmpty)) return;
    const answer = andThen(getField(editsById(), request.person), (v) => v.answer());
    if (answer == null) return;
    if (places != null) {
      answer.places = places.map((place) => enumName(place));
    }
    return answer;
  },
  activate() {
    host.load(manifest);
    changed.load(host);
    settle();
    drawPage();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "edit") {
      const target = input.target;
      open(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        changed.refresh(host);
        drawPage();
      } else if (id === "reset_all") {
        currentEditing = undefined;
        confirming = true;
        ui.dialog(
          ui.tree([
            ui.row([ui.title("Reset all")]),
            ui.row([ui.text("Are you sure you want to reset all Users?")]),
            ui.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
          ]),
        );
      } else {
        const match = parseInteger(stripPrefix(id, "open."));
        if (match != null) {
          const index = match;
          const mapped = getField(changed.people.people, index)?.id;
          if (mapped != null) {
            const person = mapped;
            open(person);
          }
        } else {
          const before = changed.people.people.map((person) => person.id);
          if (changed.handleInput(host, id, value)) {
            const now = changed.people.people.map((person) => person.id);
            const added = now.find((nextId) => !contains(before, nextId));
            if (added != null) {
              changed.remove(host, added);
              open(added);
            } else {
              const all = records(getStored(host, "edits"), Edit);
              retain(all, (person, item) => now.includes(person));
              putStored(host, "edits", all);
              refreshIdentity(undefined);
            }
            drawPage();
          } else if (changed.takeRedraw()) {
            drawPage();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && confirming) {
      const id = input.id;
      confirming = false;
      ui.clear_slot("dialog");
      if (id === "reset_all_yes") {
        resetAll();
        drawPage();
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = currentEditing;
      if (editing == null) return;
      const [person, edit] = editing;
      if (id === "name") {
        edit.name = value;
      } else if (id === "colour") {
        const colour = ui.hex_colour(value);
        if (colour != null) {
          edit.colour = colour;
        } else if (value.trim().length === 0) {
          edit.colour = "";
        }
      } else if (id === "avatar") {
        edit.avatar = value;
      } else if (id === "banner") {
        edit.banner = value;
      } else if (id === "pronouns") {
        edit.pronouns = value;
      } else if (id === "save" || id === "reset") {
        const all = records(getStored(host, "edits"), Edit);
        const saved = id === "save" && edit.answer() != null;
        if (saved) {
          insert(all, person, clone(edit));
        } else {
          remove(all, person);
        }
        putStored(host, "edits", all);
        currentEditing = undefined;
        ui.clear_slot("dialog");
        relist(person, saved);
        drawPage();
        const name = who?.[0] ?? "them";
        who = undefined;
        ui.toast(
          saved
            ? `Saved ${name}'s Local user settings: they show the next time their profile opens`
            : `Reset ${name}`,
        );
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentEditing = undefined;
      confirming = false;
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    if (answers.touched()) {
      drawPage();
    }
    for (const [tag, answer] of answers.replies) {
      if (changed.handleResults(tag, answer)) {
        drawPage();
      } else if (tag === "person" && currentEditing != null) {
        personAnswered(answer);
        drawDialog();
      }
    }
  },
});
