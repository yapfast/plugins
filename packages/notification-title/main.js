import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import * as hostLib from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [["Title", ["layout", "show_place", "show_server", "show_reply"]]];
export function place_of(title, name) {
  try {
    let rest = h.requireValue(h.strip_prefix(h.requireValue(h.strip_prefix(title, name)), " in ")).trim();
    if (h.is_empty(rest)) {
      return undefined;
    }

    let split = (inner) => {
      if (h.starts_with(rest, "#")) {
        return h.find(inner, " (");
      } else {
        return h.rfind(inner, " (");
      }
    };
    {
      let open = h.and_then(h.strip_suffix(rest, ")"), split);
      if (open != null) {
        let channel = rest.slice(0, open).trim();
        let server = rest.slice(open + 2, h.len(rest) - 1).trim();
        if (!h.is_empty(channel) && !h.is_empty(server)) {
          return [channel, server];
        }
      }
    }
    return [rest, undefined];
  } catch (error) {
    return h.propagate(error);
  }
}
export function retitle(rules, title, name, replied_to) {
  try {
    if (h.is_empty(name)) {
      return undefined;
    }

    let head2;
    {
      const value3 = replied_to;
      if (value3 != null) {
        let other = value3;
        head2 = `${name} replied to ${other}`;
      } else if (value3 == null) {
        head2 = name;
      }
    }
    if (h.equal(title, name)) {
      return !h.equal(head2, title) ? head2 : undefined;
    }

    let value4 = h.requireValue(place_of(title, name));
    let channel = value4[0];
    let server = value4[1];
    if (!rules.place) {
      return head2;
    }

    let place5;
    {
      const value6 = h.filter(server, (arg7) => rules.server);
      if (value6 != null) {
        let server8 = value6;
        place5 = `${channel}, ${server8}`;
      } else if (value6 == null) {
        place5 = channel;
      }
    }
    return (() => {
      if (rules.two_lines) {
        return `${head2}\n(${place5})`;
      } else {
        return `${head2} (${place5})`;
      }
    })();
  } catch (error) {
    return h.propagate(error);
  }
}
export class Rules {
  two_lines = false;
  place = false;
  server = false;
}
export class NotificationTitle {
  host = new hostLib.Host();
  scope = scopeLib.Picker.default_();
  static default_() {
    return Object.assign(new NotificationTitle(), {
      host: new hostLib.Host(),
      scope: scopeLib.Picker.default_().$labels(
        Object.assign(scopeLib.Labels.default_(), { mode: "Where titles are changed" }),
      ),
    });
  }
  $rules() {
    return Object.assign(new Rules(), {
      two_lines: !h.equal(this.host.string("layout"), "one_line"),
      place: this.host.boolean("show_place"),
      server: this.host.boolean("show_server"),
    });
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
    rows = h.extended(
      rows,
      this.scope.$rows(
        "Notifications from other servers, channels and direct messages keep Yapfast's own title.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $notification(n) {
    if (!this.scope.scope.$covers(n.room)) {
      return "unchanged";
    }

    let replied = h.filter(
      h.as_str(n.reply_author_name),
      (name) => this.host.boolean("show_reply") && !h.is_empty(name),
    );
    {
      const value9 = retitle(this.$rules(), n.title, n.author_name, replied);
      if (value9 != null) {
        let title = value9;
        return hooksLib.notification(n).$title(title).$answer();
      } else if (value9 == null) {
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
    for (const item10 of h.items(answers.replies)) {
      let tag = item10[0];
      let answer = item10[1];
      if (this.scope.$answered(tag, answer)) {
        redraw = true;
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $hook(_ctx, hook) {
    const value11 = h.filter(hook.subject.notification, (arg12) =>
      h.equal(hook.hook, "notification_pre_show"),
    );
    if (value11 != null) {
      let n = value11;
      return this.$notification(n);
    } else if (value11 == null) {
      return "unchanged";
    }
  }
  $input(_ctx, input) {
    let value13;
    let slot;
    let id;
    let value;
    if (
      ((value13 = input), value13?.kind === "widget") &&
      ((slot = value13.slot), true) &&
      ((id = value13.id), true) &&
      ((value = value13.value), true) &&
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
const plugin = NotificationTitle.default_();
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
