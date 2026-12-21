import { register, type Answer, type Batch, type Event, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { format, has as hasField, log_warn as logWarn } from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

/** The preview's tree for `draft`: a title, the draft drawn in a card, its counts under it and, when asked, the text as typed. */
export function preview(draft: string, counts: boolean, limit: number, raw: boolean) {
  const rows = [ui.row([ui.title("Preview Message")])];
  if (draft.trim().length === 0) {
    rows.push(
      ui.row([ui.empty_state("search", "The draft is empty", "Write something to see how it will look.")]),
    );
  } else {
    rows.push(ui.card([ui.text(draft)]));
  }
  if (counts) {
    const characters = [...draft].length;
    const messages = Math.max(Math.ceil(characters / Math.max(1, limit)), 1);
    const words = draft.trim() ? draft.trim().split(/\s+/).length : 0;
    let line = `${characters} characters · ${words} words`;
    if (characters > limit) {
      line += ` · ${messages} messages at ${limit} each`;
      rows.push(ui.row([ui.muted(line), ui.badge("Too long for one message", "warning")]));
    } else {
      rows.push(ui.row([ui.muted(line)]));
    }
  }
  if (raw && draft.length !== 0) {
    rows.push(...ui.group("As typed", [ui.row([ui.code(draft)])]));
  }
  return ui.tree(rows);
}
const host = new Host();
let currentRoom = "";
function askDraft(room = currentRoom) {
  if (room) currentRoom = room;
  const answer = host.ask("composer.get_draft", { room: currentRoom }, "draft");
  if (answer) handleReply("draft", answer);
}
function show(draft: string) {
  if (draft.trim().length === 0 && !host.boolean("empty")) {
    ui.toast("Nothing to preview yet");
    return;
  }
  const tree = preview(
    draft,
    host.boolean("counts"),
    Math.trunc(Math.max(integerSetting(host, "limit"), 1)),
    host.boolean("raw"),
  );
  if (host.string("where") === "banner") {
    ui.set_slot("banner", tree);
  } else {
    ui.dialog(tree);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "draft" && hasField(answer, "ok")) show(typeof answer.ok === "string" ? answer.ok : "");
  else logWarn(`the draft: ${format(answer, "?")}`);
}
function activate(): undefined {
  host.load(manifest);
  ui.set_slot("composer", ui.tree([ui.row([ui.icon_button("preview", "eye", "Preview Message")])]));
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

function handleCommand(): Reply {
  const room = currentRoom;
  askDraft(room);
  return "none";
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget" && input.slot === "composer" && input.id === "preview") {
    const subject = input.subject;
    askDraft(subject);
  } else if (input.kind === "keybind" && input.action === "preview") {
    const room = currentRoom;
    askDraft(room);
  }
}

register({
  activate,
  command: handleCommand,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
