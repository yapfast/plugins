import { post, register, type Answer, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  drain,
  equal,
  filter as filterValue,
  from_utf8 as fromUtf8,
  get as getField,
  has as hasField,
  is_empty as isEmpty,
  is_string as isString,
  json,
  len as lengthOf,
  ok as success,
  parse as parseInteger,
  range,
  remove as removeItem,
  sort_by_key as sortByKey,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  to_string as toString,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";
export const SECTIONS = [
  ["Favouriting", ["click", "whole", "files", "folder", "prevent_duplicates"]],
  ["The tab", ["most", "newest", "folder_sort", "folder_order", "copy_button", "skip_confirm"]],
];

/** The links in a message's text. */
export function links(body: string) {
  return body
    .split(/[\s<>]+/)
    .filter((word) => /^https?:\/\//.test(word))
    .map((word) => word.replace(/[).,]+$/, ""));
}

/** A favourite's label on its button. */
export function label(text: string) {
  const shown = stripPrefix(text, "https://") ?? stripPrefix(text, "http://") ?? text;
  const nextShown = stripPrefix(shown, "www.") ?? shown;
  return ui.clip(nextShown.replaceAll("\n", " "), 48);
}

/** Folder names in the order the sort settings ask: by name, by when the folder got its first favourite (creation) or its last one (modified). */
export function sortFolders(folders: [string, [number, Favourite][]][], by: string, descending: boolean) {
  const first = (items: [number, unknown][]) =>
    items.length ? Math.min(...items.map(([index]) => index)) : 0;
  const last = (items: [number, unknown][]) =>
    items.length ? Math.max(...items.map(([index]) => index)) : 0;
  if (by === "created") {
    sortByKey(folders, (item) => {
      const items = item[1];
      return first(items);
    });
  } else if (by === "modified") {
    sortByKey(folders, (item) => {
      const items = item[1];
      return last(items);
    });
  } else {
    sortByKey(folders, (item) => {
      const name = item[0];
      return name.toLowerCase();
    });
  }
  if (descending) {
    folders.reverse();
  }
  return folders;
}

export function readExport(text: string) {
  const value = success(json(text));
  if (value == null) return;
  const list = value?.favourites ?? value;
  return success(list);
}

export class Favourite {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.media == null) delete result.media;
    return result;
  }
  text = "";
  folder = "";

  /** A file's `media` address, which `media.get` reads, for a favourited file. */
  media: string | undefined = undefined;
}

const host = new Host();
let currentRoom = "";
/** What the tab's search field holds. */
let currentQuery = "";
/** What the open "Are you sure?" dialog confirms: `del.<index>`, `reset` or `import`. */
let confirming: string | undefined;
/** An imported file's body while it is read. */
let reading: number | undefined;
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentRoom;
}

function allFavourites(): Favourite[] {
  return getStored(host, "all") ?? [];
}

function add(texts: string[], folder: string) {
  return addItems(
    texts.map((text) => [text, undefined]),
    folder,
  );
}

function addItems(items: [string, string | undefined][], folder: string) {
  const all = allFavourites();
  let added = 0;
  for (const [text, media] of items) {
    const twice =
      host.boolean("prevent_duplicates") &&
      all.some((kept) => kept.text === text && equal(kept.media, media));
    if (text.trim().length === 0 || twice) continue;
    all.push(
      Object.assign(new Favourite(), {
        text,
        folder,
        media,
      }),
    );
    added += 1;
  }
  const most = Math.trunc(Math.min(2000, Math.max(10, integerSetting(host, "most"))));
  const over = Math.max(0, lengthOf(all) - most);
  drain(all, range(0, over));
  putStored(host, "all", all);
  draw();
  return added;
}
/** Sends a favourited file again: its bytes from Yapfast's picture store, attached to a message of its own. */
function sendFile(room: string, favourite: Favourite) {
  const nextMedia = favourite.media;
  if (nextMedia == null) return;
  const reply = host.ask(
    "media.get",
    {
      url: nextMedia,
    },
    "media",
  );
  if (reply != null && hasField(reply, "ok") && isString(getField(reply.ok, "bytes_base64"))) {
    const file = reply.ok;
    post("messages.send", {
      room,
      body: "",
      attachments: [
        {
          name: favourite.text,
          bytes_base64: getField(file, "bytes_base64"),
        },
      ],
    });
  } else {
    ui.toast("Couldn't send the file: Yapfast doesn't hold it any more, so open its message and try again");
  }
}

