import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  discord_person_id as discordPersonId,
  equal,
  iter as sequence,
  position as findPosition,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { notification as hooksNotification } from "../../kit/hooks";
import { Host, putStored } from "../../kit/host";
import { Labels, Picker } from "../../kit/people";
import { Labels as scopeLabels, Named, Picker as scopePicker } from "../../kit/scope";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

export const SECTIONS = [
  [
    "What breaks through",
    ["status_to_use", "places_what", "people_in_servers", "respect_silent", "play_sound"],
  ],
];

/** Whether the account is in the status the setting names: Do Not Disturb also by its own flag. */
export function held(status: string, n: NotificationPending) {
  if (status === "dnd") return n.dnd || n.status === "dnd";
  return n.status === status;
}

/** Whether a notification held back by Do Not Disturb is to be shown. */
export function breaksThrough(rules: Rules, listed: Listed, n: NotificationPending) {
  if (!held(rules.status, n) || (rules.respect_silent && n.silent)) return false;
  if (n.direct) return listed.person || listed.place;
  return (
    (listed.person && rules.people_in_servers && n.mention) ||
    (listed.place && (n.mention || !rules.places_need_mention))
  );
}

const host = new Host();
/** People whose DMs (and, if asked, mentions in servers) get through. */
const people = Picker.named("people")
  .withFixed(true)
  .withLabels(
    Object.assign(Labels.defaults(), {
      list: "People who break through",
      empty_only: "Nobody yet. Add someone here or from their menu's Bypass Do Not Disturb.",
    }),
  );
/** Servers, channels and group chats that get through. */
const places = scopePicker
  .named("places")
  .withFixed(true)
  .withLabels(
    Object.assign(scopeLabels.defaults(), {
      servers: "Servers that break through",
      channels: "Channels and group chats that break through",
      empty_only: "Nothing yet. Add one here or from its menu's Bypass Do Not Disturb.",
    }),
  );

function readRules(): Rules {
  return {
    status: host.string("status_to_use"),
    respect_silent: host.boolean("respect_silent"),
    places_need_mention: host.string("places_what") !== "all",
    people_in_servers: host.boolean("people_in_servers"),
  };
}

function page(): undefined {
  const rows = formSections(SECTIONS);
  rows.push(...people.rows("People whose DMs show through Do Not Disturb."));
  rows.push(...places.rows("Servers, channels, DMs and group chats that show through Do Not Disturb."));
  ui.set_slot("settings.page", ui.tree(rows));
}

function notification(n: NotificationPending) {
  if (!held(host.string("status_to_use"), n)) return "unchanged";
  const listed: Listed = {
    person: people.listed(discordPersonId(n.author)),
    place: places.scope.covers(n.room),
  };
  if (breaksThrough(readRules(), listed, n))
    return hooksNotification(n).quiet(!host.boolean("play_sound")).show();
  return "unchanged";
}
/** Puts `id` on `list` of the places, or takes it off. Whether it is on now. */
function flipPlace(list: string, id: string, fallback: string) {
  const known = places.candidate(list, id);
  const name = known?.name ?? fallback;
  const icon = known?.icon ?? "";
  const entries = list === "servers" ? places.scope.servers : places.scope.channels;
  let on;
  const at = findPosition(sequence(entries), (entry) => entry.id === id);
  if (at != null) {
    entries.splice(at, 1);
    on = false;
  } else {
    entries.push(
      Object.assign(new Named(), {
        id,
        name,
        icon,
      }),
    );
    on = true;
  }
  putStored(host, places.withName(), places.scope);
  return [name, on];
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    if (people.handleResults(tag, answer) || places.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (redraw) {
    page();
  }
}

export type Rules = {
  /** The status that holds notifications back: `dnd`, `idle`, `invisible` or `online`. */ status: string /** A message sent @silent never breaks through. */;
  respect_silent: boolean /** A listed server or channel needs a mention of you to get through. */;
  places_need_mention: boolean /** A listed person's mention gets through in servers too. */;
  people_in_servers: boolean;
};

export type Listed = {
  person: boolean;
  place: boolean;
};

register({
  activate() {
    host.load(manifest);
    host.read_all();
    people.load(host);
    places.load(host);
    page();
  },
  hook(hook: Hook) {
    const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
    if (n != null) {
      return notification(n);
    } else return "unchanged";
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      if (action === "person") {
        const id = discordId(target);
        if (id == null) return;
        const add = !people.listed(id);
        const changed = add ? people.addFromMenu(host, id, "") : people.remove(host, id);
        if (changed) {
          const name =
            people.people.people.find((p) => equal(p.id, id) && !!p.name?.length)?.name ?? `User ${id}`;
          ui.toast(
            add
              ? `${name} can notify you in Do Not Disturb now`
              : `${name} no longer breaks through Do Not Disturb`,
          );
          page();
        }
      } else if (action === "place" || action === "server") {
        const list = action === "server" ? "servers" : "channels";
        const fallback = action === "server" ? "This server" : "This conversation";
        const [name, on] = flipPlace(list, target, fallback);
        ui.toast(
          on
            ? `${name} can notify you in Do Not Disturb now`
            : `${name} no longer breaks through Do Not Disturb`,
        );
        page();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const { id, value } = input;
      if (id === "#opened") {
        people.refresh(host);
        places.refresh(host);
        return page();
      }
      const changed =
        people.handleInput(host, id, value) ||
        places.handleInput(host, id, value) ||
        [people.takeRedraw(), places.takeRedraw()].some(Boolean);
      if (changed) {
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
