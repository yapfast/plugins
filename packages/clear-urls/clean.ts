import * as h from "../../kit/helpers";
import RULES from "./rules.json" with { type: "text" };

export { RULES };

/** Compile a case-insensitive rule, ignoring unsupported patterns. */
export function compile(source: string) {
  return h.ok(new h.Pattern(source).caseInsensitive(true).build());
}

/** Extract the hostname without credentials, port or the www prefix. */
export function hostOf(base: string) {
  const rest = h.map_or(h.split_once(base, "://"), base, (item) => item[1]);
  const authority = h.split(rest, ["/", "?", "#"]).next() ?? "";
  const host = h.rsplit(authority, "@").next() ?? "";
  const nextHost = (h.split(host, ":").next() ?? "").toLowerCase();
  return h.strip_prefix(nextHost, "www.") ?? nextHost;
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
  const bytes = h.as_bytes(text);
  let out = [];
  let at = 0;
  while (at < bytes.length) {
    const nextAt = bytes[at];
    if (
      nextAt === "%".charCodeAt(0) &&
      at + 2 < bytes.length &&
      h.is_ascii_hexdigit(bytes[at + 1]) &&
      h.is_ascii_hexdigit(bytes[at + 2])
    ) {
      const pair = h.from_utf8(bytes.slice(at + 1, at + 3)) ?? "00";
      out = h.append(out, h.from_str_radix(pair, 16) ?? "%".charCodeAt(0));
      at += 3;
    } else {
      out = h.append(out, nextAt);
      at += 1;
    }
  }
  return h.from_utf8_lossy(out);
}

export function paramName(part: string) {
  return h.map_or(h.split_once(part, "="), part, (item) => item[0]);
}

/** Mends the two ways a pasted link goes wrong, as LinkCleaner does. */
export function repair(url: string) {
  let out = url;
  const first = h.find(out, "?");
  let entry;
  let second;
  if (first != null) {
    if (
      ((entry = h.find(out.slice(first + 1), "?")), entry != null) &&
      ((second = entry), true) &&
      !h.contains(out.slice(0, first), "#")
    ) {
      out = h.replace_range(out, h.range(first + 1 + second, first + 2 + second), "&");
    }
  }
  if (!h.contains(out, "?") && !h.contains(out, "#")) {
    const filterResult = h.filter(h.find(out, "&"), (at) => h.contains(out.slice(at), "="));
    if (filterResult != null) {
      const at = filterResult;
      out = h.replace_range(out, h.range(at, at + 1), "?");
    }
  }
  const start = h.find(out, "youtu.be/");
  if (start != null) {
    const after = start + "youtu.be/".length;
    const mapResult = h.map(h.find(out.slice(after), ["?", "&"]), (at) => at + after);
    if (mapResult != null) {
      const at = mapResult;
      if (h.as_bytes(out)[at] === "&".charCodeAt(0)) {
        out = h.replace_range(out, h.range(at, at + 1), "?");
      }
    }
  }
  return out;
}

/** The parts of a message that are code, which are left as written. */
export function pieces(text: string, skipCode: boolean) {
  let out = [];
  let rest = text;
  while (rest.length !== 0) {
    const fence = skipCode ? h.find(rest, "```") : undefined;
    const tick = skipCode ? h.find(rest, "`") : undefined;
    const minResult = h.min(h.flatten(h.iter([fence, tick])));
    if (minResult == null) {
      out = h.append(out, [true, rest]);
      break;
    }
    const at = minResult;
    if (at > 0) {
      out = h.append(out, [true, rest.slice(0, at)]);
    }
    const from = rest.slice(at);
    const length = h.equal(at, fence)
      ? h.map_or(h.find(from.slice(3), "```"), from.length, (end) => end + 6)
      : h.map_or(h.find(from.slice(1), "`"), from.length, (end) => end + 2);
    out = h.append(out, [false, from.slice(0, length)]);
    rest = from.slice(length);
  }
  return out;
}
export const MOST_LINKS = 20;

/** A message with every link in it cleaned; how many links changed, and what was removed. */
export function cleanText(cleaner: Cleaner, text: string, options: Options, skipCode: boolean) {
  if (!h.contains(text, "http")) return [text, 0, []];
  const pattern = cleaner.links ?? h.pattern("https?://[^\\s<>]+");
  if (h.failed(pattern)) return [text, 0, []];
  let out = "";
  let changed = 0;
  let removed = [];
  let seen = 0;
  for (const item of h.items(pieces(text, skipCode))) {
    const [open, piece] = item;
    if (!open) {
      out += piece;
      continue;
    }
    let last = 0;
    for (const found of h.items(pattern.findIter(piece))) {
      out += piece.slice(last, found.start());
      seen += 1;
      if (seen > MOST_LINKS) {
        out += h.as_str(found);
        last = found.$end();
        continue;
      }
      const outcome = cleaner.clean(h.as_str(found), options);
      if (outcome.changed(h.as_str(found))) {
        changed += 1;
        removed = h.extended(removed, outcome.removed);
      }
      out += outcome.url;
      last = found.$end();
    }
    out += piece.slice(last);
  }
  return [out, changed, removed];
}

