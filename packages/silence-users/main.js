import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import * as hostLib from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [["What stays quiet", ["what", "in_dms"]]];
export function silences(rules, n) {
  if (n.direct && !rules.dms) {
    return false;
  }

  return !rules.only_mentions || n.mention;
}
export class Silence {
  host = new hostLib.Host();
  silenced = peopleLib.Picker.default_();
  scope = scopeLib.Picker.default_();
  static default_() {
    return Object.assign(new Silence(), {
      host: new hostLib.Host(),
      silenced: peopleLib.Picker.named("silenced")
        .$fixed(true)
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Silenced people",
            empty_only: "Nobody yet. Add someone here or from their menu's Silence or unsilence this person.",
          }),
        ),
      scope: scopeLib.Picker.default_().$labels(
        Object.assign(scopeLib.Labels.default_(), { mode: "Where they are silenced" }),
      ),
    });
  }
  $rules() {
    return Object.assign(new Rules(), {
      only_mentions: h.equal(this.host.string("what"), "mentions"),
      dms: this.host.boolean("in_dms"),
    });
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
    rows = h.extended(
      rows,
      this.silenced.$rows(
        "People whose notifications are kept back. They are not blocked: you still see their messages.",
      ),
    );
    rows = h.extended(rows, this.scope.$rows("Where their notifications are kept back."));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $notification(n) {
    if (
      !n.show ||
      !this.silenced.$listed(h.discord_person_id(n.author)) ||
      !this.scope.scope.$covers(n.room)
    ) {
      return "unchanged";
    }

    if (silences(this.$rules(), n)) {
      return hooksLib.notification(n).$keep_back();
    }

    return "unchanged";
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.silenced.$load(this.host);
    this.scope.$load(this.host);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item1 of h.items(answers.replies)) {
      let tag = item1[0];
      let answer = item1[1];
      if (this.silenced.$answered(tag, answer) || this.scope.$answered(tag, answer)) {
        redraw = true;
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $hook(_ctx, hook) {
    const value2 = h.filter(hook.subject.notification, (arg3) => h.equal(hook.hook, "notification_pre_show"));
    if (value2 != null) {
      let n = value2;
      return this.$notification(n);
    } else if (value2 == null) {
      return "unchanged";
    }
  }
  $input(_ctx, input) {
    const value4 = input;
    if (
      value4?.kind === "menu" &&
      (() => {
        let action = value4.action;
        let target = value4.target;
        return h.equal(action, "toggle");
      })()
    ) {
      let action = value4.action;
      let target = value4.target;
      {
        let value5 = h.map(textLib.discord_id(target), h.to_owned);
        if (!(value5 != null)) {
          return;
        }
        let id = value5;
        let before = h.map(
          h.find(h.iter(this.silenced.people.people), (p) => h.equal(p.id, id) && !h.is_empty(p.name)),
          (p) => h.clone(p.name),
        );
        let silence = !this.silenced.$listed(id);
        let changed6;
        if (silence) {
          changed6 = this.silenced.$add_from_menu(this.host, id, "");
        } else {
          changed6 = this.silenced.$remove(this.host, id);
        }

        if (changed6) {
          let name = h.otherwise(
            h.map(
              h.find(h.iter(this.silenced.people.people), (p) => h.equal(p.id, id) && !h.is_empty(p.name)),
              (p) => h.clone(p.name),
            ) ?? before,
            () => `User ${id}`,
          );
          uiLib.toast(
            (() => {
              if (silence) {
                return `${name} is silenced now`;
              } else {
                return `${name} can notify you again`;
              }
            })(),
          );
          this.$page();
        }
      }
    } else if (
      value4?.kind === "widget" &&
      (() => {
        let slot = value4.slot;
        let id = value4.id;
        let value = value4.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value4.slot;
      let id = value4.id;
      let value = value4.value;
      {
        if (h.equal(id, "#opened")) {
          this.silenced.$refresh(this.host);
          this.scope.$refresh(this.host);
          return this.$page();
        }

        let changed =
          this.silenced.$input(this.host, id, value) ||
          this.scope.$input(this.host, id, value) ||
          this.silenced.$take_redraw() | this.scope.$take_redraw();
        if (changed) {
          this.$page();
        }
      }
    } else {
    }
  }
}
export class Rules {
  only_mentions = false;
  dms = false;
}
const plugin = Silence.default_();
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
