import { register, post, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  any as some,
  as_bytes as asBytes,
  as_str as asString,
  chunks,
  clamp,
  find as findItem,
  format,
  from_str_radix as fromStrRadix,
  from_utf8 as fromUtf8,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  hydrate,
  insert,
  is_alphanumeric as isAlphanumeric,
  is_control as isControl,
  is_some_and as matchesValue,
  is_whitespace as isWhitespace,
  len_utf8 as lenUtf8,
  map_or as mapOr,
  match_indices as matchIndices,
  matches,
  ok as success,
  parse as parseInteger,
  pop_front as popFront,
  push_back as pushBack,
  remove,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, TextSwap, Tooltip, redecorate } from "../../kit/index";
import * as ui from "../../kit/ui";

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
  if (value >= 100.0) return `${format(value, ".0")} ${UNITS[unit]}`;
  return `${format(value, ".1")} ${UNITS[unit]}`;
}

/** `%XX` decoded, and `+` as a space when `plus` says so; bytes that aren't UTF-8 become U+FFFD rather than failing. */
export function decode(text: string, plus: boolean) {
  const bytes = asBytes(text);
  const out = [];
  let at = 0;
  while (at < bytes.length) {
    const byte = bytes[at];
    const hex =
      byte === 37 && at + 2 < bytes.length ? success(fromUtf8(bytes.slice(at + 1, at + 3))) : undefined;
    const value = typeof hex === "string" ? fromStrRadix(hex, 16) : undefined;
    if (value != null) {
      out.push(value);
      at += 3;
      continue;
    }
    out.push(plus && byte === "+".charCodeAt(0) ? " ".charCodeAt(0) : byte);
    at += 1;
  }
  return fromUtf8Lossy(out);
}

/** Strips what a name shouldn't carry into a line: control and direction characters, and runs of space. */
export function clean(text: string) {
  const kept = [...text]
    .map((c) => {
      if (isControl(c)) return " ";
      return c;
    })
    .filter(
      (c) =>
        !!!(
          (c >= "\u{200b}" && c <= "\u{200f}") ||
          (c >= "\u{202a}" && c <= "\u{202e}") ||
          (c >= "\u{2066}" && c <= "\u{2069}") ||
          c === "\u{feff}"
        ),
    )
    .join("");
  return kept.trim().replace(/\s+/g, " ");
}

/** Reads one magnet link. */
export function parse(link: string) {
  const magnet = Object.assign(new Magnet(), {
    link,
  });
  const query = mapOr(splitOnce(link, "?"), "", (item) => item[1]);
  for (const pair of query.split("&")) {
    const entry = splitOnce(pair, "=") ?? [pair, ""];
    const [key, value] = entry;
    const decodeValue = decode(value, true) ?? value;
    const nextKey = (key.split(".")[0] ?? key).toLowerCase();
    const field = asString(nextKey);
    if (field === "dn" && magnet.name == null) {
      const name = clean(decodeValue);
      if (name.length !== 0) {
        magnet.name = name;
      }
    } else if (field === "xl") {
      magnet.size = parseInteger(decodeValue.trim()) ?? magnet.size;
    } else if (field === "xt" && magnet.hash == null) {
      const lower = decodeValue.toLowerCase();
      const hash = mapOr(
        ["urn:btih:", "urn:btmh:", "urn:sha1:", "urn:md5:"].find((prefix) => lower.startsWith(prefix)),
        decodeValue,
        (prefix) => decodeValue.slice(prefix.length),
      );
      const nextHash = clean(hash);
      if (nextHash.length !== 0) {
        magnet.hash = nextHash;
      }
    } else if (field === "tr") {
      const tracker = clean(decodeValue);
      if (tracker.length !== 0 && !magnet.trackers.includes(tracker)) {
        magnet.trackers.push(tracker);
      }
    } else if (field === "ws") {
      const seed = clean(decodeValue);
      if (seed.length !== 0 && !magnet.seeds.includes(seed)) {
        magnet.seeds.push(seed);
      }
    }
  }
  return magnet;
}

