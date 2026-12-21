import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, TextSwap, Tooltip, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";

export const HELD = 400;
export const BUDGET = 60;

export function plural(count: number, word: string) {
  if (count === 1) return `1 ${word}`;
  return `${count} ${word}s`;
}

/** Bytes as a person reads them: `1.4 GB`. */
export function humanSize(bytes: number) {
  const UNITS = ["KB", "MB", "GB", "TB", "PB"];
  if (bytes < 1024) return `${bytes} bytes`;
  let value = bytes / 1024.0;
  let unit = 0;
  while (value >= 1024.0 && unit < UNITS.length - 1) {
    value /= 1024.0;
    unit += 1;
  }
  if (value >= 100.0) return `${h.format(value, ".0")} ${UNITS[unit]}`;
  return `${h.format(value, ".1")} ${UNITS[unit]}`;
}

/** `%XX` decoded, and `+` as a space when `plus` says so; bytes that aren't UTF-8 become U+FFFD rather than failing. */
export function decode(text: string, plus: boolean) {
  const bytes = h.as_bytes(text);
  let out = [];
  let at = 0;
  while (at < bytes.length) {
    const byte = bytes[at];
    let entry;
    let value;
    if (
      byte === "%".charCodeAt(0) &&
      at + 2 < bytes.length &&
      ((entry = h.and_then(h.ok(h.from_utf8(bytes.slice(at + 1, at + 3))), (hex) =>
        h.ok(h.from_str_radix(hex, 16)),
      )),
      entry != null) &&
      ((value = entry), true)
    ) {
      out = h.append(out, value);
      at += 3;
      continue;
    }
    out = h.append(out, plus && byte === "+".charCodeAt(0) ? " ".charCodeAt(0) : byte);
    at += 1;
  }
  return h.from_utf8_lossy(out);
}

/** Strips what a name shouldn't carry into a line: control and direction characters, and runs of space. */
export function clean(text: string) {
  const kept = h.joinText(
    h.filter(
      h.map(h.chars(text), (c) => {
        if (h.is_control(c)) return " ";
        return c;
      }),
      (c) =>
        !!!(
          (c >= "\u{200b}" && c <= "\u{200f}") ||
          (c >= "\u{202a}" && c <= "\u{202e}") ||
          (c >= "\u{2066}" && c <= "\u{2069}") ||
          c === "\u{feff}"
        ),
    ),
  );
  return h.collect(h.split_whitespace(kept)).join(" ");
}

/** Reads one magnet link. */
export function parse(link: string) {
  const magnet = Object.assign(new Magnet(), {
    link,
  });
  const query = h.map_or(h.split_once(link, "?"), "", (item) => item[1]);
  for (const pair of h.items(h.split(query, "&"))) {
    const entry = h.split_once(pair, "=") ?? [pair, ""];
    const [key, value] = entry;
    const decodeResult = decode(value, true) ?? value;
    const nextKey = (h.split(key, ".").next() ?? key).toLowerCase();
    const asStrResult = h.as_str(nextKey);
    if (asStrResult === "dn" && magnet.name == null) {
      const name = clean(decodeResult);
      if (name.length !== 0) {
        magnet.name = name;
      }
    } else if (asStrResult === "xl") {
      magnet.size = h.ok(h.parse(decodeResult.trim())) ?? magnet.size;
    } else if (asStrResult === "xt" && magnet.hash == null) {
      const lower = decodeResult.toLowerCase();
      const hash = h.map_or(
        ["urn:btih:", "urn:btmh:", "urn:sha1:", "urn:md5:"].find((prefix) => h.starts_with(lower, prefix)),
        decodeResult,
        (prefix) => decodeResult.slice(h.len(prefix), undefined),
      );
      const nextHash = clean(hash);
      if (nextHash.length !== 0) {
        magnet.hash = nextHash;
      }
    } else if (asStrResult === "tr") {
      const tracker = clean(decodeResult);
      if (tracker.length !== 0 && !h.contains(magnet.trackers, tracker)) {
        magnet.trackers.push(tracker);
      }
    } else if (asStrResult === "ws") {
      const seed = clean(decodeResult);
      if (seed.length !== 0 && !h.contains(magnet.seeds, seed)) {
        magnet.seeds.push(seed);
      }
    }
  }
  return magnet;
}

