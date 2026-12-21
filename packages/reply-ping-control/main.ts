import { register, type Batch, type Event, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  isMessage,
  actions_reply_ping as actionsReplyPing,
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  discord_person_id as discordPersonId,
  filter as filterValue,
  get as getField,
  has as hasField,
  is_some_and as matchesValue,
  map as mapValue,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { notification, reply_ping as replyPing } from "../../kit/hooks";
import { Host } from "../../kit/host";
import { Labels as PeopleLabels, Picker as PeoplePicker } from "../../kit/people";
import { Labels as RolesLabels, Picker as RolesPicker } from "../../kit/roles";
import { EXCEPT, Labels as ScopeLabels, ONLY, Picker as ScopePicker } from "../../kit/scope";
import { discord_id, room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";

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
const peopleLabels = (list: string, empty: string) =>
  Object.assign(PeopleLabels.defaults(), {
    list,
    empty_only: empty,
  });
const roleLabels = (list: string, empty: string) =>
  Object.assign(RolesLabels.defaults(), {
    list,
    empty_only: empty,
  });
const currentHost = new Host();
const never = PeoplePicker.named("never")
  .withFixed(true)
  .withLabels(peopleLabels("Never ping these people", "Nobody yet."));
const always = PeoplePicker.named("always")
  .withFixed(true)
  .withLabels(peopleLabels("Always ping these people", "Nobody yet."));
const quiet = PeoplePicker.named("quiet_from")
  .withFixed(true)
  .withLabels(peopleLabels("Don't notify me of their replies", "Nobody yet."));
const neverRoles = RolesPicker.named("never_roles")
  .withFixed(true)
  .withLabels(roleLabels("Never ping people with these roles", "No role yet."));
const alwaysRoles = RolesPicker.named("always_roles")
  .withFixed(true)
  .withLabels(roleLabels("Always ping people with these roles", "No role yet."));
const places = ScopePicker.defaults().withLabels(
  Object.assign(new ScopeLabels(), {
    mode: "Where it works",
    except: EXCEPT,
    only: ONLY,
    servers: "Servers",
    channels: "Channels, DMs and people",
    empty_except: "None yet, so the lists work everywhere.",
    empty_only: "None yet, so the lists work nowhere.",
  }),
);

/** The account's own person id, for replies to you. */
let currentMe: string | undefined = undefined;

function readRules() {
  return Object.assign(new Rules(), {
    others: Choice.of(currentHost.string("others")),
    bots: Choice.of(currentHost.string("bots")),
    skip_own: currentHost.boolean("skip_own"),
  });
}

/** The message a draft replies to, from the timeline Yapfast holds (it answers at once there; a message it has to fetch is left alone). */
function repliedTo(room: string, message: string) {
  const result = currentHost.ask(
    "messages.get",
    {
      room,
      message,
    },
    "replied",
  );
  if (result == null) return;
  if (hasField(result, "ok")) {
    const value = result.ok;
    return isMessage(value) ? value : undefined;
  } else {
    return;
  }
}

/** The role ids the person has in the server, when a role list needs them. */
function rolesOf(room: string, person: string) {
  const wanted = neverRoles.roles.roles.length !== 0 || alwaysRoles.roles.roles.length !== 0;
  const match = filterValue(room_parts(room), (item) => {
    const server = item[0];
    return wanted && server !== "@me";
  });
  if (match == null) return [];
  const server = match[0];
  const reply = currentHost.ask(
    "people.member",
    {
      server,
      person,
    },
    "member",
  );
  if (reply != null && hasField(reply, "ok")) {
    const member = reply.ok;
    return (
      mapValue(asArray(getField(member, "roles")), (roles) =>
        roles.map((role) => asString(role)).filter((value) => value != null),
      ) ?? []
    );
  } else {
    return [];
  }
}

/** The account's own person id (`account.me`, answered at once). */
function withMe() {
  if (currentMe == null) {
    const reply = currentHost.ask("account.me", {}, "me");
    if (hasField(reply, "ok")) currentMe = asString(getField(reply.ok, "id"));
  }
  return currentMe;
}

/** Whether a notification is a reply to the account from a person on the quiet list: the notification itself says who its message replies to. */
function quietReply(n: NotificationPending) {
  if (
    !n.show ||
    !n.reply_author?.length ||
    !quiet.listed(discordPersonId(n.author)) ||
    !places.scope.covers(n.room)
  )
    return false;
  return matchesValue(withMe(), (me) => discordPersonId(n.reply_author) === me);
}

/** What the lists say about replying to `author` in `room`: the ping to set, if any. */
function decision(room: string, author: string, own: boolean, bot: boolean) {
  const person = discord_id(author) ?? author;
  const roles = rolesOf(room, person);
  const server = room_parts(room)?.[0] ?? "";
  const facts = Object.assign(new Facts(), {
    own,
    bot,
    never_person: never.listed(person),
    always_person: always.listed(person),
    never_role: neverRoles.coversAny(server, roles),
    always_role: alwaysRoles.coversAny(server, roles),
  });
  return decide(facts, readRules());
}

/** A reply was started: the reply bar's @ starts as the lists say, as Vencord's NoReplyMention does. */
function replyStart(event: Event) {
  const start = event.payload;
  const entry = [
    asString(getField(start, "room")),
    asString(getField(start, "message")),
    asString(getField(start, "author")),
  ] as const;
  if (!(entry[0] != null && entry[1] != null && entry[2] != null)) return;
  const room = entry[0];
  const message = entry[1];
  const author = entry[2];
  if (!places.scope.covers(room)) return;
  const bot =
    readRules().bots !== "Keep" && matchesValue(repliedTo(room, message), (original) => original.author.bot);
  const decisionValue = decision(room, author, asBoolean(getField(start, "own")) ?? false, bot);
  if (decisionValue == null) return;
  const ping = decisionValue;
  if (asBoolean(getField(start, "ping")) === ping || !(actionsReplyPing(room, ping) ?? false)) return;
  if (currentHost.boolean("notify")) {
    const name = (asString(getField(start, "author_name")) || undefined) ?? "them";
    ui.toast_icon(ping ? `Pinging ${name}` : `Not pinging ${name}`, "at");
  }
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "Yapfast's own switch (Settings > Messages > Mention people you reply to) and the reply bar's @ set the choice when nobody is listed. A listed person's rule wins over the reply bar's @ for that reply, decided when you send. A person's entry wins over their roles, Never wins over Always.",
      ),
    ]),
  ];
  rows.push(...formSections(PAGE));
  rows.push(...never.rows("A reply to them goes out without the @."));
  rows.push(...always.rows("A reply to them goes out with the @."));
  rows.push(...neverRoles.rows("Roles in the server the reply is sent in."));
  rows.push(...alwaysRoles.rows("Roles in the server the reply is sent in."));
  rows.push(ui.row([ui.caption("Incoming replies")]));
  rows.push(
    ...quiet.rows("Their replies to you show no pop-up and make no sound. The badge count stays Discord's."),
  );
  rows.push(ui.row([ui.caption("Where")]));
  rows.push(...places.rows("The lists work everywhere except what you list, or only in what you list."));
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  never.refresh(currentHost);
  always.refresh(currentHost);
  quiet.refresh(currentHost);
  neverRoles.refresh(currentHost);
  alwaysRoles.refresh(currentHost);
  places.refresh(currentHost);
  page();
}

