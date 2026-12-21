import * as h from "../../kit/helpers";
import RULES from "./rules.json" with { type: "text" };
export { RULES };
export function compile(source) {
  return h.ok(new h.Pattern(source).$case_insensitive(true).$build());
}
export function host_of(base) {
  let rest = h.map_or(h.split_once(base, "://"), base, (arg1) => {
    let rest = arg1[1];
    return rest;
  });
  let authority = h.split(rest, ["/", "?", "#"]).next() ?? "";
  let host = h.rsplit(authority, "@").next() ?? "";
  let host2 = (h.split(host, ":").next() ?? "").toLowerCase();
  return h.map(h.strip_prefix(host2, "www."), h.to_owned) ?? host2;
}
export function site_covers(site, host) {
  let site3 = site.trim().toLowerCase();
  let site4 = h.trim_start_matches(h.trim_start_matches(site3, "https://"), "http://");
  let site5 = h.split(site4, "/").next() ?? "";
  let site6 = h.trim_start_matches(h.trim_start_matches(site5, "*."), "www.");
  return h.is_empty(site6) || h.equal(host, site6) || h.ends_with(host, `.${site6}`);
}
export function decode(text) {
  let bytes = h.as_bytes(text);
  let out = [];
  let at = 0;
  while (at < h.len(bytes)) {
    const value7 = bytes[at];
    if (
      value7 === "%".charCodeAt(0) &&
      (() =>
        at + 2 < h.len(bytes) && h.is_ascii_hexdigit(bytes[at + 1]) && h.is_ascii_hexdigit(bytes[at + 2]))()
    ) {
      let pair = h.from_utf8(bytes.slice(at + 1, at + 3)) ?? "00";
      out = h.append(out, h.from_str_radix(pair, 16) ?? "%".charCodeAt(0));
      at += 3;
    } else {
      let byte = value7;

      out = h.append(out, byte);
      at += 1;
    }
  }

  return h.from_utf8_lossy(out);
}
export function param_name(part) {
  return h.map_or(h.split_once(part, "="), part, (arg8) => {
    let name = arg8[0];
    return name;
  });
}
export function repair(url) {
  let out = url;
  {
    let value9;
    let first;
    let value10;
    let second;
    if (
      ((value9 = h.find(out, "?")), value9 != null) &&
      ((first = value9), true) &&
      ((value10 = h.find(out.slice(first + 1, undefined), "?")), value10 != null) &&
      ((second = value10), true) &&
      !h.contains(out.slice(0, first), "#")
    ) {
      out = h.replace_range(out, h.range(first + 1 + second, first + 2 + second), "&");
    }
  }
  if (!h.contains(out, "?") && !h.contains(out, "#")) {
    let value11;
    let at;
    if (
      ((value11 = h.filter(h.find(out, "&"), (at) => h.contains(out.slice(at, undefined), "="))),
      value11 != null) &&
      ((at = value11), true)
    ) {
      out = h.replace_range(out, h.range(at, at + 1), "?");
    }
  }

  {
    let start = h.find(out, "youtu.be/");
    if (start != null) {
      let after = start + h.len("youtu.be/");
      {
        let value13;
        let at;
        if (
          ((value13 = h.map(h.find(out.slice(after, undefined), ["?", "&"]), (at) => at + after)),
          value13 != null) &&
          ((at = value13), true) &&
          h.equal(h.as_bytes(out)[at], "&".charCodeAt(0))
        ) {
          out = h.replace_range(out, h.range(at, at + 1), "?");
        }
      }
    }
  }
  return out;
}
export function pieces(text, skip_code) {
  let out = [];
  let rest = text;
  while (!h.is_empty(rest)) {
    let fence = skip_code ? (() => h.find(rest, "```"))() : undefined;
    let tick = skip_code ? (() => h.find(rest, "`"))() : undefined;
    let value14 = h.min(h.flatten(h.iter([fence, tick])));
    if (!(value14 != null)) {
      out = h.append(out, [true, rest]);
      break;
    }
    let at = value14;
    if (at > 0) {
      out = h.append(out, [true, rest.slice(0, at)]);
    }

    let from = rest.slice(at, undefined);
    let length15;
    if (h.equal(at, fence)) {
      length15 = h.map_or(h.find(from.slice(3, undefined), "```"), h.len(from), (end) => end + 6);
    } else {
      length15 = h.map_or(h.find(from.slice(1, undefined), "`"), h.len(from), (end) => end + 2);
    }

    out = h.append(out, [false, from.slice(0, length15)]);
    rest = from.slice(length15, undefined);
  }

  return out;
}
export const MOST_LINKS = 20;
export function clean_text(cleaner, text, options, skip_code) {
  if (!h.contains(text, "http")) {
    return [text, 0, []];
  }

  let pattern = cleaner.links ?? h.pattern("https?://[^\\s<>]+");
  let out = "";
  let changed = 0;
  let removed = [];
  let seen = 0;
  for (const item16 of h.items(pieces(text, skip_code))) {
    let open = item16[0];
    let piece = item16[1];
    if (!open) {
      out += piece;
      continue;
    }

    let last = 0;
    for (const item17 of h.items(pattern.$find_iter(piece))) {
      let found = item17;
      out += piece.slice(last, found.$start());
      seen += 1;
      if (seen > MOST_LINKS) {
        out += h.as_str(found);
        last = found.$end();
        continue;
      }

      let outcome = cleaner.$clean(h.as_str(found), options);
      if (outcome.$changed(h.as_str(found))) {
        changed += 1;
        removed = h.extended(removed, outcome.removed);
      }

      out += outcome.url;
      last = found.$end();
    }
    out += piece.slice(last, undefined);
  }
  return [out, changed, removed];
}
export class Data {
  providers = Object.create(null);
}
export class Provider {
  url_pattern = "";
  rules = [];
  raw_rules = [];
  referral_marketing = [];
  exceptions = [];
  redirections = [];
}
export class Param {
  site = "";
  name = "";
  regex = false;
}
export class Options {
  referral = false;
  redirects = false;
  repair = false;
  skip_sites = [];
  keep = [];
  custom = [];
}
export class Outcome {
  url = "";
  removed = [];
  $changed(original) {
    return !h.equal(this.url, original);
  }
}
export class Many {
  constructor(value) {
    this[0] = value;
  }
  static new_(sources) {
    if (h.is_empty(sources)) {
      return new Many([]);
    }

    let joined = h.collect(h.map(h.iter(sources), (source) => `(?:${source})`)).join("|");
    {
      const value18 = compile(joined);
      if (value18 != null) {
        let one = value18;
        return new Many([one]);
      } else if (value18 == null) {
        return new Many(h.collect(h.filter_map(h.iter(sources), (source) => compile(source))));
      }
    }
  }
  $is_match(text) {
    return h.any(h.iter(this[0]), (regex) => regex.$is_match(text));
  }
}
export class Names {
  literals = [];
  patterns = new Many([]);
  static new_(rules, whole) {
    if (!whole) {
      return Object.assign(new Names(), { literals: [], patterns: Many.new_(rules) });
    }

    let value19 = h.partition(h.iter(rules), (rule) =>
      h.all(h.chars(rule), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, "_") || h.equal(c, "-")),
    );
    let plain = value19[0];
    let patterns = value19[1];
    let anchored = h.collect(h.map(h.iter(patterns), (rule) => `^(?:${rule})$`));
    return Object.assign(new Names(), {
      literals: h.collect(h.map(h.iter(plain), (rule) => rule.toLowerCase())),
      patterns: Many.new_(anchored),
    });
  }
  $hits(name) {
    return h.contains(this.literals, name.toLowerCase()) || this.patterns.$is_match(name);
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
  providers = [];
  built = [];
  cache = undefined;
  links = undefined;
  whole = false;
  static default_() {
    return Cleaner.new_('{"providers":{}}', false);
  }
  static new_(rules, whole) {
    const data = h.json(rules);
    if (!h.object(data?.providers)) return;
    for (const p of Object.values(data.providers)) {
      if (!h.object(p) || typeof p.urlPattern !== "string") return;
      for (const key of ["rawRules", "referralMarketing", "exceptions", "rules", "redirections"]) {
        if (key in p && (!Array.isArray(p[key]) || !p[key].every((x) => typeof x === "string"))) return;
      }
    }
    let providers = Object.values(data.providers).map((p) => ({
      ...p,
      url_pattern: p.urlPattern,
      raw_rules: p.rawRules ?? [],
      referral_marketing: p.referralMarketing ?? [],
      exceptions: p.exceptions ?? [],
      rules: p.rules ?? [],
      redirections: p.redirections ?? [],
    }));
    let built = h.collect(h.map(h.iter(providers), (arg20) => new Built()));
    let links = h.pattern("https?://[^\\s<`]+[^<`.,:;\"'>)|\\]\\s]");
    return Object.assign(new Cleaner(), {
      providers: providers,
      built: built,
      cache: Object.create(null),
      links: links,
      whole: whole,
    });
  }
  $warm() {
    for (const item21 of h.items(h.range(0, h.len(this.providers)))) {
      let index = item21;
      this.$url_regex(index);
      if (h.equal(this.providers[index].url_pattern, ".*")) {
        this.$exceptions(index);
        this.$rules(index);
        this.$referral(index);
      }
    }
  }
  $whole() {
    return this.whole;
  }
  $sites() {
    return h.filter(h.iter(this.providers), (provider) => !h.equal(provider.url_pattern, ".*")).count();
  }
  $parameter_rules() {
    return h.sum(h.map(h.iter(this.providers), (provider) => h.len(provider.rules)));
  }
  $url_regex(index) {
    return this.built[index].url.$get_or_init(() => compile(this.providers[index].url_pattern));
  }
  $exceptions(index) {
    return this.built[index].exceptions.$get_or_init(() => Many.new_(this.providers[index].exceptions));
  }
  $rules(index) {
    return this.built[index].rules.$get_or_init(() => Names.new_(this.providers[index].rules, this.whole));
  }
  $referral(index) {
    return this.built[index].referral.$get_or_init(() =>
      Names.new_(this.providers[index].referral_marketing, this.whole),
    );
  }
  $raw(index) {
    return this.built[index].raw.$get_or_init(() =>
      h.collect(h.filter_map(h.iter(this.providers[index].raw_rules), (rule) => compile(rule))),
    );
  }
  $redirections(index) {
    return this.built[index].redirections.$get_or_init(() =>
      h.collect(h.filter_map(h.iter(this.providers[index].redirections), (rule) => compile(rule))),
    );
  }
  $regex(source) {
    {
      let found = h.get(this.cache, source);
      if (found != null) {
        return h.clone(found);
      }
    }
    let built = h.map(compile(`^(?:${source})$`), h.to_owned);
    h.insert(this.cache, source, h.clone(built));
    return built;
  }
  $param_hits(param, host, name) {
    if (h.is_empty(param.name.trim()) || !site_covers(param.site, host)) {
      return false;
    }

    let name23 = name.trim();
    if (param.regex) {
      return h.is_some_and(this.$regex(param.name.trim()), (regex) => regex.$is_match(name23));
    } else {
      return h.eq_ignore_ascii_case(param.name.trim(), name23);
    }
  }
  $strip(params, removed, keep, host, drop) {
    h.retain(params, (part) => {
      let raw = param_name(part);
      let decoded = decode(h.replace(raw, "+", " "));
      if (h.any(h.iter(keep), (param) => this.$param_hits(param, host, decoded))) {
        return true;
      }

      if (drop(raw, decoded)) {
        removed = h.append(removed, decoded);
        return false;
      }

      return true;
    });
  }
  $clean(url, options) {
    let current24;
    if (options.repair) {
      current24 = repair(url);
    } else {
      current24 = url;
    }

    let removed = [];
    for (const item25 of h.items(h.range(0, 4))) {
      let value26 = Link.parse(current24);
      if (!(value26 != null)) {
        break;
      }
      let link = value26;
      if (
        h.any(
          h.iter(options.skip_sites),
          (site) => site_covers(site, link.$host()) && !h.is_empty(site.trim()),
        )
      ) {
        return Object.assign(new Outcome(), { url: url, removed: [] });
      }

      let value27 = this.$redirect(link, options);
      if (!(value27 != null)) {
        break;
      }
      let target = value27;
      removed = h.append(removed, `redirect to ${target}`);
      current24 = target;
    }
    let value28 = Link.parse(current24);
    if (!(value28 != null)) {
      return Object.assign(new Outcome(), { url: url, removed: removed });
    }
    let link = value28;
    let host = link.$host();
    for (const item29 of h.items(h.range(0, h.len(this.providers)))) {
      let index = item29;
      if (!this.$matches(index, link.$render())) {
        continue;
      }

      let value30 = [this.$rules(index), options.referral ? (() => this.$referral(index))() : undefined];
      let rules = value30[0];
      let referral = value30[1];
      let drop = (raw, decoded) =>
        rules.$hits(raw) ||
        rules.$hits(decoded) ||
        h.is_some_and(referral, (names) => names.$hits(raw) || names.$hits(decoded));
      {
        let value31;
        let query;
        if (((value31 = link.query), value31 != null) && ((query = value31), true)) {
          this.$strip(query, removed, options.keep, host, drop);
        }
      }
      {
        let params = link.fragment_params;
        if (params != null) {
          this.$strip(params, removed, options.keep, host, drop);
        }
      }
      if (!h.is_empty(this.providers[index].raw_rules)) {
        let text = link.$render();
        for (const item33 of h.items(h.zip(h.iter(this.$raw(index)), this.providers[index].raw_rules))) {
          let regex = item33[0];
          let source = item33[1];
          let cut = regex.$replace_all(text, "");
          if (!h.equal(cut, text)) {
            removed = h.append(removed, h.clone(source));
            text = cut;
          }
        }
        {
          const value34 = Link.parse(text);
          if (value34 != null) {
            let next = value34;
            link = next;
          } else if (value34 == null) {
            break;
          }
        }
      }
    }
    let own = (raw, decoded) =>
      h.any(
        h.iter(options.custom),
        (param) => this.$param_hits(param, host, raw) || this.$param_hits(param, host, decoded),
      );
    {
      let value35;
      let query;
      if (((value35 = link.query), value35 != null) && ((query = value35), true)) {
        this.$strip(query, removed, options.keep, host, own);
      }
    }
    {
      let params = link.fragment_params;
      if (params != null) {
        this.$strip(params, removed, options.keep, host, own);
      }
    }
    let cleaned = link.$render();
    if (h.is_empty(removed) && !options.repair) {
      return Object.assign(new Outcome(), { url: url, removed: removed });
    }

    return Object.assign(new Outcome(), { url: cleaned, removed: removed });
  }
  $matches(index, url) {
    return (
      h.is_some_and(this.$url_regex(index), (regex) => regex.$is_match(url)) &&
      !this.$exceptions(index).$is_match(url)
    );
  }
  $redirect(link, options) {
    if (!options.redirects) {
      return undefined;
    }

    let url = link.$render();
    for (const item37 of h.items(h.range(0, h.len(this.providers)))) {
      let index = item37;
      if (h.is_empty(this.providers[index].redirections) || !this.$matches(index, url)) {
        continue;
      }

      for (const item38 of h.items(this.$redirections(index))) {
        let regex = item38;
        let value39 = h.map(
          h.and_then(regex.$captures(url), (caps) => h.get(caps, 1)),
          (found) => decode(h.as_str(found)),
        );
        if (!(value39 != null)) {
          continue;
        }
        let target = value39;
        if (h.starts_with(target, "http://") || h.starts_with(target, "https://")) {
          return target;
        }
      }
    }
    return undefined;
  }
}
export class Link {
  base = "";
  query = undefined;
  fragment = undefined;
  fragment_params = undefined;
  static parse(url) {
    let value41 = (() => {
      const value40 = h.split_once(url, "#");
      if (value40 != null) {
        let rest = value40[0];
        let fragment = value40[1];
        return [rest, fragment];
      } else if (value40 == null) {
        return [url, undefined];
      }
    })();
    let rest = value41[0];
    let fragment = value41[1];
    let value43 = (() => {
      const value42 = h.split_once(rest, "?");
      if (value42 != null) {
        let base = value42[0];
        let query = value42[1];
        return [
          base,
          h.collect(
            h.map(
              h.filter(h.split(query, "&"), (part) => !h.is_empty(part)),
              h.to_owned,
            ),
          ),
        ];
      } else if (value42 == null) {
        return [rest, undefined];
      }
    })();
    let base = value43[0];
    let query = value43[1];
    if (!(h.starts_with(base, "http://") || h.starts_with(base, "https://")) || h.is_empty(host_of(base))) {
      return undefined;
    }

    let fragment_params = h.map(
      h.filter(fragment, (fragment45) => h.contains(fragment45, "=") && !h.contains(fragment45, "/")),
      (fragment44) =>
        h.collect(
          h.map(
            h.filter(h.split(fragment44, "&"), (part) => !h.is_empty(part)),
            h.to_owned,
          ),
        ),
    );
    return Object.assign(new Link(), {
      base: base,
      query: query,
      fragment: fragment,
      fragment_params: fragment_params,
    });
  }
  $render() {
    let out = h.clone(this.base);
    {
      let value46;
      let query;
      if (
        ((value46 = h.filter(this.query, (query) => !h.is_empty(query))), value46 != null) &&
        ((query = value46), true)
      ) {
        out = h.append(out, "?");
        out += query.join("&");
      }
    }
    {
      let params = this.fragment_params;
      if (params != null) {
        if (!h.is_empty(params)) {
          out = h.append(out, "#");
          out += params.join("&");
        }
      } else {
        let value48;
        let fragment;
        if (((value48 = this.fragment), value48 != null) && ((fragment = value48), true)) {
          out = h.append(out, "#");
          out += fragment;
        }
      }
    }
    return out;
  }
  $host() {
    return host_of(this.base);
  }
}
