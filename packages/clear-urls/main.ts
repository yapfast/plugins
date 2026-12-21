import { register, type Answer, type Batch, type Command, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  error as failure,
  failed as isFailure,
  from_utf8 as fromUtf8,
  http_HttpRequest_get as httpGet,
  http_HttpResponse_is_success as successful,
  http_body as httpBody,
  log_warn as logWarn,
  map_err as mapErr,
  reason as answerReason,
  to_string as stringify,
} from "../../kit/helpers";
import { Cleaner, cleanText } from "./clean";
import { formSections } from "../../kit/form";
import { Host, settingField, settingFlag, settingRows } from "../../kit/host";
import { EXCEPT, ONLY, Picker } from "../../kit/scope";
import * as ui from "../../kit/ui";

export const CLEAR_URLS_JSON_URL = "https://raw.githubusercontent.com/ClearURLs/Rules/master/data.min.json";
export const CLEANING = [
  ["Cleaning", ["edits", "skip_code", "notify", "whole_name"]],
  ["What counts as tracking", ["repair", "referral", "redirects"]],
];

export const LISTS = [["Sites and parameters", ["skip_sites", "keep", "custom"]]];

const host = new Host();
let picker = Picker.defaults();
let currentCleaner = new Cleaner();
/** What the page's Try a link field holds. */
let currentTest = "";
/** The rule list as fetched, kept to rebuild the cleaner when "Match whole names" changes. */
let rules = "";
/** Why the rule list isn't in, when it isn't. */
let failed: string | undefined;

function params(key: string) {
  return settingRows(host, key)
    .filter((row) => settingFlag(row, "on", true))
    .map((row) => ({
      site: settingField(row, "site"),
      name: settingField(row, "param"),
      regex: settingFlag(row, "regex", false),
    }))
    .filter((param) => param.name.trim().length !== 0);
}

function options() {
  return {
    referral: host.boolean("referral"),
    redirects: host.boolean("redirects"),
    repair: host.boolean("repair"),
    skip_sites: settingRows(host, "skip_sites")
      .filter((row) => settingFlag(row, "on", true))
      .map((row) => settingField(row, "site"))
      .filter((site) => site.trim().length !== 0),
    keep: params("keep"),
    custom: params("custom"),
  };
}

function labels() {
  return {
    mode: "Clean links",
    except: EXCEPT,
    only: ONLY,
    servers: "Servers",
    channels: "Channels, DMs and people",
    empty_except: "None yet, so links are cleaned everywhere.",
    empty_only: "None yet, so links are cleaned nowhere.",
  };
}