function activate(): undefined {
  currentHost.load(manifest);
  currentHost.read_all();
  never.load(currentHost);
  always.load(currentHost);
  quiet.load(currentHost);
  neverRoles.load(currentHost);
  alwaysRoles.load(currentHost);
  places.load(currentHost);
  refreshPage();
}

function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    redraw = never.handleResults(tag, answer) || redraw;
    redraw = always.handleResults(tag, answer) || redraw;
    redraw = quiet.handleResults(tag, answer) || redraw;
    redraw = neverRoles.handleResults(tag, answer) || redraw;
    redraw = alwaysRoles.handleResults(tag, answer) || redraw;
    redraw = places.handleResults(tag, answer) || redraw;
  }
  if (redraw) {
    page();
  }
}

function handleInput(input: Input): undefined {
  if (input.kind !== "widget") return;
  const slot = input.slot;
  const id = input.id;
  const value = input.value;
  if (slot !== "settings.page") return;
  if (id === "#opened") {
    refreshPage();
    return;
  }
  const host = currentHost;
  const changed =
    never.handleInput(host, id, value) ||
    always.handleInput(host, id, value) ||
    quiet.handleInput(host, id, value) ||
    neverRoles.handleInput(host, id, value) ||
    alwaysRoles.handleInput(host, id, value) ||
    places.handleInput(host, id, value);
  if (
    changed ||
    never.takeRedraw() ||
    always.takeRedraw() ||
    quiet.takeRedraw() ||
    neverRoles.takeRedraw() ||
    alwaysRoles.takeRedraw() ||
    places.takeRedraw()
  ) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "reply_start") {
    replyStart(event);
  }
}

function handleHook(hook: Hook) {
  const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
  if (n != null) {
    return quietReply(n) ? notification(n).keepBack() : "unchanged";
  }
  const nextMatch = filterValue(
    "draft" in hook.subject ? hook.subject.draft : undefined,
    (draft) => hook.hook === "message_pre_send" && draft.reply_to != null,
  );
  if (nextMatch == null) return "unchanged";
  const draft = nextMatch;
  if (!places.scope.covers(draft.room)) return "unchanged";
  const match = andThen(draft.reply_to, (id) => repliedTo(draft.room, id));
  if (match == null) return "unchanged";
  const message = match;
  const decisionValue = decision(
    draft.room,
    message.author.id,
    message.author.own ?? false,
    message.author.bot ?? false,
  );
  if (decisionValue == null) return "unchanged";
  const ping = decisionValue;
  const outcome = replyPing(draft, ping);
  if (currentHost.boolean("notify") && outcome !== "unchanged") {
    const name = message.author.display_name ?? message.author.name;
    ui.toast_icon(ping ? `Pinging ${name}` : `Not pinging ${name}`, "at");
  }
  return outcome;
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

register({
  activate,
  input: handleInput,
  hook: handleHook,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
