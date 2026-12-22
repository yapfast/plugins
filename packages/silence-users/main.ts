import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { discordPersonId as personId } from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { notification as hooksNotification } from "../../kit/hooks";
import { Host } from "../../kit/host";
import { Picker } from "../../kit/people";
import { Picker as scopePicker } from "../../kit/scope";
import { discordId } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [["What stays quiet", ["what", "in_dms"]]];

/** Whether a notification of a silenced person is to be kept back. */
function silences(n: NotificationPending) {
  if (n.direct && !host.boolean("in_dms")) return false;
  return host.string("what") !== "mentions" || n.mention;
}
const host = new Host();
const silenced = new Picker({
  name: "silenced",
  fixed: true,
  labels: {
    list: "Silenced people",
    empty_only: "Nobody yet. Add someone here or from their menu's Silence or unsilence this person.",
  },
});
const scope = new scopePicker({
  labels: {
    mode: "Where they are silenced",
  },
});
function page() {
  const rows = formSections(SECTIONS);
  rows.push(
    ...silenced.rows(
      "People whose notifications are kept back. They are not blocked: you still see their messages.",
    ),
  );
  rows.push(...scope.rows("Where their notifications are kept back."));
  uiLib.setSlot("settings.page", uiLib.tree(rows));
}
function notification(n: NotificationPending) {
  if (!n.show || !silenced.listed(personId(n.author)) || !scope.scope.covers(n.room)) return "unchanged";
  if (silences(n)) return hooksNotification(n).keepBack();
  return "unchanged";
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    if (silenced.handleResults(tag, answer) || scope.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (redraw) {
    page();
  }
}
function handleHook(hook: Hook) {
  const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
  if (n != null) {
    return notification(n);
  } else return "unchanged";
}
register({
  activate() {
    host.load(manifest);
    host.readAll();
    silenced.load(host);
    scope.load(host);
    page();
  },
  hook: handleHook,
  input(input: Input) {
    if (input.kind === "menu" && input.action === "toggle") {
      const target = input.target;
      const id = discordId(target);
      if (!id) return;
      const before = silenced.people.people.find((p) => p.id === id && p.name.length !== 0)?.name;
      const silence = !silenced.listed(id);
      const changed = silence ? silenced.addFromMenu(host, id, "") : silenced.remove(host, id);
      if (changed) {
        const name =
          silenced.people.people.find((p) => p.id === id && p.name.length !== 0)?.name ??
          before ??
          `User ${id}`;
        uiLib.toast(silence ? `${name} is silenced now` : `${name} can notify you again`);
        page();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        silenced.refresh(host);
        scope.refresh(host);
        page();
        return;
      }
      const changed =
        silenced.handleInput(host, id, value) ||
        scope.handleInput(host, id, value) ||
        [silenced.takeRedraw(), scope.takeRedraw()].some(Boolean);
      if (changed) {
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
