import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const FRESH_MS = 30 * 60_000;
export const IN_FLIGHT = 1;
export const PACE_MS = 1500;
export const READS_PER_WINDOW = 60;
export const READ_WINDOW_MS = 10 * 60_000;
export const BATCH = 50;
export const MOST_KEPT = 4000;
export function window_full(times, now) {
  while (h.is_some_and(h.front(times), (at) => h.saturating_sub(now, at) >= READ_WINDOW_MS)) {
    h.pop_front(times);
  }

  return h.len(times) >= READS_PER_WINDOW;
}
export function formatted(pronouns, format) {
  let one_line = h
    .collect(h.filter(h.map(h.split(pronouns, ["\n", "\r"]), h.trim), (part) => !h.is_empty(part)))
    .join(" ");
  {
    const value1 = format;
    if (value1 === "lowercase") {
      return one_line.toLowerCase();
    } else if (value1 === "capitalized") {
      let out = "";
      let start = true;
      for (const item2 of h.items(h.chars(one_line))) {
        let c = item2;
        if (start && h.is_alphabetic(c)) {
          out = h.extended(out, c.toUpperCase());
          start = false;
        } else {
          out = h.append(out, c);
          start = h.equal(c, "/") || h.equal(c, " ") || h.equal(c, "-");
        }
      }
      return out;
    } else {
      return one_line;
    }
  }
}
export function pronoundb_words(codes, format) {
  try {
    let full = (code) =>
      (() => {
        const value3 = code;
        if (value3 === "he") {
          return ["He/Him", "He/Him"];
        } else if (value3 === "it") {
          return ["It/Its", "It/Its"];
        } else if (value3 === "she") {
          return ["She/Her", "She/Her"];
        } else if (value3 === "they") {
          return ["They/Them", "They/Them"];
        } else if (value3 === "any") {
          return ["Any pronouns", "Any pronouns"];
        } else if (value3 === "other") {
          return ["Other pronouns", "Other pronouns"];
        } else if (value3 === "ask") {
          return ["Ask me", "Ask me my pronouns"];
        } else if (value3 === "avoid") {
          return ["Use my name", "Avoid pronouns, use my name"];
        } else {
          return undefined;
        }
      })();
    let codes4 = h.collect(h.filter(h.map(h.iter(codes), h.as_str), (code) => full(code) != null));
    {
      const value5 = codes4;
      if (value5.length === 0) {
        return undefined;
      } else if (value5.length === 1) {
        let one = value5[0];
        {
          let value6 = h.requireValue(full(one));
          let short = value6[0];
          let sentence = value6[1];
          let special = (() => {
            const value7 = one;
            if (value7 === "any" || value7 === "other" || value7 === "ask" || value7 === "avoid") {
              return true;
            } else {
              return false;
            }
          })();
          let short8;
          if (special || !h.equal(format, "lowercase")) {
            short8 = short;
          } else {
            short8 = short.toLowerCase();
          }

          return [short8, sentence];
        }
      } else {
        let many = value5;
        {
          let joined = h.collect(h.map(h.iter(many), (code) => formatted(code, "capitalized"))).join("/");
          let shown9;
          if (h.equal(format, "lowercase")) {
            shown9 = joined.toLowerCase();
          } else {
            shown9 = h.clone(joined);
          }

          return [shown9, joined];
        }
      }
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export function read_pronoundb(body, asked) {
  let answer = h.json(body) ?? null;
  return h.dictionary(
    h.map(h.iter(asked), (id) => {
      let codes = h.collect(
        h.map(h.iter(h.as_array(answer[h.as_str(id)]?.["sets"]?.["en"])).filter_map(h.as_str), h.to_owned),
      );
      return [h.clone(id), codes];
    }),
  );
}
export function choose(source, discord, pronoundb) {
  let discord10 = h.map(
    h.filter(discord, (text) => !h.is_empty(text.trim())),
    (text) => [text, false],
  );
  let pronoundb11 = h.map(pronoundb, (text) => [text, true]);
  {
    const value12 = source;
    if (value12 === "pdb") {
      return pronoundb11;
    } else if (value12 === "prefer_pdb") {
      return pronoundb11 ?? discord10;
    } else if (value12 === "prefer_discord") {
      return discord10 ?? pronoundb11;
    } else {
      return discord10;
    }
  }
}
export function bare(id) {
  return textLib.discord_id(id) ?? id;
}
export function page() {
  let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Pronouns", [form(["format", "source", "tone"])]);
  rows = h.extended(rows, uiLib.group("Where they show", [form(["self", "messages", "profile"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
export class Pronouns {
  host = new hostLib.Host();
  discord = Object.create(null);
  pronoundb = Object.create(null);
  bots = [];
  queue = [];
  reading = [];
  read_times = [];
  pump_waiting = false;
  capped_logged = false;
  asked = [];
  pdb_queue = [];
  pdb_asked = [];
  pdb_waiting = false;
  pdb_batch = [];
  cards = [];
  clock = 0;
  $fresh(at) {
    return h.equal(this.clock, 0) || h.saturating_sub(this.clock, at) < FRESH_MS;
  }
  $tick_clock() {
    let now = hostLib.now_ms();
    if (now > 0) {
      this.clock = now;
    }

    return this.clock;
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  static uses_discord(source) {
    return !h.equal(source, "pdb");
  }
  static uses_pronoundb(source) {
    return !h.equal(source, "discord");
  }
  $discord_for(server, person) {
    let key = [server, person];
    {
      const value14 = h.get(this.discord, key);
      if (
        value14 != null &&
        (() => {
          let at = value14[0];
          let pronouns = value14[1];
          return this.$fresh(at);
        })()
      ) {
        let at = value14[0];
        let pronouns = value14[1];
        return h.clone(pronouns);
      } else if (value14 != null) {
        h.remove(this.asked, key);
      } else if (value14 == null) {
      }
    }
    if (h.insert(this.asked, h.clone(key))) {
      h.push_back(this.queue, key);
      this.$pump();
    }

    return h.and_then(h.get(this.discord, [server, person]), (arg15) => {
      let pronouns = arg15[1];
      return h.clone(pronouns);
    });
  }
  $pronoundb_for(person) {
    {
      const value16 = h.get(this.pronoundb, person);
      if (
        value16 != null &&
        (() => {
          let at = value16[0];
          let codes = value16[1];
          return this.$fresh(at);
        })()
      ) {
        let at = value16[0];
        let codes = value16[1];
        return h.clone(codes);
      } else if (value16 != null) {
        h.remove(this.pdb_asked, person);
      } else if (value16 == null) {
      }
    }
    if (textLib.is_snowflake(person) && h.insert(this.pdb_asked, person)) {
      h.push_back(this.pdb_queue, person);
      if (!this.pdb_waiting) {
        this.pdb_waiting = true;
        hostLib.post("timers.after", { interval_ms: 300, tag: "pronoundb" });
      }
    }

    return h.map(h.get(this.pronoundb, person), (arg17) => {
      let codes = arg17[1];
      return h.clone(codes);
    });
  }
  $pump() {
    if (this.pump_waiting || h.len(this.reading) >= IN_FLIGHT) {
      return;
    }

    let now = this.clock;
    if (window_full(this.read_times, now)) {
      if (!this.capped_logged) {
        this.capped_logged = true;
        h.log_warn(`Discord pronouns: ${READS_PER_WINDOW} profile reads in 10 minutes; the rest wait`);
      }

      let wait = Math.max(
        h.map(h.front(this.read_times), (at) => h.saturating_sub(at + READ_WINDOW_MS, now)) ?? 0,
        PACE_MS,
      );
      this.pump_waiting = true;
      hostLib.post("timers.after", { interval_ms: wait, tag: "pump" });
      return;
    }

    this.capped_logged = false;
    let value18 = h.pop_front(this.queue);
    if (!(value18 != null)) {
      return;
    }
    let server = value18[0];
    let person = value18[1];
    h.push_back(this.read_times, now);
    h.insert(this.reading, [h.clone(server), h.clone(person)]);
    this.pump_waiting = true;
    hostLib.post("timers.after", { interval_ms: PACE_MS, tag: "pump" });
    let payload19;
    if (h.is_empty(server)) {
      payload19 = { person: person };
    } else {
      payload19 = { person: person, server: server };
    }

    this.$ask("people.profile", payload19, `profile:${server}:${person}`);
  }
  $send_pronoundb() {
    if (!h.is_empty(this.pdb_batch)) {
      return;
    }

    let batch = h.collect(h.range(0, BATCH).map_while((arg20) => h.pop_front(this.pdb_queue)));
    if (h.is_empty(batch)) {
      this.pdb_waiting = false;
      return;
    }

    let request = h
      .http_HttpRequest_get(`https://pronoundb.org/api/v2/lookup?platform=discord&ids=${batch.join(",")}`)
      .$with_header("Accept", "application/json")
      .$with_header("X-PronounDB-Source", "Yapfast-Ports/1.0 (UserMessagesPronouns)");
    this.pdb_batch = batch;
    this.$ask("http.fetch", request ?? null, "pronoundb");
  }
  $trim() {
    if (h.len(this.discord) > MOST_KEPT) {
      this.discord = h.clear(this.discord);
      this.asked = h.clear(this.asked);
    }

    if (h.len(this.pronoundb) > MOST_KEPT) {
      this.pronoundb = h.clear(this.pronoundb);
      this.pdb_asked = h.clear(this.pdb_asked);
    }
  }
  $reply(tag, answer) {
    {
      let rest = h.strip_prefix(tag, "profile:");
      if (rest != null) {
        let value22 = h.split_once(rest, ":");
        if (!(value22 != null)) {
          return;
        }
        let server = value22[0];
        let person = value22[1];
        let key = [server, person];
        h.remove(this.reading, key);
        let pronouns23;
        {
          const value24 = answer;
          if (h.has(value24, "ok")) {
            let profile = value24.ok;
            pronouns23 = h.filter(
              h.map(h.as_str(profile?.["pronouns"]), h.to_owned),
              (text) => !h.is_empty(text.trim()),
            );
          } else {
            pronouns23 = undefined;
          }
        }
        {
          let value25;
          let seen;
          if (
            ((value25 = this.host.ask("people.get", { person: person }, "person")),
            value25 != null && h.has(value25, "ok")) &&
            ((seen = value25.ok), true) &&
            h.equal(h.as_bool(seen?.["bot"]), true)
          ) {
            h.insert(this.bots, person);
          }
        }
        let changed = !h.equal(
          h.map(h.get(this.discord, key), (arg26) => {
            let kept = arg26[1];
            return kept;
          }),
          pronouns23,
        );
        let now = this.$tick_clock();
        h.insert(this.discord, key, [now, pronouns23]);
        this.$trim();
        if (changed) {
          indexLib.redecorate();
        }

        return;
      }
    }
    if (h.equal(tag, "pronoundb")) {
      let batch = h.take(this.pdb_batch, (next) => (this.pdb_batch = next));
      let read27;
      {
        const value28 = hostLib.body_text(answer);
        if (!h.failed(value28) && value28[0] === 200) {
          let body = value28[1];
          read27 = read_pronoundb(body, batch);
        } else if (!h.failed(value28)) {
          let status = value28[0];

          h.log_warn(`PronounDB answered ${status}`);
          read27 = h.collect(h.map(h.iter(batch), (id) => [h.clone(id), []]));
        } else if (h.failed(value28)) {
          let why = value28.failure;

          h.log_warn(`PronounDB: ${why}`);
          read27 = h.collect(h.map(h.iter(batch), (id) => [h.clone(id), []]));
        }
      }
      let now = this.$tick_clock();
      let any = false;
      for (const item29 of h.items(read27)) {
        let id = item29[0];
        let codes = item29[1];
        any |= !h.is_empty(codes);
        if (h.remove(this.cards, id) && !h.is_empty(codes)) {
          indexLib.refresh_identity(id);
        }

        h.insert(this.pronoundb, id, [now, codes]);
      }
      this.$trim();
      if (any) {
        indexLib.redecorate();
      }

      if (h.is_empty(this.pdb_queue)) {
        this.pdb_waiting = false;
      } else {
        hostLib.post("timers.after", { interval_ms: 2000, tag: "pronoundb" });
      }
    }
  }
  $shown(server, person) {
    try {
      let source = this.host.string("source");
      let format = this.host.string("format");
      let discord30;
      if (Pronouns.uses_discord(source)) {
        discord30 = this.$discord_for(server, person);
      } else {
        discord30 = undefined;
      }

      let pronoundb31;
      if (Pronouns.uses_pronoundb(source)) {
        pronoundb31 = this.$pronoundb_for(person);
      } else {
        pronoundb31 = undefined;
      }

      let pdb_words = h.and_then(pronoundb31, (codes) => pronoundb_words(codes, format));
      let value33 = h.requireValue(
        choose(
          source,
          discord30,
          h.map(pdb_words, (arg32) => {
            let short = arg32[0];
            return h.as_str(short);
          }),
        ),
      );
      let text = value33[0];
      let from_pdb = value33[1];
      if (from_pdb) {
        let sentence =
          h.map(pdb_words, (arg34) => {
            let sentence = arg34[1];
            return h.clone(sentence);
          }) ?? "";
        return [text, `Pronouns · PronounDB: ${sentence}`];
      } else {
        return [formatted(text, format), "Pronouns"];
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $decorate(request) {
    try {
      if (!this.host.boolean("messages") || (request.own && !this.host.boolean("self"))) {
        return undefined;
      }

      let person = bare(request.author);
      if (h.contains(this.bots, person)) {
        return undefined;
      }

      let server35;
      {
        const value36 = textLib.room_parts(request.room);
        if (
          value36 != null &&
          (() => {
            let server = value36[0];
            return !h.equal(server, "@me");
          })()
        ) {
          let server = value36[0];
          server35 = bare(server);
        } else {
          server35 = "";
        }
      }
      let value37 = h.requireValue(this.$shown(server35, person));
      let text = value37[0];
      let tooltip = value37[1];
      return indexLib.Decoration.author([
        indexLib.AuthorBadge.new_(text, this.host.string("tone")).$tip(tooltip),
      ]).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $identity(request) {
    try {
      let source = this.host.string("source");
      if (
        !this.host.boolean("profile") ||
        !Pronouns.uses_pronoundb(source) ||
        (request.own && !this.host.boolean("self"))
      ) {
        return undefined;
      }

      let person = bare(request.person);
      let codes38;
      {
        const value39 = this.$pronoundb_for(person);
        if (value39 != null) {
          let codes = value39;
          codes38 = codes;
        } else if (value39 == null) {
          h.insert(this.cards, person);
          return undefined;
        }
      }
      let format = this.host.string("format");
      let value40 = h.requireValue(pronoundb_words(codes38, format));
      let short = value40[0];
      if (h.equal(source, "prefer_discord")) {
        let server = h.map(request.server, bare) ?? "";
        if (
          h.is_some_and(h.get(this.discord, [server, person]), (arg41) => {
            let kept = arg41[1];
            return kept != null;
          })
        ) {
          return undefined;
        }
      }

      return { pronouns: short };
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    page();
    this.$tick_clock();
    hostLib.post("timers.every", { interval_ms: 60_000, tag: "clock" });
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.redecorate();
      if (
        h
          .iter(answers.settings)
          .any(
            (key) =>
              h.equal(key, "source") ||
              h.equal(key, "format") ||
              h.equal(key, "profile") ||
              h.equal(key, "self"),
          )
      ) {
        indexLib.refresh_identity(undefined);
      }
    }

    for (const item42 of h.items(answers.replies)) {
      let tag = item42[0];
      let answer = item42[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    {
      const value43 = tag;
      if (value43 === "pronoundb") {
        this.$send_pronoundb();
      } else if (value43 === "pump") {
        this.pump_waiting = false;
        this.$tick_clock();
        this.$pump();
      } else if (value43 === "clock") {
        this.$tick_clock();
      } else {
      }
    }
    return undefined;
  }
}
const plugin = new Pronouns();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  identity(request) {
    return plugin.$identity(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
