import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import * as hostLib from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Volume", ["notification_volume"]],
  ["Different volumes", ["per_kind", "dm_volume", "mention_volume", "server_volume"]],
];
export function volume_for(rules, n) {
  let percent1;
  if (!rules.per_kind) {
    percent1 = rules.all;
  } else {
    if (n.mention) {
      percent1 = rules.mention;
    } else {
      if (n.direct) {
        percent1 = rules.direct;
      } else {
        percent1 = rules.server;
      }
    }
  }

  return percent1 < 100 ? percent1 : undefined;
}
export class Rules {
  all = 0;
  per_kind = false;
  direct = 0;
  mention = 0;
  server = 0;
}
export class NotificationVolume {
  host = new hostLib.Host();
  scope = scopeLib.Picker.default_();
  static default_() {
    return Object.assign(new NotificationVolume(), {
      host: new hostLib.Host(),
      scope: scopeLib.Picker.default_().$labels(
        Object.assign(scopeLib.Labels.default_(), { mode: "Where the volume is changed" }),
      ),
    });
  }
  $percent(key) {
    return h.integer(h.clamp(hostLib.integer(this.host, key), 0, 100));
  }
  $rules() {
    return Object.assign(new Rules(), {
      all: this.$percent("notification_volume"),
      per_kind: this.host.boolean("per_kind"),
      direct: this.$percent("dm_volume"),
      mention: this.$percent("mention_volume"),
      server: this.$percent("server_volume"),
    });
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
    rows = h.extended(
      rows,
      this.scope.$rows(
        "Notifications from other servers, channels and direct messages keep the volume Settings > Sounds gives them.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $notification(n) {
    if (!n.show || n.quiet || !this.scope.scope.$covers(n.room)) {
      return "unchanged";
    }

    {
      const value2 = volume_for(this.$rules(), n);
      if (value2 != null) {
        let percent = value2;
        return hooksLib.notification(n).$volume(percent).$answer();
      } else if (value2 == null) {
        return "unchanged";
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.scope.$load(this.host);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item3 of h.items(answers.replies)) {
      let tag = item3[0];
      let answer = item3[1];
      if (this.scope.$answered(tag, answer)) {
        redraw = true;
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $hook(_ctx, hook) {
    const value4 = h.filter(hook.subject.notification, (arg5) => h.equal(hook.hook, "notification_pre_show"));
    if (value4 != null) {
      let n = value4;
      return this.$notification(n);
    } else if (value4 == null) {
      return "unchanged";
    }
  }
  $input(_ctx, input) {
    let value6;
    let slot;
    let id;
    let value;
    if (
      ((value6 = input), value6?.kind === "widget") &&
      ((slot = value6.slot), true) &&
      ((id = value6.id), true) &&
      ((value = value6.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      if (h.equal(id, "#opened")) {
        this.scope.$refresh(this.host);
        return this.$page();
      }

      if (this.scope.$input(this.host, id, value) | this.scope.$take_redraw()) {
        this.$page();
      }
    }
  }
}
const plugin = NotificationVolume.default_();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
