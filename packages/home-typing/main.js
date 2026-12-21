import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
export const SWEEP = "sweep";
export const DM_PREFIX = "discord:@me:";
export function sentence(names) {
  const value1 = names;
  if (value1.length === 0) {
    return "";
  } else if (value1.length === 1) {
    let one = value1[0];
    return `${one} is typing`;
  } else if (value1.length === 2) {
    let a = value1[0];
    let b = value1[1];
    return `${a} and ${b} are typing`;
  } else if (value1.length >= 3) {
    let a = value1[0];
    let b = value1[1];
    let rest = value1.slice(2);
    return `${a}, ${b} and ${h.len(rest)} other${(() => {
      if (h.equal(h.len(rest), 1)) {
        return "";
      } else {
        return "s";
      }
    })()} are typing`;
  }
}
export class Typist {
  room = "";
  person = "";
  name = "";
  left = 0;
}
export class HomeTyping {
  host = new hostLib.Host();
  typing = [];
  shown = undefined;
  $hold() {
    return h.integer(h.clamp(this.host.integer("hold_seconds"), 3, 30));
  }
  $ignored(person) {
    const value2 = this.host.setting("ignored_people");
    if (value2 != null && Array.isArray(value2)) {
      let list = value2;
      return h
        .iter(list)
        .filter_map(h.as_str)
        .any((one) => h.equal(one, person));
    } else if (value2 != null && typeof value2 === "string") {
      let one = value2;
      return h.equal(one, person);
    } else {
      return false;
    }
  }
  $people() {
    let seen = [];
    for (const item3 of h.items(this.typing)) {
      let typist = item3;
      if (!h.iter(seen).any((one) => h.equal(one.person, typist.person))) {
        seen = h.append(seen, typist);
      }
    }
    return seen;
  }
  $draw() {
    let people = this.$people();
    let mark4;
    if (h.is_empty(people)) {
      mark4 = undefined;
    } else {
      let mark = railLib.PlaceMark.home();
      let icon = this.host.string("icon");
      if (!h.equal(icon, "logo")) {
        mark = mark.$icon(icon);
      }

      if (this.host.boolean("badge")) {
        mark = mark.$badge(lookLib.MemberBadge.new_(h.to_string(h.len(people)), "accent"));
      }

      if (this.host.boolean("tooltip")) {
        let names = h.collect(h.map(h.iter(people), (one) => h.as_str(one.name)));
        mark = mark.$tooltip(sentence(names));
      }

      if (h.is_empty(mark)) {
        mark = mark.$unread(true);
      }

      mark4 = mark;
    }

    if (
      h.equal(
        h.map(
          h.map(mark4, (m) => m.$request()),
          (r) => h.clone(r.payload),
        ),
        h.map(
          h.map(this.shown, (m) => m.$request()),
          (r) => h.clone(r.payload),
        ),
      )
    ) {
      return;
    }

    {
      const value5 = mark4;
      if (value5 != null) {
        let mark6 = value5;

        mark6.$send();
      } else if (value5 == null) {
        railLib.clear("Home", "").$done();
      }
    }
    this.shown = mark4;
  }
  $typed(room, person, name) {
    if (!h.starts_with(room, DM_PREFIX) || h.is_empty(person) || this.$ignored(person)) {
      return;
    }

    let left = this.$hold();
    {
      const value7 = h.find(
        h.iter(this.typing),
        (one) => h.equal(one.room, room) && h.equal(one.person, person),
      );
      if (value7 != null) {
        let one = value7;

        one.left = left;
        if (!h.is_empty(name)) {
          one.name = name;
        }
      } else if (value7 == null) {
        this.typing = h.append(
          this.typing,
          Object.assign(new Typist(), {
            room: room,
            person: person,
            name: (() => {
              if (h.is_empty(name)) {
                return "Someone";
              } else {
                return name;
              }
            })(),
            left: left,
          }),
        );
      }
    }
    h.timers_after(1000, SWEEP);
    this.$draw();
  }
  $sent(room, person) {
    let before = h.len(this.typing);
    h.retain(this.typing, (one) => !(h.equal(one.room, room) && h.equal(one.person, person)));
    if (!h.equal(h.len(this.typing), before)) {
      this.$draw();
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.shown = undefined;
      this.$draw();
    }
  }
  $event(_ctx, event) {
    let room = event.room ?? "";
    let author = event.author ?? "";
    if (event.own) {
      return undefined;
    }

    {
      const value8 = h.as_str(event.kind);
      if (value8 === "typing") {
        let payload = event.payload;
        let person = h.map(h.as_str(payload?.["person"]), h.to_owned) ?? author;
        let name = h.as_str(payload?.["name"]) ?? "";
        this.$typed(room, person, name);
      } else if (value8 === "message_create") {
        this.$sent(room, author);
      } else {
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (!h.equal(tag, SWEEP)) {
      return undefined;
    }

    for (const item9 of h.items(this.typing)) {
      let one = item9;
      one.left = h.saturating_sub(one.left, 1);
    }
    h.retain(this.typing, (one) => one.left > 0);
    this.$draw();
    if (!h.is_empty(this.typing)) {
      h.timers_after(1000, SWEEP);
    }

    return undefined;
  }
}
const plugin = new HomeTyping();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
