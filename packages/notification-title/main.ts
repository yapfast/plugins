import { register, type Batch, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import { Host } from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [["Title", ["layout", "show_place", "show_server", "show_reply"]]];

/** Where a notification was sent, as the title Yapfast made names it: the channel (or group) and the server. */
export function placeOf(title: string, name: string) {
  try {
    const rest = h.requireValue(h.strip_prefix(h.requireValue(h.strip_prefix(title, name)), " in ")).trim();
    if (h.is_empty(rest)) return;
    const split = (inner: string) => {
      if (h.starts_with(rest, "#")) return h.find(inner, " (");
      return h.rfind(inner, " (");
    };
    const open = h.and_then(h.strip_suffix(rest, ")"), split);
    if (open != null) {
      const channel = rest.slice(0, open).trim();
      const server = rest.slice(open + 2, h.len(rest) - 1).trim();
      if (!h.is_empty(channel) && !h.is_empty(server)) return [channel, server];
    }
    return [rest, undefined];
  } catch (error) {
    return h.propagate(error);
  }
}

/** The new title, or `undefined` when the title Yapfast made isn't one this knows how to take apart. `replied_to` is the name of the author a reply answers. */
export function retitle(rules: Rules, title: string, name: string, repliedTo: string | undefined) {
  try {
    if (name.length === 0) return;
    let head;
    if (repliedTo != null) {
      head = `${name} replied to ${repliedTo}`;
    } else {
      head = name;
    }
    if (title === name) return head !== title ? head : undefined;
    const requireValueResult = h.requireValue(placeOf(title, name));
    const [channel, server] = requireValueResult;
    if (!rules.place) return head;
    let place;
    const nextServer = h.filter(server, (item) => rules.server);
    if (nextServer != null) {
      place = `${channel}, ${nextServer}`;
    } else {
      place = channel;
    }
    return rules.two_lines ? `${head}\n(${place})` : `${head} (${place})`;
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
  host = new Host();
  scope = scopeLib.Picker.defaults();

  static defaults() {
    return Object.assign(new NotificationTitle(), {
      host: new Host(),
      scope: scopeLib.Picker.defaults().withLabels(
        Object.assign(scopeLib.Labels.defaults(), {
          mode: "Where titles are changed",
        }),
      ),
    });
  }

  rules() {
    return Object.assign(new Rules(), {
      two_lines: this.host.string("layout") !== "one_line",
      place: this.host.boolean("show_place"),
      server: this.host.boolean("show_server"),
    });
  }

  page() {
    let rows = formSections(SECTIONS);
    rows = h.extended(
      rows,
      this.scope.rows(
        "Notifications from other servers, channels and direct messages keep Yapfast's own title.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  notification(n: NotificationPending) {
    if (!this.scope.scope.covers(n.room)) return "unchanged";
    const replied = h.filter(
      h.as_str(n.reply_author_name),
      (name) => this.host.boolean("show_reply") && !h.is_empty(name),
    );
    const retitleResult = retitle(this.rules(), n.title ?? "", n.author_name ?? "", replied);
    if (retitleResult != null) {
      const title = retitleResult;
      return hooksLib.notification(n).withTitle(title).answer();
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

const plugin = NotificationTitle.defaults();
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
