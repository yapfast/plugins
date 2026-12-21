import { register, type Answer, type Batch, type Command, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Cleaner, cleanText } from "./clean";
import { formSections } from "../../kit/form";
import { Host, settingField, settingFlag, settingRows } from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";

export const CLEAR_URLS_JSON_URL = "https://raw.githubusercontent.com/ClearURLs/Rules/master/data.min.json";
export const CLEANING = [
  ["Cleaning", ["edits", "skip_code", "notify", "whole_name"]],
  ["What counts as tracking", ["repair", "referral", "redirects"]],
];
export const LISTS = [["Sites and parameters", ["skip_sites", "keep", "custom"]]];

export class ClearUrls {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  cleaner = new Cleaner();

  /** What the page's Try a link field holds. */
  test = "";

  /** The rule list as fetched, kept to rebuild the cleaner when "Match whole names" changes. */
  rules = "";

  /** Why the rule list isn't in, when it isn't. */
  failed: string | undefined = undefined;

  params(key: string) {
    return h.collect(
      h.filter(
        h.map(
          h.filter(h.iter(settingRows(this.host, key)), (row) => settingFlag(row, "on", true)),
          (row) => ({
            site: settingField(row, "site"),
            name: settingField(row, "param"),
            regex: settingFlag(row, "regex", false),
          }),
        ),
        (param) => param.name.trim().length !== 0,
      ),
    );
  }

  options() {
    return {
      referral: this.host.boolean("referral"),
      redirects: this.host.boolean("redirects"),
      repair: this.host.boolean("repair"),
      skip_sites: h.collect(
        h.filter(
          h.map(
            h.filter(h.iter(settingRows(this.host, "skip_sites")), (row) => settingFlag(row, "on", true)),
            (row) => settingField(row, "site"),
          ),
          (site) => site.trim().length !== 0,
        ),
      ),
      keep: this.params("keep"),
      custom: this.params("custom"),
    };
  }

  static labels() {
    return {
      mode: "Clean links",
      except: scopeLib.EXCEPT,
      only: scopeLib.ONLY,
      servers: "Servers",
      channels: "Channels, DMs and people",
      empty_except: "None yet, so links are cleaned everywhere.",
      empty_only: "None yet, so links are cleaned nowhere.",
    };
  }

  page() {
    let state;
    const entry = [this.failed, this.rules.length === 0] as const;
    if (entry[0] != null) {
      const why = entry[0];
      state = `The rule list could not be fetched (${why}), so nothing is cleaned until the plugin starts again with a connection.`;
    } else if (entry[0] == null && entry[1] === true) {
      state = "Fetching ClearURLs' rule list; nothing is cleaned until it is in.";
    } else if (entry[0] == null && entry[1] === false) {
      state = `${this.cleaner.sites()} sites and ${this.cleaner.parameterRules()} parameter rules from ClearURLs, fetched when the plugin started.`;
    }
    let rows = [
      uiLib.row([
        uiLib.muted(
          `Adds to Yapfast's own tracking removal (Settings > Messages): ${state} utm_ tags, fbclid, gclid and the other common click ids are left to Yapfast.`,
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(CLEANING));
    rows.push(uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.rows("Links are cleaned everywhere except what you list, or only in what you list."),
    );
    rows = h.extended(rows, formSections(LISTS));
    let test = [uiLib.row([uiLib.input("test", "Paste a link to see it cleaned", this.test)])];
    if (this.test.trim().length !== 0) {
      const outcome = this.cleaner.clean(this.test.trim(), this.options());
      test.push(uiLib.row([uiLib.muted("Result")]));
      test.push(uiLib.row([uiLib.text(outcome.url)]));
      if (h.is_empty(outcome.removed)) {
        test.push(uiLib.row([uiLib.muted("Nothing to remove.")]));
      } else {
        test.push(uiLib.row([uiLib.muted(`Removed: ${outcome.removed.join(", ")}`)]));
      }
    }
    rows = h.extended(rows, uiLib.group("Try a link", test));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  /** Builds the cleaner from the rule list that came, or says why it didn't. */
  arrived(answer: Answer) {
    let body;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      body = h.and_then(
        h.map_err(value, (error: unknown) => h.to_string(error)),
        (response) => {
          const bytes = h.http_body(response);
          if (!h.http_HttpResponse_is_success(response)) return h.error(`answered ${response.status}`);
          if (!h.failed(bytes)) {
            return h.map_err(h.from_utf8(bytes), (error: unknown) => h.to_string(error));
          } else if (h.failed(bytes)) {
            const error = bytes.failure;
            return h.error(h.to_string(error));
          }
        },
      );
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      body = h.error(reason);
    } else {
      body = h.error("no answer");
    }
    const text = body;
    if (!h.failed(text)) {
      const cleaner = Cleaner.create(text, this.host.boolean("whole_name"));
      if (!cleaner || !cleaner.sites()) {
        this.failed = "invalid rule list";
        h.log_warn("ClearURLs: invalid rule list");
        return;
      }
      cleaner.warm();
      this.rules = text;
      this.failed = undefined;
      this.cleaner = cleaner;
    } else if (h.failed(text)) {
      const why = text.failure;
      h.log_warn(`ClearURLs: the rule list was not fetched: ${why}`);
      this.failed = why;
    }
  }

  /** The cleaner for the rules held and the matching the setting asks for. */
  rebuild() {
    if (this.rules.length === 0) return;
    const rebuilt = Cleaner.create(this.rules, this.host.boolean("whole_name"));
    if (!rebuilt) return;
    this.cleaner = rebuilt;
    this.cleaner.warm();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.cleaner = new Cleaner();
    this.rules = h.clear(this.rules);
    this.failed = undefined;
    const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(CLEAR_URLS_JSON_URL), "rules");
    if (answer != null) {
      this.arrived(answer);
    }
    this.picker = scopeLib.Picker.defaults().withLabels(ClearUrls.labels());
    this.picker.load(this.host);
    this.refreshPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "rules") {
        this.arrived(h.clone(answer));
        redraw = true;
      } else if (this.picker.handleResults(tag, answer)) {
        redraw = true;
      }
    }
    if (answers.touched() && this.cleaner.withWhole() !== this.host.boolean("whole_name")) {
      this.rebuild();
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
    if (id === "#opened") {
      this.refreshPage();
    } else if (id === "test") {
      this.test = value;
      this.page();
    } else if (this.picker.handleInput(this.host, id, value) || this.picker.takeRedraw()) {
      this.page();
    }
  }

  handleHook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = true;
    } else if (nextHook === "message_pre_edit") {
      wanted = this.host.boolean("edits");
    } else {
      wanted = false;
    }
    const filterResult = wanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (!this.picker.scope.covers(draft.room)) return "unchanged";
    const cleanTextResult = cleanText(
      this.cleaner,
      draft.body,
      this.options(),
      this.host.boolean("skip_code"),
    );
    const [body, changed] = cleanTextResult;
    if (changed === 0 || h.equal(body, draft.body)) return "unchanged";
    if (this.host.boolean("notify")) {
      uiLib.toast_icon(changed === 1 ? "Cleaned a link" : `Cleaned ${changed} links`, "chain");
    }
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body,
        }),
      },
    };
  }

  handleCommand(command: Command) {
    try {
      const url = h.requireValue(command.options.url).trim();
      const outcome = this.cleaner.clean(url, this.options());
      return {
        notice: {
          text:
            h.is_empty(outcome.removed) && h.equal(outcome.url, url)
              ? `Nothing to remove: ${url}`
              : `Would send: ${outcome.url}`,
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new ClearUrls();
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

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
