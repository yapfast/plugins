import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as cleanLib from "./clean";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
export const CLEAR_URLS_JSON_URL = "https://raw.githubusercontent.com/ClearURLs/Rules/master/data.min.json";
export const CLEANING = [
  ["Cleaning", ["edits", "skip_code", "notify", "whole_name"]],
  ["What counts as tracking", ["repair", "referral", "redirects"]],
];
export const LISTS = [["Sites and parameters", ["skip_sites", "keep", "custom"]]];
export class ClearUrls {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  cleaner = new cleanLib.Cleaner();
  test = "";
  rules = "";
  failed = undefined;
  $params(key) {
    return h.collect(
      h.filter(
        h.map(
          h.filter(h.iter(hostLib.rows(this.host, key)), (row) => hostLib.flag(row, "on", true)),
          (row) => ({
            site: hostLib.field(row, "site"),
            name: hostLib.field(row, "param"),
            regex: hostLib.flag(row, "regex", false),
          }),
        ),
        (param) => !h.is_empty(param.name.trim()),
      ),
    );
  }
  $options() {
    return {
      referral: this.host.boolean("referral"),
      redirects: this.host.boolean("redirects"),
      repair: this.host.boolean("repair"),
      skip_sites: h.collect(
        h.filter(
          h.map(
            h.filter(h.iter(hostLib.rows(this.host, "skip_sites")), (row) => hostLib.flag(row, "on", true)),
            (row) => hostLib.field(row, "site"),
          ),
          (site) => !h.is_empty(site.trim()),
        ),
      ),
      keep: this.$params("keep"),
      custom: this.$params("custom"),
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
  $page() {
    let state1;
    {
      const value2 = [this.failed, h.is_empty(this.rules)];
      if (value2[0] != null) {
        let why = value2[0];
        state1 = `The rule list could not be fetched (${why}), so nothing is cleaned until the plugin starts again with a connection.`;
      } else if (value2[0] == null && value2[1] === true) {
        state1 = "Fetching ClearURLs' rule list; nothing is cleaned until it is in.";
      } else if (value2[0] == null && value2[1] === false) {
        state1 = `${this.cleaner.$sites()} sites and ${this.cleaner.$parameter_rules()} parameter rules from ClearURLs, fetched when the plugin started.`;
      }
    }
    let rows = [
      uiLib.row([
        uiLib.muted(
          `Adds to Yapfast's own tracking removal (Settings > Messages): ${state1} utm_ tags, fbclid, gclid and the other common click ids are left to Yapfast.`,
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(CLEANING));
    rows = h.append(rows, uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.$rows("Links are cleaned everywhere except what you list, or only in what you list."),
    );
    rows = h.extended(rows, formLib.sections(LISTS));
    let test = [uiLib.row([uiLib.input("test", "Paste a link to see it cleaned", this.test)])];
    if (!h.is_empty(this.test.trim())) {
      let outcome = this.cleaner.$clean(this.test.trim(), this.$options());
      test = h.append(test, uiLib.row([uiLib.muted("Result")]));
      test = h.append(test, uiLib.row([uiLib.text(outcome.url)]));
      if (h.is_empty(outcome.removed)) {
        test = h.append(test, uiLib.row([uiLib.muted("Nothing to remove.")]));
      } else {
        test = h.append(test, uiLib.row([uiLib.muted(`Removed: ${outcome.removed.join(", ")}`)]));
      }
    }

    rows = h.extended(rows, uiLib.group("Try a link", test));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  $arrived(answer) {
    let body3;
    {
      const value4 = answer;
      if (h.has(value4, "ok")) {
        let value = value4.ok;
        body3 = h.and_then(
          h.map_err(value, (error) => h.to_string(error)),
          (response) => {
            const value5 = h.http_body(response);
            if (true && (() => !h.http_HttpResponse_is_success(response))()) {
              return h.error(`answered ${response.status}`);
            } else if (!h.failed(value5)) {
              let bytes = value5;
              return h.map_err(h.from_utf8(bytes), (error) => h.to_string(error));
            } else if (h.failed(value5)) {
              let error = value5.failure;
              return h.error(h.to_string(error));
            }
          },
        );
      } else if (h.has(value4, "denied") || h.has(value4, "error")) {
        let reason = value4.error?.message ?? value4.denied?.reason;
        body3 = h.error(reason);
      } else {
        body3 = h.error("no answer");
      }
    }
    {
      const value6 = body3;
      if (!h.failed(value6)) {
        let text = value6;

        const cleaner = cleanLib.Cleaner.new_(text, this.host.boolean("whole_name"));
        if (!cleaner || !cleaner.$sites()) {
          this.failed = "invalid rule list";
          h.log_warn("ClearURLs: invalid rule list");
          return;
        }
        cleaner.$warm();
        this.rules = text;
        this.failed = undefined;
        this.cleaner = cleaner;
      } else if (h.failed(value6)) {
        let why = value6.failure;

        h.log_warn(`ClearURLs: the rule list was not fetched: ${why}`);
        this.failed = why;
      }
    }
  }
  $rebuild() {
    if (h.is_empty(this.rules)) {
      return;
    }

    this.cleaner = cleanLib.Cleaner.new_(this.rules, this.host.boolean("whole_name"));
    this.cleaner.$warm();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.cleaner = new cleanLib.Cleaner();
    this.rules = h.clear(this.rules);
    this.failed = undefined;
    {
      let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(CLEAR_URLS_JSON_URL), "rules");
      if (answer != null) {
        this.$arrived(answer);
      }
    }
    this.picker = scopeLib.Picker.default_().$labels(ClearUrls.labels());
    this.picker.$load(this.host);
    this.$refresh_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item8 of h.items(answers.replies)) {
      let tag = item8[0];
      let answer = item8[1];
      if (h.equal(tag, "rules")) {
        this.$arrived(h.clone(answer));
        redraw = true;
      } else {
        if (this.picker.$answered(tag, answer)) {
          redraw = true;
        }
      }
    }
    if (answers.touched() && !h.equal(this.cleaner.$whole(), this.host.boolean("whole_name"))) {
      this.$rebuild();
    }

    if (redraw) {
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value9 = input;
    if (!(value9?.kind === "widget")) {
      return;
    }
    let slot = value9.slot;
    let id = value9.id;
    let value = value9.value;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    if (h.equal(id, "#opened")) {
      this.$refresh_page();
    } else {
      if (h.equal(id, "test")) {
        this.test = value;
        this.$page();
      } else {
        if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw()) {
          this.$page();
        }
      }
    }
  }
  $hook(_ctx, hook) {
    let wanted10;
    {
      const value11 = hook.hook;
      if (value11 === "message_pre_send") {
        wanted10 = true;
      } else if (value11 === "message_pre_edit") {
        wanted10 = this.host.boolean("edits");
      } else {
        wanted10 = false;
      }
    }
    let value13 = h.filter(hook.subject.draft, (arg12) => wanted10);
    if (!(value13 != null)) {
      return "unchanged";
    }
    let draft = value13;
    if (!this.picker.scope.$covers(draft.room)) {
      return "unchanged";
    }

    let value14 = cleanLib.clean_text(
      this.cleaner,
      draft.body,
      this.$options(),
      this.host.boolean("skip_code"),
    );
    let body = value14[0];
    let changed = value14[1];
    if (h.equal(changed, 0) || h.equal(body, draft.body)) {
      return "unchanged";
    }

    if (this.host.boolean("notify")) {
      uiLib.toast_icon(
        (() => {
          if (h.equal(changed, 1)) {
            return "Cleaned a link";
          } else {
            return `Cleaned ${changed} links`;
          }
        })(),
        "chain",
      );
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
  }
  $command(_ctx, command) {
    try {
      let url = h.requireValue(command.options["url"]).trim();
      let outcome = this.cleaner.$clean(url, this.$options());
      return {
        notice: {
          text: (() => {
            if (h.is_empty(outcome.removed) && h.equal(outcome.url, url)) {
              return `Nothing to remove: ${url}`;
            } else {
              return `Would send: ${outcome.url}`;
            }
          })(),
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new ClearUrls();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
