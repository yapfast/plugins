import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as uiLib from "../../kit/ui";
export const UNDO_MS = 6000;
export const COLOURS = [
  ["#5865f2", "Blurple (default)"],
  ["#1abc9c", "Teal"],
  ["#2ecc71", "Green"],
  ["#3498db", "Blue"],
  ["#9b59b6", "Purple"],
  ["#e91e63", "Magenta"],
  ["#f1c40f", "Gold"],
  ["#e67e22", "Orange"],
  ["#e74c3c", "Red"],
  ["#95a5a6", "Light grey"],
  ["#607d8b", "Blue grey"],
  ["#11806a", "Dark teal"],
  ["#1f8b4c", "Dark green"],
  ["#206694", "Dark blue"],
  ["#71368a", "Dark purple"],
  ["#ad1457", "Dark magenta"],
  ["#c27c0e", "Dark gold"],
  ["#a84300", "Dark orange"],
  ["#992d22", "Dark red"],
  ["#979c9f", "Grey"],
  ["#546e7a", "Dark blue grey"],
];
export function same_servers(a, b) {
  let a1 = foldersLib.servers(a);
  let b2 = foldersLib.servers(b);
  h.sort_unstable(a1);
  h.sort_unstable(b2);
  return h.equal(a1, b2);
}
export function folder_ids(list) {
  try {
    return h.collect(
      h.filter_map(h.iter(list), (e) => {
        try {
          return h.requireValue(e.folder).id;
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function swatch_of(colour) {
  const value3 = colour;
  if (value3 == null) {
    return 0;
  } else if (value3 != null) {
    let colour4 = value3;
    return h.position(h.iter(COLOURS), (arg5) => {
      let hex = arg5[0];
      return h.eq_ignore_ascii_case(hex, colour4);
    });
  }
}
export function sent_colour(colour) {
  return h.filter(h.and_then(colour, lookLib.own_colour), (c) => !h.equal(c, COLOURS[0][0]));
}
export function with_settings(list, folder, name, colour) {
  try {
    let name6 = h.filter(name.trim(), (n) => !h.is_empty(n));
    let colour7 = sent_colour(colour);
    let list8 = h.clone(list);
    let found = h.requireValue(
      h.find(
        h.filter_map(h.iter(list8), (e) => e.folder),
        (f) => h.equal(f.id, folder),
      ),
    );
    let now = [
      h.clone(found.name),
      h.filter(h.and_then(found.colour, lookLib.own_colour), (c) => !h.equal(c, COLOURS[0][0])),
    ];
    if (h.equal(now, [h.clone(name6), h.clone(colour7)])) {
      return undefined;
    }

    found.name = name6;
    found.colour = colour7;
    return list8;
  } catch (error) {
    return h.propagate(error);
  }
}
export function new_plain_folders(before, after) {
  let old = folder_ids(before);
  return h.collect(
    h.filter(
      h.filter_map(
        h.filter(
          h.filter_map(h.iter(after), (e) => e.folder),
          (f) => f.colour == null,
        ),
        (f) => h.clone(f.id),
      ),
      (id) => !h.contains(old, h.as_str(id)),
    ),
  );
}
export function dialog(draft) {
  let chosen = h.filter(swatch_of(draft.colour), (arg9) => draft.own == null);
  let tiles = h.collect(
    h.map(h.enumerate(h.iter(COLOURS)), (arg10) => {
      let i = arg10[0];
      let name = arg10[1][1];
      let tile = {
        kind: "tile",
        id: `c.${i}`,
        text: "",
        src: `asset:assets/swatch-${h.format(i, "02")}.png`,
        width: 40,
        selected: h.equal(chosen, i),
        tooltip: name,
      };
      return tile;
    }),
  );
  let rows = [
    uiLib.row([uiLib.title("Folder settings")]),
    uiLib.row([uiLib.caption("Folder name")]),
    uiLib.row([uiLib.input("name", "", draft.name)]),
    uiLib.row([uiLib.caption("Folder colour")]),
    uiLib.row([uiLib.grid(7, tiles)]),
  ];
  {
    let value11;
    let own;
    if (((value11 = draft.own), value11 != null) && ((own = value11), true)) {
      rows = h.append(rows, uiLib.row([uiLib.swatch(own, `Its colour now, set elsewhere: ${own}`)]));
    }
  }
  rows = h.append(rows, uiLib.dialog_buttons(["cancel", "Cancel"], ["save", "Done"], "primary"));
  return uiLib.tree(rows);
}
export class Draft {
  folder = "";
  name = "";
  colour = undefined;
  own = undefined;
}
export class ListUndo {
  host = new hostLib.Host();
  known = undefined;
  undo = undefined;
  expect = [];
  shown = 0;
  draft = undefined;
  $read() {
    const value12 = foldersLib.folders().$call();
    if (h.has(value12, "ok")) {
      let r = value12;
      return foldersLib.read(r);
    } else {
      return undefined;
    }
  }
  $write(list, tag) {
    this.expect = h.append(this.expect, h.clone(list));
    h.truncate(this.expect, 4);
    {
      let answer = foldersLib.arrange(list).$ask(this.host, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    if (
      (() => {
        const value14 = answer;
        if (h.has(value14, "ok")) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      return;
    }

    this.expect = h.clear(this.expect);
    uiLib.toast(
      (() => {
        const value15 = tag;
        if (value15 === "undo") {
          return "Couldn't put your server list back";
        } else {
          return "Couldn't change the server list";
        }
      })(),
    );
  }
  $banner() {
    return uiLib.tree([
      uiLib.row([
        uiLib.icon_text("folder", "Your server list changed."),
        uiLib.at_end(uiLib.small(uiLib.ghost("undo", "Undo"))),
        uiLib.small(uiLib.ghost("dismiss", "Dismiss")),
      ]),
    ]);
  }
  $show_undo() {
    this.shown = h.wrapping_add(this.shown, 1);
    uiLib.set_slot("banner", this.$banner());
    hostLib.post("timers.after", { interval_ms: UNDO_MS, tag: `undo_gone.${this.shown}` });
  }
  $changed(list) {
    {
      let value16;
      let at;
      if (
        ((value16 = h.position(h.iter(this.expect), (w) => h.equal(w, list))), value16 != null) &&
        ((at = value16), true)
      ) {
        h.drain(this.expect, h.range(0, at + 1));
        this.known = list;
        return;
      }
    }
    let value17 = this.known;
    this.known = h.clone(list);
    if (!(value17 != null)) {
      return;
    }
    let before = value17;
    if (h.equal(before, list)) {
      return;
    }

    if (!same_servers(before, list)) {
      this.$drop_undo();
      return;
    }

    if (this.host.boolean("undo")) {
      if (this.undo == null) {
        this.undo = h.clone(before);
      }

      this.$show_undo();
    }

    {
      let value18;
      let colour;
      if (
        this.host.boolean("colour_new") &&
        ((value18 = lookLib.own_colour(this.host.string("new_colour"))), value18 != null) &&
        ((colour = value18), true)
      ) {
        let fresh = new_plain_folders(before, list);
        if (!h.is_empty(fresh)) {
          let value19 = this.$read();
          if (!(value19 != null)) {
            return;
          }
          let coloured = value19;
          let current = h.clone(coloured);
          for (const item20 of h.items(
            h.filter_map(
              h.filter(h.iter(coloured), (e) => h.is_some_and(e.folder, (f) => f.colour == null)),
              (e) => e.folder,
            ),
          )) {
            let folder = item20;
            if (h.is_some_and(folder.id, (id) => h.contains(fresh, id))) {
              folder.colour = sent_colour(colour);
            }
          }
          if (!h.equal(coloured, current)) {
            this.$write(coloured, "colour");
          }
        }
      }
    }
  }
  $drop_undo() {
    if (h.take(this.undo, (v) => (this.undo = undefined)) != null) {
      uiLib.clear_slot("banner");
    }
  }
  $undo_now() {
    let value21 = h.take(this.undo, (v) => (this.undo = undefined));
    if (!(value21 != null)) {
      return;
    }
    let list = value21;
    uiLib.clear_slot("banner");
    let value22 = this.$read();
    if (!(value22 != null)) {
      uiLib.toast("Couldn't put your server list back");
      return;
    }
    let now = value22;
    if (!same_servers(now, list)) {
      uiLib.toast("Couldn't undo: a server was joined or left since");
      return;
    }

    let remembered = h.equal(this.known, now) || h.contains(this.expect, now);
    if (!remembered) {
      uiLib.toast("Couldn't undo: your server list changed again");
      return;
    }

    this.$write(list, "undo");
  }
  $open_settings(target) {
    let value23 = foldersLib.folder_of_target(target);
    if (!(value23 != null)) {
      return;
    }
    let id = value23;
    let value24 = this.$read();
    if (!(value24 != null)) {
      return;
    }
    let list = value24;
    this.known = h.clone(list);
    let value25 = h.and_then(foldersLib.find(list, id), (e) => h.clone(e.folder));
    if (!(value25 != null)) {
      return;
    }
    let folder = value25;
    let colour = h.and_then(folder.colour, lookLib.own_colour);
    let own = h.filter(h.clone(colour), (c) => swatch_of(c) == null);
    this.draft = Object.assign(new Draft(), {
      folder: id,
      name: folder.name ?? "",
      colour: h.filter(colour, (c) => !h.equal(c, COLOURS[0][0])),
      own: own,
    });
    this.$show();
  }
  $show() {
    let value26;
    let draft;
    if (((value26 = this.draft), value26 != null) && ((draft = value26), true)) {
      uiLib.dialog(dialog(draft));
    }
  }
  $widget(id, value) {
    let value27 = this.draft;
    if (!(value27 != null)) {
      return;
    }
    let draft = value27;
    {
      const value28 = id;
      if (value28 === "name") {
        draft.name = value;
      } else if (value28 === "cancel") {
        this.draft = undefined;
        uiLib.clear_slot("dialog");
      } else if (value28 === "save") {
        this.$save();
      } else {
        let value29;
        let index;
        if (
          ((value29 = h.filter(
            h.and_then(h.strip_prefix(id, "c."), (n) => h.ok(h.parse(n))),
            (n) => n < h.len(COLOURS),
          )),
          value29 != null) &&
          ((index = value29), true)
        ) {
          draft.colour = index > 0 ? (() => COLOURS[index][0])() : undefined;
          draft.own = undefined;
          this.$show();
        }
      }
    }
  }
  $save() {
    let value30 = h.take(this.draft, (v) => (this.draft = undefined));
    if (!(value30 != null)) {
      return;
    }
    let draft = value30;
    uiLib.clear_slot("dialog");
    let value31 = this.$read();
    if (!(value31 != null)) {
      return;
    }
    let list = value31;
    let colour = h.clone(draft.colour) ?? h.clone(draft.own);
    {
      let entries = with_settings(list, draft.folder, draft.name, colour);
      if (entries != null) {
        this.$write(entries, "settings");
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.known = this.$read();
    return undefined;
  }
  $timer(_ctx, tag) {
    if (
      h.equal(
        h.and_then(h.strip_prefix(tag, "undo_gone."), (n) => h.ok(h.parse(n))),
        this.shown,
      )
    ) {
      this.$drop_undo();
    }

    return undefined;
  }
  $answered(ctx) {
    for (const item33 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item33[0];
      let answer = item33[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value34;
      let list;
      if (
        h.equal(h.to_string(event.kind), "folders_change") &&
        ((value34 = foldersLib.changed(event.payload)), value34 != null) &&
        ((list = value34), true)
      ) {
        this.$changed(list);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value35 = input;
    if (
      value35?.kind === "menu" &&
      (() => {
        let action = value35.action;
        let target = value35.target;
        return h.equal(action, "settings");
      })()
    ) {
      let action = value35.action;
      let target = value35.target;
      this.$open_settings(target);
    } else if (
      value35?.kind === "widget" &&
      (() => {
        let slot = value35.slot;
        let id = value35.id;
        return h.equal(slot, "banner") && h.equal(id, "undo");
      })()
    ) {
      let slot = value35.slot;
      let id = value35.id;
      this.$undo_now();
    } else if (
      value35?.kind === "widget" &&
      (() => {
        let slot = value35.slot;
        let id = value35.id;
        return h.equal(slot, "banner") && h.equal(id, "dismiss");
      })()
    ) {
      let slot = value35.slot;
      let id = value35.id;
      this.$drop_undo();
    } else if (
      value35?.kind === "widget" &&
      (() => {
        let slot = value35.slot;
        let id = value35.id;
        let value = value35.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value35.slot;
      let id = value35.id;
      let value = value35.value;
      this.$widget(id, value);
    } else if (
      value35?.kind === "dismissed" &&
      (() => {
        let slot = value35.slot;
        return h.equal(slot, "banner");
      })()
    ) {
      let slot = value35.slot;
      this.undo = undefined;
    } else if (
      value35?.kind === "dismissed" &&
      (() => {
        let slot = value35.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value35.slot;
      this.draft = undefined;
    } else {
    }
  }
}
const plugin = new ListUndo();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
