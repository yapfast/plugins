import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import * as hostLib from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as uiLib from "../../kit/ui";
export const KEPT = 300;
export const SECTIONS = [
  ["Which DMs", ["channel_to_affect"]],
  ["Still ping for", ["allow_mentions", "allow_everyone"]],
  ["Starting over", ["forget_after"]],
];
export function is_group(n) {
  return !h.equal(n.title, n.author_name);
}
export function says_everyone(body) {
  return h.contains(body, "@everyone") || h.contains(body, "@here");
}
export function pings_anyway(rules, n) {
  if (!n.mention) {
    return false;
  }

  if (is_group(n) && says_everyone(n.body)) {
    return rules.everyone;
  }

  return rules.mentions;
}
export function affected(rules, n) {
  if (!n.direct) {
    return false;
  }

  {
    const value1 = h.as_str(rules.which);
    if (value1 === "user_dm") {
      return !is_group(n);
    } else if (value1 === "group_dm") {
      return is_group(n);
    } else {
      return true;
    }
  }
}
export class OnePing {
  host = new hostLib.Host();
  always = peopleLib.Picker.default_();
  pinged = Object.create(null);
  open = "";
  focused = false;
  static default_() {
    return Object.assign(new OnePing(), {
      host: new hostLib.Host(),
      always: peopleLib.Picker.named("always")
        .$fixed(true)
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Always ping for",
            empty_only: "Nobody yet. Add someone here or from their menu's Always ping for this person.",
          }),
        ),
      pinged: Object.create(null),
      open: "",
      focused: true,
    });
  }
  $picker() {
    return this.always;
  }
  $rules() {
    return Object.assign(new Rules(), {
      which: this.host.string("channel_to_affect"),
      mentions: this.host.boolean("allow_mentions"),
      everyone: this.host.boolean("allow_everyone"),
      forget_ms: h.integer(Math.max(hostLib.integer(this.host, "forget_after"), 0)) * 60_000,
    });
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
    let picker = this.$picker();
    rows = h.extended(
      rows,
      picker.$rows("People whose messages always ping, even in a conversation that has pinged already."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $keep() {
    while (h.len(this.pinged) > KEPT) {
      let value4 = h.map(
        h.min_by_key(h.iter(this.pinged), (arg3) => {
          let at = arg3[1];
          return at;
        }),
        (arg2) => {
          let room = arg2[0];
          return h.clone(room);
        },
      );
      if (!(value4 != null)) {
        break;
      }
      let oldest = value4;
      h.remove(this.pinged, oldest);
    }

    hostLib.put(this.host, "pinged", this.pinged);
  }
  $notification(n) {
    let rules = this.$rules();
    if (!affected(rules, n) || !n.show) {
      return "unchanged";
    }

    if (h.equal(n.room, this.open) && this.focused) {
      if (h.remove(this.pinged, n.room) != null) {
        this.$keep();
      }

      return "unchanged";
    }

    let at = h.and_then(h.discord_message_id(n.message), h.discord_snowflake_ms) ?? 0;
    let last = h.filter(
      h.get(this.pinged, n.room),
      (last) => !(rules.forget_ms > 0 && h.saturating_sub(at, last) > rules.forget_ms),
    );
    let exempt = this.always.$listed(h.discord_person_id(n.author)) || pings_anyway(rules, n);
    {
      let value5;
      if (((value5 = h.filter(last, (arg6) => !exempt)), value5 != null)) {
        return hooksLib.notification(n).$keep_back();
      }
    }
    if (last == null) {
      h.insert(this.pinged, h.clone(n.room), at);
      this.$keep();
    }

    return "unchanged";
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.pinged = hostLib.get(this.host, "pinged") ?? Object.create(null);
    this.always.$load(this.host);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item7 of h.items(answers.replies)) {
      let tag = item7[0];
      let answer = item7[1];
      if (this.$picker().$answered(tag, answer)) {
        redraw = true;
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      let value8;
      if (((value8 = event), value8?.kind === "room_selected")) {
        let room = event.room ?? "";
        if (h.remove(this.pinged, room) != null) {
          this.$keep();
        }

        this.open = room;
      }
    }
    if (h.equal(h.to_string(event.kind), "app_focus")) {
      this.focused = h.as_bool(event.payload?.["focused"]) ?? true;
      if (this.focused && h.remove(this.pinged, this.open) != null) {
        this.$keep();
      }
    }

    return undefined;
  }
  $hook(_ctx, hook) {
    const value9 = h.filter(hook.subject.notification, (arg10) =>
      h.equal(hook.hook, "notification_pre_show"),
    );
    if (value9 != null) {
      let n = value9;
      return this.$notification(n);
    } else if (value9 == null) {
      return "unchanged";
    }
  }
  $input(_ctx, input) {
    const value11 = input;
    if (
      value11?.kind === "menu" &&
      (() => {
        let action = value11.action;
        let target = value11.target;
        return h.equal(action, "always");
      })()
    ) {
      let action = value11.action;
      let target = value11.target;
      {
        let id = h.discord_person_id(target);
        let host = h.take(this.host, (next) => (this.host = next));
        let removed = this.$picker().$remove(host, id);
        if (removed) {
          uiLib.toast("Their messages ping like anyone's again");
        } else {
          this.$picker().$add_from_menu(host, id, "");
          uiLib.toast("Their messages always ping");
        }

        this.host = host;
        this.$page();
      }
    } else if (
      value11?.kind === "widget" &&
      (() => {
        let slot = value11.slot;
        let id = value11.id;
        let value = value11.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value11.slot;
      let id = value11.id;
      let value = value11.value;
      {
        let host = h.take(this.host, (next) => (this.host = next));
        let picker = this.$picker();
        if (h.equal(id, "#opened")) {
          picker.$refresh(host);
          this.host = host;
          this.$page();
          return;
        }

        let changed = picker.$input(host, id, value) || picker.$take_redraw();
        this.host = host;
        if (changed) {
          this.$page();
        }
      }
    } else {
    }
  }
}
export class Rules {
  which = "";
  mentions = false;
  everyone = false;
  forget_ms = 0;
}
const plugin = OnePing.default_();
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
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
