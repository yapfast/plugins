import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host } from "../../kit/host";
import { NewChannel, created_room, overwrites, overwrites_answer, type Overwrite } from "../../kit/server";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [["New category", ["copy_permissions", "default_name"]]];
export const NAME_MOST = 100;
export const FALLBACK_NAME = "New Category";

/** The overwrites the new category takes: the source's, or none (the server's defaults). */
export function overwritesFor(draft: Draft) {
  if (!draft.copy) return [];
  const access = draft.access;
  if (typeof access !== "string" && access?.variant === "Read") {
    const list = access.data;
    return h.clone(list);
  } else {
    return;
  }
}

/** The name asked for, cut to Discord's limit; none when it is blank. */
export function cleanName(name: string) {
  const nextName = h.joinText(h.chars(name.trim()).take(NAME_MOST));
  return nextName.length !== 0 ? nextName : undefined;
}

export class Draft {
  server = "";
  name = "";
  copy = false;
  access:
    | "Reading"
    | "Failed"
    | {
        variant: "Read";
        data: Overwrite[];
      } = "Reading";

  /** Create was chosen before the overwrites came: it goes on when they do. */
  waiting = false;
  saving = false;

  /** What went wrong, shown in the dialog. */
  error = "";
}

export class DuplicateCategory {
  host = new Host();
  draft: Draft | undefined = undefined;

  page() {
    uiLib.set_slot("settings.page", uiLib.tree(formSections(SECTIONS)));
  }

  startName() {
    const name = this.host.string("default_name");
    return h.otherwise(cleanName(name), () => FALLBACK_NAME);
  }

  /** The dialog: a name, the Copy Permissions switch with what it does, Cancel and Create Category. */
  dialog() {
    const nextDraft = this.draft;
    if (nextDraft == null) return;
    let rows = [uiLib.row([uiLib.title("Create Category")])];
    rows = h.extended(
      rows,
      uiLib.group("Category Name", [uiLib.row([uiLib.input("name", FALLBACK_NAME, nextDraft.name)])]),
    );
    rows.push(uiLib.row([uiLib.toggle("copy", "Copy Permissions", nextDraft.copy)]));
    rows.push(
      uiLib.row([
        uiLib.muted(
          "Copy the original category's permissions to the new category. Turn this off to use the server's default permissions.",
        ),
      ]),
    );
    if (nextDraft.error.length !== 0) {
      rows.push(uiLib.row([uiLib.badge(nextDraft.error, "danger")]));
    }
    rows.push(
      uiLib.dialog_buttons(
        ["cancel", "Cancel"],
        ["create", nextDraft.saving ? "Creating..." : "Create Category"],
        "primary",
      ),
    );
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The row was chosen on a category: the dialog opens on its real name. */
  open(target: string) {
    const discordRoomPartsResult = h.discord_room_parts(target);
    if (discordRoomPartsResult == null) return;
    const server = discordRoomPartsResult[0];
    const real = h.map(
      h.filter(h.ok(h.discord_room(target)), (room) => room.category),
      (room) => room.name,
    );
    const nextServer = h.discord_server_id(server);
    this.draft = Object.assign(new Draft(), {
      server: nextServer,
      name: h.otherwise(h.and_then(real, cleanName), () => this.startName()),
      copy: this.host.boolean("copy_permissions"),
      access: "Reading",
      waiting: false,
      saving: false,
      error: "",
    });
    const answer = overwrites(target).ask(this.host, `access:${target}`);
    if (answer != null) {
      this.access(answer);
    }
    this.dialog();
  }

  access(answer: Answer) {
    const nextDraft = this.draft;
    if (nextDraft == null) return;
    nextDraft.access = (() => {
      const read = overwrites_answer(answer);
      if (read != null) {
        return {
          variant: "Read",
          data: read.overwrites,
        };
      } else return "Failed";
    })();
    if (nextDraft.waiting) {
      nextDraft.waiting = false;
      nextDraft.saving = false;
      this.create();
    }
  }

  /** Create Category was chosen (a click, which `channels.create` needs). */
  create() {
    const nextDraft = this.draft;
    if (nextDraft == null) return;
    if (nextDraft.saving) return;
    const cleanNameResult = cleanName(nextDraft.name);
    if (cleanNameResult == null) {
      nextDraft.error = "Give the category a name.";
      return this.dialog();
    }
    const name = cleanNameResult;
    const overwritesForResult = overwritesFor(nextDraft);
    if (overwritesForResult == null) {
      if (nextDraft.access === "Failed") {
        nextDraft.error = "Its permissions could not be read. Turn off Copy Permissions to go on.";
        this.dialog();
      } else {
        nextDraft.waiting = true;
        nextDraft.saving = true;
        this.dialog();
      }
      return;
    }
    const list = overwritesForResult;
    nextDraft.error = h.clear(nextDraft.error);
    nextDraft.saving = true;
    const request = NewChannel.create(nextDraft.server, name)
      .withKind("Category")
      .withOverwrites(list)
      .request();
    const sent = request.ask(this.host, "create");
    if (sent != null) {
      this.created(sent);
    } else {
      this.dialog();
    }
  }

  created(answer: Answer) {
    if (created_room(answer) != null) {
      this.draft = undefined;
      uiLib.clear_slot("dialog");
      uiLib.toast("Category created.");
    } else {
      const nextDraft = this.draft;
      if (nextDraft != null) {
        nextDraft.saving = false;
        nextDraft.error = "Could not create the category. Check your permissions and try again.";
        this.dialog();
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.starts_with(tag, "access:")) {
        this.access(answer);
      } else if (tag === "create") {
        this.created(answer);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "duplicate") {
      const target = input.target;
      this.open(target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const nextDraft = this.draft;
      if (nextDraft == null) return;
      if (id === "name") {
        nextDraft.name = h.joinText(h.chars(value).take(NAME_MOST));
      } else if (id === "copy") {
        nextDraft.copy = !nextDraft.copy;
        nextDraft.error = h.clear(nextDraft.error);
        this.dialog();
      } else if (id === "create") {
        this.create();
      } else if (id === "cancel") {
        this.draft = undefined;
        uiLib.clear_slot("dialog");
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.draft = undefined;
    }
  }
}

const plugin = new DuplicateCategory();
register({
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
