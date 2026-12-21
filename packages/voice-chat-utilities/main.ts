import { call, post, register, setting, type Moderate } from "@yapfast/sdk";
import { reason as answerReason } from "../../kit/helpers";
import { replies, value } from "../../kit/replies";
import { person_id as personId, server_id as serverId } from "../../kit/text";
import * as uiLib from "../../kit/ui";

const actions = new Map([
  ["disconnect", "Disconnected"],
  ["mute", "Muted"],
  ["unmute", "Unmuted"],
  ["deafen", "Deafened"],
  ["undeafen", "Undeafened"],
  ["move", "Moved"],
]);
const { receive, event: dispatch } = replies();
const queue: { request: Moderate; report: (error?: string) => void }[] = [];
let moving: { room: string; target: string; choices: { id: string; name: string }[] } | undefined;

function participants(room: string) {
  const view = value(call("rooms.get", { room }));
  if (!view?.server || !Array.isArray(view.voice)) return;
  const me = personId(value(call("account.me"))?.id ?? "");
  const people = view.voice
    .filter((person) => typeof person.id === "string")
    .map((person) => {
      const id = personId(person.id);
      return { id, own: person.own || id === me };
    });
  return { server: view.server, people };
}

function mention(room: string) {
  const channel = participants(room);
  if (!channel) return;
  const text = channel.people
    .filter((person) => !person.own)
    .map((person) => `<@${person.id}> `)
    .join("");
  if (!text) {
    uiLib.toast_icon("There is nobody to mention", "close");
    return;
  }
  const open = value(call("rooms.selected"))?.id;
  if (open) post("composer.insert", { room: open, text });
}

// Track each menu action separately. Replies can arrive after another action starts.
function progress(label: string, count: number) {
  let done = 0,
    failed = 0;
  let lastError = "";
  return (error?: string) => {
    if (error !== undefined) {
      failed++;
      lastError = error;
    } else done++;
    if (done + failed !== count || !setting("report", true)) return;
    if (failed)
      uiLib.toast_icon(`${label} ${done}, Discord refused ${failed}: ${uiLib.clip(lastError, 80)}`, "close");
    else uiLib.toast_icon(`${label} ${done} ${done === 1 ? "person" : "people"}`, "check");
  };
}

function sendBatch() {
  const size = Math.max(1, Math.round(setting("wait_after", 5)));
  for (const { request, report } of queue.splice(0, size)) {
    receive(call("discord.moderate", request), (reply) => {
      if (reply !== "unsupported" && "ok" in reply) report();
      else report(answerReason(reply) ?? "unsupported");
    });
  }
  if (queue.length) {
    const delay = Math.round(setting("wait_seconds", 2) * 1000);
    post("timers.after", { tag: "next", interval_ms: Math.max(500, delay) });
  }
}

function begin(room: string, action: string, channel?: string) {
  const label = actions.get(action);
  if (!label || (action === "move" && !channel)) return;
  const source = participants(room);
  if (!source) {
    uiLib.toast_icon("Couldn't read who is in that channel", "close");
    return;
  }
  const includeSelf = action === "move" || setting("include_self", false);
  const targets = source.people.filter((person) => includeSelf || !person.own);
  if (!targets.length) {
    uiLib.toast_icon("There is nobody to do that to", "close");
    return;
  }
  const start = queue.length === 0;
  const report = progress(label, targets.length);
  const server = serverId(source.server);
  for (const { id } of targets) queue.push({ request: { server, person: id, action, channel }, report });
  if (start) sendBatch();
}

function moveDialog(room: string) {
  const source = participants(room);
  if (!source) return;
  const rooms = value(call("rooms.list", {}));
  if (!rooms) return;
  const choices = rooms
    .filter(
      (candidate) =>
        candidate.server === source.server &&
        Array.isArray(candidate.voice) &&
        candidate.id &&
        candidate.id !== room &&
        candidate.name,
    )
    .map(({ id, name }) => ({ id, name }));
  if (!choices.length) {
    uiLib.toast_icon("No other voice channel with people in it is listed", "close");
    return;
  }
  moving = { room, target: choices[0].id, choices };
  const names = choices.map(({ name }) => name);
  uiLib.dialog(
    uiLib.tree([
      uiLib.row([uiLib.title("Move all")]),
      uiLib.row([uiLib.muted("Everyone in this channel, you too, is moved to the channel you pick.")]),
      uiLib.row([uiLib.dropdown("target", "Move to", names, names[0])]),
      uiLib.dialog_buttons(["move_cancel", "Cancel"], ["move_go", "Move all"], "primary"),
    ]),
  );
}

register({
  event(batch) {
    dispatch(batch);
    if (batch.timers?.includes("next")) sendBatch();
  },
  input({ kind, action, target, slot, id, value }) {
    if (kind === "menu" && action && target) {
      const match = /^voice-tools-([a-z]+)-all$/.exec(action);
      if (!match) return;
      if (match[1] === "mention") mention(target);
      else if (match[1] === "move") moveDialog(target);
      else begin(target, match[1]);
    }
    if (!moving || slot !== "dialog") return;
    if (kind === "dismissed") moving = undefined;
    else if (kind === "widget" && id === "target") {
      const choice = moving.choices.find((choice) => choice.name === value);
      if (choice) moving.target = choice.id;
    } else if (kind === "widget" && (id === "move_go" || id === "move_cancel")) {
      const move = moving;
      moving = undefined;
      uiLib.clear_slot("dialog");
      if (id === "move_go") begin(move.room, "move", move.target.slice(move.target.lastIndexOf(":") + 1));
    }
  },
});