/** Every magnet link a message's text holds, in order, once each. */
export function magnets(body: string) {
  const lower = body.toLowerCase();
  let found = [];
  for (const item of h.items(h.match_indices(lower, "magnet:?"))) {
    const start = item[0];
    if (h.is_some_and(h.next_back(h.chars(body.slice(0, start))), h.is_alphanumeric)) continue;
    const rest = body.slice(start);
    const length =
      h.find(
        rest,
        (c) => h.is_whitespace(c) || h.is_control(c) || !!(c === "<" || c === ">" || c === '"' || c === "`"),
      ) ?? rest.length;
    let link = rest.slice(0, length);
    let entry;
    let last: string | undefined;
    while (((entry = h.next_back(h.chars(link))), entry != null) && ((last = entry), true)) {
      const unbalanced = (open: string, close: string) =>
        h.equal(last, close) && h.matches(link, open).count() < h.matches(link, close).count();
      if (
        last === "." ||
        last === "," ||
        last === ";" ||
        last === "!" ||
        last === "?" ||
        last === "'" ||
        last === "*" ||
        last === "~" ||
        last === "|" ||
        unbalanced("(", ")") ||
        unbalanced("[", "]")
      ) {
        link = link.slice(0, link.length - h.len_utf8(last));
      } else {
        break;
      }
    }
    if (link.length > "magnet:?".length && !h.any(h.iter(found), (known) => h.equal(known, link))) {
      found = h.append(found, link);
    }
  }
  return found;
}

/** Whether the link also stands between backticks (an odd number of them before it), where a swap would show its asterisks. */
export function inCode(body: string, link: string) {
  return h.any(h.match_indices(body, link), (item) => {
    const at = item[0];
    return h.matches(body.slice(0, at), "`").count() % 2 === 1;
  });
}

/** Escapes what Markdown would read as formatting, for a name in a text cell. */
export function escape(text: string) {
  let out = "";
  for (const c of h.items(h.chars(text))) {
    if (
      !!(
        c === "\\" ||
        c === "*" ||
        c === "_" ||
        c === "~" ||
        c === "`" ||
        c === "|" ||
        c === "[" ||
        c === "]" ||
        c === "<" ||
        c === ">" ||
        c === "#"
      )
    ) {
      out += "\\";
    }
    out += c;
  }
  return out;
}

export class Magnet {
  /** The link as the message says it. */
  link = "";
  name: string | undefined = undefined;

  /** `xl`, the exact length in bytes. */
  size: number | undefined = undefined;

  /** The hash of `xt`, without its `urn:btih:` or `urn:btmh:`. */
  hash: string | undefined = undefined;
  trackers: string[] = [];
  seeds: string[] = [];

  withTitle() {
    return h.otherwise(h.clone(this.name), () => "Unnamed torrent");
  }

  /** One line about it: the name, the size, the trackers. */
  summary() {
    let parts = [this.withTitle()];
    const nextSize = this.size;
    if (nextSize != null) {
      parts.push(humanSize(nextSize));
    }
    if (this.trackers.length !== 0) {
      parts.push(plural(this.trackers.length, "tracker"));
    }
    return parts.join(" · ");
  }

  /** The link's words for its highlight. */
  markWords() {
    const chars = h.collect(h.chars(this.link));
    return h.collect(h.map(h.chunks(chars, 200), (piece) => h.joinText(h.iter(piece))));
  }
}

export class Magnets {
  host = new Host();

  /** Each decorated message's links, for its buttons. */
  links: Record<string, string[]> = Object.create(null);
  order: string[] = [];

