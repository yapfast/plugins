import {
  OnceCell,
  Pattern,
  as_bytes as utf8Bytes,
  as_str as asString,
  clone,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  failed,
  filter as filterValue,
  from_str_radix as parseRadix,
  from_utf8 as fromUtf8,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  insert,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_ascii_hexdigit as isAsciiHexdigit,
  is_some_and as matchesValue,
  items,
  iter as sequence,
  json,
  map as mapValue,
  map_or as mapOr,
  object,
  ok as success,
  partition,
  pattern as compilePattern,
  replace as replaceText,
  retain,
  rsplit,
  split as splitText,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  zip,
} from "../../kit/helpers";
import RULES from "./rules.json" with { type: "text" };
export { RULES };

/** Compile a case-insensitive rule, ignoring unsupported patterns. */
export function compile(source: string) {
  return success(new Pattern(source).caseInsensitive(true).build());
}

/** Extract the hostname without credentials, port or the www prefix. */
export function hostOf(base: string) {
  const rest = mapOr(splitOnce(base, "://"), base, (item) => item[1]);
  const authority = splitText(rest, ["/", "?", "#"]).next() ?? "";
  const host = rsplit(authority, "@").next() ?? "";
  const nextHost = (splitText(host, ":").next() ?? "").toLowerCase();
  return stripPrefix(nextHost, "www.") ?? nextHost;
}

/** Whether `site` (a domain the person typed, empty for any) covers `host`: the domain itself or any subdomain of it. */
export function siteCovers(site: string, host: string) {
  const domain = site
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/", 1)[0]
    .replace(/^\*\./, "")
    .replace(/^www\./, "");
  return !domain || host === domain || host.endsWith("." + domain);
}

/** Percent-decoding as a query parameter's name or a redirect target needs. */
export function decode(text: string) {
  const bytes = utf8Bytes(text);
  const out = [];
  let at = 0;
  while (at < bytes.length) {
    const nextAt = bytes[at];
    if (
      nextAt === "%".charCodeAt(0) &&
      at + 2 < bytes.length &&
      isAsciiHexdigit(bytes[at + 1]) &&
      isAsciiHexdigit(bytes[at + 2])
    ) {
      const pair = fromUtf8(bytes.slice(at + 1, at + 3)) ?? "00";
      out.push(parseRadix(pair, 16) ?? "%".charCodeAt(0));
      at += 3;
    } else {
      out.push(nextAt);
      at += 1;
    }
  }
  return fromUtf8Lossy(out);
}

export function paramName(part: string) {
  return mapOr(splitOnce(part, "="), part, (item) => item[0]);
}

