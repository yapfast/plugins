import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export const KEPT = 400;
export function is_id(text) {
  return (
    h.equal(h.len(text), 11) &&
    h.all(
      h.bytes(text),
      (b) => h.is_ascii_alphanumeric(b) || h.equal(b, "-".charCodeAt(0)) || h.equal(b, "_".charCodeAt(0)),
    )
  );
}
export function videos(body) {
  let out = [];
  for (const item1 of h.items(
    h.split(body, (c) => h.is_whitespace(c) || h.equal(c, "<") || h.equal(c, ">")),
  )) {
    let word = item1;
    let value2 = h.otherwise(h.strip_prefix(word, "https://"), () => h.strip_prefix(word, "http://"));
    if (!(value2 != null)) {
      continue;
    }
    let rest = value2;
    let rest3 =
      h.otherwise(
        h.otherwise(h.strip_prefix(rest, "www."), () => h.strip_prefix(rest, "m.")),
        () => h.strip_prefix(rest, "music."),
      ) ?? rest;
    let id4;
    {
      let tail = h.strip_prefix(rest3, "youtu.be/");
      if (tail != null) {
        id4 = h.get(tail, h.range(0, 11));
      } else {
        let tail = h.strip_prefix(rest3, "youtube.com/");
        if (tail != null) {
          let value7;
          let shorts;
          if (
            ((value7 = h.otherwise(
              h.otherwise(h.strip_prefix(tail, "shorts/"), () => h.strip_prefix(tail, "embed/")),
              () => h.strip_prefix(tail, "live/"),
            )),
            value7 != null) &&
            ((shorts = value7), true)
          ) {
            id4 = h.get(shorts, h.range(0, 11));
          } else {
            if (h.starts_with(tail, "watch")) {
              id4 = h.and_then(
                h.find_map(h.split(tail, ["?", "&"]), (part) => h.strip_prefix(part, "v=")),
                (v) => h.get(v, h.range(0, 11)),
              );
            } else {
              id4 = undefined;
            }
          }
        } else {
          id4 = undefined;
        }
      }
    }
    {
      let value8;
      let id10;
      if (
        ((value8 = h.filter(id4, (id9) => is_id(id9))), value8 != null) &&
        ((id10 = value8), true) &&
        !h.any(h.iter(out), (known) => h.equal(known, id10))
      ) {
        out = h.append(out, id10);
      }
    }
  }
  return out;
}
export function clean(title) {
  return h
    .collect(
      h.map(
        h.split(title, " "),
        (word) => h.filter(h.strip_prefix(word, ">"), (rest) => !h.is_empty(rest)) ?? word,
      ),
    )
    .join(" ");
}
export function read_branding(body) {
  let value11 = h.json(body);
  if (!!h.failed(value11)) {
    return [undefined, undefined];
  }
  let value = value11;
  let title = h.filter(
    h.map(
      h.and_then(
        h.filter(h.as_i64(value?.["titles"][0]?.["votes"]), (votes) => votes >= 0),
        (arg12) => h.as_str(value?.["titles"][0]?.["title"]),
      ),
      clean,
    ),
    (title) => !h.is_empty(title.trim()),
  );
  let first = value?.["thumbnails"][0];
  let thumb = h.and_then(
    h.filter(h.as_i64(first?.["votes"]), (votes) => votes >= 0 && !h.equal(first?.["original"], true)),
    (arg13) => h.as_f64(first?.["timestamp"]),
  );
  return [title, thumb];
}
export class Dearrow {
  host = new hostLib.Host();
  kept = undefined;
  asked = [];
  flipped = [];
  $kept() {
    if (this.kept == null) {
      this.kept = hostLib.get(this.host, "kept") ?? Object.create(null);
    }

    return this.kept;
  }
  $arrived(id, answer) {
    h.remove(this.asked, id);
    let branding14;
    {
      const value15 = hostLib.body_text(answer);
      if (!h.failed(value15) && value15[0] === 200) {
        let body = value15[1];
        branding14 = read_branding(body);
      } else if (!h.failed(value15) && value15[0] === 404) {
        branding14 = [undefined, undefined];
      } else {
        return;
      }
    }
    let kept = this.$kept();
    h.insert(kept, id, branding14);
    while (h.len(kept) > KEPT) {
      let first = h.clone(h.keys(kept).next());
      {
        let first17 = first;
        if (first17 != null) {
          h.remove(kept, first17);
        }
      }
    }

    let snapshot = h.clone(kept);
    hostLib.put(this.host, "kept", snapshot);
    indexLib.redecorate();
  }
  $decorate(request) {
    if (
      h.is_empty(request.body) ||
      !h.contains(request.body, "yout") ||
      (request.own && !this.host.boolean("mine"))
    ) {
      return undefined;
    }

    let replace = this.host.string("replace_elements");
    let value18 = [!h.equal(replace, "thumbnails"), !h.equal(replace, "titles")];
    let titles = value18[0];
    let thumbs = value18[1];
    let value19 = [this.host.boolean("dearrow_by_default"), !this.host.boolean("hide_button")];
    let by_default = value19[0];
    let button = value19[1];
    let most = Math.min(h.integer(Math.max(hostLib.integer(this.host, "most"), 1)), 16);
    let rows = [];
    for (const item20 of h.items(h.iter(videos(request.body)).take(most))) {
      let id = item20;
      let known = h.clone(h.get(this.$kept(), id));
      let value21 = known;
      if (!(value21 != null)) {
        if (h.insert(this.asked, h.clone(id))) {
          let url = `https://sponsor.ajay.app/api/branding?videoID=${id}`;
          {
            let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), `branding:${id}`);
            if (answer != null) {
              this.$arrived(id, answer);
            }
          }
        }

        continue;
      }
      let title = value21[0];
      let thumb = value21[1];
      let title24 = h.filter(title, (arg23) => titles);
      let thumb26 = h.filter(thumb, (arg25) => thumbs);
      if (title24 == null && thumb26 == null) {
        continue;
      }