export class Data {
  providers: Record<string, Provider> = Object.create(null);
}

export class Provider {
  url_pattern = "";
  rules: string[] = [];
  raw_rules: string[] = [];
  referral_marketing: string[] = [];
  exceptions: string[] = [];
  redirections: string[] = [];
}

export class Param {
  site = "";
  name = "";
  regex = false;
}

export class Options {
  /** Also remove the referral and affiliate tags ClearURLs lists apart. */
  referral = false;

  /** Open redirect links (`google.com/url?q=...`) to where they lead. */
  redirects = false;

  /** Mend `?a?b` and `youtu.be/x&t=1` before cleaning, as LinkCleaner does. */
  repair = false;
  skip_sites: string[] = [];
  keep: Param[] = [];
  custom: Param[] = [];
}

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
    if (h.is_empty(sources)) return new Many([]);
    const joined = h.collect(h.map(h.iter(sources), (source) => `(?:${source})`)).join("|");
    const one = compile(joined);
    if (one != null) {
      return new Many([one]);
    } else return new Many(h.collect(h.filter_map(h.iter(sources), (source) => compile(source))));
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
    const partitionResult = h.partition(h.iter(rules), (rule: string) =>
      h.all(h.chars(rule), (c) => h.is_ascii_alphanumeric(c) || c === "_" || c === "-"),
    );
    const [plain, patterns] = partitionResult;
    const anchored = patterns.map((rule) => `^(?:${rule})$`);
    return Object.assign(new Names(), {
      literals: plain.map((rule) => rule.toLowerCase()),
      patterns: Many.create(anchored),
    });
  }

  hits(name: string) {
    return h.contains(this.literals, name.toLowerCase()) || this.patterns.isMatch(name);
  }
}

export class Built {
  url = new h.OnceCell();
  exceptions = new h.OnceCell();
  rules = new h.OnceCell();
  referral = new h.OnceCell();
  raw = new h.OnceCell();
  redirections = new h.OnceCell();
}

export class Cleaner {
  providers: Provider[] = [];
  built: Built[] = [];

  /** The person's own regular-expression parameters, compiled once. */
  cache: Record<string, ReturnType<typeof compile>> = Object.create(null);
  links?: ReturnType<typeof h.pattern>;

  /** A rule must match the whole name of a parameter (ClearURLs' own way), not anywhere in it as in Vencord. */
  whole = false;

  static defaults() {
    return Cleaner.create('{"providers":{}}', false);
  }

