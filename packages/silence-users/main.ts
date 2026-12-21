import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import { Host } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as scopeLib from "../../kit/scope";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [["What stays quiet", ["what", "in_dms"]]];

/** Whether a notification of a silenced person is to be kept back. */
export function silences(rules: Rules, n: NotificationPending) {
  if (n.direct && !rules.dms) return false;
  return !rules.only_mentions || n.mention;
}

export class Silence {
  host = new Host();
  silenced = peopleLib.Picker.defaults();
  scope = scopeLib.Picker.defaults();

  static defaults() {
    return Object.assign(new Silence(), {
      host: new Host(),
      silenced: peopleLib.Picker.named("silenced")
        .withFixed(true)
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Silenced people",
            empty_only: "Nobody yet. Add someone here or from their menu's Silence or unsilence this person.",
          }),
        ),
      scope: scopeLib.Picker.defaults().withLabels(
        Object.assign(scopeLib.Labels.defaults(), {
          mode: "Where they are silenced",
        }),
      ),
    });
  }

  rules() {
    return Object.assign(new Rules(), {
      only_mentions: this.host.string("what") === "mentions",
      dms: this.host.boolean("in_dms"),
    });
  }

  page() {
    let rows = formSections(SECTIONS);
    rows = h.extended(
      rows,
      this.silenced.rows(
        "People whose notifications are kept back. They are not blocked: you still see their messages.",
      ),
    );
    rows = h.extended(rows, this.scope.rows("Where their notifications are kept back."));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  notification(n: NotificationPending) {
    if (!n.show || !this.silenced.listed(h.discord_person_id(n.author)) || !this.scope.scope.covers(n.room))
      return "unchanged";
    if (silences(this.rules(), n)) return hooksLib.notification(n).keepBack();
    return "unchanged";
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.silenced.load(this.host);
    this.scope.load(this.host);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.silenced.handleResults(tag, answer) || this.scope.handleResults(tag, answer)) {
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
    if (input.kind === "menu" && input.action === "toggle") {
      const target = input.target;
      const discordIdResult = discord_id(target);
      if (discordIdResult == null) return;
      const id = discordIdResult;
      const before = h.map(
        this.silenced.people.people.find((p) => h.equal(p.id, id) && !h.is_empty(p.name)),
        (p) => h.clone(p.name),
      );
      const silence = !this.silenced.listed(id);
      const changed = silence
        ? this.silenced.addFromMenu(this.host, id, "")
        : this.silenced.remove(this.host, id);
      if (changed) {
        const name = h.otherwise(
          h.map(
            this.silenced.people.people.find((p) => h.equal(p.id, id) && !h.is_empty(p.name)),
            (p) => h.clone(p.name),
          ) ?? before,
          () => `User ${id}`,
        );
        uiLib.toast(silence ? `${name} is silenced now` : `${name} can notify you again`);
        this.page();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.silenced.refresh(this.host);
        this.scope.refresh(this.host);
        return this.page();
      }
      const changed =
        this.silenced.handleInput(this.host, id, value) ||
        this.scope.handleInput(this.host, id, value) ||
        this.silenced.takeRedraw() | this.scope.takeRedraw();
      if (changed) {
        this.page();
      }
    }
  }
}

export class Rules {
  only_mentions = false;
  dms = false;
}

const plugin = Silence.defaults();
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
