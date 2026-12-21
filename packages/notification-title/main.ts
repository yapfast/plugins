import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { formSections } from "../../kit/form";
import { notification as hooksNotification } from "../../kit/hooks";
import { Host } from "../../kit/host";
import { Labels as ScopeLabels, Picker as ScopePicker } from "../../kit/scope";
import * as ui from "../../kit/ui";

export const SECTIONS = [["Title", ["layout", "show_place", "show_server", "show_reply"]]];

/** Where a notification was sent, as the title Yapfast made names it: the channel (or group) and the server. */
export function placeOf(title: string, name: string) {
  const prefix = name + " in ";
  if (!title.startsWith(prefix)) return;
  const rest = title.slice(prefix.length).trim();
  if (!rest) return;
  if (rest.endsWith(")")) {
    const inner = rest.slice(0, -1);
    const split = rest.startsWith("#") ? inner.indexOf(" (") : inner.lastIndexOf(" (");
    if (split > 0) {
      const channel = inner.slice(0, split).trim(),
        server = inner.slice(split + 2).trim();
      if (channel && server) return [channel, server];
    }
  }
  return [rest];
}

type Rules = {
  twoLines: boolean;
  place: boolean;
  server: boolean;
};

export function retitle(rules: Rules, title: string, name: string, repliedTo?: string) {
  if (!name) return;
  const head = repliedTo ? `${name} replied to ${repliedTo}` : name;
  if (title === name) return head !== title ? head : undefined;
  const location = placeOf(title, name);
  if (!location) return;
  if (!rules.place) return head;
  const [channel, server] = location;
  const place = rules.server && server ? `${channel}, ${server}` : channel;
  return `${head}${rules.twoLines ? "\n" : " "}(${place})`;
}
const host = new Host();
const scope = ScopePicker.defaults().withLabels(
  Object.assign(ScopeLabels.defaults(), {
    mode: "Where titles are changed",
  }),
);

function readRules() {
  return {
    twoLines: host.string("layout") !== "one_line",
    place: host.boolean("show_place"),
    server: host.boolean("show_server"),
  };
}

function page() {
  const rows = formSections(SECTIONS);
  rows.push(
    ...scope.rows("Notifications from other servers, channels and direct messages keep Yapfast's own title."),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function notification(n: NotificationPending) {
  if (!scope.scope.covers(n.room)) return "unchanged";
  const replied = host.boolean("show_reply") ? n.reply_author_name || undefined : undefined;
  const title = retitle(readRules(), n.title ?? "", n.author_name ?? "", replied);
  if (title != null) {
    return hooksNotification(n).withTitle(title).answer();
  } else return "unchanged";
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
