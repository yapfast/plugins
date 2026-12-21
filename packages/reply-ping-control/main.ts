import { register, type Batch, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import * as hooksLib from "../../kit/hooks";
import { Host } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as rolesLib from "../../kit/roles";
import * as scopeLib from "../../kit/scope";
import { discord_id, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const PAGE = [["Replies", ["others", "bots", "skip_own", "notify"]]];

/** Whether the reply should ping: `undefined` leaves the reply bar's choice. Never beats always (a person's own entry beats their roles), then the bot choice, then the choice for everyone else. */
export function decide(facts: Facts, rules: Rules) {
  if (facts.own && rules.skip_own) return;
  if (facts.never_person) return false;
  if (facts.always_person) return true;
  if (facts.never_role) return false;
  if (facts.always_role) return true;
  if (facts.bot && rules.bots !== "Keep") return Choice.ping(rules.bots);
  return Choice.ping(rules.others);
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
  host = new Host();
  never = peopleLib.Picker.defaults();
  always = peopleLib.Picker.defaults();
  quiet = peopleLib.Picker.defaults();
  never_roles = rolesLib.Picker.defaults();
  always_roles = rolesLib.Picker.defaults();
  places = scopeLib.Picker.defaults();

  /** The account's own person id, for replies to you. */
  me: string | undefined = undefined;

  static defaults() {
    const peopleLabels = (list: string, empty: string) =>
      Object.assign(peopleLib.Labels.defaults(), {
        list,
        empty_only: empty,
      });
    const roleLabels = (list: string, empty: string) =>
      Object.assign(rolesLib.Labels.defaults(), {
        list,
        empty_only: empty,
      });
    return Object.assign(new ReplyPingControl(), {
      host: new Host(),
      never: peopleLib.Picker.named("never")
        .withFixed(true)
        .withLabels(peopleLabels("Never ping these people", "Nobody yet.")),
      always: peopleLib.Picker.named("always")
        .withFixed(true)
        .withLabels(peopleLabels("Always ping these people", "Nobody yet.")),
      quiet: peopleLib.Picker.named("quiet_from")
        .withFixed(true)
        .withLabels(peopleLabels("Don't notify me of their replies", "Nobody yet.")),
      never_roles: rolesLib.Picker.named("never_roles")
        .withFixed(true)
        .withLabels(roleLabels("Never ping people with these roles", "No role yet.")),
      always_roles: rolesLib.Picker.named("always_roles")
        .withFixed(true)
        .withLabels(roleLabels("Always ping people with these roles", "No role yet.")),
      places: scopeLib.Picker.defaults().withLabels(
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

  rules() {
    return Object.assign(new Rules(), {
      others: Choice.of(this.host.string("others")),
      bots: Choice.of(this.host.string("bots")),
      skip_own: this.host.boolean("skip_own"),
    });
  }

  /** The message a draft replies to, from the timeline Yapfast holds (it answers at once there; a message it has to fetch is left alone). */
  repliedTo(room: string, message: string) {
    try {
      const requireValueResult = h.requireValue(
        this.host.ask(
          "messages.get",
          {
            room,
            message,
          },
          "replied",
        ),
      );
      if (h.has(requireValueResult, "ok")) {
        const value = requireValueResult.ok;
        return h.ok(value);
      } else {
        return;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The role ids the person has in the server, when a role list needs them. */
  rolesOf(room: string, person: string) {
    const wanted = this.never_roles.roles.roles.length !== 0 || this.always_roles.roles.roles.length !== 0;
    const filterResult = h.filter(room_parts(room), (item) => {
      const server = item[0];
      return wanted && server !== "@me";
    });
    if (filterResult == null) return [];
    const server = filterResult[0];
    const askResult = this.host.ask(
      "people.member",
      {
        server,
        person,
      },
      "member",
    );
    if (askResult != null && h.has(askResult, "ok")) {
      const member = askResult.ok;
      return (
        h.map(h.as_array(h.get(member, "roles")), (roles) =>
          h.collect(h.filter_map(h.iter(roles), (role) => h.as_str(role))),
        ) ?? []
      );
    } else {
      return [];
    }
  }

  /** The account's own person id (`account.me`, answered at once). */
  withMe() {
    {
      let entry;
      let me;
      if (
        this.me == null &&
        ((entry = this.host.ask("account.me", {}, "me")), entry != null && h.has(entry, "ok")) &&
        ((me = h.get(entry, "ok")), true)
      ) {
        this.me = h.as_str(me?.id);
      }
    }
    return h.clone(this.me);
  }

  /** Whether a notification is a reply to the account from a person on the quiet list: the notification itself says who its message replies to. */
  quietReply(n: any) {
    if (
      !n.show ||
      h.is_empty(n.reply_author) ||
      !this.quiet.listed(h.discord_person_id(n.author)) ||
      !this.places.scope.covers(n.room)
    )
      return false;
    return h.is_some_and(this.withMe(), (me) => h.discord_person_id(n.reply_author) === me);
  }

  /** What the lists say about replying to `author` in `room`: the ping to set, if any. */
  decision(room: string, author: string, own: boolean, bot: boolean) {
    const person = discord_id(author) ?? author;
    const roles = this.rolesOf(room, person);
    const server = h.map(room_parts(room), (item) => item[0]) ?? "";
    const facts = Object.assign(new Facts(), {
      own,
      bot,
      never_person: this.never.listed(person),
      always_person: this.always.listed(person),
      never_role: this.never_roles.coversAny(server, roles),
      always_role: this.always_roles.coversAny(server, roles),
    });
    return decide(facts, this.rules());
  }

  /** A reply was started: the reply bar's @ starts as the lists say, as Vencord's NoReplyMention does. */
  replyStart(event: Event) {
    const start = event.payload;
    const entry = [
      h.as_str(h.get(start, "room")),
      h.as_str(h.get(start, "message")),
      h.as_str(h.get(start, "author")),
    ] as const;
    if (!(entry[0] != null && entry[1] != null && entry[2] != null)) return;
    const room = entry[0];
    const message = entry[1];
    const author = entry[2];
    if (!this.places.scope.covers(room)) return;
    const bot =
      this.rules().bots !== "Keep" &&
      h.is_some_and(this.repliedTo(room, message), (original) => original.author.bot);
    const decisionResult = this.decision(room, author, h.as_bool(h.get(start, "own")) ?? false, bot);
    if (decisionResult == null) return;
    const ping = decisionResult;
    if (h.equal(h.as_bool(h.get(start, "ping")), ping) || !(h.actions_reply_ping(room, ping) ?? false))
      return;
    if (this.host.boolean("notify")) {
      const name = h.filter(h.as_str(h.get(start, "author_name")), (name) => !h.is_empty(name)) ?? "them";
      uiLib.toast_icon(ping ? `Pinging ${name}` : `Not pinging ${name}`, "at");
    }
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast's own switch (Settings > Messages > Mention people you reply to) and the reply bar's @ set the choice when nobody is listed. A listed person's rule wins over the reply bar's @ for that reply, decided when you send. A person's entry wins over their roles, Never wins over Always.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(PAGE));
    rows = h.extended(rows, this.never.rows("A reply to them goes out without the @."));
    rows = h.extended(rows, this.always.rows("A reply to them goes out with the @."));
    rows = h.extended(rows, this.never_roles.rows("Roles in the server the reply is sent in."));
    rows = h.extended(rows, this.always_roles.rows("Roles in the server the reply is sent in."));
    rows.push(uiLib.row([uiLib.caption("Incoming replies")]));
    rows = h.extended(
      rows,
      this.quiet.rows(
        "Their replies to you show no pop-up and make no sound. The badge count stays Discord's.",
      ),
    );
    rows.push(uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.places.rows("The lists work everywhere except what you list, or only in what you list."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.never.refresh(this.host);
    this.always.refresh(this.host);
    this.quiet.refresh(this.host);
    this.never_roles.refresh(this.host);
    this.always_roles.refresh(this.host);
    this.places.refresh(this.host);
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.never.load(this.host);
    this.always.load(this.host);
    this.quiet.load(this.host);
    this.never_roles.load(this.host);
    this.always_roles.load(this.host);
    this.places.load(this.host);
    this.refreshPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      redraw = this.never.handleResults(tag, answer) || redraw;
      redraw = this.always.handleResults(tag, answer) || redraw;
      redraw = this.quiet.handleResults(tag, answer) || redraw;
      redraw = this.never_roles.handleResults(tag, answer) || redraw;
      redraw = this.always_roles.handleResults(tag, answer) || redraw;
      redraw = this.places.handleResults(tag, answer) || redraw;
    }
    if (redraw) {
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    if (id === "#opened") return this.refreshPage();
    const host = this.host;
    const changed =
      this.never.handleInput(host, id, value) ||
      this.always.handleInput(host, id, value) ||
      this.quiet.handleInput(host, id, value) ||
      this.never_roles.handleInput(host, id, value) ||
      this.always_roles.handleInput(host, id, value) ||
      this.places.handleInput(host, id, value);
    if (
      changed ||
      this.never.takeRedraw() ||
      this.always.takeRedraw() ||
      this.quiet.takeRedraw() ||
      this.never_roles.takeRedraw() ||
      this.always_roles.takeRedraw() ||
      this.places.takeRedraw()
    ) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "reply_start") {
      this.replyStart(event);
    }
  }

  handleHook(hook: Hook) {
    const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
    if (n != null) {
      return this.quietReply(n) ? hooksLib.notification(n).keepBack() : "unchanged";
    }
    const nextFilterResult = h.filter(
      "draft" in hook.subject ? hook.subject.draft : undefined,
      (draft) => hook.hook === "message_pre_send" && draft.reply_to != null,
    );
    if (nextFilterResult == null) return "unchanged";
    const draft = nextFilterResult;
    if (!this.places.scope.covers(draft.room)) return "unchanged";
    const andThenResult = h.and_then(draft.reply_to, (id) => this.repliedTo(draft.room, id));
    if (andThenResult == null) return "unchanged";
    const message = andThenResult;
    const decisionResult = this.decision(
      draft.room,
      message.author.id,
      message.author.own,
      message.author.bot,
    );
    if (decisionResult == null) return "unchanged";
    const ping = decisionResult;
    const outcome = hooksLib.reply_ping(draft, ping);
    if (this.host.boolean("notify") && outcome !== "unchanged") {
      const name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
      uiLib.toast_icon(ping ? `Pinging ${name}` : `Not pinging ${name}`, "at");
    }
    return outcome;
  }
}

export class Choice {
  static of(setting: string) {
    if (setting === "never") return "Never";
    if (setting === "always") return "Always";
    return "Keep";
  }

  static ping(kind: string) {
    if (kind === "Keep") return;
    if (kind === "Never") return false;
    if (kind === "Always") return true;
  }
}

const plugin = ReplyPingControl.defaults();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
