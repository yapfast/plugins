import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import { Host, post } from "../../kit/host";
import { own_colour } from "../../kit/look";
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

/** The same servers, however arranged. */
export function sameServers(a: any[], b: any[]) {
  const a1 = foldersLib.servers(a);
  const b2 = foldersLib.servers(b);
  h.sort_unstable(a1);
  h.sort_unstable(b2);
  return h.equal(a1, b2);
}

export function folderIds(list: any[]) {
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

/** The colour as a swatch index: the default (or none) is 0. */
export function swatchOf(colour: string | undefined) {
  if (colour == null) return 0;
  return h.position(h.iter(COLOURS), (item) => {
    const hex = item[0];
    return h.eq_ignore_ascii_case(hex, colour);
  });
}

/** A colour to send: none for Discord's default. */
export function sentColour(colour: string | undefined) {
  return h.filter(h.and_then(colour, own_colour), (c) => !h.equal(c, COLOURS[0][0]));
}

/** The list with one folder's name and colour set; none when there is no such folder or nothing changes (a blank name is none, the default colour is none). */
export function withSettings(list: any[], folder: string, name: string, colour: string | undefined) {
  try {
    const nextName = h.filter(name.trim(), (n) => n.length !== 0);
    const nextColour = sentColour(colour);
    const nextList = h.clone(list);
    const found = h.requireValue(
      h.find(
        h.filter_map(h.iter(nextList), (e) => e.folder),
        (f) => h.equal(f.id, folder),
      ),
    );
    const now = [
      h.clone(found.name),
      h.filter(h.and_then(found.colour, own_colour), (c) => !h.equal(c, COLOURS[0][0])),
    ];
    if (h.equal(now, [h.clone(nextName), h.clone(nextColour)])) return;
    found.name = nextName;
    found.colour = nextColour;
    return nextList;
  } catch (error) {
    return h.propagate(error);
  }
}

/** Folders this change made: ids that weren't there, with no colour. */
export function newPlainFolders(before: any[], after: any[]) {
  const old = folderIds(before);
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

/** Folder settings, as Discord's: the folder's name (blank names it by its servers) and one of its colours, the first its default; Done sends both. */
export function dialog(draft: Draft) {
  const chosen = h.filter(swatchOf(draft.colour), (item) => draft.own == null);
  const tiles = h.collect(
    h.map(h.enumerate(h.iter(COLOURS)), (item) => {
      const i = item[0];
      const name = item[1][1];
      return {
        kind: "tile",
        id: `c.${i}`,
        text: "",
        src: `asset:assets/swatch-${h.format(i, "02")}.png`,
        width: 40,
        selected: h.equal(chosen, i),
        tooltip: name,
      };
    }),
  );
  let rows = [
    uiLib.row([uiLib.title("Folder settings")]),
    uiLib.row([uiLib.caption("Folder name")]),
    uiLib.row([uiLib.input("name", "", draft.name)]),
    uiLib.row([uiLib.caption("Folder colour")]),
    uiLib.row([uiLib.grid(7, tiles)]),
  ];
  const nextOwn = draft.own;
  if (nextOwn != null) {
    rows.push(uiLib.row([uiLib.swatch(nextOwn, `Its colour now, set elsewhere: ${nextOwn}`)]));
  }
  rows.push(uiLib.dialog_buttons(["cancel", "Cancel"], ["save", "Done"], "primary"));
  return uiLib.tree(rows);
}

export class Draft {
  folder = "";
  name = "";

  /** None is Discord's default colour. */
  colour: string | undefined = undefined;

  /** The colour the folder had when it is none of the swatches (another client picked it): kept until a swatch is chosen. */
  own: string | undefined = undefined;
}

export class ListUndo {
  host = new Host();
  known: any[] | undefined = undefined;

  /** The list before the last change, while the line offers it. */
  undo: any[] | undefined = undefined;

  /** What this plugin wrote and has not yet heard back as a change. */
  expect: any[][] = [];

  /** Which drawing of the line the six-second timer belongs to. */
  shown = 0;
  draft: Draft | undefined = undefined;

  read() {
    const r = foldersLib.folders().call();
    if (h.has(r, "ok")) {
      return foldersLib.read(r);
    } else {
      return;
    }
  }

  write(list: any[], tag: string) {
    this.expect.push(h.clone(list));
    h.truncate(this.expect, 4);
    const answer = foldersLib.arrange(list).ask(this.host, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (!!h.has(answer, "ok")) return;
    this.expect = h.clear(this.expect);
    uiLib.toast(tag === "undo" ? "Couldn't put your server list back" : "Couldn't change the server list");
  }

  banner() {
    return uiLib.tree([
      uiLib.row([
        uiLib.icon_text("folder", "Your server list changed."),
        uiLib.at_end(uiLib.small(uiLib.ghost("undo", "Undo"))),
        uiLib.small(uiLib.ghost("dismiss", "Dismiss")),
      ]),
    ]);
  }

  /** Draws the line over the conversation for six seconds (a later drawing restarts the time; the earlier timer is ignored). */
  showUndo() {
    this.shown = h.wrapping_add(this.shown, 1);
    uiLib.set_slot("banner", this.banner());
    post("timers.after", {
      interval_ms: UNDO_MS,
      tag: `undo_gone.${this.shown}`,
    });
  }

  /** The list changed here or on another client. */
  changed(list: any[]) {
    const at = h.position(h.iter(this.expect), (w) => h.equal(w, list));
    if (at != null) {
      h.drain(this.expect, h.range(0, at + 1));
      this.known = list;
      return;
    }
    const known = this.known;
    this.known = h.clone(list);
    if (known == null) return;
    if (h.equal(known, list)) return;
    if (!sameServers(known, list)) {
      this.dropUndo();
      return;
    }
    if (this.host.boolean("undo")) {
      if (this.undo == null) {
        this.undo = h.clone(known);
      }
      this.showUndo();
    }
    let entry;
    let colour;
    if (
      this.host.boolean("colour_new") &&
      ((entry = own_colour(this.host.string("new_colour"))), entry != null) &&
      ((colour = entry), true)
    ) {
      const fresh = newPlainFolders(known, list);
      if (fresh.length !== 0) {
        const readResult = this.read();
        if (readResult == null) return;
        const coloured = readResult;
        const current = h.clone(coloured);
        for (const item of h.items(
          h.filter_map(
            h.filter(h.iter(coloured), (e) => h.is_some_and(e.folder, (f) => f.colour == null)),
            (e) => e.folder,
          ),
        )) {
          const folder = item;
          if (h.is_some_and(folder.id, (id) => h.contains(fresh, id))) {
            folder.colour = sentColour(colour);
          }
        }
        if (!h.equal(coloured, current)) {
          this.write(coloured, "colour");
        }
      }
    }
  }

  dropUndo() {
    if (h.take(this.undo, (v) => (this.undo = undefined)) != null) {
      uiLib.clear_slot("banner");
    }
  }

  undoNow() {
    const takeResult = h.take(this.undo, (v) => (this.undo = undefined));
    if (takeResult == null) return;
    const list = takeResult;
    uiLib.clear_slot("banner");
    const readResult = this.read();
    if (readResult == null) {
      uiLib.toast("Couldn't put your server list back");
      return;
    }
    const now = readResult;
    if (!sameServers(now, list)) {
      uiLib.toast("Couldn't undo: a server was joined or left since");
      return;
    }
    const remembered = h.equal(this.known, now) || h.contains(this.expect, now);
    if (!remembered) {
      uiLib.toast("Couldn't undo: your server list changed again");
      return;
    }
    this.write(list, "undo");
  }

  openSettings(target: string) {
    const folderOfTargetResult = foldersLib.folder_of_target(target);
    if (folderOfTargetResult == null) return;
    const id = folderOfTargetResult;
    const readResult = this.read();
    if (readResult == null) return;
    const list = readResult;
    this.known = h.clone(list);
    const andThenResult = h.and_then(foldersLib.find(list, id), (e) => h.clone(e.folder));
    if (andThenResult == null) return;
    const folder = andThenResult;
    const colour = h.and_then(folder.colour, own_colour);
    const own = h.filter(h.clone(colour), (c) => swatchOf(c) == null);
    this.draft = Object.assign(new Draft(), {
      folder: id,
      name: folder.name ?? "",
      colour: h.filter(colour, (c) => !h.equal(c, COLOURS[0][0])),
      own,
    });
    this.show();
  }

  show() {
    const nextDraft = this.draft;
    if (nextDraft != null) {
      uiLib.dialog(dialog(nextDraft));
    }
  }

  widget(id: string, value: string) {
    const nextDraft = this.draft;
    if (nextDraft == null) return;
    if (id === "name") {
      nextDraft.name = value;
    } else if (id === "cancel") {
      this.draft = undefined;
      uiLib.clear_slot("dialog");
    } else if (id === "save") {
      this.save();
    } else {
      const index = h.filter(
        h.and_then(h.strip_prefix(id, "c."), (n) => h.ok(h.parse(n))),
        (n) => n < COLOURS.length,
      );
      if (index != null) {
        nextDraft.colour = index > 0 ? COLOURS[index][0] : undefined;
        nextDraft.own = undefined;
        this.show();
      }
    }
  }

  save() {
    const takeResult = h.take(this.draft, (v) => (this.draft = undefined));
    if (takeResult == null) return;
    const draft = takeResult;
    uiLib.clear_slot("dialog");
    const readResult = this.read();
    if (readResult == null) return;
    const list = readResult;
    const colour = h.clone(draft.colour) ?? h.clone(draft.own);
    const entries = withSettings(list, draft.folder, draft.name, colour);
    if (entries != null) {
      this.write(entries, "settings");
    }
  }

  activate() {
    this.host.load(manifest);
    this.known = this.read();
  }

  handleTimer(tag: string) {
    if (
      h.equal(
        h.and_then(h.strip_prefix(tag, "undo_gone."), (n) => h.ok(h.parse(n))),
        this.shown,
      )
    ) {
      this.dropUndo();
    }
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    let entry;
    let list;
    if (
      event.kind === "folders_change" &&
      ((entry = foldersLib.changed(event.payload)), entry != null) &&
      ((list = entry), true)
    ) {
      this.changed(list);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "settings") {
      const target = input.target;
      this.openSettings(target);
    } else if (input.kind === "widget" && input.slot === "banner" && input.id === "undo") {
      this.undoNow();
    } else if (input.kind === "widget" && input.slot === "banner" && input.id === "dismiss") {
      this.dropUndo();
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      this.widget(id, value);
    } else if (input.kind === "dismissed" && input.slot === "banner") {
      this.undo = undefined;
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.draft = undefined;
    }
  }
}

const plugin = new ListUndo();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
