import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import { Host, putStored } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as scopeLib from "../../kit/scope";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  [
    "What breaks through",
    ["status_to_use", "places_what", "people_in_servers", "respect_silent", "play_sound"],
  ],
];

/** Whether the account is in the status the setting names: Do Not Disturb also by its own flag. */
export function held(status: string, n: NotificationPending) {
  if (status === "dnd") return n.dnd || n.status === "dnd";
  return h.equal(n.status, status);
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

export class Bypass {
  host = new Host();

  /** People whose DMs (and, if asked, mentions in servers) get through. */
  people = peopleLib.Picker.defaults();

  /** Servers, channels and group chats that get through. */
  places = scopeLib.Picker.defaults();

  static defaults() {
    return Object.assign(new Bypass(), {
      host: new Host(),
      people: peopleLib.Picker.named("people")
        .withFixed(true)
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "People who break through",
            empty_only: "Nobody yet. Add someone here or from their menu's Bypass Do Not Disturb.",
          }),
        ),
      places: scopeLib.Picker.named("places")
        .withFixed(true)
        .withLabels(
          Object.assign(scopeLib.Labels.defaults(), {
            servers: "Servers that break through",
            channels: "Channels and group chats that break through",
            empty_only: "Nothing yet. Add one here or from its menu's Bypass Do Not Disturb.",
          }),
        ),
    });
  }

  rules() {
    return Object.assign(new Rules(), {
      status: this.host.string("status_to_use"),
      respect_silent: this.host.boolean("respect_silent"),
      places_need_mention: this.host.string("places_what") !== "all",
      people_in_servers: this.host.boolean("people_in_servers"),
    });
  }

  page() {
    let rows = formSections(SECTIONS);
    rows = h.extended(rows, this.people.rows("People whose DMs show through Do Not Disturb."));
    rows = h.extended(
      rows,
      this.places.rows("Servers, channels, DMs and group chats that show through Do Not Disturb."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  notification(n: NotificationPending) {
    if (!held(this.host.string("status_to_use"), n)) return "unchanged";
    const listed = Object.assign(new Listed(), {
      person: this.people.listed(h.discord_person_id(n.author)),
      place: this.places.scope.covers(n.room),
    });
    if (breaksThrough(this.rules(), listed, n))
      return hooksLib.notification(n).quiet(!this.host.boolean("play_sound")).show();
    return "unchanged";
  }

  /** Puts `id` on `list` of the places, or takes it off. Whether it is on now. */
  flipPlace(list: string, id: string, fallback: string) {
    const known = this.places.candidate(list, id);
    const name = h.otherwise(
      h.map(known, (named) => h.clone(named.name)),
      () => fallback,
    );
    const icon = h.map(known, (named) => named.icon) ?? "";
    let entries = list === "servers" ? this.places.scope.servers : this.places.scope.channels;
    let on;
    const at = h.position(h.iter(entries), (entry) => h.equal(entry.id, id));
    if (at != null) {
      h.remove(entries, at);
      on = false;
    } else {
      entries.push(
        Object.assign(new scopeLib.Named(), {
          id,
          name: h.clone(name),
          icon,
        }),
      );
      on = true;
    }
    putStored(this.host, this.places.withName(), this.places.scope);
    return [name, on];
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.people.load(this.host);
    this.places.load(this.host);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.people.handleResults(tag, answer) || this.places.handleResults(tag, answer)) {
        redraw = true;
      }
    }
    if (redraw) {
      this.page();
    }
  }

  handleHook(hook: Hook) {
    const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
    if (n != null) {
      return this.notification(n);
    } else return "unchanged";
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "person") {
        const discordIdResult = discord_id(target);
        if (discordIdResult == null) return;
        const id = discordIdResult;
        const add = !this.people.listed(id);
        const changed = add ? this.people.addFromMenu(this.host, id, "") : this.people.remove(this.host, id);
        if (changed) {
          const name = h.otherwise(
            h.map(
              this.people.people.people.find((p) => h.equal(p.id, id) && !h.is_empty(p.name)),
              (p) => h.clone(p.name),
            ),
            () => `User ${id}`,
          );
          uiLib.toast(
            add
              ? `${name} can notify you in Do Not Disturb now`
              : `${name} no longer breaks through Do Not Disturb`,
          );
          this.page();
        }
      } else if (action === "place" || action === "server") {
        const list = action === "server" ? "servers" : "channels";
        const fallback = action === "server" ? "This server" : "This conversation";
        const flipPlaceResult = this.flipPlace(list, target, fallback);
        const [name, on] = flipPlaceResult;
        uiLib.toast(
          on
            ? `${name} can notify you in Do Not Disturb now`
            : `${name} no longer breaks through Do Not Disturb`,
        );
        this.page();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.people.refresh(this.host);
        this.places.refresh(this.host);
        return this.page();
      }
      const changed =
        this.people.handleInput(this.host, id, value) ||
        this.places.handleInput(this.host, id, value) ||
        this.people.takeRedraw() | this.places.takeRedraw();
      if (changed) {
        this.page();
      }
    }
  }
}

export class Rules {
  /** The status that holds notifications back: `dnd`, `idle`, `invisible` or `online`. */
  status = "";

  /** A message sent @silent never breaks through. */
  respect_silent = false;

  /** A listed server or channel needs a mention of you to get through. */
  places_need_mention = false;

  /** A listed person's mention gets through in servers too. */
  people_in_servers = false;
}

export class Listed {
  person = false;
  place = false;
}

const plugin = Bypass.defaults();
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
  },
});