/** Every magnet link a message's text holds, in order, once each. */
export function magnets(body: string) {
  const lower = body.toLowerCase();
  const found: string[] = [];
  for (const item of matchIndices(lower, "magnet:?")) {
    const start = item[0];
    if (matchesValue([...body.slice(0, start)].at(-1), isAlphanumeric)) continue;
    const rest = body.slice(start);
    const length =
      findItem(
        rest,
        (c) => isWhitespace(c) || isControl(c) || !!(c === "<" || c === ">" || c === '"' || c === "`"),
      ) ?? rest.length;
    let link = rest.slice(0, length);
    while (link.length) {
      const last = link[link.length - 1];
      const unbalanced = (open: string, close: string) =>
        last === close && matches(link, open).count() < matches(link, close).count();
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
        link = link.slice(0, link.length - lenUtf8(last));
      } else {
        break;
      }
    }
    if (link.length > "magnet:?".length && !found.some((known) => known === link)) {
      found.push(link);
    }
  }
  return found;
}

/** Whether the link also stands between backticks (an odd number of them before it), where a swap would show its asterisks. */
export function inCode(body: string, link: string) {
  return some(matchIndices(body, link), (item) => {
    const at = item[0];
    return matches(body.slice(0, at), "`").count() % 2 === 1;
  });
}

/** Escapes what Markdown would read as formatting, for a name in a text cell. */
export function escape(text: string) {
  let out = "";
  for (const c of [...text]) {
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
    return this.name ?? "Unnamed torrent";
  }

  /** One line about it: the name, the size, the trackers. */
  summary() {
    const parts = [this.withTitle()];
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
    const chars = [...this.link];
    return Array.from(chunks(chars, 200), (piece) => piece.join(""));
  }
}
const host = new Host();

/** Each decorated message's links, for its buttons. */
const currentLinks: Record<string, string[]> = Object.create(null);
const order: string[] = [];

function remember(message: string, links: string[]) {
  if (insert(currentLinks, message, links) == null) {
    pushBack(order, message);
    while (order.length > HELD) {
      const old = popFront(order);
      if (old != null) {
        remove(currentLinks, old);
      }
    }
  }
}

