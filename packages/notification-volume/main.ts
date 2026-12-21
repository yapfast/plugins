import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { clamp } from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { notification as hooksNotification } from "../../kit/hooks";
import { Host, integerSetting } from "../../kit/host";
import { Labels as ScopeLabels, Picker as ScopePicker } from "../../kit/scope";
import * as ui from "../../kit/ui";

export const SECTIONS = [
  ["Volume", ["notification_volume"]],
  ["Different volumes", ["per_kind", "dm_volume", "mention_volume", "server_volume"]],
];
const host = new Host();
const scope = ScopePicker.defaults().withLabels(
  Object.assign(ScopeLabels.defaults(), {
    mode: "Where the volume is changed",
  }),
);

function percent(key: string) {
  return Math.trunc(clamp(integerSetting(host, key), 0, 100));
}

function page() {
  const rows = formSections(SECTIONS);
  rows.push(
    ...scope.rows(
      "Notifications from other servers, channels and direct messages keep the volume Settings > Sounds gives them.",
    ),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function notification(n: NotificationPending) {
  if (!n.show || n.quiet || !scope.scope.covers(n.room)) return "unchanged";
  const key = !host.boolean("per_kind")
    ? "notification_volume"
    : n.mention
      ? "mention_volume"
      : n.direct
        ? "dm_volume"
        : "server_volume";
  const volume = percent(key);
  return volume < 100 ? hooksNotification(n).volume(volume).answer() : "unchanged";
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  scope.load(host);
  page();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    if (scope.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (redraw) {
    page();
  }
}

function handleHook(hook: Hook) {
  return hook.hook === "notification_pre_show" ? notification(hook.subject.notification) : "unchanged";
}

function handleInput(input: Input): undefined {
  if (input.kind !== "widget" || input.slot !== "settings.page") return;
  const { id, value } = input;
  if (id === "#opened") {
    scope.refresh(host);
    page();
    return;
  }
  const changed = scope.handleInput(host, id, value);
  if (scope.takeRedraw() || changed) page();
}

register({
  activate,
  hook: handleHook,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
