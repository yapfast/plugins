import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Favouriting", ["click", "whole", "files", "folder", "prevent_duplicates"]],
  ["The tab", ["most", "newest", "folder_sort", "folder_order", "copy_button", "skip_confirm"]],
];
export function links(body) {
  return h.collect(
    h.map(
      h.filter(
        h.split(body, (c) => h.is_whitespace(c) || h.equal(c, "<") || h.equal(c, ">")),
        (word) => h.starts_with(word, "https://") || h.starts_with(word, "http://"),
      ),
      (word) => h.trim_end_matches(word, [")", ".", ","]),
    ),
  );
}
export function label(text) {
  let shown = h.otherwise(h.strip_prefix(text, "https://"), () => h.strip_prefix(text, "http://")) ?? text;
  let shown1 = h.strip_prefix(shown, "www.") ?? shown;
  return uiLib.clip(h.replace(shown1, "\n", " "), 48);
}
export function sort_folders(folders, by, descending) {
  let first = (items) =>
    h.min(
      h.map(h.iter(items), (arg2) => {
        let index = arg2[0];
        return index;
      }),
    ) ?? 0;
  let last = (items) =>
    h.max(
      h.map(h.iter(items), (arg3) => {
        let index = arg3[0];
        return index;
      }),
    ) ?? 0;
  {
    const value4 = by;
    if (value4 === "created") {
      h.sort_by_key(folders, (arg5) => {
        let items = arg5[1];
        return first(items);
      });
    } else if (value4 === "modified") {
      h.sort_by_key(folders, (arg6) => {
        let items = arg6[1];
        return last(items);
      });
    } else {
      h.sort_by_key(folders, (arg7) => {
        let name = arg7[0];
        return name.toLowerCase();
      });
    }
  }
  if (descending) {
    folders.reverse();
  }

  return folders;
}
export function read_export(text) {
  try {
    let value = h.requireValue(h.ok(h.json(text)));
    let list = h.clone(h.get(value, "favourites")) ?? value;
    return h.ok(list);
  } catch (error) {
    return h.propagate(error);
  }
}
export class Favourite {
  toJSON() {
    const result = { ...this };
    if (this.media == null) delete result.media;
    return result;
  }
  text = "";
  folder = "";
  media = undefined;
}
export class Favourites {
  host = new hostLib.Host();
  room = "";
  query = "";
  confirming = undefined;
  reading = undefined;
  $open_room() {
    return h.clone(this.room);
  }
  $all() {
    return hostLib.get(this.host, "all") ?? [];
  }
  $add(texts, folder) {
    return this.$add_items(h.collect(h.map(h.iter(texts), (text) => [text, undefined])), folder);
  }
  $add_items(items, folder) {
    let all = this.$all();
    let added = 0;
    for (const item8 of h.items(items)) {
      let text = item8[0];
      let media = item8[1];
      let twice =
        this.host.boolean("prevent_duplicates") &&
        h.any(h.iter(all), (kept) => h.equal(kept.text, text) && h.equal(kept.media, media));
      if (h.is_empty(text.trim()) || twice) {
        continue;
      }

      all = h.append(all, Object.assign(new Favourite(), { text: text, folder: folder, media: media }));
      added += 1;
    }
    let most = h.integer(h.clamp(hostLib.integer(this.host, "most"), 10, 2000));
    let over = h.saturating_sub(h.len(all), most);
    h.drain(all, h.range(0, over));
    hostLib.put(this.host, "all", all);
    this.$draw();
    return added;
  }
  $send_file(room, favourite) {
    let value9 = favourite.media;
    if (!(value9 != null)) {
      return;
    }
    let media = value9;
    {
      const value10 = this.host.ask("media.get", { url: media }, "media");
      if (
        value10 != null &&
        h.has(value10, "ok") &&
        (() => {
          let file = value10.ok;
          return h.is_string(file?.["bytes_base64"]);
        })()
      ) {
        let file = value10.ok;

        hostLib.post("messages.send", {
          room: room,
          body: "",
          attachments: [{ name: favourite.text, bytes_base64: file?.["bytes_base64"] }],
        });
      } else {
        uiLib.toast(
          "Couldn't send the file: Yapfast doesn't hold it any more, so open its message and try again",
        );
      }
    }
  }
  $draw() {
    let all = h.collect(h.enumerate(h.iter(this.$all())));
    let stored = h.len(all);
    if (this.host.boolean("newest")) {
      all.reverse();
    }

    let query = this.query.trim().toLowerCase();
    let grouped = Object.create(null);
    for (const item11 of h.items(all)) {
      let index = item11[0];
      let favourite = item11[1];
      if (h.is_empty(query) || h.contains(favourite.text.toLowerCase(), query)) {
        h.append(h.entry(grouped, h.clone(favourite.folder)).$or_default(), [index, favourite]);
      }
    }
    let folders = sort_folders(
      h.collect(h.iter(grouped)),
      this.host.string("folder_sort"),
      h.equal(this.host.string("folder_order"), "desc"),
    );
    let rows = [uiLib.row([uiLib.input("search", "Search favourites", this.query)])];
    if (h.equal(stored, 0)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "star",
            "Favorite files will show up here!",
            "Choose Add to favourites in a message's menu, or use /fav.",
          ),
        ]),
      );
    } else {
      if (h.is_empty(folders)) {
        rows = h.append(rows, uiLib.row([uiLib.muted("No files match your search.")]));
      }
    }

    let verb12;
    if (h.equal(this.host.string("click"), "send")) {
      verb12 = "Send";
    } else {
      verb12 = "Insert";
    }

    for (const item13 of h.items(folders)) {
      let folder = item13[0];
      let items = item13[1];
      let caption = `${folder} · ${h.len(items)}`;
      let list = h.map(h.iter(items).take(60), (arg14) => {
        let index = arg14[0];
        let favourite = arg14[1];
        let value15 = (() => {
          if (favourite.media != null) {
            return ["File", "Send"];
          } else {
            return ["", verb12];
          }
        })();
        let sub = value15[0];
        let action = value15[1];
        let actions = [uiLib.small(uiLib.secondary(`use.${index}`, action))];
        if (this.host.boolean("copy_button")) {
          actions = h.append(actions, uiLib.ghost(`copy.${index}`, "Copy link"));
        }

        actions = h.append(actions, uiLib.ghost(`del.${index}`, "Remove"));
        return uiLib.row([
          uiLib.tip(
            uiLib.list_row("", label(favourite.text), sub, false, actions),
            uiLib.clip(favourite.text, 256),
          ),
        ]);
      });
      rows = h.extended(rows, uiLib.group(caption, list));
      if (h.len(rows) > 40) {
        break;
      }
    }
    uiLib.set_slot("picker.tab", uiLib.tree(rows));
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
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
  $confirm(what, body, button) {
    this.confirming = what;
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Are you sure?")]),
        uiLib.row([uiLib.text(body)]),
        uiLib.dialog_buttons(["confirm.cancel", "Nevermind"], ["confirm.ok", button], "danger"),
      ]),
    );
  }
  $confirmed() {
    let value16 = h.take(this.confirming, (v) => (this.confirming = undefined));
    if (!(value16 != null)) {
      return;
    }
    let what = value16;
    uiLib.clear_slot("dialog");
    {
      let value17;
      let index;
      if (
        ((value17 = h.and_then(h.strip_prefix(what, "del."), (index) => h.ok(h.parse(index)))),
        value17 != null) &&
        ((index = value17), true)
      ) {
        this.$remove(index);
      } else {
        if (h.equal(what, "reset")) {
          hostLib.put(this.host, "all", []);
          this.$draw();
          uiLib.toast("Removed every favourite");
        } else {
          if (h.equal(what, "import")) {
            this.$open_import();
          }
        }
      }
    }
  }
  $remove(index) {
    let all = this.$all();
    if (index < h.len(all)) {
      h.remove(all, index);
      hostLib.put(this.host, "all", all);
      this.$draw();
    }
  }
  $open_import() {
    this.$ask("files.open", { title: "favourites to import", extensions: ["json"] }, "open");
  }
  $export() {
    let text = h.to_string({ favourites: this.$all() });
    this.$ask("files.save", { name: "favourites.json", text: text }, "save");
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    {
      const value19 = [h.as_str(tag), answer];
      if (value19[0] === "open" && h.has(value19[1], "ok")) {
        let opened = value19[1].ok;
        {
          let value21 = h.filter(h.as_u64(opened?.["body"]), (arg20) => h.equal(opened?.["opened"], true));
          if (!(value21 != null)) {
            return;
          }
          let body = value21;
          let bytes = h.as_u64(opened?.["bytes"]) ?? 0;
          this.reading = body;
          this.$ask("http.read", { body: body, offset: 0, length: Math.max(bytes, 1) }, "read");
          return;
        }
      } else if (value19[0] === "read" && h.has(value19[1], "ok")) {
        let piece = value19[1].ok;
        {
          {
            let body = h.take(this.reading, (v) => (this.reading = undefined));
            if (body != null) {
              hostLib.post("http.release", { body: body });
            }
          }
          let text = h.and_then(h.and_then(h.as_str(piece?.["data_base64"]), h.base64_decode), (bytes) =>
            h.ok(h.from_utf8(bytes)),
          );
          {
            const value23 = h.and_then(text, read_export);
            if (value23 != null) {
              let list = value23;
              {
                let count = h.len(list);
                hostLib.put(this.host, "all", list);
                this.$draw();
                uiLib.toast(`Imported ${count} favourites`);
              }
            } else if (value23 == null) {
              uiLib.toast("Couldn't import: choose a file made with Export collections");
            }
          }
          return;
        }
      } else if (value19[0] === "save" && h.has(value19[1], "ok")) {
        let saved = value19[1].ok;

        if (h.equal(saved?.["saved"], true)) {
          uiLib.toast("Exported your favourites");
        }

        return;
      } else if (value19[0] === "open" || value19[0] === "read" || value19[0] === "save") {
        {
          let body = h.take(this.reading, (v) => (this.reading = undefined));
          if (body != null) {
            hostLib.post("http.release", { body: body });
          }
        }
        uiLib.toast("Couldn't read or write the file");
        return;
      } else {
      }
    }
    if (!h.equal(tag, "message")) {
      return;
    }

    let value25 = answer;
    if (!h.has(value25, "ok")) {
      uiLib.toast("That message isn't on screen any more");
      return;
    }
    let message = value25.ok;
    let body = h.as_str(message?.["body"]) ?? "";
    let found = links(body);
    let items = [];
    if (this.host.boolean("files")) {
      for (const item26 of h.items(h.iter(h.as_array(message?.["attachments"])))) {
        let file = item26;
        {
          let value27;
          let name;
          let media;
          if (
            ((value27 = [h.as_str(file?.["name"]), h.as_str(file?.["media"])]),
            value27[0] != null && value27[1] != null) &&
            ((name = value27[0]), true) &&
            ((media = value27[1]), true)
          ) {
            items = h.append(items, [name, media]);
          }
        }
      }
    }

    if (h.equal(this.host.string("whole"), "text") || (h.is_empty(found) && h.is_empty(items))) {
      if (!h.is_empty(body.trim())) {
        items = h.append(items, [body, undefined]);
      }
    } else {
      items = h.extended(
        items,
        h.map(h.iter(found), (link) => [link, undefined]),
      );
    }

    let folder = this.host.string("folder");
    let added = this.$add_items(items, folder);
    uiLib.toast(
      (() => {
        if (h.equal(added, 0)) {
          return "Already in your favourites";
        } else {
          return `Added ${added} to ${folder}`;
        }
      })(),
    );
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }

    for (const item28 of h.items(answers.replies)) {
      let tag = item28[0];
      let answer = item28[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value29;
      if (((value29 = event), value29?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $command(_ctx, command) {
    try {
      let what = h.requireValue(command.options["what"]);
      let folder = h.otherwise(h.map(command.options["folder"], h.to_owned), () =>
        this.host.string("folder"),
      );
      let added = this.$add([what], folder);
      return {
        notice: {
          text: (() => {
            if (h.equal(added, 0)) {
              return "Already in your favourites";
            } else {
              return `Added to ${folder}`;
            }
          })(),
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }
  $input(_ctx, input) {
    const value30 = input;
    if (
      value30?.kind === "menu" &&
      (() => {
        let action = value30.action;
        let target = value30.target;
        return h.equal(action, "favourite");
      })()
    ) {
      let action = value30.action;
      let target = value30.target;
      {
        let id = h.strip_prefix(target, "e:") ?? target;
        let room = this.$open_room();
        this.$ask("messages.get", { room: room, message: id }, "message");
      }
    } else if (
      value30?.kind === "widget" &&
      (() => {
        let slot = value30.slot;
        let id = value30.id;
        let value = value30.value;
        let subject = value30.subject;
        return h.equal(slot, "picker.tab");
      })()
    ) {
      let slot = value30.slot;
      let id = value30.id;
      let value = value30.value;
      let subject = value30.subject;
      {
        if (h.equal(id, "search")) {
          this.query = value;
          this.$draw();
          return;
        }

        let value31 = h.split_once(id, ".");
        if (!(value31 != null)) {
          return;
        }
        let what = value31[0];
        let index = value31[1];
        let value32 = h.parse(index);
        if (!!h.failed(value32)) {
          return;
        }
        let index33 = value32;
        let all = this.$all();
        let value34 = h.clone(h.get(all, index33));
        if (!(value34 != null)) {
          return;
        }
        let favourite = value34;
        let room35;
        if (h.is_empty(subject)) {
          room35 = this.$open_room();
        } else {
          room35 = subject;
        }

        {
          const value36 = what;
          if (value36 === "use" && (() => favourite.media != null)()) {
            this.$send_file(room35, favourite);
          } else if (value36 === "use" && (() => h.equal(this.host.string("click"), "send"))()) {
            hostLib.post("messages.send", { room: room35, body: favourite.text });
          } else if (value36 === "use") {
            hostLib.post("composer.insert", { room: room35, text: `${favourite.text} ` });
          } else if (value36 === "copy") {
            hostLib.post("clipboard.write", { text: favourite.text });
          } else if (value36 === "del" && (() => this.host.boolean("skip_confirm"))()) {
            h.remove(all, index33);
            hostLib.put(this.host, "all", all);
            this.$draw();
          } else if (value36 === "del") {
            this.$confirm(`del.${index33}`, "This removes the favourite from its folder.", "Remove");
          } else {
          }
        }
      }
    } else if (
      value30?.kind === "widget" &&
      (() => {
        let slot = value30.slot;
        let id = value30.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value30.slot;
      let id = value30.id;
      {
        const value37 = h.as_str(id);
        if (value37 === "#opened") {
          this.$page();
        } else if (value37 === "export") {
          this.$export();
        } else if (value37 === "import" && (() => !h.is_empty(this.$all()))()) {
          this.$confirm("import", "Importing collections will overwrite your current collections.", "Import");
        } else if (value37 === "import") {
          this.$open_import();
        } else if (value37 === "reset") {
          this.$confirm("reset", "Resetting collections will remove all your collections.", "Reset");
        } else {
        }
      }
    } else if (
      value30?.kind === "widget" &&
      (() => {
        let slot = value30.slot;
        let id = value30.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value30.slot;
      let id = value30.id;
      {
        const value38 = h.as_str(id);
        if (value38 === "confirm.ok") {
          this.$confirmed();
        } else if (value38 === "confirm.cancel") {
          this.confirming = undefined;
          uiLib.clear_slot("dialog");
        } else {
        }
      }
    } else if (
      value30?.kind === "dismissed" &&
      (() => {
        let slot = value30.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value30.slot;
      this.confirming = undefined;
    } else {
    }
  }
}
const plugin = new Favourites();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
