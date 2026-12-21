import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as mediaLib from "../../kit/media";
import * as momentLib from "./moment";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [["Patterns", ["preset", "every_day", "same_day", "last_day", "last_week", "other"]]];
export const DAYS = [
  ["same_day", "Today"],
  ["last_day", "Yesterday"],
  ["last_week", "Three days ago"],
  ["other", "A year ago"],
];
export const AGO = [0, 86_400, 3 * 86_400, 365 * 86_400];
export function preset(name) {
  const value1 = name;
  if (value1 === "calendar12") {
    return ["[Today at] h:mm A", "[Yesterday at] h:mm A", "[Last] dddd [at] h:mm A", "MM/DD/YYYY"];
  } else if (value1 === "calendar24") {
    return ["[Today at] HH:mm", "[Yesterday at] HH:mm", "[Last] dddd [at] HH:mm", "DD/MM/YYYY"];
  } else if (value1 === "equicord") {
    return [
      "[Today at] HH:mm:ss",
      "[Yesterday at] HH:mm:ss",
      "ddd DD.MM.YYYY HH:mm:ss",
      "ddd DD.MM.YYYY HH:mm:ss",
    ];
  } else if (value1 === "iso") {
    return Array.from({ length: 4 }, () => "YYYY-MM-DD HH:mm");
  } else if (value1 === "weekday") {
    return ["HH:mm", "[Yesterday] HH:mm", "ddd HH:mm", "D MMM YYYY HH:mm"];
  } else {
    return Array.from({ length: 4 }, () => undefined);
  }
}
export class CustomTimestamps {
  host = new hostLib.Host();
  offset_minutes = 0;
  $patterns() {
    let every = this.$line("every_day");
    let chosen = this.host.string("preset");
    let base = preset(chosen);
    let out = [];
    for (const item2 of h.items(h.enumerate(h.iter(DAYS)))) {
      let index = item2[0];
      let key = item2[1][0];
      out[index] = h.otherwise(
        h.otherwise(this.$line(key), () => h.clone(every)),
        () => h.map(base[index], h.to_owned),
      );
    }
    return out;
  }
  $line(key) {
    let text = this.host.string(key);
    let first = (h.lines(text).next() ?? "").trim();
    return !h.is_empty(first) ? (() => first)() : undefined;
  }
  $apply() {
    let value3 = this.$patterns();
    let same_day = value3[0];
    let last_day = value3[1];
    let last_week = value3[2];
    let other = value3[3];
    let options = mediaLib.TimeOptions.new_();
    {
      let text = same_day;
      if (text != null) {
        options = options.$same_day(text);
      }
    }
    {
      let text = last_day;
      if (text != null) {
        options = options.$last_day(text);
      }
    }
    {
      let text = last_week;
      if (text != null) {
        options = options.$last_week(text);
      }
    }
    {
      let text = other;
      if (text != null) {
        options = options.$other(text);
      }
    }
    options.$send();
  }
  $page() {
    let now = h.integer(Math.trunc(hostLib.now_ms() / 1000)) + this.offset_minutes * 60;
    let patterns = this.$patterns();
    let rows = uiLib.group("Preview", []);
    for (const item8 of h.items(h.enumerate(h.iter(DAYS)))) {
      let index = item8[0];
      let label = item8[1][1];
      let text9;
      {
        const value10 = patterns[index];
        if (value10 != null) {
          let pattern = value10;
          text9 = momentLib.format(now - AGO[index], pattern);
        } else if (value10 == null) {
          text9 = "Yapfast's own";
        }
      }
      rows = h.append(rows, uiLib.row([uiLib.list_row("", label, text9, false, [])]));
    }
    rows = h.extended(rows, formLib.sections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    {
      let value11;
      let locale;
      if (
        ((value11 = this.host.ask("app.locale", {}, "locale")), value11 != null && h.has(value11, "ok")) &&
        ((locale = value11.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.$apply();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$apply();
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value12;
    let slot;
    let id;
    if (
      ((value12 = input), value12?.kind === "widget") &&
      ((slot = value12.slot), true) &&
      ((id = value12.id), true)
    ) {
      if (h.equal(slot, "settings.page") && h.equal(id, "#opened")) {
        this.$page();
      }
    }
  }
}
const plugin = new CustomTimestamps();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
