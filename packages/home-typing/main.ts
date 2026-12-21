import { register, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";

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

export class Typist {
  room = "";
  person = "";
  name = "";

  /** Seconds left before Yapfast stops counting this person. */
  left = 0;
}

export class HomeTyping {
  host = new Host();
  typing: Typist[] = [];

  /** What the home mark last said, so an unchanged state sends nothing. */
  shown: any = undefined;

  hold() {
    return Math.trunc(h.clamp(integerSetting(this.host, "hold_seconds"), 3, 30));
  }

  ignored(person: string) {
    const settingResult = this.host.setting("ignored_people");
    if (settingResult != null && Array.isArray(settingResult)) {
      const list = settingResult;
      return h.any(h.filter_map(h.iter(list), h.as_str), (one) => h.equal(one, person));
    } else if (settingResult != null && typeof settingResult === "string") {
      const one = settingResult;
      return one === person;
    } else {
      return false;
    }
  }

  /** Names, each person once, in the order they began. */
  withPeople() {
    const seen: Typist[] = [];
    for (const typist of h.items(this.typing)) {
      if (!seen.some((one) => h.equal(one.person, typist.person))) {
        seen.push(typist);
      }
    }
    return seen;
  }

  draw() {
    const people = this.withPeople();
    let nextMark;
    if (people.length === 0) {
      nextMark = undefined;
    } else {
      let mark = railLib.PlaceMark.home();
      const icon = this.host.string("icon");
      if (icon !== "logo") {
        mark = mark.withIcon(icon);
      }
      if (this.host.boolean("badge")) {
        mark = mark.badge(MemberBadge.create(h.to_string(people.length), "accent"));
      }
      if (this.host.boolean("tooltip")) {
        const names = people.map((one) => h.as_str(one.name));
        mark = mark.withTooltip(sentence(names));
      }
      if (h.is_empty(mark)) {
        mark = mark.withUnread(true);
      }
      nextMark = mark;
    }
    if (
      h.equal(
        h.map(
          h.map(nextMark, (m) => m.request()),
          (r) => h.clone(r.payload),
        ),
        h.map(
          h.map(this.shown, (m) => m.request()),
          (r) => h.clone(r.payload),
        ),
      )
    )
      return;
    const entry = nextMark;
    if (entry != null) {
      const mark = entry;
      mark.send();
    } else {
      railLib.clear("Home", "").done();
    }
    this.shown = nextMark;
  }

  typed(room: string, person: string, name: string) {
    if (!h.starts_with(room, DM_PREFIX) || person.length === 0 || this.ignored(person)) return;
    const left = this.hold();
    const findResult = this.typing.find((one) => one.room === room && one.person === person);
    if (findResult != null) {
      const one = findResult;
      one.left = left;
      if (name.length !== 0) {
        one.name = name;
      }
    } else {
      this.typing = h.append(
        this.typing,
        Object.assign(new Typist(), {
          room,
          person,
          name: name.length === 0 ? "Someone" : name,
          left,
        }),
      );
    }
    h.timers_after(1000, SWEEP);
    this.draw();
  }

  sent(room: string, person: string) {
    const before = this.typing.length;
    h.retain(this.typing, (one) => !(one.room === room && one.person === person));
    if (!h.equal(this.typing.length, before)) {
      this.draw();
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.shown = undefined;
      this.draw();
    }
  }

  handleEvent(event: Event) {
    const room = event.room ?? "";
    const author = event.author ?? "";
    if (event.own) return;
    const kind = event.kind;
    if (kind === "typing") {
      const payload = event.payload;
      const person = h.as_str(h.get(payload, "person")) ?? author;
      const name = h.as_str(h.get(payload, "name")) ?? "";
      this.typed(room, person, name);
    } else if (kind === "message_create") {
      this.sent(room, author);
    }
  }

  handleTimer(tag: string) {
    if (tag !== SWEEP) return;
    for (const item of h.items(this.typing)) {
      const one = item;
      one.left = h.saturating_sub(one.left, 1);
    }
    h.retain(this.typing, (one) => one.left > 0);
    this.draw();
    if (this.typing.length !== 0) {
      h.timers_after(1000, SWEEP);
    }
  }
}

const plugin = new HomeTyping();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
