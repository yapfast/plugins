import { register, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  equal,
  is_empty as isEmpty,
  retain,
  starts_with as startsWith,
  timers_after as timersAfter,
  to_string as toString,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { PlaceMark, clear } from "../../kit/rail";
export const SWEEP = "sweep";
export const DM_PREFIX = "discord:@me:";

/** "Ada is typing", "Ada and Bo are typing", "Ada, Bo and 2 others are typing". */
export function sentence(names: string[]) {
  if (names.length === 0) return "";
  if (names.length === 1) {
    const one = names[0];
    return `${one} is typing`;
  } else if (names.length === 2) {
    const [a, b] = names;
    return `${a} and ${b} are typing`;
  } else if (names.length >= 3) {
    const [a, b] = names;
    const rest = names.slice(2);
    return `${a}, ${b} and ${rest.length} other${rest.length === 1 ? "" : "s"} are typing`;
  }
}

export type Typist = {
  room: string;
  person: string;
  name: string;
  /** Seconds left before Yapfast stops counting this person. */
  left: number;
};

const host = new Host();
const typing: Typist[] = [];
/** What the home mark last said, so an unchanged state sends nothing. */
let shown: PlaceMark | undefined;

function hold() {
  return Math.trunc(Math.min(30, Math.max(3, integerSetting(host, "hold_seconds"))));
}

function ignored(person: string) {
  const configured = host.setting("ignored_people");
  if (configured != null && Array.isArray(configured)) {
    const list = configured;
    return list
      .map(asString)
      .filter((value) => value != null)
      .some((one) => one === person);
  } else if (configured != null && typeof configured === "string") {
    const one = configured;
    return one === person;
  } else {
    return false;
  }
}
/** Names, each person once, in the order they began. */
function withPeople() {
  const seen: Typist[] = [];
  for (const typist of typing) {
    if (!seen.some((one) => one.person === typist.person)) {
      seen.push(typist);
    }
  }
  return seen;
}

function draw() {
  const people = withPeople();
  let nextMark;
  if (people.length === 0) {
    nextMark = undefined;
  } else {
    let mark = PlaceMark.home();
    const icon = host.string("icon");
    if (icon !== "logo") {
      mark = mark.withIcon(icon);
    }
    if (host.boolean("badge")) {
      mark = mark.badge(MemberBadge.create(toString(people.length), "accent"));
    }
    if (host.boolean("tooltip")) {
      const names = people.map((one) => one.name);
      mark = mark.withTooltip(sentence(names));
    }
    if (isEmpty(mark)) {
      mark = mark.withUnread(true);
    }
    nextMark = mark;
  }
  if (equal(nextMark?.request().payload, shown?.request().payload)) return;
  if (nextMark) nextMark.send();
  else clear("Home", "").done();
  shown = nextMark;
}

function typed(room: string, person: string, name: string) {
  if (!startsWith(room, DM_PREFIX) || person.length === 0 || ignored(person)) return;
  const left = hold();
  const found = typing.find((one) => one.room === room && one.person === person);
  if (found != null) {
    const one = found;
    one.left = left;
    if (name.length !== 0) {
      one.name = name;
    }
  } else {
    typing.push({
      room,
      person,
      name: name.length === 0 ? "Someone" : name,
      left,
    });
  }
  timersAfter(1000, SWEEP);
  draw();
}

function sent(room: string, person: string) {
  const before = typing.length;
  retain(typing, (one) => !(one.room === room && one.person === person));
  if (typing.length !== before) {
    draw();
  }
}

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    shown = undefined;
    draw();
  }
}

function handleEvent({ room = "", author = "", own, kind, payload }: Event) {
  if (own) return;
  if (kind === "message_create") sent(room, author);
  if (kind === "typing") {
    const person = "person" in payload && typeof payload.person === "string" ? payload.person : author;
    typed(room, person, "name" in payload ? payload.name : "");
  }
}

function handleTimer(tag: string) {
  if (tag !== SWEEP) return;
  for (const one of typing) {
    one.left = Math.max(0, one.left - 1);
  }
  retain(typing, (one) => one.left > 0);
  draw();
  if (typing.length !== 0) {
    timersAfter(1000, SWEEP);
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
