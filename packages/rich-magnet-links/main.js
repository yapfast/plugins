import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export const HELD = 400;
export const BUDGET = 60;
export function plural(count, word) {
  if (h.equal(count, 1)) {
    return `1 ${word}`;
  } else {
    return `${count} ${word}s`;
  }
}
export function human_size(bytes) {
  const UNITS = ["KB", "MB", "GB", "TB", "PB"];
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }

  let value = bytes / 1024.0;
  let unit = 0;
  while (value >= 1024.0 && unit < h.len(UNITS) - 1) {
    value /= 1024.0;
    unit += 1;
  }

  if (value >= 100.0) {
    return `${h.format(value, ".0")} ${UNITS[unit]}`;
  } else {
    return `${h.format(value, ".1")} ${UNITS[unit]}`;
  }
}
export function decode(text, plus) {
  let bytes = h.as_bytes(text);
  let out = [];
  let at = 0;
  while (at < h.len(bytes)) {
    let byte = bytes[at];
    {
      let value1;
      let value;
      if (
        h.equal(byte, "%".charCodeAt(0)) &&
        at + 2 < h.len(bytes) &&
        ((value1 = h.and_then(h.ok(h.from_utf8(bytes.slice(at + 1, at + 3))), (hex) =>
          h.ok(h.from_str_radix(hex, 16)),
        )),
        value1 != null) &&
        ((value = value1), true)
      ) {
        out = h.append(out, value);
        at += 3;
        continue;
      }
    }
    out = h.append(
      out,
      (() => {
        if (plus && h.equal(byte, "+".charCodeAt(0))) {
          return " ".charCodeAt(0);
        } else {
          return byte;
        }
      })(),
    );
    at += 1;
  }

  return h.from_utf8_lossy(out);
}
export function clean(text) {
  let kept = h.joinText(
    h.filter(
      h.map(h.chars(text), (c) => {
        if (h.is_control(c)) {
          return " ";
        } else {
          return c;
        }
      }),
      (c) =>
        !(() => {
          const value2 = c;
          if (
            (value2 >= "\u{200b}" && value2 <= "\u{200f}") ||
            (value2 >= "\u{202a}" && value2 <= "\u{202e}") ||
            (value2 >= "\u{2066}" && value2 <= "\u{2069}") ||
            value2 === "\u{feff}"
          ) {
            return true;
          } else {
            return false;
          }
        })(),
    ),
  );
  return h.collect(h.split_whitespace(kept)).join(" ");
}
export function parse(link) {
  let magnet = Object.assign(new Magnet(), { link: link });
  let query = h.map_or(h.split_once(link, "?"), "", (arg3) => {
    let query = arg3[1];
    return query;
  });
  for (const item4 of h.items(h.split(query, "&"))) {
    let pair = item4;
    let value5 = h.split_once(pair, "=") ?? [pair, ""];
    let key = value5[0];
    let value = value5[1];
    let value6 = decode(value, true);
    let key7 = (h.split(key, ".").next() ?? key).toLowerCase();
    {
      const value8 = h.as_str(key7);
      if (value8 === "dn" && (() => magnet.name == null)()) {
        let name = clean(value6);
        if (!h.is_empty(name)) {
          magnet.name = name;
        }
      } else if (value8 === "xl") {
        magnet.size = h.ok(h.parse(value6.trim())) ?? magnet.size;
      } else if (value8 === "xt" && (() => magnet.hash == null)()) {
        let lower = value6.toLowerCase();
        let hash = h.map_or(
          h.find(h.iter(["urn:btih:", "urn:btmh:", "urn:sha1:", "urn:md5:"]), (prefix) =>
            h.starts_with(lower, prefix),
          ),
          h.as_str(value6),
          (prefix) => value6.slice(h.len(prefix), undefined),
        );
        let hash9 = clean(hash);
        if (!h.is_empty(hash9)) {
          magnet.hash = hash9;
        }
      } else if (value8 === "tr") {
        let tracker = clean(value6);
        if (!h.is_empty(tracker) && !h.contains(magnet.trackers, tracker)) {
          magnet.trackers = h.append(magnet.trackers, tracker);
        }
      } else if (value8 === "ws") {
        let seed = clean(value6);
        if (!h.is_empty(seed) && !h.contains(magnet.seeds, seed)) {
          magnet.seeds = h.append(magnet.seeds, seed);
        }
      } else {
      }
    }
  }
  return magnet;
}
export function magnets(body) {
  let lower = body.toLowerCase();
  let found = [];
  for (const item10 of h.items(h.match_indices(lower, "magnet:?"))) {
    let start = item10[0];
    if (h.is_some_and(h.next_back(h.chars(body.slice(0, start))), h.is_alphanumeric)) {
      continue;
    }

    let rest = body.slice(start, undefined);
    let length =
      h.find(
        rest,
        (c) =>
          h.is_whitespace(c) ||
          h.is_control(c) ||
          (() => {
            const value11 = c;
            if (value11 === "<" || value11 === ">" || value11 === '"' || value11 === "`") {
              return true;
            } else {
              return false;
            }
          })(),
      ) ?? h.len(rest);
    let link = rest.slice(0, length);
    {
      let value12;
      let last;
      while (((value12 = h.next_back(h.chars(link))), value12 != null) && ((last = value12), true)) {
        let unbalanced = (open, close) =>
          h.equal(last, close) && h.matches(link, open).count() < h.matches(link, close).count();
        if (
          (() => {
            const value13 = last;
            if (
              value13 === "." ||
              value13 === "," ||
              value13 === ";" ||
              value13 === "!" ||
              value13 === "?" ||
              value13 === "'" ||
              value13 === "*" ||
              value13 === "~" ||
              value13 === "|"
            ) {
              return true;
            } else {
              return false;
            }
          })() ||
          unbalanced("(", ")") ||
          unbalanced("[", "]")
        ) {
          link = link.slice(0, h.len(link) - h.len_utf8(last));
        } else {
          break;
        }
      }
    }
    if (h.len(link) > h.len("magnet:?") && !h.any(h.iter(found), (known) => h.equal(known, link))) {
      found = h.append(found, link);
    }
  }
  return found;
}
export function in_code(body, link) {
  return h.any(h.match_indices(body, link), (arg14) => {
    let at = arg14[0];
    return h.equal(h.matches(body.slice(0, at), "`").count() % 2, 1);
  });
}
export function escape(text) {
  let out = "";
  for (const item15 of h.items(h.chars(text))) {
    let c = item15;
    if (
      (() => {
        const value16 = c;
        if (
          value16 === "\\" ||
          value16 === "*" ||
          value16 === "_" ||
          value16 === "~" ||
          value16 === "`" ||
          value16 === "|" ||
          value16 === "[" ||
          value16 === "]" ||
          value16 === "<" ||
          value16 === ">" ||
          value16 === "#"
        ) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      out = h.append(out, "\\");
    }

    out = h.append(out, c);
  }
  return out;
}
export class Magnet {
  link = "";
  name = undefined;
  size = undefined;
  hash = undefined;
  trackers = [];
  seeds = [];
  $title() {
    return h.otherwise(h.clone(this.name), () => "Unnamed torrent");
  }
  $summary() {
    let parts = [this.$title()];
    {
      let value17;
      let size;
      if (((value17 = this.size), value17 != null) && ((size = value17), true)) {
        parts = h.append(parts, human_size(size));
      }
    }
    if (!h.is_empty(this.trackers)) {
      parts = h.append(parts, plural(h.len(this.trackers), "tracker"));
    }

    return parts.join(" · ");
  }
  $mark_words() {
    let chars = h.collect(h.chars(this.link));
    return h.collect(h.map(h.chunks(chars, 200), (piece) => h.joinText(h.iter(piece))));
  }
}
export class Magnets {
  host = new hostLib.Host();
  links = Object.create(null);
  order = [];
  $remember(message, links) {
    if (h.insert(this.links, message, links) == null) {
      h.push_back(this.order, message);
      while (h.len(this.order) > HELD) {
        let old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.links, old);
        }
      }
    }
  }
  $card(found, replaced) {
    let hash = this.host.boolean("hash");
    let trackers = this.host.boolean("trackers");
    let open = this.host.boolean("open");
    let copy = this.host.boolean("copy");
    let rows = [];
    let used = 0;
    for (const item19 of h.items(h.enumerate(h.iter(found)))) {
      let index = item19[0];
      let magnet = item19[1];
      let part = [];
      let cost = 0;
      if (index > 0) {
        part = h.append(part, uiLib.row([uiLib.divider()]));
        cost += 2;
      }

      if (!replaced[index]) {
        part = h.append(
          part,
          uiLib.row([uiLib.tip(uiLib.heading(escape(magnet.$title())), magnet.$title())]),
        );
        cost += 2;
      }

      let facts = [];
      {
        let value20;
        let size;
        if (((value20 = magnet.size), value20 != null) && ((size = value20), true)) {
          facts = h.append(facts, human_size(size));
        }
      }
      if (!trackers || h.is_empty(magnet.trackers)) {
        facts = h.append(facts, plural(h.len(magnet.trackers), "tracker"));
      }

      if (!h.is_empty(magnet.seeds)) {
        facts = h.append(facts, plural(h.len(magnet.seeds), "web seed"));
      }

      if (!h.is_empty(facts)) {
        cost += 2;
        part = h.append(part, uiLib.row([uiLib.muted(facts.join(" · "))]));
      }

      {
        let value21;
        let value;
        if (hash && ((value21 = magnet.hash), value21 != null) && ((value = value21), true)) {
          part = h.append(part, uiLib.row([uiLib.code(value)]));
          cost += 2;
        }
      }
      let buttons = [];
      if (open) {
        buttons = h.append(buttons, uiLib.small(uiLib.secondary(`open.${index}`, "Open in torrent app")));
      }

      if (copy) {
        buttons = h.append(buttons, uiLib.small(uiLib.secondary(`copy.${index}`, "Copy magnet link")));
      }

      let button_cost22;
      if (h.is_empty(buttons)) {
        button_cost22 = 0;
      } else {
        button_cost22 = 1 + h.len(buttons);
      }

      if (trackers && !h.is_empty(magnet.trackers)) {
        let room = h.saturating_sub(BUDGET, used + cost + button_cost22 + 2);
        if (room > 0) {
          let items = h.collect(
            h.map(h.iter(magnet.trackers).take(room), (t) => `\`${h.replace(t, "`", "'")}\``),
          );
          if (h.len(magnet.trackers) > h.len(items)) {
            items.pop();
            items = h.append(items, `and ${h.len(magnet.trackers) - h.len(items)} more`);
          }

          cost += 2 + h.len(items);
          part = h.append(part, uiLib.row([uiLib.list(items, false)]));
        }
      }

      if (!h.is_empty(buttons)) {
        part = h.append(part, uiLib.end_buttons(buttons));
        cost += button_cost22;
      }

      if (used + cost > BUDGET) {
        break;
      }

      if (h.len(part) <= Number(index > 0)) {
        continue;
      }

      used += cost;
      rows = h.extended(rows, part);
    }
    return !h.is_empty(rows) ? (() => uiLib.tree(rows))() : undefined;
  }
  $decorate(request) {
    if (request.own && !this.host.boolean("own")) {
      return undefined;
    }

    if (!h.contains(request.body.toLowerCase(), "magnet:?")) {
      return undefined;
    }

    let most = h.integer(h.clamp(hostLib.integer(this.host, "most"), 1, 8));
    let found = h.collect(h.map(h.iter(magnets(request.body)).take(most), (link) => parse(link)));
    if (h.is_empty(found)) {
      return undefined;
    }

    let swap = this.host.boolean("replace");
    let swaps = [];
    let replaced = Array.from({ length: h.len(found) }, () => false);
    for (const item23 of h.items(h.enumerate(h.iter(found)))) {
      let index = item23[0];
      let magnet = item23[1];
      if (
        !swap ||
        h.chars(magnet.link).count() > indexLib.TextSwap.FROM_CHARS ||
        in_code(request.body, magnet.link)
      ) {
        continue;
      }

      let to = `**${escape(magnet.$title())}**`;
      let bracketed = `<${magnet.link}>`;
      if (h.len(swaps) + 2 > indexLib.TextSwap.MAX) {
        break;
      }

      if (h.contains(request.body, bracketed)) {
        swaps = h.append(swaps, indexLib.TextSwap.new_(bracketed, h.as_str(to)));
      }

      swaps = h.append(swaps, indexLib.TextSwap.new_(h.as_str(magnet.link), to));
      replaced[index] = true;
    }
    let answer = Object.assign(new indexLib.Decoration(), {
      tooltips: h.collect(
        h.map(
          h.filter(h.zip(h.iter(found), replaced), (arg25) => {
            let done = arg25[1];
            return !done;
          }),
          (arg24) => {
            let m = arg24[0];
            return indexLib.Tooltip.link(h.as_str(m.link), m.$summary());
          },
        ),
      ),
      replace: swaps,
    });
    let show = this.host.string("show");
    if (this.host.boolean("highlight")) {
      answer.marks = h.collect(
        h.flat_map(
          h.map(
            h.filter(h.zip(h.iter(found), replaced), (arg27) => {
              let done = arg27[1];
              return !done;
            }),
            (arg26) => {
              let m = arg26[0];
              return m;
            },
          ),
          (m) =>
            h.map(h.iter(m.$mark_words()), (words) =>
              indexLib.Mark.new_(words, "highlight").$tip(m.$summary()),
            ),
        ),
      );
    }

    if (this.host.boolean("highlight") || h.equal(show, "mark")) {
      for (const item29 of h.items(
        h.filter(h.zip(h.iter(found), replaced), (arg28) => {
          let done = arg28[1];
          return done;
        }),
      )) {
        let magnet = item29[0];
        let name = h.joinText(h.chars(magnet.$title()).take(200));
        answer.marks = h.append(answer.marks, indexLib.Mark.new_(name, "highlight").$tip(magnet.$summary()));
      }
    }

    {
      const value30 = h.as_str(show);
      if (value30 === "line") {
        let line = h.collect(h.map(h.iter(found), (m) => m.$summary())).join("  |  ");
        answer.annotation = indexLib.Decoration.annotation(line, "accent").annotation;
      } else if (value30 === "mark") {
      } else {
        answer.tree = this.$card(found, replaced);
        this.$remember(request.message, h.collect(h.map(h.iter(found), (m) => h.clone(m.link))));
      }
    }
    return answer.$into_answer();
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("How links show", [form(["show", "replace", "highlight", "most", "own"])]);
    if (h.equal(this.host.string("show"), "card")) {
      rows = h.extended(rows, uiLib.group("The card", [form(["hash", "trackers", "open", "copy"])]));
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.redecorate();
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value31 = input;
    if (!(value31?.kind === "widget")) {
      return;
    }
    let slot = value31.slot;
    let id = value31.id;
    let subject = value31.subject;
    if (!h.equal(slot, "message")) {
      return;
    }

    let value32 = h.split_once(id, ".");
    if (!(value32 != null)) {
      return;
    }
    let what = value32[0];
    let index = value32[1];
    let value33 = h.parse(index);
    if (!!h.failed(value33)) {
      return;
    }
    let index34 = value33;
    let message = h.strip_prefix(subject, "e:") ?? subject;
    let value35 = h.clone(
      h.and_then(
        h.otherwise(h.get(this.links, message), () => h.get(this.links, subject)),
        (links) => h.get(links, index34),
      ),
    );
    if (!(value35 != null)) {
      return;
    }
    let link = value35;
    {
      const value36 = what;
      if (value36 === "open") {
        hostLib.post("open.url", { url: link });
      } else if (value36 === "copy") {
        hostLib.post("clipboard.write", { text: link });
        uiLib.toast("Copied the magnet link");
      } else {
      }
    }
  }
}
const plugin = new Magnets();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