  remember(message: string, links: string[]) {
    if (h.insert(this.links, message, links) == null) {
      h.push_back(this.order, message);
      while (this.order.length > HELD) {
        const old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.links, old);
        }
      }
    }
  }

  card(found: Magnet[], replaced: boolean[]) {
    const hash = this.host.boolean("hash");
    const trackers = this.host.boolean("trackers");
    const open = this.host.boolean("open");
    const copy = this.host.boolean("copy");
    let rows = [];
    let used = 0;
    for (const item of h.items(h.enumerate(h.iter(found)))) {
      const [index, magnet] = item;
      let part = [];
      let cost = 0;
      if (index > 0) {
        part.push(uiLib.row([uiLib.divider()]));
        cost += 2;
      }
      if (!replaced[index]) {
        part.push(uiLib.row([uiLib.tip(uiLib.heading(escape(magnet.withTitle())), magnet.withTitle())]));
        cost += 2;
      }
      let facts = [];
      const nextSize = magnet.size;
      if (nextSize != null) {
        facts.push(humanSize(nextSize));
      }
      if (!trackers || h.is_empty(magnet.trackers)) {
        facts.push(plural(h.len(magnet.trackers), "tracker"));
      }
      if (!h.is_empty(magnet.seeds)) {
        facts.push(plural(h.len(magnet.seeds), "web seed"));
      }
      if (facts.length !== 0) {
        cost += 2;
        part.push(uiLib.row([uiLib.muted(facts.join(" · "))]));
      }
      let entry;
      let value;
      if (hash && ((entry = magnet.hash), entry != null) && ((value = entry), true)) {
        part.push(uiLib.row([uiLib.code(value)]));
        cost += 2;
      }
      let buttons = [];
      if (open) {
        buttons.push(uiLib.small(uiLib.secondary(`open.${index}`, "Open in torrent app")));
      }
      if (copy) {
        buttons.push(uiLib.small(uiLib.secondary(`copy.${index}`, "Copy magnet link")));
      }
      const buttonCost = buttons.length === 0 ? 0 : 1 + buttons.length;
      if (trackers && !h.is_empty(magnet.trackers)) {
        const room = h.saturating_sub(BUDGET, used + cost + buttonCost + 2);
        if (room > 0) {
          let items = h.collect(
            h.map(h.iter(magnet.trackers).take(room), (t) => `\`${h.replace(t, "`", "'")}\``),
          );
          if (h.len(magnet.trackers) > items.length) {
            items.pop();
            items.push(`and ${h.len(magnet.trackers) - items.length} more`);
          }
          cost += 2 + items.length;
          part.push(uiLib.row([uiLib.list(items, false)]));
        }
      }
      if (buttons.length !== 0) {
        part.push(uiLib.end_buttons(buttons));
        cost += buttonCost;
      }
      if (used + cost > BUDGET) break;
      if (part.length <= Number(index > 0)) continue;
      used += cost;
      rows = h.extended(rows, part);
    }
    return !h.is_empty(rows) ? uiLib.tree(rows) : undefined;
  }

  decorate(request: DecorateRequest) {
    if (request.own && !this.host.boolean("own")) return;
    if (!h.contains(request.body.toLowerCase(), "magnet:?")) return;
    const most = Math.trunc(h.clamp(integerSetting(this.host, "most"), 1, 8));
    const found = h.collect(h.map(h.iter(magnets(request.body)).take(most), (link) => parse(link)));
    if (found.length === 0) return;
    const swap = this.host.boolean("replace");
    let swaps = [];
    const replaced = Array.from(
      {
        length: found.length,
      },
      () => false,
    );
    for (const item of h.items(h.enumerate(h.iter(found)))) {
      const [index, magnet] = item;
      if (!swap || h.chars(magnet.link).count() > TextSwap.FROM_CHARS || inCode(request.body, magnet.link))
        continue;
      const to = `**${escape(magnet.withTitle())}**`;
      const bracketed = `<${magnet.link}>`;
      if (swaps.length + 2 > TextSwap.MAX) break;
      if (h.contains(request.body, bracketed)) {
        swaps.push(TextSwap.create(bracketed, to));
      }
      swaps.push(TextSwap.create(h.as_str(magnet.link), to));
      replaced[index] = true;
    }
    const answer = Object.assign(new Decoration(), {
      tooltips: h.collect(
        h.map(
          h.filter(h.zip(h.iter(found), replaced), (item) => {
            const done = item[1];
            return !done;
          }),
          (item) => {
            const m = item[0];
            return Tooltip.link(h.as_str(m.link), m.summary());
          },
        ),
      ),
      replace: swaps,
    });
    const show = this.host.string("show");
    if (this.host.boolean("highlight")) {
      answer.marks = h.collect(
        h.flat_map(
          h.map(
            h.filter(h.zip(h.iter(found), replaced), (item) => {
              const done = item[1];
              return !done;
            }),
            (item) => item[0],
          ),
          (m) => h.map(h.iter(m.markWords()), (words) => Mark.create(words, "highlight").tip(m.summary())),
        ),
      );
    }
    if (this.host.boolean("highlight") || show === "mark") {
      for (const item of h.items(h.filter(h.zip(h.iter(found), replaced), (nextItem) => nextItem[1]))) {
        const magnet = item[0];
        const name = h.joinText(h.chars(magnet.withTitle()).take(200));
        answer.marks.push(Mark.create(name, "highlight").tip(magnet.summary()));
      }
    }
    if (show === "line") {
      const line = found.map((m) => m.summary()).join("  |  ");
      answer.annotation = Decoration.annotation(line, "accent").annotation;
    } else if (show !== "mark") {
      answer.tree = this.card(found, replaced);
      this.remember(
        request.message,
        found.map((m) => h.clone(m.link)),
      );
    }
    return answer.intoAnswer();
  }

  /** The settings page: the manifest's form in groups; the card's own switches only while the card is chosen. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("How links show", [form(["show", "replace", "highlight", "most", "own"])]);
    if (this.host.string("show") === "card") {
      rows = h.extended(rows, uiLib.group("The card", [form(["hash", "trackers", "open", "copy"])]));
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      redecorate();
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const subject = input.subject;
    if (slot !== "message") return;
    const splitOnceResult = h.split_once(id, ".");
    if (splitOnceResult == null) return;
    const [what, index] = splitOnceResult;
    const parseResult = h.parse(index);
    if (parseResult == null) return;
    const message = h.strip_prefix(subject, "e:") ?? subject;
    const cloneResult = h.clone(
      h.and_then(
        h.otherwise(h.get(this.links, message), () => h.get(this.links, subject)),
        (links) => h.get(links, parseResult),
      ),
    );
    if (cloneResult == null) return;
    const link = cloneResult;
    if (what === "open") {
      post("open.url", {
        url: link,
      });
    } else if (what === "copy") {
      post("clipboard.write", {
        text: link,
      });
      uiLib.toast("Copied the magnet link");
    }
  }
}

const plugin = new Magnets();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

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