function draw() {
  const all = [...allFavourites().entries()];
  const stored = all.length;
  if (host.boolean("newest")) {
    all.reverse();
  }
  const query = currentQuery.trim().toLowerCase();
  const grouped: Record<string, [number, Favourite][]> = Object.create(null);
  for (const [index, favourite] of all) {
    if (query.length === 0 || favourite.text.toLowerCase().includes(query)) {
      (grouped[favourite.folder] ??= []).push([index, favourite]);
    }
  }
  const folders = sortFolders(
    Object.entries(grouped),
    host.string("folder_sort"),
    host.string("folder_order") === "desc",
  );
  const rows = [ui.row([ui.input("search", "Search favourites", currentQuery)])];
  if (stored === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "star",
          "Favorite files will show up here!",
          "Choose Add to favourites in a message's menu, or use /fav.",
        ),
      ]),
    );
  } else if (folders.length === 0) {
    rows.push(ui.row([ui.muted("No files match your search.")]));
  }
  const verb = host.string("click") === "send" ? "Send" : "Insert";
  for (const [folder, items] of folders) {
    const caption = `${folder} · ${lengthOf(items)}`;
    const list = items.slice(0, 60).map(([index, favourite]) => {
      const [sub, action] = favourite.media != null ? ["File", "Send"] : ["", verb];
      const actions = [ui.small(ui.secondary(`use.${index}`, action))];
      if (host.boolean("copy_button")) {
        actions.push(ui.ghost(`copy.${index}`, "Copy link"));
      }
      actions.push(ui.ghost(`del.${index}`, "Remove"));
      return ui.row([
        ui.tip(ui.list_row("", label(favourite.text), sub, false, actions), ui.clip(favourite.text, 256)),
      ]);
    });
    rows.push(...ui.group(caption, list));
    if (rows.length > 40) break;
  }
  ui.set_slot("picker.tab", ui.tree(rows));
}
/** The settings page: the manifest's form, then GifCollections' Import, Export and Reset. */
function page() {
  const rows = formSections(SECTIONS);
  rows.push(
    ...ui.group("Collections", [
      ui.row([
        ui.setting(
          "Import collections",
          "Adds the favourites of a file made with Export. It replaces the ones you have.",
          ui.small(ui.secondary("import", "Import")),
        ),
      ]),
      ui.row([
        ui.setting(
          "Export collections",
          "Saves your favourites and their folders as a JSON file.",
          ui.small(ui.secondary("export", "Export")),
        ),
      ]),
      ui.row([
        ui.setting("Reset collections", "Removes every favourite.", ui.small(ui.secondary("reset", "Reset"))),
      ]),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}
/** GifCollections' alert: "Are you sure?", its words, Nevermind and the danger button. */
function confirm(what: string, body: string, button: string) {
  confirming = what;
  ui.dialog(
    ui.tree([
      ui.row([ui.title("Are you sure?")]),
      ui.row([ui.text(body)]),
      ui.dialog_buttons(["confirm.cancel", "Nevermind"], ["confirm.ok", button], "danger"),
    ]),
  );
}

function confirmed() {
  const what = confirming;
  confirming = undefined;
  if (what == null) return;
  ui.clear_slot("dialog");
  const match = parseInteger(stripPrefix(what, "del."));
  if (match != null) {
    const index = match;
    remove(index);
  } else if (what === "reset") {
    putStored(host, "all", []);
    draw();
    ui.toast("Removed every favourite");
  } else if (what === "import") {
    openImport();
  }
}

function remove(index: number) {
  const all = allFavourites();
  if (index < lengthOf(all)) {
    removeItem(all, index);
    putStored(host, "all", all);
    draw();
  }
}

function openImport() {
  ask(
    "files.open",
    {
      title: "favourites to import",
      extensions: ["json"],
    },
    "open",
  );
}

function exportData() {
  const text = toString({
    favourites: allFavourites(),
  });
  ask(
    "files.save",
    {
      name: "favourites.json",
      text,
    },
    "save",
  );
}

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "open" && hasField(answer, "ok")) {
    const opened = answer.ok;
    {
      const body = filterValue(
        asUnsigned(getField(opened, "body")),
        (item) => getField(opened, "opened") === true,
      );
      if (body == null) return;
      const bytes = asUnsigned(getField(opened, "bytes")) ?? 0;
      reading = body;
      ask(
        "http.read",
        {
          body,
          offset: 0,
          length: Math.max(bytes, 1),
        },
        "read",
      );
      return;
    }
  } else if (tag === "read" && hasField(answer, "ok")) {
    const piece = answer.ok;
    {
      const body = reading;
      reading = undefined;
      if (body != null) {
        post("http.release", {
          body,
        });
      }
    }
    const text = andThen(andThen(asString(getField(piece, "data_base64")), base64Decode), (bytes) =>
      success(fromUtf8(bytes)),
    );
    const list = andThen(text, readExport);
    if (list != null) {
      const count = lengthOf(list);
      putStored(host, "all", list);
      draw();
      ui.toast(`Imported ${count} favourites`);
    } else {
      ui.toast("Couldn't import: choose a file made with Export collections");
    }
    return;
  } else if (tag === "save" && hasField(answer, "ok")) {
    const saved = answer.ok;
    if (getField(saved, "saved") === true) {
      ui.toast("Exported your favourites");
    }
    return;
  } else if (tag === "open" || tag === "read" || tag === "save") {
    {
      const body = reading;
      reading = undefined;
      if (body != null) {
        post("http.release", {
          body,
        });
      }
    }
    ui.toast("Couldn't read or write the file");
    return;
  }
  if (tag !== "message") return;
  if (!(answer !== "unsupported" && "ok" in answer)) {
    ui.toast("That message isn't on screen any more");
    return;
  }
  const message = answer.ok;
  const body = asString(getField(message, "body")) ?? "";
  const found = links(body);
  const items: [string, string | undefined][] = [];
  if (host.boolean("files")) {
    for (const file of asArray(getField(message, "attachments")) ?? []) {
      const nextEntry = [asString(file?.name), asString(file?.media)] as const;
      if (nextEntry[0] != null && nextEntry[1] != null) {
        const [name, media] = nextEntry;
        items.push([name, media]);
      }
    }
  }
  if (host.string("whole") === "text" || (found.length === 0 && isEmpty(items))) {
    if (body.trim() !== "") {
      items.push([body, undefined]);
    }
  } else {
    for (const link of found) items.push([link, undefined]);
  }
  const folder = host.string("folder");
  const added = addItems(items, folder);
  ui.toast(added === 0 ? "Already in your favourites" : `Added ${added} to ${folder}`);
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

register({
  activate() {
    host.load(manifest);
    page();
  },
  command(command: Command) {
    const what = String(command.options.what ?? "");
    const folder = asString(command.options.folder) ?? host.string("folder");
    const added = add([what], folder);
    return {
      notice: {
        text: added === 0 ? "Already in your favourites" : `Added to ${folder}`,
      },
    };
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "favourite") {
      const target = input.target;
      const id = stripPrefix(target, "e:") ?? target;
      const room = openRoom();
      ask(
        "messages.get",
        {
          room,
          message: id,
        },
        "message",
      );
    } else if (input.kind === "widget" && input.slot === "picker.tab") {
      const id = input.id;
      const value = input.value;
      const subject = input.subject;
      if (id === "search") {
        currentQuery = value;
        draw();
        return;
      }
      const parts = splitOnce(id, ".");
      if (parts == null) return;
      const [what, index] = parts;
      const parsedIndex = parseInteger(index);
      if (parsedIndex == null) return;
      const all = allFavourites();
      const favourite = getField(all, parsedIndex);
      if (favourite == null) return;
      const room = subject.length === 0 ? openRoom() : subject;
      if (what === "use" && favourite.media != null) {
        sendFile(room, favourite);
      } else if (what === "use" && host.string("click") === "send") {
        post("messages.send", {
          room,
          body: favourite.text,
        });
      } else if (what === "use") {
        post("composer.insert", {
          room,
          text: `${favourite.text} `,
        });
      } else if (what === "copy") {
        post("clipboard.write", {
          text: favourite.text,
        });
      } else if (what === "del" && host.boolean("skip_confirm")) {
        removeItem(all, parsedIndex);
        putStored(host, "all", all);
        draw();
      } else if (what === "del") {
        confirm(`del.${parsedIndex}`, "This removes the favourite from its folder.", "Remove");
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        page();
      } else if (id === "export") {
        exportData();
      } else if (id === "import" && !isEmpty(allFavourites())) {
        confirm("import", "Importing collections will overwrite your current collections.", "Import");
      } else if (id === "import") {
        openImport();
      } else if (id === "reset") {
        confirm("reset", "Resetting collections will remove all your collections.", "Reset");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "confirm.ok") {
        confirmed();
      } else if (id === "confirm.cancel") {
        confirming = undefined;
        ui.clear_slot("dialog");
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      confirming = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
