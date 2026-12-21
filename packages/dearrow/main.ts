import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, httpBodyText, integerSetting, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";

export const KEPT = 400;

export function isId(text: string) {
  return (
    text.length === 11 &&
    h.all(
      h.bytes(text),
      (b) => h.is_ascii_alphanumeric(b) || b === "-".charCodeAt(0) || b === "_".charCodeAt(0),
    )
  );
}

/** The YouTube video ids a text links to, in order, once each. */
export function videos(body: string) {
  const out: string[] = [];
  for (const word of h.items(h.split(body, (c: string) => h.is_whitespace(c) || c === "<" || c === ">"))) {
    const otherwiseResult = h.otherwise(h.strip_prefix(word, "https://"), () =>
      h.strip_prefix(word, "http://"),
    );
    if (otherwiseResult == null) continue;
    const rest = otherwiseResult;
    const nextRest =
      h.otherwise(
        h.otherwise(h.strip_prefix(rest, "www."), () => h.strip_prefix(rest, "m.")),
        () => h.strip_prefix(rest, "music."),
      ) ?? rest;
    let id;
    const tail = h.strip_prefix(nextRest, "youtu.be/");
    if (tail != null) {
      id = h.get(tail, h.range(0, 11));
    } else {
      const tail = h.strip_prefix(nextRest, "youtube.com/");
      if (tail != null) {
        const shorts = h.otherwise(
          h.otherwise(h.strip_prefix(tail, "shorts/"), () => h.strip_prefix(tail, "embed/")),
          () => h.strip_prefix(tail, "live/"),
        );
        if (shorts != null) {
          id = h.get(shorts, h.range(0, 11));
        } else if (h.starts_with(tail, "watch")) {
          id = h.and_then(
            h.find_map(h.split(tail, ["?", "&"]), (part) => h.strip_prefix(part, "v=")),
            (v) => h.get(v, h.range(0, 11)),
          );
        } else {
          id = undefined;
        }
      } else {
        id = undefined;
      }
    }
    const filterResult = h.filter(id, (nextId) => isId(nextId));
    if (filterResult != null) {
      if (!out.some((known) => h.equal(known, filterResult))) {
        out.push(filterResult);
      }
    }
  }
  return out;
}

/** A title as DeArrow means it: its `>` markers (leave this word alone) gone. */
export function clean(title: string) {
  return h
    .collect(
      h.map(
        h.split(title, " "),
        (word) => h.filter(h.strip_prefix(word, ">"), (rest) => !h.is_empty(rest)) ?? word,
      ),
    )
    .join(" ");
}

/** The title and thumbnail time out of DeArrow's answer. */
export function readBranding(body: string) {
  const jsonResult = h.json(body);
  if (h.failed(jsonResult)) return [undefined, undefined];
  const value = jsonResult;
  const title = h.filter(
    h.map(
      h.and_then(
        h.filter(h.as_i64(value?.titles[0]?.votes), (votes) => votes >= 0),
        (item) => h.as_str(value?.titles[0]?.title),
      ),
      clean,
    ),
    (title) => !h.is_empty(title.trim()),
  );
  const first = value?.thumbnails[0];
  const thumb = h.and_then(
    h.filter(h.as_i64(first?.votes), (votes) => votes >= 0 && first?.original !== true),
    (item) => h.as_f64(first?.timestamp),
  );
  return [title, thumb];
}

export class Dearrow {
  host = new Host();
  kept: Record<string, any> | undefined = undefined;
  asked: string[] = [];

  /** Videos whose Dearrow button was clicked: they show the other way from Dearrow By Default until Yapfast restarts, as Vencord's embeds do. */
  flipped: string[] = [];

  withKept() {
    if (this.kept == null) {
      this.kept = getStored(this.host, "kept") ?? Object.create(null);
    }
    return this.kept;
  }

  arrived(id: string, answer: any) {
    h.remove(this.asked, id);
    let branding;
    const bodyTextResult = httpBodyText(answer);
    if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
      const body = bodyTextResult[1];
      branding = readBranding(body);
    } else if (!h.failed(bodyTextResult) && bodyTextResult[0] === 404) {
      branding = [undefined, undefined];
    } else {
      return;
    }
    const kept = this.withKept();
    h.insert(kept, id, branding);
    while (h.len(kept) > KEPT) {
      const first = h.keys(kept).next();
      if (first != null) {
        h.remove(kept, first);
      }
    }
    const snapshot = h.clone(kept);
    putStored(this.host, "kept", snapshot);
    redecorate();
  }

  decorate(request: DecorateRequest) {
    if (
      request.body.length === 0 ||
      !h.contains(request.body, "yout") ||
      (request.own && !this.host.boolean("mine"))
    )
      return;
    const replace = this.host.string("replace_elements");
    const entry = [replace !== "thumbnails", replace !== "titles"] as const;
    const [titles, thumbs] = entry;
    const nextEntry = [this.host.boolean("dearrow_by_default"), !this.host.boolean("hide_button")] as const;
    const [byDefault, button] = nextEntry;
    const most = Math.min(Math.trunc(Math.max(integerSetting(this.host, "most"), 1)), 16);
    let rows = [];
    for (const item of h.items(h.iter(videos(request.body)).take(most))) {
      const id = item;
      const known = h.clone(h.get(this.withKept(), id));
      if (known == null) {
        if (h.insert(this.asked, h.clone(id))) {
          const url = `https://sponsor.ajay.app/api/branding?videoID=${id}`;
          const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), `branding:${id}`);
          if (answer != null) {
            this.arrived(id, answer);
          }
        }
        continue;
      }
      const [title, thumb] = known;
      const nextTitle = h.filter(title, (nextItem) => titles);
      const nextThumb = h.filter(thumb, (nextItem) => thumbs);
      if (nextTitle == null && nextThumb == null) continue;
      const on = byDefault !== h.contains(this.flipped, id);
      if (!on && !button) continue;
      if (rows.length !== 0) {
        rows.push(uiLib.row([uiLib.divider()]));
      }
      let head = [uiLib.muted("YouTube")];
      if (button) {
        const logo = uiLib.image(on ? "asset:assets/logo.png" : "asset:assets/logo-off.png", "Dearrow");
        logo.id = `dearrow.${id}`;
        logo.width = 24;
        logo.height = 24;
        head = h.append(
          head,
          uiLib.at_end(
            uiLib.tip(logo, on ? "This embed has been dearrowed, click to restore" : "Click to dearrow"),
          ),
        );
      }
      rows.push(uiLib.row(head));
      if (!on) continue;
      if (nextTitle != null) {
        const heading = uiLib.heading(nextTitle);
        heading.tone = "accent";
        rows.push(uiLib.row([heading]));
      }
      if (nextThumb != null) {
        const src = `https://dearrow-thumb.ajay.app/api/v1/getThumbnail?videoID=${id}&time=${nextThumb}`;
        const picture = uiLib.image(src, nextTitle ?? "DeArrow thumbnail");
        picture.width = 400;
        picture.height = 225;
        rows.push(uiLib.row([picture]));
      }
    }
    if (rows.length === 0) return;
    return Decoration.card(uiLib.tree(rows)).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.withKept();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      const id = h.strip_prefix(tag, "branding:");
      if (id != null) {
        this.arrived(id, answer);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      this.clicked(id);
    }
  }

  clicked(id: string) {
    const video = h.strip_prefix(id, "dearrow.");
    if (video != null) {
      if (!h.remove(this.flipped, video)) {
        h.insert(this.flipped, video);
      }
      redecorate();
    }
  }
}

const plugin = new Dearrow();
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
