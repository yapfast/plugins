import { register, type Batch, type Event, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as uiLib from "../../kit/ui";

export const KEPT = 300;
export const SECTIONS = [
  ["Which DMs", ["channel_to_affect"]],
  ["Still ping for", ["allow_mentions", "allow_everyone"]],
  ["Starting over", ["forget_after"]],
];

/** A group DM's notification is titled "Ann in <group>", a one-to-one DM's is only the author. */
export function isGroup(n: NotificationPending) {
  return !h.equal(n.title, n.author_name);
}

/** A group DM message that mentions you by @everyone or @here, as its text says it. */
export function saysEveryone(body: string) {
  return h.contains(body, "@everyone") || h.contains(body, "@here");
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
  const asStrResult = rules.which;
  if (asStrResult === "user_dm") return !isGroup(n);
  if (asStrResult === "group_dm") return isGroup(n);
  return true;
}

export class OnePing {
  host = new Host();

  /** People whose messages always ping. */
  always = peopleLib.Picker.defaults();

  /** The conversations that pinged and haven't been opened since, with the time (ms) of the message that did. */
  pinged: Record<string, number> = Object.create(null);

  /** The conversation on screen. */
  open = "";

  /** Whether the window has focus; a conversation on screen is only being read while it does. */
  focused = false;

  static defaults() {
    return Object.assign(new OnePing(), {
      host: new Host(),
      always: peopleLib.Picker.named("always")
        .withFixed(true)
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Always ping for",
            empty_only: "Nobody yet. Add someone here or from their menu's Always ping for this person.",
          }),
        ),
      pinged: Object.create(null),
      open: "",
      focused: true,
    });
  }

  picker() {
    return this.always;
  }

  rules() {
    return Object.assign(new Rules(), {
      which: this.host.string("channel_to_affect"),
      mentions: this.host.boolean("allow_mentions"),
      everyone: this.host.boolean("allow_everyone"),
      forget_ms: Math.trunc(Math.max(integerSetting(this.host, "forget_after"), 0)) * 60_000,
    });
  }

  page() {
    let rows = formSections(SECTIONS);
    const picker = this.picker();
    rows = h.extended(
      rows,
      picker.rows("People whose messages always ping, even in a conversation that has pinged already."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  keep() {
    while (h.len(this.pinged) > KEPT) {
      const mapResult = h.map(
        h.min_by_key(h.iter(this.pinged), (item: [string, number]) => item[1]),
        (item) => {
          const room = item[0];
          return h.clone(room);
        },
      );
      if (mapResult == null) break;
      const oldest = mapResult;
      h.remove(this.pinged, oldest);
    }
    putStored(this.host, "pinged", this.pinged);
  }

  /** A message notification that would show: the first of a conversation pings, the rest stay quiet. */
  notification(n: NotificationPending) {
    const rules = this.rules();
    if (!affected(rules, n) || !n.show) return "unchanged";
    if (h.equal(n.room, this.open) && this.focused) {
      if (h.remove(this.pinged, n.room) != null) {
        this.keep();
      }
      return "unchanged";
    }
    const at = h.and_then(h.discord_message_id(n.message), h.discord_snowflake_ms) ?? 0;
    const last = h.filter(
      h.get(this.pinged, n.room),
      (last) => !(rules.forget_ms > 0 && h.saturating_sub(at, last) > rules.forget_ms),
    );
    const exempt = this.always.listed(h.discord_person_id(n.author)) || pingsAnyway(rules, n);
    const filterResult = h.filter(last, (item) => !exempt);
    if (filterResult != null) return hooksLib.notification(n).keepBack();
    if (last == null) {
      h.insert(this.pinged, h.clone(n.room), at);
      this.keep();
    }
    return "unchanged";
  }

  activate() {
    this.host.load(manifest);
    this.pinged = getStored(this.host, "pinged") ?? Object.create(null);
    this.always.load(this.host);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.picker().handleResults(tag, answer)) {
        redraw = true;
      }
    }
    if (redraw) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      if (h.remove(this.pinged, room) != null) {
        this.keep();
      }
      this.open = room;
    }
    if (event.kind === "app_focus") {
      this.focused = h.as_bool(h.get(event.payload, "focused")) ?? true;
      if (this.focused && h.remove(this.pinged, this.open) != null) {
        this.keep();
      }
    }
  }

  handleHook(hook: Hook) {
    const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
    if (n != null) {
      return this.notification(n);
    } else return "unchanged";
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "always") {
      const target = input.target;
      const id = h.discord_person_id(target);
      const host = h.take(this.host, (next) => (this.host = next));
      const removed = this.picker().remove(host, id);
      if (removed) {
        uiLib.toast("Their messages ping like anyone's again");
      } else {
        this.picker().addFromMenu(host, id, "");
        uiLib.toast("Their messages always ping");
      }
      this.host = host;
      this.page();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      const host = h.take(this.host, (next) => (this.host = next));
      const picker = this.picker();
      if (id === "#opened") {
        picker.refresh(host);
        this.host = host;
        this.page();
        return;
      }
      const changed = picker.handleInput(host, id, value) || picker.takeRedraw();
      this.host = host;
      if (changed) {
        this.page();
      }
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

const plugin = OnePing.defaults();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