function card(found: Magnet[], replaced: boolean[]) {
  const hash = host.boolean("hash");
  const trackers = host.boolean("trackers");
  const open = host.boolean("open");
  const copy = host.boolean("copy");
  const rows = [];
  let used = 0;
  for (const [index, magnet] of found.entries()) {
    const part = [];
    let cost = 0;
    if (index > 0) {
      part.push(ui.row([ui.divider()]));
      cost += 2;
    }
    if (!replaced[index]) {
      part.push(ui.row([ui.tip(ui.heading(escape(magnet.withTitle())), magnet.withTitle())]));
      cost += 2;
    }
    const facts = [];
    const nextSize = magnet.size;
    if (nextSize != null) {
      facts.push(humanSize(nextSize));
    }
    if (!trackers || !magnet.trackers?.length) {
      facts.push(plural(magnet.trackers.length, "tracker"));
    }
    if (!!magnet.seeds?.length) {
      facts.push(plural(magnet.seeds.length, "web seed"));
    }
    if (facts.length !== 0) {
      cost += 2;
      part.push(ui.row([ui.muted(facts.join(" · "))]));
    }
    if (hash && magnet.hash != null) {
      part.push(ui.row([ui.code(magnet.hash)]));
      cost += 2;
    }
    const buttons = [];
    if (open) {
      buttons.push(ui.small(ui.secondary(`open.${index}`, "Open in torrent app")));
    }
    if (copy) {
      buttons.push(ui.small(ui.secondary(`copy.${index}`, "Copy magnet link")));
    }
    const buttonCost = buttons.length === 0 ? 0 : 1 + buttons.length;
    if (trackers && !!magnet.trackers?.length) {
      const room = Math.max(0, BUDGET - (used + cost + buttonCost + 2));
      if (room > 0) {
        const items = magnet.trackers.slice(0, room).map((t) => `\`${t.replaceAll("`", "'")}\``);
        if (magnet.trackers.length > items.length) {
          items.pop();
          items.push(`and ${magnet.trackers.length - items.length} more`);
        }
        cost += 2 + items.length;
        part.push(ui.row([ui.list(items, false)]));
      }
    }
    if (buttons.length !== 0) {
      part.push(ui.end_buttons(buttons));
      cost += buttonCost;
    }
    if (used + cost > BUDGET) break;
    if (part.length <= Number(index > 0)) continue;
    used += cost;
    rows.push(...part);
  }
  return !!rows?.length ? ui.tree(rows) : undefined;
}

function decorate(request: DecorateRequest) {
  if (request.own && !host.boolean("own")) return;
  if (!request.body.toLowerCase().includes("magnet:?")) return;
  const most = Math.trunc(clamp(integerSetting(host, "most"), 1, 8));
  const found = magnets(request.body)
    .slice(0, most)
    .map((link) => parse(link));
  if (found.length === 0) return;
  const swap = host.boolean("replace");
  const swaps = [];
  const replaced = Array.from(
    {
      length: found.length,
    },
    () => false,
  );
  for (const [index, magnet] of found.entries()) {
    if (!swap || [...magnet.link].length > TextSwap.FROM_CHARS || inCode(request.body, magnet.link)) continue;
    const to = `**${escape(magnet.withTitle())}**`;
    const bracketed = `<${magnet.link}>`;
    if (swaps.length + 2 > TextSwap.MAX) break;
    if (request.body.includes(bracketed)) {
      swaps.push(TextSwap.create(bracketed, to));
    }
    swaps.push(TextSwap.create(asString(magnet.link), to));
    replaced[index] = true;
  }
  const unchanged = found.filter((_, i) => !replaced[i]);
  const answer = Object.assign(new Decoration(), {
    tooltips: unchanged.map((m) => Tooltip.link(m.link, m.summary())),
    replace: swaps,
  });
  const show = host.string("show");
  if (host.boolean("highlight")) {
    answer.marks = unchanged.flatMap((m) =>
      m.markWords().map((words) => Mark.create(words, "highlight").tip(m.summary())),
    );
  }
  if (host.boolean("highlight") || show === "mark") {
    for (const [index, magnet] of found.entries()) {
      if (!replaced[index]) continue;
      const name = [...magnet.withTitle()].slice(0, 200).join("");
      answer.marks.push(Mark.create(name, "highlight").tip(magnet.summary()));
    }
  }
  if (show === "line") {
    const line = found.map((m) => m.summary()).join("  |  ");
    answer.annotation = Decoration.annotation(line, "accent").annotation;
  } else if (show !== "mark") {
    answer.tree = card(found, replaced);
    remember(
      request.message,
      found.map((m) => m.link),
    );
  }
  return answer.intoAnswer();
}

/** The settings page: the manifest's form in groups; the card's own switches only while the card is chosen. */
function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("How links show", [form(["show", "replace", "highlight", "most", "own"])]);
  if (host.string("show") === "card") {
    rows.push(...ui.group("The card", [form(["hash", "trackers", "open", "copy"])]));
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  page();
}

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    redecorate();
    page();
  }
}

function handleInput(input: Input): undefined {
  if (input.kind !== "widget") return;
  const slot = input.slot;
  const id = input.id;
  const subject = input.subject;
  if (slot !== "message") return;
  const parts = splitOnce(id, ".");
  if (parts == null) return;
  const [what, index] = parts;
  const parsed = parseInteger(index);
  if (parsed == null) return;
  const message = stripPrefix(subject, "e:") ?? subject;
  const saved = andThen(getField(currentLinks, message) ?? getField(currentLinks, subject), (links) =>
    getField(links, parsed),
  );
  if (saved == null) return;
  const link = saved;
  if (what === "open") {
    post("open.url", {
      url: link,
    });
  } else if (what === "copy") {
    post("clipboard.write", {
      text: link,
    });
    ui.toast("Copied the magnet link");
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
