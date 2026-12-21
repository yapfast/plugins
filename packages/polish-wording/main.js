import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
export const SECTIONS = [
  ["Words", ["off", "blocked", "apostrophes", "expand"]],
  ["Sentences", ["capitals", "punctuate", "frequency"]],
];
export const CONTRACTIONS = [
  ["wasn't", "was not"],
  ["can't", "cannot"],
  ["don't", "do not"],
  ["won't", "will not"],
  ["isn't", "is not"],
  ["aren't", "are not"],
  ["haven't", "have not"],
  ["hasn't", "has not"],
  ["hadn't", "had not"],
  ["doesn't", "does not"],
  ["didn't", "did not"],
  ["shouldn't", "should not"],
  ["wouldn't", "would not"],
  ["couldn't", "could not"],
  ["weren't", "were not"],
  ["mustn't", "must not"],
  ["that's", "that is"],
  ["what's", "what is"],
  ["there's", "there is"],
  ["how's", "how is"],
  ["where's", "where is"],
  ["when's", "when is"],
  ["who's", "who is"],
  ["why's", "why is"],
  ["here's", "here is"],
  ["let's", "let us"],
  ["you'll", "you will"],
  ["they'll", "they will"],
  ["it'll", "it will"],
  ["we'll", "we will"],
  ["i'll", "I will"],
  ["i'm", "I am"],
  ["you're", "you are"],
  ["they're", "they are"],
  ["we're", "we are"],
  ["he's", "he is"],
  ["she's", "she is"],
  ["it's", "it is"],
  ["i've", "I have"],
  ["you've", "you have"],
  ["we've", "we have"],
  ["they've", "they have"],
  ["i'd", "I would"],
  ["you'd", "you would"],
  ["he'd", "he would"],
  ["she'd", "she would"],
  ["it'd", "it would"],
  ["we'd", "we would"],
  ["they'd", "they would"],
  ["y'all", "you all"],
];
export const NOT_GUESSED = ["ill", "shed", "wed", "its", "hed", "hes", "lets", "were", "id"];
export function straight(word) {
  return h.replace(word, "\u{2019}", "'");
}
export function without_apostrophe(word) {
  return h.joinText(h.filter(h.chars(word), (c) => !h.equal(c, "'")));
}
export function like(word, shape) {
  let letters = h.collect(h.filter(h.chars(shape), (c) => h.is_alphabetic(c)));
  if (h.len(letters) > 1 && h.all(h.iter(letters), (c) => h.is_uppercase(c))) {
    return word.toUpperCase();
  }

  if (h.is_some_and(h.first(letters), (c) => h.is_uppercase(c))) {
    let chars = h.chars(word);
    return h.map(chars.next(), (c) => h.joinText(h.chain(h.chars(c.toUpperCase()), chars))) ?? [];
  }

  return word;
}
export function fix_word(core, options) {
  let lower = straight(core).toLowerCase();
  if (options.expand || options.apostrophes) {
    let spelled = h.clone(lower);
    {
      let value1;
      let with_;
      if (
        !h.contains(lower, "'") &&
        !h.contains(NOT_GUESSED, h.as_str(lower)) &&
        ((value1 = h.find(h.iter(CONTRACTIONS), (arg2) => {
          let with_ = arg2[0];
          return h.equal(without_apostrophe(with_), lower);
        })),
        value1 != null) &&
        ((with_ = value1[0]), true)
      ) {
        spelled = with_;
      }
    }
    {
      let value3;
      let long;
      if (
        options.expand &&
        ((value3 = h.find(h.iter(CONTRACTIONS), (arg4) => {
          let with_ = arg4[0];
          return h.equal(with_, spelled);
        })),
        value3 != null) &&
        ((long = value3[1]), true)
      ) {
        return like(long, core);
      }
    }
    if (options.apostrophes && !h.equal(spelled, lower)) {
      return like(spelled, core);
    }
  }

  return core;
}
export function set_aside(text) {
  let out = "";
  let spans = [];
  let rest = text;
  {
    let value5;
    let at;
    while (((value5 = h.find(rest, "`")), value5 != null) && ((at = value5), true)) {
      out += rest.slice(0, at);
      let ticks = h.take_while(h.chars(rest.slice(at, undefined)), (c) => h.equal(c, "`")).count();
      let fence = h.repeat(
        "`",
        (() => {
          if (ticks >= 3) {
            return 3;
          } else {
            return 1;
          }
        })(),
      );
      let after = rest.slice(at + h.len(fence), undefined);
      {
        const value6 = h.find(after, fence);
        if (value6 != null) {
          let end = value6;
          {
            let span = rest.slice(at, at + h.len(fence) + end + h.len(fence));
            out += `\u0001${h.len(spans)}\u0001`;
            spans = h.append(spans, span);
            rest = rest.slice(at + h.len(span), undefined);
          }
        } else if (value6 == null) {
          out += rest.slice(at, undefined);
          rest = "";
        }
      }
    }
  }
  out += rest;
  return [out, spans];
}
export function put_back(text, spans) {
  let out = "";
  let pieces = h.split(text, "\u{1}");
  out += pieces.next() ?? "";
  {
    let value7;
    let index;
    while (((value7 = pieces.next()), value7 != null) && ((index = value7), true)) {
      {
        const value8 = h.and_then(h.ok(h.parse(index)), (i) => h.get(spans, i));
        if (value8 != null) {
          let span = value8;
          out += span;
        } else if (value8 == null) {
          out += index;
        }
      }
      out += pieces.next() ?? "";
    }
  }
  return out;
}
export function word_core(word) {
  let start = h.find(word, (c) => h.is_alphanumeric(c)) ?? h.len(word);
  let end =
    h.map(
      h.rfind(word, (c) => h.is_alphanumeric(c)),
      (i) => i + h.map_or(h.chars(word.slice(i, undefined)).next(), 1, h.len_utf8),
    ) ?? start;
  if (start >= end) {
    return [word, "", ""];
  }

  return [word.slice(0, start), word.slice(start, end), word.slice(end, undefined)];
}
export function ends_sentence(word) {
  let trimmed = h.trim_end_matches(word, ['"', "'", ")", "*", "_", "~", "|"]);
  if (h.ends_with(trimmed, "..") || h.ends_with(trimmed, "\u{2026}")) {
    return false;
  }

  if (h.ends_with(trimmed, "?") || h.ends_with(trimmed, "!")) {
    return true;
  }

  {
    let stem = h.strip_suffix(trimmed, ".");
    if (stem != null) {
      let letters = h.joinText(
        h.take_while(h.rev(h.chars(stem)), (c) => h.is_alphanumeric(c) || h.equal(c, ".")),
      );
      return !(
        (h.equal(h.chars(letters).count(), 1) && h.all(h.chars(letters), (c) => h.is_alphabetic(c))) ||
        h.contains(letters, ".")
      );
    }
  }
  return false;
}
export function polish(text, options, period) {
  let value10 = set_aside(text);
  let plain = value10[0];
  let spans = value10[1];
  let out = "";
  let start = true;
  let pending = false;
  let word = "";
  let flush = () => {
    if (h.is_empty(word)) {
      return;
    }

    let whole = h.take(word, (next) => (word = next));
    if (
      h.contains(whole, "\u{1}") ||
      h.contains(whole, "://") ||
      h.starts_with(whole, "www.") ||
      h.starts_with(whole, "<") ||
      h.starts_with(whole, ":") ||
      h.starts_with(whole, "@")
    ) {
      out += whole;
      start = false;
      pending = false;
      return;
    }

    let value15 = word_core(whole);
    let lead = value15[0];
    let core = value15[1];
    let tail = value15[2];
    let core16 = fix_word(core, options);
    if (options.capitals) {
      let lower = straight(core16).toLowerCase();
      if (h.equal(lower, "i") || h.starts_with(lower, "i'")) {
        core16 = like(core16, "I");
        core16 = `I${core16.slice(1, undefined)}`;
      }

      if (
        start &&
        !h.any(h.iter(options.blocked), (b) => h.equal(b, lower)) &&
        !h.starts_with(core16, "http")
      ) {
        let chars = h.chars(core16);
        {
          let first = chars.next();
          if (first != null) {
            core16 = h.joinText(h.chain(h.chars(first.toUpperCase()), chars));
          }
        }
      }
    }

    out += lead;
    out += core16;
    out += tail;
    start = false;
    pending = ends_sentence(whole);
  };
  for (const item18 of h.items(h.chars(plain))) {
    let c = item18;
    if (h.is_whitespace(c)) {
      flush();
      if (h.equal(c, "\n") || pending) {
        start = true;
        pending = false;
      }

      out = h.append(out, c);
    } else {
      word = h.append(word, c);
    }
  }
  flush();
  if (options.punctuate && period) {
    out = h
      .collect(
        h.map(h.split(out, "\n"), (line) => {
          let kept = line.trimEnd();
          let last = h.last(h.chars(kept));
          let link = h.is_some_and(
            h.rsplit(kept, " ").next(),
            (w) => h.contains(w, "://") || h.starts_with(w, "www.") || h.starts_with(w, "@"),
          );
          if (h.is_some_and(last, (c) => h.is_alphanumeric(c)) && !link) {
            return `${kept}.`;
          } else {
            return line;
          }
        }),
      )
      .join("\n");
  }

  return put_back(out, spans);
}
export class Options {
  apostrophes = false;
  expand = false;
  capitals = false;
  punctuate = false;
  blocked = [];
}
export class Polish {
  host = new hostLib.Host();
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(undefined, SECTIONS);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $hook(_ctx, hook) {
    let value20 = h.filter(hook.subject.draft, (arg19) => h.equal(hook.hook, "message_pre_send"));
    if (!(value20 != null)) {
      return "unchanged";
    }
    let draft = value20;
    if (this.host.boolean("off")) {
      return "unchanged";
    }

    let options = Object.assign(new Options(), {
      apostrophes: this.host.boolean("apostrophes"),
      expand: this.host.boolean("expand"),
      capitals: this.host.boolean("capitals"),
      punctuate: this.host.boolean("punctuate"),
      blocked: h.collect(
        h.filter(
          h.map(h.split(this.host.string("blocked"), ","), (w) => w.trim().toLowerCase()),
          (w) => !h.is_empty(w),
        ),
      ),
    });
    let chance = h.integer(h.clamp(hostLib.integer(this.host, "frequency"), 0, 100));
    let body = polish(draft.body, options, hostLib.now_ms() % 100 < chance || h.equal(chance, 100));
    if (h.equal(body, draft.body)) {
      return "unchanged";
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
  }
}
const plugin = new Polish();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
