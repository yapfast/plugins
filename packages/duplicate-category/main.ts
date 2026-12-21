import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  chars as characters,
  clone,
  discord_room as discordRoom,
  discord_room_parts as discordRoomParts,
  discord_server_id as discordServerId,
  filter as filterValue,
  joinText,
  ok as success,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host } from "../../kit/host";
import {
  NewChannel,
  created_room as createdRoom,
  overwrites,
  overwrites_answer as overwritesAnswer,
  type Overwrite,
} from "../../kit/server";
import * as ui from "../../kit/ui";

export const SECTIONS = [["New category", ["copy_permissions", "default_name"]]];
export const NAME_MOST = 100;

export const FALLBACK_NAME = "New Category";

/** The overwrites the new category takes: the source's, or none (the server's defaults). */
export function overwritesFor(draft: Draft) {
  if (!draft.copy) return [];
  const access = draft.access;
  if (typeof access !== "string" && access?.variant === "Read") {
    const list = access.data;
    return clone(list);
  } else {
    return;
  }
}

/** The name asked for, cut to Discord's limit; none when it is blank. */
export function cleanName(name: string) {
  const nextName = joinText(characters(name.trim()).take(NAME_MOST));
  return nextName.length !== 0 ? nextName : undefined;
}

export type Draft = {
  server: string;
  name: string;
  copy: boolean;
  access:
    | "Reading"
    | "Failed"
    | {
        variant: "Read";
        data: Overwrite[];
      } /** Create was chosen before the overwrites came: it goes on when they do. */;
  waiting: boolean;
  saving: boolean /** What went wrong, shown in the dialog. */;
  error: string;
};

const host = new Host();
let currentDraft: Draft | undefined;

function page() {
  ui.set_slot("settings.page", ui.tree(formSections(SECTIONS)));
}

function startName() {
  const name = host.string("default_name");
  return cleanName(name) ?? FALLBACK_NAME;
}
/** The dialog: a name, the Copy Permissions switch with what it does, Cancel and Create Category. */
function dialog() {
  const nextDraft = currentDraft;
  if (nextDraft == null) return;
  const rows = [ui.row([ui.title("Create Category")])];
  rows.push(...ui.group("Category Name", [ui.row([ui.input("name", FALLBACK_NAME, nextDraft.name)])]));
  rows.push(ui.row([ui.toggle("copy", "Copy Permissions", nextDraft.copy)]));
  rows.push(
    ui.row([
      ui.muted(
        "Copy the original category's permissions to the new category. Turn this off to use the server's default permissions.",
      ),
    ]),
  );
  if (nextDraft.error.length !== 0) {
    rows.push(ui.row([ui.badge(nextDraft.error, "danger")]));
  }
  rows.push(
    ui.dialog_buttons(
      ["cancel", "Cancel"],
      ["create", nextDraft.saving ? "Creating..." : "Create Category"],
      "primary",
    ),
  );
  ui.dialog(ui.tree(rows));
}
/** The row was chosen on a category: the dialog opens on its real name. */
function open(target: string) {
  const parts = discordRoomParts(target);
  if (parts == null) return;
  const server = parts[0];
  const real = filterValue(success(discordRoom(target)), (room) => room.category)?.name;
  const nextServer = discordServerId(server);
  currentDraft = {
    server: nextServer,
    name: andThen(real, cleanName) ?? startName(),
    copy: host.boolean("copy_permissions"),
    access: "Reading",
    waiting: false,
    saving: false,
    error: "",
  };
  const answer = overwrites(target).ask(host, `access:${target}`);
  if (answer != null) {
    onAccess(answer);
  }
  dialog();
}

function onAccess(answer: Answer) {
  const nextDraft = currentDraft;
  if (nextDraft == null) return;
  const read = overwritesAnswer(answer);
  nextDraft.access = read
    ? {
        variant: "Read",
        data: read.overwrites,
      }
    : "Failed";
  if (nextDraft.waiting) {
    nextDraft.waiting = false;
    nextDraft.saving = false;
    create();
  }
}
/** Create Category was chosen (a click, which `channels.create` needs). */
function create() {
  const nextDraft = currentDraft;
  if (nextDraft == null) return;
  if (nextDraft.saving) return;
  const name = cleanName(nextDraft.name);
  if (name == null) {
    nextDraft.error = "Give the category a name.";
    return dialog();
  }
  const selectedOverwrites = overwritesFor(nextDraft);
  if (selectedOverwrites == null) {
    if (nextDraft.access === "Failed") {
      nextDraft.error = "Its permissions could not be read. Turn off Copy Permissions to go on.";
      dialog();
    } else {
      nextDraft.waiting = true;
      nextDraft.saving = true;
      dialog();
    }
    return;
  }
  nextDraft.error = "";
  nextDraft.saving = true;
  const request = NewChannel.create(nextDraft.server, name)
    .withKind("Category")
    .withOverwrites(selectedOverwrites)
    .request();
  const sent = request.ask(host, "create");
  if (sent != null) {
    created(sent);
  } else {
    dialog();
  }
}

function created(answer: Answer) {
  if (createdRoom(answer) != null) {
    currentDraft = undefined;
    ui.clear_slot("dialog");
    ui.toast("Category created.");
  } else {
    const nextDraft = currentDraft;
    if (nextDraft != null) {
      nextDraft.saving = false;
      nextDraft.error = "Could not create the category. Check your permissions and try again.";
      dialog();
    }
  }
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    if (tag.startsWith("access:")) {
      onAccess(answer);
    } else if (tag === "create") {
      created(answer);
    }
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    page();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "duplicate") {
      const target = input.target;
      open(target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const { id, value } = input;
      const nextDraft = currentDraft;
      if (nextDraft == null) return;
      if (id === "name") {
        nextDraft.name = joinText(characters(value).take(NAME_MOST));
      } else if (id === "copy") {
        nextDraft.copy = !nextDraft.copy;
        nextDraft.error = "";
        dialog();
      } else if (id === "create") {
        create();
      } else if (id === "cancel") {
        currentDraft = undefined;
        ui.clear_slot("dialog");
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentDraft = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
