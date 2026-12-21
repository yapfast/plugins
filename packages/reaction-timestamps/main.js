import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as messageLib from "../../kit/message";
import * as uiLib from "../../kit/ui";
export function bare(id) {
  return h.rsplit(id, ":").next() ?? id;
}
export function stamp(at, offset_minutes, date, seconds, twelve, month_first) {
  let total = h.integer(Math.trunc(at / 1000)) + offset_minutes * 60;
  let value1 = [h.div_euclid(total, 86_400), h.rem_euclid(total, 86_400)];
  let days = value1[0];
  let day = value1[1];
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let d = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month2;
  if (mp < 10) {
    month2 = mp + 3;
  } else {
    month2 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month2 <= 2);
  let name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    h.integer(month2 - 1)
  ];
  let value3 = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60), day % 60];
  let h4 = value3[0];
  let m = value3[1];
  let s = value3[2];
  let clock5;
  if (twelve) {
    let hour6;
    if (h.equal(h4 % 12, 0)) {
      hour6 = 12;
    } else {
      hour6 = h4 % 12;
    }

    let ampm7;
    if (h4 < 12) {
      ampm7 = "AM";
    } else {
      ampm7 = "PM";
    }

    if (seconds) {
      clock5 = `${hour6}:${h.format(m, "02")}:${h.format(s, "02")} ${ampm7}`;
    } else {
      clock5 = `${hour6}:${h.format(m, "02")} ${ampm7}`;
    }
  } else {
    if (seconds) {
      clock5 = `${h.format(h4, "02")}:${h.format(m, "02")}:${h.format(s, "02")}`;
    } else {
      clock5 = `${h.format(h4, "02")}:${h.format(m, "02")}`;
    }
  }

  if (!date) {
    return clock5;
  } else {
    if (month_first) {
      return `${name} ${d}, ${year}, ${clock5}`;
    } else {
      return `${d} ${name} ${year}, ${clock5}`;
    }
  }
}
export class Stamp {
  message = "";
  key = "";
  person = "";
  at = 0;
}
export class ReactionTimestamps {
  host = new hostLib.Host();
  stamps = [];
  names = Object.create(null);
  asked = [];
  offset = 0;
  us = false;
  open = undefined;
  $keep() {
    return h.integer(h.clamp(hostLib.integer(this.host, "keep"), 100, 20_000));
  }
  $remember(reaction, add) {
    let same = (s) =>
      h.equal(bare(s.message), bare(reaction.message)) &&
      h.equal(s.key, reaction.key) &&
      h.equal(bare(s.person), bare(reaction.person));
    h.retain(this.stamps, (s) => !same(s));
    if (add) {
      this.stamps = h.append(
        this.stamps,
        Object.assign(new Stamp(), {
          message: h.clone(reaction.message),
          key: h.clone(reaction.key),
          person: h.clone(reaction.person),
          at: hostLib.now_ms(),
        }),
      );
      let keep = this.$keep();
      if (h.len(this.stamps) > keep) {
        let over = h.len(this.stamps) - keep;
        h.drain(this.stamps, h.range(0, over));
      }
    }

    if (this.host.boolean("remember_across_restarts")) {
      let stamps = h.clone(this.stamps);
      hostLib.put(this.host, "stamps", stamps);
    }
  }
  $lookup(person) {
    if (h.contains_key(this.names, person) || h.any(h.iter(this.asked), (one) => h.equal(one, person))) {
      return;
    }

    this.asked = h.append(this.asked, person);
    {
      let answer = this.host.ask("people.get", { person: person }, `who|${person}`);
      if (answer != null) {
        this.$named(person, answer);
      }
    }
  }
  $named(person, answer) {
    let value9;
    let value;
    if (((value9 = answer), h.has(value9, "ok")) && ((value = value9.ok), true)) {
      let text = (key) => h.as_str(value[key]) ?? "";
      let name10;
      if (!h.is_empty(text("display_name"))) {
        name10 = text("display_name");
      } else {
        name10 = text("name");
      }

      h.insert(this.names, person, [name10, text("username")]);
    }
  }
  $dialog(message) {
    this.open = message;
    let mine = h.collect(
      h.clone(h.filter(h.iter(this.stamps), (s) => h.equal(bare(s.message), bare(message)))),
    );
    for (const item11 of h.items(mine)) {
      let one = item11;
      this.$lookup(one.person);
    }
    let value12 = [this.host.boolean("show_date"), this.host.boolean("show_seconds")];
    let date = value12[0];
    let seconds = value12[1];
    let twelve13;
    {
      const value14 = h.as_str(this.host.string("clock"));
      if (value14 === "12") {
        twelve13 = true;
      } else if (value14 === "24") {
        twelve13 = false;
      } else {
        twelve13 = this.us;
      }
    }
    let month_first15;
    {
      const value16 = h.as_str(this.host.string("date_order"));
      if (value16 === "mdy") {
        month_first15 = true;
      } else if (value16 === "dmy") {
        month_first15 = false;
      } else {
        month_first15 = this.us;
      }
    }
    let rows = [uiLib.row([uiLib.title("Reaction times")])];
    if (h.is_empty(mine)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "clock",
            "No times for this message",
            "Only reactions added while Yapfast was open have a time; Discord does not say when an older one was added.",
          ),
        ]),
      );
    }

    let keys = [];
    for (const item17 of h.items(mine)) {
      let one = item17;
      if (!h.contains(keys, h.as_str(one.key))) {
        keys = h.append(keys, one.key);
      }
    }
    for (const item18 of h.items(keys)) {
      let key = item18;
      rows = h.append(rows, uiLib.row([uiLib.caption(key)]));
      for (const item19 of h.items(h.filter(h.iter(mine), (s) => h.equal(s.key, key)))) {
        let one = item19;
        let value20 = h.clone(h.get(this.names, one.person)) ?? "";
        let name = value20[0];
        let username = value20[1];
        let name21;
        if (h.is_empty(name)) {
          name21 = "Someone";
        } else {
          name21 = name;
        }

        let who22;
        if (h.is_empty(username)) {
          who22 = "";
        } else {
          who22 = `${username} at `;
        }

        let sub = `${who22}${stamp(one.at, this.offset, date, seconds, twelve13, month_first15)}`;
        rows = h.append(rows, uiLib.row([uiLib.list_row("", name21, sub, true, [])]));
      }
    }
    rows = h.append(rows, uiLib.dialog_buttons(undefined, ["close", "Close"], "primary"));
    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    if (this.host.boolean("remember_across_restarts")) {
      this.stamps = hostLib.get(this.host, "stamps") ?? [];
    }

    {
      let value23;
      let value;
      if (
        ((value23 = this.host.ask("app.locale", {}, "locale")), value23 != null && h.has(value23, "ok")) &&
        ((value = value23.ok), true)
      ) {
        this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
        this.us = h.is_some_and(h.as_str(value?.["locale"]), (l) => h.eq_ignore_ascii_case(l, "en-us"));
      }
    }
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let named = false;
    for (const item24 of h.items(answers.replies)) {
      let tag = item24[0];
      let answer = item24[1];
      if (h.equal(tag, "locale")) {
        let value25;
        let value;
        if (((value25 = answer), h.has(value25, "ok")) && ((value = value25.ok), true)) {
          this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
          this.us = h.is_some_and(h.as_str(value?.["locale"]), (l) => h.eq_ignore_ascii_case(l, "en-us"));
        }
      } else {
        let person = h.strip_prefix(tag, "who|");
        if (person != null) {
          this.$named(person, answer);
          named = true;
        }
      }
    }
    {
      let value27;
      let open;
      if (named && ((value27 = h.clone(this.open)), value27 != null) && ((open = value27), true)) {
        this.$dialog(open);
      }
    }
  }
  $event(_ctx, event) {
    let add28;
    {
      const value29 = h.as_str(event.kind);
      if (value29 === "reaction_add") {
        add28 = true;
      } else if (value29 === "reaction_remove") {
        add28 = false;
      } else {
        return undefined;
      }
    }
    {
      let reaction = messageLib.Reaction.read(event.payload);
      if (reaction != null) {
        this.$remember(reaction, add28);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value31 = input;
    if (
      value31?.kind === "menu" &&
      (() => {
        let action = value31.action;
        let target = value31.target;
        return h.equal(action, "times");
      })()
    ) {
      let action = value31.action;
      let target = value31.target;
      this.$dialog(target);
    } else if (
      value31?.kind === "widget" &&
      (() => {
        let slot = value31.slot;
        let id = value31.id;
        return h.equal(slot, "dialog") && h.equal(id, "close");
      })()
    ) {
      let slot = value31.slot;
      let id = value31.id;

      this.open = undefined;
      uiLib.clear_slot("dialog");
    } else {
    }
  }
}
const plugin = new ReactionTimestamps();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
