import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import { TimeOptions } from "../../kit/media";
import { format } from "./moment";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [["Patterns", ["preset", "every_day", "same_day", "last_day", "last_week", "other"]]];
export const DAYS = [
  ["same_day", "Today"],
  ["last_day", "Yesterday"],
  ["last_week", "Three days ago"],
  ["other", "A year ago"],
];
export const AGO = [0, 86_400, 3 * 86_400, 365 * 86_400];

/** A preset's four patterns (None keeps Yapfast's words for that day). */
export function preset(name: string) {
  if (name === "calendar12")
    return ["[Today at] h:mm A", "[Yesterday at] h:mm A", "[Last] dddd [at] h:mm A", "MM/DD/YYYY"];
  if (name === "calendar24")
    return ["[Today at] HH:mm", "[Yesterday at] HH:mm", "[Last] dddd [at] HH:mm", "DD/MM/YYYY"];
  if (name === "equicord")
    return [
      "[Today at] HH:mm:ss",
      "[Yesterday at] HH:mm:ss",
      "ddd DD.MM.YYYY HH:mm:ss",
      "ddd DD.MM.YYYY HH:mm:ss",
    ];
  if (name === "iso")
    return Array.from(
      {
        length: 4,
      },
      () => "YYYY-MM-DD HH:mm",
    );
  if (name === "weekday") return ["HH:mm", "[Yesterday] HH:mm", "ddd HH:mm", "D MMM YYYY HH:mm"];
  return Array.from(
    {
      length: 4,
    },
    () => undefined,
  );
}

export class CustomTimestamps {
  host = new Host();

  /** Minutes the person's clock is ahead of UTC. */
  offset_minutes = 0;

  /** The four patterns in force: a day's own, else the one for every day, else the preset's. */
  patterns() {
    const every = this.withLine("every_day");
    const chosen = this.host.string("preset");
    const base = preset(chosen);
    const out = [];
    for (const item of h.items(h.enumerate(h.iter(DAYS)))) {
      const index = item[0];
      const key = item[1][0];
      out[index] = h.otherwise(
        h.otherwise(this.withLine(key), () => h.clone(every)),
        () => base[index],
      );
    }
    return out;
  }

  /** A setting's first line, trimmed; blank is none. */
  withLine(key: string) {
    const text = this.host.string(key);
    const first = (h.lines(text).next() ?? "").trim();
    return !h.is_empty(first) ? first : undefined;
  }

  /** Give Yapfast the patterns, or take them back when none is set. */
  apply() {
    const patternsResult = this.patterns();
    const sameDay = patternsResult[0];
    const lastDay = patternsResult[1];
    const lastWeek = patternsResult[2];
    const other = patternsResult[3];
    let options = TimeOptions.create();
    {
      if (sameDay != null) {
        options = options.sameDay(sameDay);
      }
    }
    {
      if (lastDay != null) {
        options = options.lastDay(lastDay);
      }
    }
    {
      if (lastWeek != null) {
        options = options.lastWeek(lastWeek);
      }
    }
    {
      if (other != null) {
        options = options.withOther(other);
      }
    }
    options.send();
  }

  /** The settings page: what each day's time looks like now. */
  page() {
    const now = Math.trunc(Math.trunc(appNowMs() / 1000)) + this.offset_minutes * 60;
    const patterns = this.patterns();
    let rows = uiLib.group("Preview", []);
    for (const item of h.items(h.enumerate(h.iter(DAYS)))) {
      const index = item[0];
      const label = item[1][1];
      let text;
      const nextIndex = patterns[index];
      if (nextIndex != null) {
        text = format(now - AGO[index], nextIndex);
      } else {
        text = "Yapfast's own";
      }
      rows.push(uiLib.row([uiLib.list_row("", label, text, false, [])]));
    }
    rows = h.extended(rows, formSections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.apply();
    this.page();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.apply();
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        this.page();
      }
    }
  }
}

const plugin = new CustomTimestamps();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
