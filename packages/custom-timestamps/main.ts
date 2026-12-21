import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { as_i64 as asInteger, get as getField, has as hasField, lines } from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import { TimeOptions } from "../../kit/media";
import { format } from "./moment";
import * as ui from "../../kit/ui";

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

const host = new Host();
/** Minutes the person's clock is ahead of UTC. */
let offsetMinutes = 0;
/** The four patterns in force: a day's own, else the one for every day, else the preset's. */
function readPatterns() {
  const every = withLine("every_day");
  const chosen = host.string("preset");
  const base = preset(chosen);
  const out = [];
  for (const item of DAYS.entries()) {
    const index = item[0];
    const key = item[1][0];
    out[index] = withLine(key) ?? every ?? base[index];
  }
  return out;
}
/** A setting's first line, trimmed; blank is none. */
function withLine(key: string) {
  const text = host.string(key);
  const first = (lines(text).next() ?? "").trim();
  return !!first?.length ? first : undefined;
}
/** Give Yapfast the patterns, or take them back when none is set. */
function apply() {
  const [sameDay, lastDay, lastWeek, other] = readPatterns();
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
function page() {
  const now = Math.trunc(appNowMs() / 1000) + offsetMinutes * 60;
  const patterns = readPatterns();
  const rows = ui.group("Preview", []);
  for (const item of DAYS.entries()) {
    const index = item[0];
    const label = item[1][1];
    let text;
    const nextIndex = patterns[index];
    if (nextIndex != null) {
      text = format(now - AGO[index], nextIndex);
    } else {
      text = "Yapfast's own";
    }
    rows.push(ui.row([ui.list_row("", label, text, false, [])]));
  }
  rows.push(...formSections(SECTIONS));
  ui.set_slot("settings.page", ui.tree(rows));
}

function handleResults(batch: Batch) {
  if (host.absorb(batch).touched()) {
    apply();
    page();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    const reply = host.ask("app.locale", {}, "locale");
    if (reply != null && hasField(reply, "ok")) {
      const locale = reply.ok;
      offsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    }
    apply();
    page();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id } = input;
      if (slot === "settings.page" && id === "#opened") {
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