function page() {
  let state;
  const entry = [failed, rules.length === 0] as const;
  if (entry[0] != null) {
    const why = entry[0];
    state = `The rule list could not be fetched (${why}), so nothing is cleaned until the plugin starts again with a connection.`;
  } else if (entry[0] == null && entry[1] === true) {
    state = "Fetching ClearURLs' rule list; nothing is cleaned until it is in.";
  } else if (entry[0] == null && entry[1] === false) {
    state = `${currentCleaner.sites()} sites and ${currentCleaner.parameterRules()} parameter rules from ClearURLs, fetched when the plugin started.`;
  }
  const rows = [
    ui.row([
      ui.muted(
        `Adds to Yapfast's own tracking removal (Settings > Messages): ${state} utm_ tags, fbclid, gclid and the other common click ids are left to Yapfast.`,
      ),
    ]),
  ];
  rows.push(...formSections(CLEANING));
  rows.push(ui.row([ui.caption("Where")]));
  rows.push(...picker.rows("Links are cleaned everywhere except what you list, or only in what you list."));
  rows.push(...formSections(LISTS));
  const test = [ui.row([ui.input("test", "Paste a link to see it cleaned", currentTest)])];
  if (currentTest.trim().length !== 0) {
    const outcome = currentCleaner.clean(currentTest.trim(), options());
    test.push(ui.row([ui.muted("Result")]));
    test.push(ui.row([ui.text(outcome.url)]));
    if (outcome.removed.length === 0) {
      test.push(ui.row([ui.muted("Nothing to remove.")]));
    } else {
      test.push(ui.row([ui.muted(`Removed: ${outcome.removed.join(", ")}`)]));
    }
  }
  rows.push(...ui.group("Try a link", test));
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  picker.refresh(host);
  page();
}
/** Builds the cleaner from the rule list that came, or says why it didn't. */
function arrived(answer: Answer) {
  let body;
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    body = andThen(
      mapErr(value, (error: unknown) => stringify(error)),
      (response) => {
        const bytes = httpBody(response);
        if (!successful(response)) return failure(`answered ${response.status}`);
        if (!isFailure(bytes)) {
          return mapErr(fromUtf8(bytes), (error: unknown) => stringify(error));
        } else if (isFailure(bytes)) {
          const error = bytes.failure;
          return failure(error);
        }
      },
    );
  } else if (
    (answer !== "unsupported" && "denied" in answer) ||
    (answer !== "unsupported" && "error" in answer)
  ) {
    const reason = answerReason(answer);
    body = failure(reason);
  } else {
    body = failure("no answer");
  }
  const text = body;
  if (!isFailure(text)) {
    const cleaner = Cleaner.create(text, host.boolean("whole_name"));
    if (!cleaner || !cleaner.sites()) {
      failed = "invalid rule list";
      logWarn("ClearURLs: invalid rule list");
      return;
    }
    cleaner.warm();
    rules = text;
    failed = undefined;
    currentCleaner = cleaner;
  } else if (isFailure(text)) {
    const why = text.failure;
    logWarn(`ClearURLs: the rule list was not fetched: ${why}`);
    failed = why;
  }
}
/** The cleaner for the rules held and the matching the setting asks for. */
function rebuild() {
  if (rules.length === 0) return;
  const rebuilt = Cleaner.create(rules, host.boolean("whole_name"));
  if (!rebuilt) return;
  currentCleaner = rebuilt;
  currentCleaner.warm();
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    if (tag === "rules") {
      arrived(answer);
      redraw = true;
    } else if (picker.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (answers.touched() && currentCleaner.withWhole() !== host.boolean("whole_name")) {
    rebuild();
  }
  if (redraw) {
    page();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    currentCleaner = new Cleaner();
    rules = "";
    failed = undefined;
    const answer = host.ask("http.fetch", httpGet(CLEAR_URLS_JSON_URL), "rules");
    if (answer != null) {
      arrived(answer);
    }
    picker = Picker.defaults().withLabels(labels());
    picker.load(host);
    refreshPage();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const { slot, id, value } = input;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      refreshPage();
    } else if (id === "test") {
      currentTest = value;
      page();
    } else if (picker.handleInput(host, id, value) || picker.takeRedraw()) {
      page();
    }
  },
  hook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = true;
    } else if (nextHook === "message_pre_edit") {
      wanted = host.boolean("edits");
    } else {
      wanted = false;
    }
    const match = wanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (match == null) return "unchanged";
    const draft = match;
    if (!picker.scope.covers(draft.room)) return "unchanged";
    const [body, changed] = cleanText(currentCleaner, draft.body, options(), host.boolean("skip_code"));
    if (changed === 0 || body === draft.body) return "unchanged";
    if (host.boolean("notify")) {
      ui.toast_icon(changed === 1 ? "Cleaned a link" : `Cleaned ${changed} links`, "chain");
    }
    return {
      changed: {
        draft: {
          ...draft,
          body,
        },
      },
    };
  },
  command(command: Command) {
    const value = command.options.url;
    if (typeof value !== "string") return "none" as const;
    const url = value.trim();
    const outcome = currentCleaner.clean(url, options());
    return {
      notice: {
        text:
          outcome.removed.length === 0 && outcome.url === url
            ? `Nothing to remove: ${url}`
            : `Would send: ${outcome.url}`,
      },
    };
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