      let on = !h.equal(by_default, h.contains(this.flipped, id));
      if (!on && !button) {
        continue;
      }

      if (!h.is_empty(rows)) {
        rows = h.append(rows, uiLib.row([uiLib.divider()]));
      }

      let head = [uiLib.muted("YouTube")];
      if (button) {
        let logo = uiLib.image(
          (() => {
            if (on) {
              return "asset:assets/logo.png";
            } else {
              return "asset:assets/logo-off.png";
            }
          })(),
          "Dearrow",
        );
        logo["id"] = `dearrow.${id}`;
        logo["width"] = 24;
        logo["height"] = 24;
        head = h.append(
          head,
          uiLib.at_end(
            uiLib.tip(
              logo,
              (() => {
                if (on) {
                  return "This embed has been dearrowed, click to restore";
                } else {
                  return "Click to dearrow";
                }
              })(),
            ),
          ),
        );
      }

      rows = h.append(rows, uiLib.row(head));
      if (!on) {
        continue;
      }

      {
        let title28 = title24;
        if (title28 != null) {
          let heading = uiLib.heading(title28);
          heading["tone"] = "accent";
          rows = h.append(rows, uiLib.row([heading]));
        }
      }
      {
        let time = thumb26;
        if (time != null) {
          let src = `https://dearrow-thumb.ajay.app/api/v1/getThumbnail?videoID=${id}&time=${time}`;
          let picture = uiLib.image(src, title24 ?? "DeArrow thumbnail");
          picture["width"] = 400;
          picture["height"] = 225;
          rows = h.append(rows, uiLib.row([picture]));
        }
      }
    }
    if (h.is_empty(rows)) {
      return undefined;
    }

    return indexLib.Decoration.card(uiLib.tree(rows)).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$kept();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.redecorate();
    }

    for (const item30 of h.items(answers.replies)) {
      let tag = item30[0];
      let answer = item30[1];
      {
        let id = h.strip_prefix(tag, "branding:");
        if (id != null) {
          this.$arrived(id, answer);
        }
      }
    }
  }
  $input(_ctx, input) {
    let value32;
    let id;
    if (((value32 = input), value32?.kind === "widget") && ((id = value32.id), true)) {
      this.$clicked(id);
    }
  }
  $clicked(id) {
    let video = h.strip_prefix(id, "dearrow.");
    if (video != null) {
      if (!h.remove(this.flipped, video)) {
        h.insert(this.flipped, video);
      }

      indexLib.redecorate();
    }
  }
}
const plugin = new Dearrow();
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
