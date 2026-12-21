import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import * as hostLib from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as rolesLib from "../../kit/roles";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const PAGE = [["Replies", ["others", "bots", "skip_own", "notify"]]];
export function decide(facts, rules) {
  if (facts.own && rules.skip_own) {
    return undefined;
  }

  if (facts.never_person) {
    return false;
  }

  if (facts.always_person) {
    return true;
  }

  if (facts.never_role) {
    return false;
  }

  if (facts.always_role) {
    return true;
  }

  if (facts.bot && !h.equal(rules.bots, "Keep")) {
    return Choice.prototype.$ping.call(rules.bots);
  }

  return Choice.prototype.$ping.call(rules.others);
}
export class Facts {
  own = false;
  bot = false;
  never_person = false;
  always_person = false;
  never_role = false;
  always_role = false;
}
export class Rules {
  others = "Keep";
  bots = "Keep";
  skip_own = false;
}
export class ReplyPingControl {
  host = new hostLib.Host();
  never = peopleLib.Picker.default_();
  always = peopleLib.Picker.default_();
  quiet = peopleLib.Picker.default_();
  never_roles = rolesLib.Picker.default_();
  always_roles = rolesLib.Picker.default_();
  places = scopeLib.Picker.default_();
  me = undefined;
  static default_() {
    let people_labels = (list, empty) =>
      Object.assign(peopleLib.Labels.default_(), { list: list, empty_only: empty });
    let role_labels = (list, empty) =>
      Object.assign(rolesLib.Labels.default_(), { list: list, empty_only: empty });
    return Object.assign(new ReplyPingControl(), {
      host: new hostLib.Host(),
      never: peopleLib.Picker.named("never")
        .$fixed(true)
        .$labels(people_labels("Never ping these people", "Nobody yet.")),
      always: peopleLib.Picker.named("always")
        .$fixed(true)
        .$labels(people_labels("Always ping these people", "Nobody yet.")),
      quiet: peopleLib.Picker.named("quiet_from")
        .$fixed(true)
        .$labels(people_labels("Don't notify me of their replies", "Nobody yet.")),
      never_roles: rolesLib.Picker.named("never_roles")
        .$fixed(true)
        .$labels(role_labels("Never ping people with these roles", "No role yet.")),
      always_roles: rolesLib.Picker.named("always_roles")
        .$fixed(true)
        .$labels(role_labels("Always ping people with these roles", "No role yet.")),
      places: scopeLib.Picker.default_().$labels(
        Object.assign(new scopeLib.Labels(), {
          mode: "Where it works",
          except: scopeLib.EXCEPT,
          only: scopeLib.ONLY,
          servers: "Servers",
          channels: "Channels, DMs and people",
          empty_except: "None yet, so the lists work everywhere.",
          empty_only: "None yet, so the lists work nowhere.",
        }),
      ),
      me: undefined,
    });
  }
  $rules() {
    return Object.assign(new Rules(), {
      others: Choice.of(this.host.string("others")),
      bots: Choice.of(this.host.string("bots")),
      skip_own: this.host.boolean("skip_own"),
    });
  }
  $replied_to(room, message) {
    try {
      const value1 = h.requireValue(
        this.host.ask("messages.get", { room: room, message: message }, "replied"),
      );
      if (h.has(value1, "ok")) {
        let value = value1.ok;
        return h.ok(value);
      } else {
        return undefined;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $roles_of(room, person) {
    let wanted = !h.is_empty(this.never_roles.roles.roles) || !h.is_empty(this.always_roles.roles.roles);
    let value3 = h.filter(textLib.room_parts(room), (arg2) => {
      let server = arg2[0];
      return wanted && !h.equal(server, "@me");
    });
    if (!(value3 != null)) {
      return [];
    }
    let server = value3[0];
    {
      const value4 = this.host.ask("people.member", { server: server, person: person }, "member");
      if (value4 != null && h.has(value4, "ok")) {
        let member = value4.ok;
        return (
          h.map(h.as_array(member?.["roles"]), (roles) =>
            h.collect(h.filter_map(h.iter(roles), (role) => h.map(h.as_str(role), h.to_owned))),
          ) ?? []
        );
      } else {
        return [];
      }
    }
  }
  $me() {
    {
      let value5;
      let me;
      if (
        this.me == null &&
        ((value5 = this.host.ask("account.me", {}, "me")), value5 != null && h.has(value5, "ok")) &&
        ((me = value5.ok), true)
      ) {
        this.me = h.map(h.as_str(me?.["id"]), h.to_owned);
      }
    }
    return h.clone(this.me);
  }
  $quiet_reply(n) {
    if (
      !n.show ||
      h.is_empty(n.reply_author) ||
      !this.quiet.$listed(h.discord_person_id(n.author)) ||
      !this.places.scope.$covers(n.room)
    ) {
      return false;
    }

    return h.is_some_and(this.$me(), (me) => h.equal(h.discord_person_id(n.reply_author), me));
  }
  $decision(room, author, own, bot) {
    let person = textLib.discord_id(author) ?? author;
    let roles = this.$roles_of(room, person);
    let server =
      h.map(textLib.room_parts(room), (arg6) => {
        let server = arg6[0];
        return server;
      }) ?? "";
    let facts = Object.assign(new Facts(), {
      own: own,
      bot: bot,
      never_person: this.never.$listed(person),
      always_person: this.always.$listed(person),
      never_role: this.never_roles.$covers_any(server, roles),
      always_role: this.always_roles.$covers_any(server, roles),
    });
    return decide(facts, this.$rules());
  }
  $reply_start(event) {
    let start = event.payload;
    let value7 = [h.as_str(start?.["room"]), h.as_str(start?.["message"]), h.as_str(start?.["author"])];
    if (!(value7[0] != null && value7[1] != null && value7[2] != null)) {
      return;
    }
    let room = value7[0];
    let message = value7[1];
    let author = value7[2];
    if (!this.places.scope.$covers(room)) {
      return;
    }

    let bot =
      !h.equal(this.$rules().bots, "Keep") &&
      h.is_some_and(this.$replied_to(room, message), (original) => original.author.bot);
    let value8 = this.$decision(room, author, h.as_bool(start?.["own"]) ?? false, bot);
    if (!(value8 != null)) {
      return;
    }
    let ping = value8;
    if (h.equal(h.as_bool(start?.["ping"]), ping) || !(h.actions_reply_ping(room, ping) ?? false)) {
      return;
    }

    if (this.host.boolean("notify")) {
      let name = h.filter(h.as_str(start?.["author_name"]), (name) => !h.is_empty(name)) ?? "them";
      uiLib.toast_icon(
        (() => {
          if (ping) {
            return `Pinging ${name}`;
          } else {
            return `Not pinging ${name}`;
          }
        })(),
        "at",
      );
    }
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast's own switch (Settings > Messages > Mention people you reply to) and the reply bar's @ set the choice when nobody is listed. A listed person's rule wins over the reply bar's @ for that reply, decided when you send. A person's entry wins over their roles, Never wins over Always.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(PAGE));
    rows = h.extended(rows, this.never.$rows("A reply to them goes out without the @."));
    rows = h.extended(rows, this.always.$rows("A reply to them goes out with the @."));
    rows = h.extended(rows, this.never_roles.$rows("Roles in the server the reply is sent in."));
    rows = h.extended(rows, this.always_roles.$rows("Roles in the server the reply is sent in."));
    rows = h.append(rows, uiLib.row([uiLib.caption("Incoming replies")]));
    rows = h.extended(
      rows,
      this.quiet.$rows(
        "Their replies to you show no pop-up and make no sound. The badge count stays Discord's.",
      ),
    );
    rows = h.append(rows, uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.places.$rows("The lists work everywhere except what you list, or only in what you list."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.never.$refresh(this.host);
    this.always.$refresh(this.host);
    this.quiet.$refresh(this.host);
    this.never_roles.$refresh(this.host);
    this.always_roles.$refresh(this.host);
    this.places.$refresh(this.host);
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.never.$load(this.host);
    this.always.$load(this.host);
    this.quiet.$load(this.host);
    this.never_roles.$load(this.host);
    this.always_roles.$load(this.host);
    this.places.$load(this.host);
    this.$refresh_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item9 of h.items(answers.replies)) {
      let tag = item9[0];
      let answer = item9[1];
      redraw |= this.never.$answered(tag, answer);
      redraw |= this.always.$answered(tag, answer);
      redraw |= this.quiet.$answered(tag, answer);
      redraw |= this.never_roles.$answered(tag, answer);
      redraw |= this.always_roles.$answered(tag, answer);
      redraw |= this.places.$answered(tag, answer);
    }
    if (redraw) {
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value10 = input;
    if (!(value10?.kind === "widget")) {
      return;
    }
    let slot = value10.slot;
    let id = value10.id;
    let value = value10.value;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    if (h.equal(id, "#opened")) {
      return this.$refresh_page();
    }

    let host = this.host;
    let changed =
      this.never.$input(host, id, value) ||
      this.always.$input(host, id, value) ||
      this.quiet.$input(host, id, value) ||
      this.never_roles.$input(host, id, value) ||
      this.always_roles.$input(host, id, value) ||
      this.places.$input(host, id, value);
    if (
      changed ||
      this.never.$take_redraw() ||
      this.always.$take_redraw() ||
      this.quiet.$take_redraw() ||
      this.never_roles.$take_redraw() ||
      this.always_roles.$take_redraw() ||
      this.places.$take_redraw()
    ) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.as_str(event.kind), "reply_start")) {
      this.$reply_start(event);
    }

    return undefined;
  }
  $hook(_ctx, hook) {
    {
      let value11;
      let n;
      if (
        ((value11 = h.filter(hook.subject.notification, (arg12) =>
          h.equal(hook.hook, "notification_pre_show"),
        )),
        value11 != null) &&
        ((n = value11), true)
      ) {
        return (() => {
          if (this.$quiet_reply(n)) {
            return hooksLib.notification(n).$keep_back();
          } else {
            return "unchanged";
          }
        })();
      }
    }
    let value13 = h.filter(
      hook.subject.draft,
      (draft) => h.equal(hook.hook, "message_pre_send") && draft.reply_to != null,
    );
    if (!(value13 != null)) {
      return "unchanged";
    }
    let draft = value13;
    if (!this.places.scope.$covers(draft.room)) {
      return "unchanged";
    }

    let value14 = h.and_then(draft.reply_to, (id) => this.$replied_to(draft.room, id));
    if (!(value14 != null)) {
      return "unchanged";
    }
    let message = value14;
    let value15 = this.$decision(draft.room, message.author.id, message.author.own, message.author.bot);
    if (!(value15 != null)) {
      return "unchanged";
    }
    let ping = value15;
    let outcome = hooksLib.reply_ping(draft, ping);
    if (
      this.host.boolean("notify") &&
      !(() => {
        const value16 = outcome;
        if (value16 === "unchanged") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      let name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
      uiLib.toast_icon(
        (() => {
          if (ping) {
            return `Pinging ${name}`;
          } else {
            return `Not pinging ${name}`;
          }
        })(),
        "at",
      );
    }

    return outcome;
  }
}
export class Choice {
  static of(setting) {
    const value17 = setting;
    if (value17 === "never") {
      return "Never";
    } else if (value17 === "always") {
      return "Always";
    } else {
      return "Keep";
    }
  }
  $ping() {
    const value18 = this;
    if (value18 === "Keep") {
      return undefined;
    } else if (value18 === "Never") {
      return false;
    } else if (value18 === "Always") {
      return true;
    }
  }
}
const plugin = ReplyPingControl.default_();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
