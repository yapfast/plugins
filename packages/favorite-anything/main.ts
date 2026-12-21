import { register, type Answer, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, integerSetting, post, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Favouriting", ["click", "whole", "files", "folder", "prevent_duplicates"]],
  ["The tab", ["most", "newest", "folder_sort", "folder_order", "copy_button", "skip_confirm"]],
];

/** The links in a message's text. */
export function links(body: string) {
  return h.collect(
    h.map(
      h.filter(
        h.split(body, (c: string) => h.is_whitespace(c) || c === "<" || c === ">"),
        (word) => h.starts_with(word, "https://") || h.starts_with(word, "http://"),
      ),
      (word) => h.trim_end_matches(word, [")", ".", ","]),
    ),
  );
}

/** A favourite's label on its button. */
export function label(text: string) {
  const shown = h.otherwise(h.strip_prefix(text, "https://"), () => h.strip_prefix(text, "http://")) ?? text;
  const nextShown = h.strip_prefix(shown, "www.") ?? shown;
  return uiLib.clip(h.replace(nextShown, "\n", " "), 48);
}

/** Folder names in the order the sort settings ask: by name, by when the folder got its first favourite (creation) or its last one (modified). */
export function sortFolders(folders: any[], by: string, descending: boolean) {
  const first = (items: [number, unknown][]) => h.min(h.map(h.iter(items), (item) => item[0])) ?? 0;
  const last = (items: [number, unknown][]) => h.max(h.map(h.iter(items), (item) => item[0])) ?? 0;
  if (by === "created") {
    h.sort_by_key(folders, (item) => {
      const items = item[1];
      return first(items);
    });
  } else if (by === "modified") {
    h.sort_by_key(folders, (item) => {
      const items = item[1];
      return last(items);
    });
  } else {
    h.sort_by_key(folders, (item) => {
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
  try {
    const value = h.requireValue(h.ok(h.json(text)));
    const list = h.clone(h.get(value, "favourites")) ?? value;
    return h.ok(list);
  } catch (error) {
    return h.propagate(error);
  }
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

export class Favourites {
  host = new Host();
  room = "";

  /** What the tab's search field holds. */
  query = "";

  /** What the open "Are you sure?" dialog confirms: `del.<index>`, `reset` or `import`. */
  confirming: string | undefined = undefined;

  /** An imported file's body while it is read. */
  reading: number | undefined = undefined;

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  all() {
    return getStored(this.host, "all") ?? [];
  }

  add(texts: string[], folder: string) {
    return this.addItems(
      texts.map((text) => [text, undefined]),
      folder,
    );
  }

  addItems(items: [string, string | undefined][], folder: string) {
    let all = this.all();
    let added = 0;
    for (const item of items) {
      const [text, media] = item;
      const twice =
        this.host.boolean("prevent_duplicates") &&
        h.any(h.iter(all), (kept) => h.equal(kept.text, text) && h.equal(kept.media, media));
      if (h.is_empty(text.trim()) || twice) continue;
      all = h.append(
        all,
        Object.assign(new Favourite(), {
          text,
          folder,
          media,
        }),
      );
      added += 1;
    }
    const most = Math.trunc(h.clamp(integerSetting(this.host, "most"), 10, 2000));
    const over = h.saturating_sub(h.len(all), most);
    h.drain(all, h.range(0, over));
    putStored(this.host, "all", all);
    this.draw();
    return added;
  }

  /** Sends a favourited file again: its bytes from Yapfast's picture store, attached to a message of its own. */
  sendFile(room: string, favourite: Favourite) {
    const nextMedia = favourite.media;
    if (nextMedia == null) return;
    const askResult = this.host.ask(
      "media.get",
      {
        url: nextMedia,
      },
      "media",
    );
    if (askResult != null && h.has(askResult, "ok") && h.is_string(h.get(askResult.ok, "bytes_base64"))) {
      const file = askResult.ok;
      post("messages.send", {
        room,
        body: "",
        attachments: [
          {
            name: favourite.text,
            bytes_base64: h.get(file, "bytes_base64"),
          },
        ],
      });
    } else {
      uiLib.toast(
        "Couldn't send the file: Yapfast doesn't hold it any more, so open its message and try again",
      );
    }
  }

  draw() {
    const all = h.collect(h.enumerate(h.iter(this.all())));
    const stored = all.length;
    if (this.host.boolean("newest")) {
      all.reverse();
    }
    const query = this.query.trim().toLowerCase();
    const grouped = Object.create(null);
    for (const item of all) {
      const [index, favourite] = item;
      if (query.length === 0 || h.contains(favourite.text.toLowerCase(), query)) {
        h.append(h.entry(grouped, h.clone(favourite.folder)).orDefault(), [index, favourite]);
      }
    }
    const folders = sortFolders(
      h.collect(h.iter(grouped)),
      this.host.string("folder_sort"),
      this.host.string("folder_order") === "desc",
    );
    let rows = [uiLib.row([uiLib.input("search", "Search favourites", this.query)])];
    if (stored === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "star",
            "Favorite files will show up here!",
            "Choose Add to favourites in a message's menu, or use /fav.",
          ),
        ]),
      );
    } else if (folders.length === 0) {
      rows.push(uiLib.row([uiLib.muted("No files match your search.")]));
    }
    const verb = this.host.string("click") === "send" ? "Send" : "Insert";
    for (const item of folders) {
      const [folder, items] = item;
      const caption = `${folder} · ${h.len(items)}`;
      const list = h.map(h.iter(items).take(60), (nextItem) => {
        const [index, favourite] = nextItem;
        const entry = favourite.media != null ? ["File", "Send"] : ["", verb];
        const [sub, action] = entry;
        let actions = [uiLib.small(uiLib.secondary(`use.${index}`, action))];
        if (this.host.boolean("copy_button")) {
          actions.push(uiLib.ghost(`copy.${index}`, "Copy link"));
        }
        actions.push(uiLib.ghost(`del.${index}`, "Remove"));
        return uiLib.row([
          uiLib.tip(
            uiLib.list_row("", label(favourite.text), sub, false, actions),
            uiLib.clip(favourite.text, 256),
          ),
        ]);
      });
      rows = h.extended(rows, uiLib.group(caption, list));
      if (rows.length > 40) break;
    }
    uiLib.set_slot("picker.tab", uiLib.tree(rows));
  }

  /** The settings page: the manifest's form, then GifCollections' Import, Export and Reset. */
  page() {
    let rows = formSections(SECTIONS);
    rows = h.extended(
      rows,
      uiLib.group("Collections", [
        uiLib.row([
          uiLib.setting(
            "Import collections",
            "Adds the favourites of a file made with Export. It replaces the ones you have.",
            uiLib.small(uiLib.secondary("import", "Import")),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Export collections",
            "Saves your favourites and their folders as a JSON file.",
            uiLib.small(uiLib.secondary("export", "Export")),
          ),
        ]),
        uiLib.row([
          uiLib.setting(
            "Reset collections",
            "Removes every favourite.",
            uiLib.small(uiLib.secondary("reset", "Reset")),
          ),
        ]),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** GifCollections' alert: "Are you sure?", its words, Nevermind and the danger button. */
  confirm(what: string, body: string, button: string) {
    this.confirming = what;
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Are you sure?")]),
        uiLib.row([uiLib.text(body)]),
        uiLib.dialog_buttons(["confirm.cancel", "Nevermind"], ["confirm.ok", button], "danger"),
      ]),
    );
  }

  confirmed() {
    const takeResult = h.take(this.confirming, (v) => (this.confirming = undefined));
    if (takeResult == null) return;
    const what = takeResult;
    uiLib.clear_slot("dialog");
    const andThenResult = h.and_then(h.strip_prefix(what, "del."), (index) => h.ok(h.parse(index)));
    if (andThenResult != null) {
      const index = andThenResult;
      this.remove(index);
    } else if (what === "reset") {
      putStored(this.host, "all", []);
      this.draw();
      uiLib.toast("Removed every favourite");
    } else if (what === "import") {
      this.openImport();
    }
  }

  remove(index: number) {
    const all = this.all();
    if (index < h.len(all)) {
      h.remove(all, index);
      putStored(this.host, "all", all);
      this.draw();
    }
  }

  openImport() {
    this.ask(
      "files.open",
      {
        title: "favourites to import",
        extensions: ["json"],
      },
      "open",
    );
  }

  export() {
    const text = h.to_string({
      favourites: this.all(),
    });
    this.ask(
      "files.save",
      {
        name: "favourites.json",
        text,
      },
      "save",
    );
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [tag, answer] as const;
    if (entry[0] === "open" && h.has(entry[1], "ok")) {
      const opened = entry[1].ok;
      {
        const filterResult = h.filter(
          h.as_u64(h.get(opened, "body")),
          (item) => h.get(opened, "opened") === true,
        );
        if (filterResult == null) return;
        const body = filterResult;
        const bytes = h.as_u64(h.get(opened, "bytes")) ?? 0;
        this.reading = body;
        this.ask(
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
    } else if (entry[0] === "read" && h.has(entry[1], "ok")) {
      const piece = entry[1].ok;
      {
        const body = h.take(this.reading, (v) => (this.reading = undefined));
        if (body != null) {
          post("http.release", {
            body,
          });
        }
      }
      const text = h.and_then(h.and_then(h.as_str(h.get(piece, "data_base64")), h.base64_decode), (bytes) =>
        h.ok(h.from_utf8(bytes)),
      );
      const list = h.and_then(text, readExport);
      if (list != null) {
        const count = h.len(list);
        putStored(this.host, "all", list);
        this.draw();
        uiLib.toast(`Imported ${count} favourites`);
      } else {
        uiLib.toast("Couldn't import: choose a file made with Export collections");
      }
      return;
    } else if (entry[0] === "save" && h.has(entry[1], "ok")) {
      const saved = entry[1].ok;
      if (h.get(saved, "saved") === true) {
        uiLib.toast("Exported your favourites");
      }
      return;
    } else if (entry[0] === "open" || entry[0] === "read" || entry[0] === "save") {
      {
        const body = h.take(this.reading, (v) => (this.reading = undefined));
        if (body != null) {
          post("http.release", {
            body,
          });
        }
      }
      uiLib.toast("Couldn't read or write the file");
      return;
    }
    if (tag !== "message") return;
    if (!h.has(answer, "ok")) {
      uiLib.toast("That message isn't on screen any more");
      return;
    }
    const message = answer.ok;
    const body = h.as_str(h.get(message, "body")) ?? "";
    const found = links(body);
    let items = [];
    if (this.host.boolean("files")) {
      for (const file of h.items(h.iter(h.as_array(h.get(message, "attachments"))))) {
        const nextEntry = [h.as_str(file?.name), h.as_str(file?.media)] as const;
        if (nextEntry[0] != null && nextEntry[1] != null) {
          const [name, media] = nextEntry;
          items = h.append(items, [name, media]);
        }
      }
    }
    if (this.host.string("whole") === "text" || (found.length === 0 && h.is_empty(items))) {
      if (!h.is_empty(body.trim())) {
        items = h.append(items, [body, undefined]);
      }
    } else {
      items = h.extended(
        items,
        h.map(h.iter(found), (link) => [link, undefined]),
      );
    }
    const folder = this.host.string("folder");
    const added = this.addItems(items, folder);
    uiLib.toast(added === 0 ? "Already in your favourites" : `Added ${added} to ${folder}`);
  }

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleCommand(command: Command) {
    try {
      const what = h.requireValue(command.options.what);
      const folder = h.otherwise(command.options.folder, () => this.host.string("folder"));
      const added = this.add([what], folder);
      return {
        notice: {
          text: added === 0 ? "Already in your favourites" : `Added to ${folder}`,
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "favourite") {
      const target = input.target;
      const id = h.strip_prefix(target, "e:") ?? target;
      const room = this.openRoom();
      this.ask(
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
        this.query = value;
        this.draw();
        return;
      }
      const splitOnceResult = h.split_once(id, ".");
      if (splitOnceResult == null) return;
      const [what, index] = splitOnceResult;
      const parseResult = h.parse(index);
      if (parseResult == null) return;
      const all = this.all();
      const cloneResult = h.clone(h.get(all, parseResult));
      if (cloneResult == null) return;
      const favourite = cloneResult;
      const room = subject.length === 0 ? this.openRoom() : subject;
      if (what === "use" && favourite.media != null) {
        this.sendFile(room, favourite);
      } else if (what === "use" && this.host.string("click") === "send") {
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
      } else if (what === "del" && this.host.boolean("skip_confirm")) {
        h.remove(all, parseResult);
        putStored(this.host, "all", all);
        this.draw();
      } else if (what === "del") {
        this.confirm(`del.${parseResult}`, "This removes the favourite from its folder.", "Remove");
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      } else if (id === "export") {
        this.export();
      } else if (id === "import" && !h.is_empty(this.all())) {
        this.confirm("import", "Importing collections will overwrite your current collections.", "Import");
      } else if (id === "import") {
        this.openImport();
      } else if (id === "reset") {
        this.confirm("reset", "Resetting collections will remove all your collections.", "Reset");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "confirm.ok") {
        this.confirmed();
      } else if (id === "confirm.cancel") {
        this.confirming = undefined;
        uiLib.clear_slot("dialog");
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.confirming = undefined;
    }
  }
}

const plugin = new Favourites();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
