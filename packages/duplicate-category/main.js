import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as serverLib from "../../kit/server";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [["New category", ["copy_permissions", "default_name"]]];
export const NAME_MOST = 100;
export const FALLBACK_NAME = "New Category";
export function overwrites_for(draft) {
  if (!draft.copy) {
    return [];
  }

  {
    const value1 = draft.access;
    if (value1?.variant === "Read") {
      let list = value1.data;
      return h.clone(list);
    } else {
      return undefined;
    }
  }
}
export function clean_name(name) {
  let name2 = h.joinText(h.chars(name.trim()).take(NAME_MOST));
  return !h.is_empty(name2) ? name2 : undefined;
}
export class Draft {
  server = "";
  name = "";
  copy = false;
  access = "Reading";
  waiting = false;
  saving = false;
  error = "";
}
export class DuplicateCategory {
  host = new hostLib.Host();
  draft = undefined;
  $page() {
    uiLib.set_slot("settings.page", uiLib.tree(formLib.sections(SECTIONS)));
  }
  $start_name() {
    let name = this.host.string("default_name");
    return h.otherwise(clean_name(name), () => FALLBACK_NAME);
  }
  $dialog() {
    let value3 = this.draft;
    if (!(value3 != null)) {
      return;
    }
    let draft = value3;
    let rows = [uiLib.row([uiLib.title("Create Category")])];
    rows = h.extended(
      rows,
      uiLib.group("Category Name", [uiLib.row([uiLib.input("name", FALLBACK_NAME, draft.name)])]),
    );
    rows = h.append(rows, uiLib.row([uiLib.toggle("copy", "Copy Permissions", draft.copy)]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "Copy the original category's permissions to the new category. Turn this off to use the server's default permissions.",
        ),
      ]),
    );
    if (!h.is_empty(draft.error)) {
      rows = h.append(rows, uiLib.row([uiLib.badge(draft.error, "danger")]));
    }

    rows = h.append(
      rows,
      uiLib.dialog_buttons(
        ["cancel", "Cancel"],
        [
          "create",
          (() => {
            if (draft.saving) {
              return "Creating...";
            } else {
              return "Create Category";
            }
          })(),
        ],
        "primary",
      ),
    );
    uiLib.dialog(uiLib.tree(rows));
  }
  $open(target) {
    let value4 = h.discord_room_parts(target);
    if (!(value4 != null)) {
      return;
    }
    let server = value4[0];
    let real = h.map(
      h.filter(h.ok(h.discord_room(target)), (room) => room.category),
      (room) => room.name,
    );
    let server5 = h.discord_server_id(server);
    this.draft = Object.assign(new Draft(), {
      server: server5,
      name: h.otherwise(h.and_then(real, clean_name), () => this.$start_name()),
      copy: this.host.boolean("copy_permissions"),
      access: "Reading",
      waiting: false,
      saving: false,
      error: "",
    });
    {
      let answer = serverLib.overwrites(target).$ask(this.host, `access:${target}`);
      if (answer != null) {
        this.$access(answer);
      }
    }
    this.$dialog();
  }
  $access(answer) {
    let value7 = this.draft;
    if (!(value7 != null)) {
      return;
    }
    let draft = value7;
    draft.access = (() => {
      const value8 = serverLib.overwrites_answer(answer);
      if (value8 != null) {
        let read = value8;
        return { variant: "Read", data: read.overwrites };
      } else if (value8 == null) {
        return "Failed";
      }
    })();
    if (draft.waiting) {
      draft.waiting = false;
      draft.saving = false;
      this.$create();
    }
  }
  $create() {
    let value9 = this.draft;
    if (!(value9 != null)) {
      return;
    }
    let draft = value9;
    if (draft.saving) {
      return;
    }

    let value10 = clean_name(draft.name);
    if (!(value10 != null)) {
      draft.error = "Give the category a name.";
      return this.$dialog();
    }
    let name = value10;
    let value11 = overwrites_for(draft);
    if (!(value11 != null)) {
      if (h.equal(draft.access, "Failed")) {
        draft.error = "Its permissions could not be read. Turn off Copy Permissions to go on.";
        this.$dialog();
      } else {
        draft.waiting = true;
        draft.saving = true;
        this.$dialog();
      }

      return;
    }
    let list = value11;
    draft.error = h.clear(draft.error);
    draft.saving = true;
    let request = serverLib.NewChannel.new_(draft.server, name)
      .$kind("Category")
      .$overwrites(list)
      .$request();
    let sent = request.$ask(this.host, "create");
    {
      let answer = sent;
      if (answer != null) {
        this.$created(answer);
      } else {
        this.$dialog();
      }
    }
  }
  $created(answer) {
    if (serverLib.created_room(answer) != null) {
      this.draft = undefined;
      uiLib.clear_slot("dialog");
      uiLib.toast("Category created.");
    } else {
      let value13;
      let draft;
      if (((value13 = this.draft), value13 != null) && ((draft = value13), true)) {
        draft.saving = false;
        draft.error = "Could not create the category. Check your permissions and try again.";
        this.$dialog();
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item14 of h.items(answers.replies)) {
      let tag = item14[0];
      let answer = item14[1];
      if (h.starts_with(tag, "access:")) {
        this.$access(answer);
      } else {
        if (h.equal(tag, "create")) {
          this.$created(answer);
        }
      }
    }
  }
  $input(_ctx, input) {
    const value15 = input;
    if (
      value15?.kind === "menu" &&
      (() => {
        let action = value15.action;
        let target = value15.target;
        return h.equal(action, "duplicate");
      })()
    ) {
      let action = value15.action;
      let target = value15.target;
      this.$open(target);
    } else if (
      value15?.kind === "widget" &&
      (() => {
        let slot = value15.slot;
        let id = value15.id;
        let value = value15.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value15.slot;
      let id = value15.id;
      let value = value15.value;
      {
        let value16 = this.draft;
        if (!(value16 != null)) {
          return;
        }
        let draft = value16;
        {
          const value17 = h.as_str(id);
          if (value17 === "name") {
            draft.name = h.joinText(h.chars(value).take(NAME_MOST));
          } else if (value17 === "copy") {
            draft.copy = !draft.copy;
            draft.error = h.clear(draft.error);
            this.$dialog();
          } else if (value17 === "create") {
            this.$create();
          } else if (value17 === "cancel") {
            this.draft = undefined;
            uiLib.clear_slot("dialog");
          } else {
          }
        }
      }
    } else if (
      value15?.kind === "dismissed" &&
      (() => {
        let slot = value15.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value15.slot;
      this.draft = undefined;
    } else {
    }
  }
}
const plugin = new DuplicateCategory();
register({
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