  static create(rules: string, whole: boolean) {
    const data = h.json(rules);
    if (!h.object(data?.providers)) return;
    const providersByName: Record<string, Record<string, unknown>> = data.providers;
    for (const p of Object.values(providersByName)) {
      if (!h.object(p) || typeof p.urlPattern !== "string") return;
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
    const links = h.pattern("https?://[^\\s<`]+[^<`.,:;\"'>)|\\]\\s]");
    return Object.assign(new Cleaner(), {
      providers,
      built,
      links,
      whole,
    });
  }

  /** Compiles every provider's link pattern, and the rules every link meets (the `.*` provider's), so the first send is as quick as the rest. */
  warm() {
    for (const index of h.items(h.range(0, this.providers.length))) {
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
    return h.filter(h.iter(this.providers), (provider) => provider.url_pattern !== ".*").count();
  }

  /** How many parameter rules there are in all. */
  parameterRules() {
    return h.sum(h.map(h.iter(this.providers), (provider) => provider.rules.length));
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
      h.collect(h.filter_map(h.iter(this.providers[index].raw_rules), (rule) => compile(rule))),
    );
  }

  redirections(index: number) {
    return this.built[index].redirections.getOrInit(() =>
      h.collect(h.filter_map(h.iter(this.providers[index].redirections), (rule) => compile(rule))),
    );
  }

  /** The person's own regular expression for a parameter name, compiled once. */
  regex(source: string) {
    const found = h.get(this.cache, source);
    if (found != null) return h.clone(found);
    const built = compile(`^(?:${source})$`);
    h.insert(this.cache, source, h.clone(built));
    return built;
  }

  paramHits(param: Param, host: string, name: string) {
    if (param.name.trim().length === 0 || !siteCovers(param.site, host)) return false;
    const nextName = name.trim();
    if (param.regex) return h.is_some_and(this.regex(param.name.trim()), (regex) => regex.isMatch(nextName));
    return h.eq_ignore_ascii_case(param.name.trim(), nextName);
  }

  /** Takes the parameters `drop` says yes to out of `params`. */
  strip(
    params: string[],
    removed: string[],
    keep: Param[],
    host: string,
    drop: (raw: string, decoded: string) => boolean,
  ) {
    h.retain(params, (part) => {
      const raw = paramName(part);
      const decoded = decode(h.replace(raw, "+", " "));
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
    let removed = [];
    for (let remaining = 4; remaining > 0; remaining--) {
      const nextParseResult = Link.parse(current);
      if (nextParseResult == null) break;
      const link = nextParseResult;
      if (options.skip_sites.some((site) => siteCovers(site, link.host()) && site.trim().length !== 0))
        return Object.assign(new Outcome(), {
          url,
          removed: [],
        });
      const redirectResult = this.redirect(link, options);
      if (redirectResult == null) break;
      const target = redirectResult;
      removed.push(`redirect to ${target}`);
      current = target;
    }
    const parseResult = Link.parse(current);
    if (parseResult == null)
      return Object.assign(new Outcome(), {
        url,
        removed,
      });
    let link = parseResult;
    const host = link.host();
    for (const index of h.items(h.range(0, this.providers.length))) {
      if (!this.matches(index, link.render())) continue;
      const entry = [this.rules(index), options.referral ? this.referral(index) : undefined] as const;
      const [rules, referral] = entry;
      const drop = (raw: string, decoded: string) =>
        rules.hits(raw) ||
        rules.hits(decoded) ||
        h.is_some_and(referral, (names) => names.hits(raw) || names.hits(decoded));
      const value31 = link.query;
      if (value31 != null) {
        const query = value31;
        this.strip(query, removed, options.keep, host, drop);
      }
      const params = link.fragment_params;
      if (params != null) {
        this.strip(params, removed, options.keep, host, drop);
      }
      if (this.providers[index].raw_rules.length !== 0) {
        let text = link.render();
        for (const nextItem of h.items(h.zip(h.iter(this.raw(index)), this.providers[index].raw_rules))) {
          const [regex, source] = nextItem;
          const cut = regex.replaceAll(text, "");
          if (!h.equal(cut, text)) {
            removed.push(h.clone(source));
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
      h.is_some_and(this.urlRegex(index), (regex) => regex.isMatch(url)) &&
      !this.exceptions(index).isMatch(url)
    );
  }

  /** Where a redirect link leads, when the person wants it opened. */
  redirect(link: Link, options: Options) {
    if (!options.redirects) return;
    const url = link.render();
    for (const index of h.items(h.range(0, this.providers.length))) {
      if (this.providers[index].redirections.length === 0 || !this.matches(index, url)) continue;
      for (const regex of h.items(this.redirections(index))) {
        const mapResult = h.map(
          h.and_then(regex.captures(url), (caps) => h.get(caps, 1)),
          (found) => decode(h.as_str(found)),
        );
        if (mapResult == null) continue;
        const target = mapResult;
        if (h.starts_with(target, "http://") || h.starts_with(target, "https://")) return target;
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
    const result = (() => {
      const splitOnceResult = h.split_once(url, "#");
      if (splitOnceResult != null) {
        const [rest, fragment] = splitOnceResult;
        return [rest, fragment];
      } else return [url, undefined];
    })();
    const [rest, fragment] = result;
    const nextResult = (() => {
      const splitOnceResult = h.split_once(rest, "?");
      if (splitOnceResult != null) {
        const [base, query] = splitOnceResult;
        return [base, h.collect(h.filter(h.split(query, "&"), (part) => !h.is_empty(part)))];
      } else return [rest, undefined];
    })();
    const [base, query] = nextResult;
    if (!(h.starts_with(base, "http://") || h.starts_with(base, "https://")) || h.is_empty(hostOf(base)))
      return;
    const fragmentParams = h.map(
      h.filter(fragment, (nextFragment) => h.contains(nextFragment, "=") && !h.contains(nextFragment, "/")),
      (nextFragment) => h.collect(h.filter(h.split(nextFragment, "&"), (part) => !h.is_empty(part))),
    );
    return Object.assign(new Link(), {
      base,
      query,
      fragment,
      fragment_params: fragmentParams,
    });
  }

  render() {
    let out = this.base;
    const filterResult = h.filter(this.query, (query) => query.length !== 0);
    if (filterResult != null) {
      const query = filterResult;
      out = h.append(out, "?");
      out += query.join("&");
    }
    const params = this.fragment_params;
    if (params != null) {
      if (params.length !== 0) {
        out = h.append(out, "#");
        out += params.join("&");
      }
    } else {
      const nextFragment = this.fragment;
      if (nextFragment != null) {
        out = h.append(out, "#");
        out += nextFragment;
      }
    }
    return out;
  }

  host() {
    return hostOf(this.base);
  }
}
