import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import { Host, integerSetting } from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Volume", ["notification_volume"]],
  ["Different volumes", ["per_kind", "dm_volume", "mention_volume", "server_volume"]],
];

/** The percent to play `n`'s sound at; `undefined` leaves the sound as the settings have it (100). */
export function volumeFor(rules: Rules, n: NotificationPending) {
  let percent;
  if (!rules.per_kind) {
    percent = rules.all;
  } else if (n.mention) {
    percent = rules.mention;
  } else if (n.direct) {
    percent = rules.direct;
  } else {
    percent = rules.server;
  }
  return percent < 100 ? percent : undefined;
}

export class Rules {
  all = 0;
  per_kind = false;
  direct = 0;
  mention = 0;
  server = 0;
}

export class NotificationVolume {
  host = new Host();
  scope = scopeLib.Picker.defaults();

  static defaults() {
    return Object.assign(new NotificationVolume(), {
      host: new Host(),
      scope: scopeLib.Picker.defaults().withLabels(
        Object.assign(scopeLib.Labels.defaults(), {
          mode: "Where the volume is changed",
        }),
      ),
    });
  }

  percent(key: string) {
    return Math.trunc(h.clamp(integerSetting(this.host, key), 0, 100));
  }

  rules() {
    return Object.assign(new Rules(), {
      all: this.percent("notification_volume"),
      per_kind: this.host.boolean("per_kind"),
      direct: this.percent("dm_volume"),
      mention: this.percent("mention_volume"),
      server: this.percent("server_volume"),
    });
  }

  page() {
    let rows = formSections(SECTIONS);
    rows = h.extended(
      rows,
      this.scope.rows(
        "Notifications from other servers, channels and direct messages keep the volume Settings > Sounds gives them.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  notification(n: NotificationPending) {
    if (!n.show || n.quiet || !this.scope.scope.covers(n.room)) return "unchanged";
    const percent = volumeFor(this.rules(), n);
    if (percent != null) {
      return hooksLib.notification(n).volume(percent).answer();
    } else return "unchanged";
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.scope.load(this.host);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.scope.handleResults(tag, answer)) {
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
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "#opened") {
          this.scope.refresh(this.host);
          return this.page();
        }
        if ([this.scope.handleInput(this.host, id, value), this.scope.takeRedraw()].some(Boolean)) {
          this.page();
        }
      }
    }
  }
}

const plugin = NotificationVolume.defaults();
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
