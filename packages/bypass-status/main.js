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
export const SECTIONS = [
  [
    "What breaks through",
    ["status_to_use", "places_what", "people_in_servers", "respect_silent", "play_sound"],
  ],
];
export function held(status, n) {
  if (h.equal(status, "dnd")) {
    return n.dnd || h.equal(n.status, "dnd");
  } else {
    return h.equal(n.status, status);
  }
}
export function breaks_through(rules, listed, n) {
  if (!held(rules.status, n) || (rules.respect_silent && n.silent)) {
    return false;
  }

  if (n.direct) {
    return listed.person || listed.place;
  }

  return (
    (listed.person && rules.people_in_servers && n.mention) ||
    (listed.place && (n.mention || !rules.places_need_mention))
  );
}
export class Bypass {
  host = new hostLib.Host();
  people = peopleLib.Picker.default_();
  places = scopeLib.Picker.default_();
  static default_() {
    return Object.assign(new Bypass(), {
      host: new hostLib.Host(),
      people: peopleLib.Picker.named("people")
        .$fixed(true)
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "People who break through",
            empty_only: "Nobody yet. Add someone here or from their menu's Bypass Do Not Disturb.",
          }),
        ),
      places: scopeLib.Picker.named("places")
        .$fixed(true)
        .$labels(
          Object.assign(scopeLib.Labels.default_(), {
            servers: "Servers that break through",
            channels: "Channels and group chats that break through",
            empty_only: "Nothing yet. Add one here or from its menu's Bypass Do Not Disturb.",
          }),
        ),
    });
  }
  $rules() {
    return Object.assign(new Rules(), {
      status: this.host.string("status_to_use"),
      respect_silent: this.host.boolean("respect_silent"),
      places_need_mention: !h.equal(this.host.string("places_what"), "all"),
      people_in_servers: this.host.boolean("people_in_servers"),
    });
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
    rows = h.extended(rows, this.people.$rows("People whose DMs show through Do Not Disturb."));
    rows = h.extended(
      rows,
      this.places.$rows("Servers, channels, DMs and group chats that show through Do Not Disturb."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $notification(n) {
    if (!held(this.host.string("status_to_use"), n)) {
      return "unchanged";
    }

    let listed = Object.assign(new Listed(), {
      person: this.people.$listed(h.discord_person_id(n.author)),
      place: this.places.scope.$covers(n.room),
    });
    if (breaks_through(this.$rules(), listed, n)) {
      return hooksLib.notification(n).$quiet(!this.host.boolean("play_sound")).$show();
    }

    return "unchanged";
  }
  $flip_place(list, id, fallback) {
    let known = this.places.$candidate(list, id);
    let name = h.otherwise(
      h.map(known, (named) => h.clone(named.name)),
      () => fallback,
    );
    let icon = h.map(known, (named) => named.icon) ?? "";
    let entries1;
    if (h.equal(list, "servers")) {
      entries1 = this.places.scope.servers;
    } else {
      entries1 = this.places.scope.channels;
    }

    let on2;
    {
      let value3;
      let at;
      if (
        ((value3 = h.position(h.iter(entries1), (entry) => h.equal(entry.id, id))), value3 != null) &&
        ((at = value3), true)
      ) {
        h.remove(entries1, at);
        on2 = false;
      } else {
        entries1 = h.append(
          entries1,
          Object.assign(new scopeLib.Named(), { id: id, name: h.clone(name), icon: icon }),
        );
        on2 = true;
      }
    }
    hostLib.put(this.host, this.places.$name(), this.places.scope);
    return [name, on2];
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.people.$load(this.host);
    this.places.$load(this.host);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item4 of h.items(answers.replies)) {
      let tag = item4[0];
      let answer = item4[1];
      if (this.people.$answered(tag, answer) || this.places.$answered(tag, answer)) {
        redraw = true;
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $hook(_ctx, hook) {
    const value5 = h.filter(hook.subject.notification, (arg6) => h.equal(hook.hook, "notification_pre_show"));
    if (value5 != null) {
      let n = value5;
      return this.$notification(n);
    } else if (value5 == null) {
      return "unchanged";
    }
  }
  $input(_ctx, input) {
    const value7 = input;
    if (value7?.kind === "menu") {
      let action = value7.action;
      let target = value7.target;
      {
        const value8 = h.as_str(action);
        if (value8 === "person") {
          let value9 = h.map(textLib.discord_id(target), h.to_owned);
          if (!(value9 != null)) {
            return;
          }
          let id = value9;
          let add = !this.people.$listed(id);
          let changed10;
          if (add) {
            changed10 = this.people.$add_from_menu(this.host, id, "");
          } else {
            changed10 = this.people.$remove(this.host, id);
          }

          if (changed10) {
            let name = h.otherwise(
              h.map(
                h.find(h.iter(this.people.people.people), (p) => h.equal(p.id, id) && !h.is_empty(p.name)),
                (p) => h.clone(p.name),
              ),
              () => `User ${id}`,
            );
            uiLib.toast(
              (() => {
                if (add) {
                  return `${name} can notify you in Do Not Disturb now`;
                } else {
                  return `${name} no longer breaks through Do Not Disturb`;
                }
              })(),
            );
            this.$page();
          }
        } else if (value8 === "place" || value8 === "server") {
          let list11;
          if (h.equal(action, "server")) {
            list11 = "servers";
          } else {
            list11 = "channels";
          }

          let fallback12;
          if (h.equal(action, "server")) {
            fallback12 = "This server";
          } else {
            fallback12 = "This conversation";
          }

          let value13 = this.$flip_place(list11, target, fallback12);
          let name = value13[0];
          let on = value13[1];
          uiLib.toast(
            (() => {
              if (on) {
                return `${name} can notify you in Do Not Disturb now`;
              } else {
                return `${name} no longer breaks through Do Not Disturb`;
              }
            })(),
          );
          this.$page();
        } else {
        }
      }
    } else if (
      value7?.kind === "widget" &&
      (() => {
        let slot = value7.slot;
        let id = value7.id;
        let value = value7.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value7.slot;
      let id = value7.id;
      let value = value7.value;
      {
        if (h.equal(id, "#opened")) {
          this.people.$refresh(this.host);
          this.places.$refresh(this.host);
          return this.$page();
        }

        let changed =
          this.people.$input(this.host, id, value) ||
          this.places.$input(this.host, id, value) ||
          this.people.$take_redraw() | this.places.$take_redraw();
        if (changed) {
          this.$page();
        }
      }
    } else {
    }
  }
}
export class Rules {
  status = "";
  respect_silent = false;
  places_need_mention = false;
  people_in_servers = false;
}
export class Listed {
  person = false;
  place = false;
}
const plugin = Bypass.default_();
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