/** Mends the two ways a pasted link goes wrong, as LinkCleaner does. */
export function repair(url: string) {
  let out = url;
  const first = out.indexOf("?");
  if (first >= 0 && !out.slice(0, first).includes("#")) {
    const second = out.indexOf("?", first + 1);
    if (second >= 0) out = out.slice(0, second) + "&" + out.slice(second + 1);
  }
  if (!/[?#]/.test(out) && /&.*=/s.test(out)) out = out.replace("&", "?");
  const start = out.indexOf("youtu.be/");
  if (start < 0) return out;
  const after = start + "youtu.be/".length;
  return out.slice(0, after) + out.slice(after).replace(/[?&]/, "?");
}

/** The parts of a message that are code, which are left as written. */
export function pieces(text: string, skipCode: boolean) {
  const parts: [boolean, string][] = [];
  for (let offset = 0; offset < text.length; ) {
    const open = skipCode ? text.indexOf("`", offset) : -1;
    if (open < 0) {
      parts.push([true, text.slice(offset)]);
      break;
    }
    if (open > offset) parts.push([true, text.slice(offset, open)]);
    const marker = text.startsWith("```", open) ? "```" : "`";
    const close = text.indexOf(marker, open + marker.length);
    offset = close < 0 ? text.length : close + marker.length;
    parts.push([false, text.slice(open, offset)]);
  }
  return parts;
}
export const MOST_LINKS = 20;

/** A message with every link in it cleaned; how many links changed, and what was removed. */
export function cleanText(
  cleaner: Cleaner,
  text: string,
  options: Options,
  skipCode: boolean,
): [string, number, string[]] {
  if (!text.includes("http")) return [text, 0, []];
  const pattern = cleaner.links ?? compilePattern("https?://[^\\s<>]+");
  if (failed(pattern)) return [text, 0, []];
  let out = "";
  let changed = 0;
  const removed = [];
  let seen = 0;
  for (const [open, piece] of pieces(text, skipCode)) {
    if (!open) {
      out += piece;
      continue;
    }
    let last = 0;
    for (const found of pattern.findIter(piece)) {
      out += piece.slice(last, found.start());
      seen += 1;
      if (seen > MOST_LINKS) {
        out += asString(found);
        last = found.$end();
        continue;
      }
      const outcome = cleaner.clean(asString(found), options);
      if (outcome.changed(asString(found))) {
        changed += 1;
        removed.push(...outcome.removed);
      }
      out += outcome.url;
      last = found.$end();
    }
    out += piece.slice(last);
  }
  return [out, changed, removed];
}

export type Data = {
  providers: Record<string, Provider>;
};

export type Provider = {
  url_pattern: string;
  rules: string[];
  raw_rules: string[];
  referral_marketing: string[];
  exceptions: string[];
  redirections: string[];
};

export type Param = {
  site: string;
  name: string;
  regex: boolean;
};

export type Options = {
  /** Also remove the referral and affiliate tags ClearURLs lists apart. */ referral: boolean /** Open redirect links (`google.com/url?q=...`) to where they lead. */;
  redirects: boolean /** Mend `?a?b` and `youtu.be/x&t=1` before cleaning, as LinkCleaner does. */;
  repair: boolean;
  skip_sites: string[];
  keep: Param[];
  custom: Param[];
};

export class Outcome {
  url = "";

  /** The names of the parameters taken out, and the redirect that was opened. */
  removed: string[] = [];
  changed(original: string) {
    return this.url !== original;
  }
}

export class Many {
  constructor(
    private patterns: {
      isMatch(text: string): boolean;
    }[],
  ) {}
  static create(sources: string[]) {
    if (sources.length === 0) return new Many([]);
    const joined = sources.map((source) => `(?:${source})`).join("|");
    const one = compile(joined);
    if (one != null) {
      return new Many([one]);
    } else return new Many(sources.map((source) => compile(source)).filter((value) => value != null));
  }
  isMatch(text: string) {
    return this.patterns.some((regex) => regex.isMatch(text));
  }
}

export class Names {
  literals: string[] = [];
  patterns = new Many([]);
  static create(rules: string[], whole: boolean) {
    if (!whole)
      return Object.assign(new Names(), {
        literals: [],
        patterns: Many.create(rules),
      });
    const [plain, patterns] = partition(sequence(rules), (rule: string) =>
      Array.from(rule).every((c) => isAsciiAlphanumeric(c) || c === "_" || c === "-"),
    );
    const anchored = patterns.map((rule) => `^(?:${rule})$`);
    return Object.assign(new Names(), {
      literals: plain.map((rule) => rule.toLowerCase()),
      patterns: Many.create(anchored),
    });
  }
  hits(name: string) {
    return this.literals.includes(name.toLowerCase()) || this.patterns.isMatch(name);
  }
}

export class Built {
  url = new OnceCell();
  exceptions = new OnceCell();
  rules = new OnceCell();
  referral = new OnceCell();
  raw = new OnceCell();
  redirections = new OnceCell();
}

export class Cleaner {
  providers: Provider[] = [];
  built: Built[] = [];

  /** The person's own regular-expression parameters, compiled once. */
  cache: Record<string, ReturnType<typeof compile>> = Object.create(null);
  links?: ReturnType<typeof compilePattern>;

  /** A rule must match the whole name of a parameter (ClearURLs' own way), not anywhere in it as in Vencord. */
  whole = false;
  static defaults() {
    return Cleaner.create('{"providers":{}}', false);
  }
  static create(rules: string, whole: boolean) {
    const data = json(rules);
    if (!object(data?.providers)) return;
    const providersByName: Record<string, Record<string, unknown>> = data.providers;
    for (const p of Object.values(providersByName)) {
      if (!object(p) || typeof p.urlPattern !== "string") return;
      for (const key of ["rawRules", "referralMarketing", "exceptions", "rules", "redirections"]) {
        if (key in p && (!Array.isArray(p[key]) || !p[key].every((x) => typeof x === "string"))) return;
      }
    }
    const providers = Object.values(providersByName).map((p) => ({
      ...p,
      url_pattern: p.urlPattern,
      raw_rules: p.rawRules ?? [],
      referral_marketing: p.referralMarketing ?? [],
      exceptions: p.exceptions ?? [],
      rules: p.rules ?? [],
      redirections: p.redirections ?? [],
    }));
    const built = providers.map((item) => new Built());
    const links = compilePattern("https?://[^\\s<`]+[^<`.,:;\"'>)|\\]\\s]");
    return Object.assign(new Cleaner(), {
      providers,
      built,
      links,
      whole,
    });
  }

  /** Compiles every provider's link pattern, and the rules every link meets (the `.*` provider's), so the first send is as quick as the rest. */
  warm() {
    for (let index = 0; index < this.providers.length; index++) {
      this.urlRegex(index);
      if (this.providers[index].url_pattern === ".*") {
        this.exceptions(index);
        this.rules(index);
        this.referral(index);
      }
    }
  }
  withWhole() {
    return this.whole;
  }

  /** How many sites the rule list knows. */
  sites() {
    return this.providers.filter((provider) => provider.url_pattern !== ".*").length;
  }

  /** How many parameter rules there are in all. */
  parameterRules() {
    return this.providers.reduce((total, provider) => total + provider.rules.length, 0);
  }
  urlRegex(index: number) {
    return this.built[index].url.getOrInit(() => compile(this.providers[index].url_pattern));
  }
  exceptions(index: number) {
    return this.built[index].exceptions.getOrInit(() => Many.create(this.providers[index].exceptions));
  }
  rules(index: number) {
    return this.built[index].rules.getOrInit(() => Names.create(this.providers[index].rules, this.whole));
  }
  referral(index: number) {
    return this.built[index].referral.getOrInit(() =>
      Names.create(this.providers[index].referral_marketing, this.whole),
    );
  }
  raw(index: number) {
    return this.built[index].raw.getOrInit(() =>
      this.providers[index].raw_rules.map((rule) => compile(rule)).filter((value) => value != null),
    );
  }
  redirections(index: number) {
    return this.built[index].redirections.getOrInit(() =>
      this.providers[index].redirections.map((rule) => compile(rule)).filter((value) => value != null),
    );
  }

  /** The person's own regular expression for a parameter name, compiled once. */
  regex(source: string) {
    const found = this.cache[source];
    if (found != null) return clone(found);
    const built = compile(`^(?:${source})$`);
    insert(this.cache, source, clone(built));
    return built;
  }
  paramHits(param: Param, host: string, name: string) {
    if (param.name.trim().length === 0 || !siteCovers(param.site, host)) return false;
    const nextName = name.trim();
    if (param.regex) return matchesValue(this.regex(param.name.trim()), (regex) => regex.isMatch(nextName));
    return eqIgnoreAsciiCase(param.name.trim(), nextName);
  }

  /** Takes the parameters `drop` says yes to out of `params`. */
  strip(
    params: string[],
    removed: string[],
    keep: Param[],
    host: string,
    drop: (raw: string, decoded: string) => boolean,
  ) {
    retain(params, (part) => {
      const raw = paramName(part);
      const decoded = decode(replaceText(raw, "+", " "));
      if (keep.some((param) => this.paramHits(param, host, decoded))) return true;
      if (drop(raw, decoded)) {
        removed.push(decoded);
        return false;
      }
      return true;
    });
  }

  /** One link, cleaned. A link the rules don't know, or that isn't one, comes back as it was. */
  clean(url: string, options: Options) {
    let current = options.repair ? repair(url) : url;
    const removed = [];
    for (let remaining = 4; remaining > 0; remaining--) {
      const link = Link.parse(current);
      if (link == null) break;
      if (options.skip_sites.some((site) => siteCovers(site, link.host()) && site.trim().length !== 0))
        return Object.assign(new Outcome(), {
          url,
          removed: [],
        });
      const target = this.redirect(link, options);
      if (target == null) break;
      removed.push(`redirect to ${target}`);
      current = target;
    }
    const parsed = Link.parse(current);
    if (parsed == null)
      return Object.assign(new Outcome(), {
        url,
        removed,
      });
    let link = parsed;
    const host = link.host();
    for (let index = 0; index < this.providers.length; index++) {
      if (!this.matches(index, link.render())) continue;
      const [rules, referral] = [
        this.rules(index),
        options.referral ? this.referral(index) : undefined,
      ] as const;
      const drop = (raw: string, decoded: string) =>
        rules.hits(raw) ||
        rules.hits(decoded) ||
        matchesValue(referral, (names) => names.hits(raw) || names.hits(decoded));
      const queryParams = link.query;
      if (queryParams != null) {
        this.strip(queryParams, removed, options.keep, host, drop);
      }
      const params = link.fragment_params;
      if (params != null) {
        this.strip(params, removed, options.keep, host, drop);
      }
      if (this.providers[index].raw_rules.length !== 0) {
        let text = link.render();
        for (const [regex, source] of zip(sequence(this.raw(index)), this.providers[index].raw_rules)) {
          const cut = regex.replaceAll(text, "");
          if (cut !== text) {
            removed.push(source);
            text = cut;
          }
        }
        const next = Link.parse(text);
        if (next != null) {
          link = next;
        } else break;
      }
    }
    const own = (raw: string, decoded: string) =>
      options.custom.some(
        (param) => this.paramHits(param, host, raw) || this.paramHits(param, host, decoded),
      );
    const nextQuery = link.query;
    if (nextQuery != null) {
      this.strip(nextQuery, removed, options.keep, host, own);
    }
    {
      const params = link.fragment_params;
      if (params != null) {
        this.strip(params, removed, options.keep, host, own);
      }
    }
    const cleaned = link.render();
    if (removed.length === 0 && !options.repair)
      return Object.assign(new Outcome(), {
        url,
        removed,
      });
    return Object.assign(new Outcome(), {
      url: cleaned,
      removed,
    });
  }

  /** Whether the provider covers this link: its pattern matches and no exception does. */
  matches(index: number, url: string) {
    return (
      matchesValue(this.urlRegex(index), (regex) => regex.isMatch(url)) &&
      !this.exceptions(index).isMatch(url)
    );
  }

  /** Where a redirect link leads, when the person wants it opened. */
  redirect(link: Link, options: Options) {
    if (!options.redirects) return;
    const url = link.render();
    for (let index = 0; index < this.providers.length; index++) {
      if (this.providers[index].redirections.length === 0 || !this.matches(index, url)) continue;
      for (const regex of items(this.redirections(index))) {
        const target = mapValue(
          mapValue(regex.captures(url), (caps) => getField(caps, 1)),
          (found) => decode(asString(found)),
        );
        if (target == null) continue;
        if (target.startsWith("http://") || target.startsWith("https://")) return target;
      }
    }
  }
}

export class Link {
  base = "";
  query: string[] | undefined = undefined;
  fragment: string | undefined = undefined;

  /** The fragment holds `a=b&c=d` rather than a route. */
  fragment_params: string[] | undefined = undefined;
  static parse(url: string) {
    const [rest, fragment] = splitOnce(url, "#") ?? [url, undefined];
    const [base, search] = splitOnce(rest, "?") ?? [rest, undefined];
    if (!/^https?:\/\//.test(base) || !hostOf(base)) return;
    const query = search?.split("&").filter(Boolean);
    const fragmentParams =
      fragment?.includes("=") && !fragment.includes("/") ? fragment.split("&").filter(Boolean) : undefined;
    return Object.assign(new Link(), {
      base,
      query,
      fragment,
      fragment_params: fragmentParams,
    });
  }
  render() {
    let out = this.base;
    const match = filterValue(this.query, (query) => query.length !== 0);
    if (match != null) {
      out += "?";
      out += match.join("&");
    }
    const params = this.fragment_params;
    if (params != null) {
      if (params.length !== 0) {
        out += "#";
        out += params.join("&");
      }
    } else {
      const nextFragment = this.fragment;
      if (nextFragment != null) {
        out += "#";
        out += nextFragment;
      }
    }
    return out;
  }
  host() {
    return hostOf(this.base);
  }
}
