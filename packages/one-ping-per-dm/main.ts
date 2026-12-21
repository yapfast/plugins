import { register, type Batch, type Event, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_bool as asBoolean,
  discord_message_id as discordMessageId,
  discord_person_id as discordPersonId,
  discord_snowflake_ms as discordSnowflakeMs,
  filter as filterValue,
  get as getField,
  insert,
  remove,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { notification as hooksNotification } from "../../kit/hooks";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import { Labels as PeopleLabels, Picker as PeoplePicker } from "../../kit/people";
import * as ui from "../../kit/ui";

export const KEPT = 300;
export const SECTIONS = [
  ["Which DMs", ["channel_to_affect"]],
  ["Still ping for", ["allow_mentions", "allow_everyone"]],
  ["Starting over", ["forget_after"]],
];

/** A group DM's notification is titled "Ann in <group>", a one-to-one DM's is only the author. */
export function isGroup(n: NotificationPending) {
  return n.title !== n.author_name;
}

/** A group DM message that mentions you by @everyone or @here, as its text says it. */
export function saysEveryone(body: string) {
  return body.includes("@everyone") || body.includes("@here");
}

/** Whether the message pings whatever came before it: a mention or @everyone the settings let through. */
export function pingsAnyway(rules: Rules, n: NotificationPending) {
  if (!n.mention) return false;
  if (isGroup(n) && saysEveryone(n.body ?? "")) return rules.everyone;
  return rules.mentions;
}

/** Whether the plugin looks at this notification: a DM of the kind chosen. */
export function affected(rules: Rules, n: NotificationPending) {
  if (!n.direct) return false;
  const which = rules.which;
  if (which === "user_dm") return !isGroup(n);
  if (which === "group_dm") return isGroup(n);
  return true;
}
const host = new Host();

/** People whose messages always ping. */
const always = PeoplePicker.named("always")
  .withFixed(true)
  .withLabels(
    Object.assign(PeopleLabels.defaults(), {
      list: "Always ping for",
      empty_only: "Nobody yet. Add someone here or from their menu's Always ping for this person.",
    }),
  );

/** The conversations that pinged and haven't been opened since, with the time (ms) of the message that did. */
let pinged: Record<string, number> = Object.create(null);

/** The conversation on screen. */
let open = "";

/** Whether the window has focus; a conversation on screen is only being read while it does. */
let focused = true;

function readRules() {
  return Object.assign(new Rules(), {
    which: host.string("channel_to_affect"),
    mentions: host.boolean("allow_mentions"),
    everyone: host.boolean("allow_everyone"),
    forget_ms: Math.trunc(Math.max(integerSetting(host, "forget_after"), 0)) * 60_000,
  });
}

function page() {
  const rows = formSections(SECTIONS);
  const picker = always;
  rows.push(
    ...picker.rows("People whose messages always ping, even in a conversation that has pinged already."),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function keep() {
  const rooms = Object.keys(pinged);
  if (rooms.length > KEPT) {
    rooms.sort((a, b) => pinged[a] - pinged[b]);
    for (const room of rooms.slice(0, -KEPT)) delete pinged[room];
  }
  putStored(host, "pinged", pinged);
}

/** A message notification that would show: the first of a conversation pings, the rest stay quiet. */
function notification(n: NotificationPending) {
  const rules = readRules();
  if (!affected(rules, n) || !n.show) return "unchanged";
  if (n.room === open && focused) {
    if (remove(pinged, n.room) != null) {
      keep();
    }
    return "unchanged";
  }
  const at = andThen(discordMessageId(n.message), discordSnowflakeMs) ?? 0;
  const last = filterValue(
    getField(pinged, n.room),
    (last) => !(rules.forget_ms > 0 && Math.max(0, at - last) > rules.forget_ms),
  );
  const exempt = always.listed(discordPersonId(n.author)) || pingsAnyway(rules, n);
  const match = filterValue(last, (item) => !exempt);
  if (match != null) return hooksNotification(n).keepBack();
  if (last == null) {
    insert(pinged, n.room, at);
    keep();
  }
  return "unchanged";
}

function activate(): undefined {
  host.load(manifest);
  pinged = getStored(host, "pinged") ?? Object.create(null);
  always.load(host);
  page();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    if (always.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    const room = event.room ?? "";
    if (remove(pinged, room) != null) {
      keep();
    }
    open = room;
  }
  if (event.kind === "app_focus") {
    focused = asBoolean(getField(event.payload, "focused")) ?? true;
    if (focused && remove(pinged, open) != null) {
      keep();
    }
  }
}

function handleHook(hook: Hook) {
  const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
  if (n != null) {
    return notification(n);
  } else return "unchanged";
}

function handleInput(input: Input): undefined {
  if (input.kind === "menu" && input.action === "always") {
    const target = input.target;
    const id = discordPersonId(target);
    const removed = always.remove(host, id);
    if (removed) {
      ui.toast("Their messages ping like anyone's again");
    } else {
      always.addFromMenu(host, id, "");
      ui.toast("Their messages always ping");
    }
    page();
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    const picker = always;
    if (id === "#opened") {
      picker.refresh(host);
      page();
      return;
    }
    const changed = picker.handleInput(host, id, value) || picker.takeRedraw();
    if (changed) {
      page();
    }
  }
}

export class Rules {
  which = "";
  mentions = false;
  everyone = false;

  /** Milliseconds after which a conversation pings again; 0 = only when opened. */
  forget_ms = 0;
}

register({
  activate,
  hook: handleHook,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
