import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as messageLib from "../../kit/message";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEPT = 200;
export const PICTURE_HOSTS = [
  "cdn.discordapp.com",
  "media.discordapp.net",
  "images-ext-1.discordapp.net",
  "images-ext-2.discordapp.net",
];
export function key(id) {
  return textLib.discord_id(id) ?? id;
}
export function links(body) {
  let out = [];
  for (const item1 of h.items(h.split(body, h.is_whitespace))) {
    let word = item1;
    let value2 = h.otherwise(h.find(word, "http://"), () => h.find(word, "https://"));
    if (!(value2 != null)) {
      continue;
    }
    let start = value2;
    let link = word.slice(start, undefined);
    {
      let end = h.find(link, ">");
      if (end != null) {
        link = link.slice(0, end);
      }
    }
    link = h.trim_end_matches(link, [".", ",", ";", "!", "?", '"', "'"]);
    if (h.ends_with(link, ")") && !h.contains(link, "(")) {
      link = link.slice(0, h.len(link) - 1);
    }

    if (
      h.len(link) > h.len("https://x") &&
      h.len(link) <= 2048 &&
      !h.any(h.iter(out), (known) => h.equal(known, link))
    ) {
      out = h.append(out, link);
    }
  }
  return out;
}
export function is_id(word) {
  return (
    h.equal(h.len(word), 11) &&
    h.all(
      h.bytes(word),
      (b) => h.is_ascii_alphanumeric(b) || h.equal(b, "_".charCodeAt(0)) || h.equal(b, "-".charCodeAt(0)),
    )
  );
}
export function start_seconds(value) {
  let total = 0;
  let number = "";
  for (const item4 of h.items(h.chars(value))) {
    let c = item4;
    if (h.is_ascii_digit(c)) {
      number = h.append(number, c);
      continue;
    }

    let value5 = h.parse(number);
    if (!!h.failed(value5)) {
      return 0;
    }
    let n = value5;
    number = h.clear(number);
    total += (() => {
      const value6 = c;
      if (value6 === "h") {
        return n * 3600;
      } else if (value6 === "m") {
        return n * 60;
      } else if (value6 === "s") {
        return n;
      } else {
        return 0;
      }
    })();
  }
  if (h.is_empty(number)) {
    return total;
  } else {
    return total + (h.parse(number) ?? 0);
  }
}
export function query_value(query, name) {
  try {
    return h.find_map(h.split(query, "&"), (pair) => {
      try {
        return h.strip_prefix(h.requireValue(h.strip_prefix(pair, name)), "=");
      } catch (error) {
        return h.propagate(error);
      }
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function normalise(url) {
  let value7 = h.split_once(url, "://");
  if (!(value7 != null)) {
    return url;
  }
  let scheme = value7[0];
  let rest = value7[1];
  let value9 = h.map_or(h.split_once(rest, "?"), [rest, ""], (arg8) => {
    let a = arg8[0];
    let b = arg8[1];
    return [a, b];
  });
  let host_path = value9[0];
  let query = value9[1];
  let query10 = h.split(query, "#").next() ?? "";
  let value12 = h.map_or(h.split_once(host_path, "/"), [host_path, ""], (arg11) => {
    let a = arg11[0];
    let b = arg11[1];
    return [a, b];
  });
  let host = value12[0];
  let path = value12[1];
  let path13 = h.split(path, "#").next() ?? "";
  let bare = h.otherwise(h.strip_prefix(host, "www."), () => h.strip_prefix(host, "m.")) ?? host;
  {
    const value14 = bare;
    if (value14 === "youtu.be" || value14 === "youtube.com") {
      let parts = h.split(path13, "/");
      let id15;
      if (h.equal(bare, "youtu.be")) {
        id15 = h.map(parts.next(), h.to_owned);
      } else {
        const value16 = parts.next();
        if (value16 != null && (value16 === "embed" || value16 === "v" || value16 === "shorts")) {
          id15 = h.map(parts.next(), h.to_owned);
        } else if (value16 != null && value16 === "watch") {
          id15 = h.map(query_value(query10, "v"), h.to_owned);
        } else {
          id15 = undefined;
        }
      }

      let value19 = h.filter(
        h.map(id15, (id18) => h.joinText(h.chars(id18).take(11))),
        (id17) => is_id(id17),
      );
      if (!(value19 != null)) {
        return url;
      }
      let id20 = value19;
      let start = h.map_or(
        h.otherwise(query_value(query10, "start"), () => query_value(query10, "t")),
        0,
        start_seconds,
      );
      let tail21;
      if (start > 0) {
        tail21 = `&start=${start}`;
      } else {
        tail21 = "";
      }

      return `https://www.youtube.com/watch?v=${id20}${tail21}`;
    } else if (value14 === "x.com") {
      let tail22;
      if (h.len(host_path) > h.len(host)) {
        tail22 = host_path.slice(h.len(host), undefined);
      } else {
        tail22 = "";
      }

      let query23;
      if (h.is_empty(query10)) {
        query23 = "";
      } else {
        query23 = `?${query10}`;
      }

      return `${scheme}://${host.slice(0, h.len(host) - h.len(bare))}twitter.com${tail22}${query23}`;
    } else if (value14 === "tiktok.com" && (() => h.equal(host, bare) || h.equal(host, `www.${bare}`))()) {
      if (query_value(query10, "enable_tiktok_webview") != null) {
        return url;
      }

      let base = h.split(url, "?").next() ?? url;
      if (h.is_empty(query10)) {
        return `${base}?enable_tiktok_webview=true`;
      } else {
        return `${base}?${query10}&enable_tiktok_webview=true`;
      }
    } else {
      return url;
    }
  }
}
export function without_embed(body, embeds) {
  return h.collect(
    h.filter(h.iter(links(body)), (link) => {
      let wanted = normalise(link);
      return !h.any(h.iter(embeds), (url) => h.equal(url, wanted) || h.equal(url, link));
    }),
  );
}
export function host_of(url) {
  return h.and_then(h.strip_prefix(url, "https://"), (rest) => h.split(rest, ["/", "?", "#"]).next()) ?? "";
}
export function picture(embed) {
  try {
    return h.find_map(h.iter([embed.image, embed.thumbnail, embed.video]), (field) => {
      try {
        return h.find_map(h.iter(["proxy_url", "url"]), (name) => {
          try {
            let src = h.requireValue(h.as_str(h.requireValue(h.get(field, name))));
            return h.contains(PICTURE_HOSTS, host_of(src)) ? (() => src)() : undefined;
          } catch (error) {
            return h.propagate(error);
          }
        });
      } catch (error) {
        return h.propagate(error);
      }
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function card(embed, pictures) {
  let cells = [];
  let site = messageLib.Embed.prototype.$provider_name.call(embed);
  if (!h.is_empty(site)) {
    cells = h.append(cells, uiLib.row([uiLib.small(uiLib.muted(site))]));
  }

  let author = messageLib.Embed.prototype.$author_name.call(embed);
  if (!h.is_empty(author)) {
    cells = h.append(cells, uiLib.row([uiLib.small(uiLib.text(author))]));
  }

  if (!h.is_empty(embed.title)) {
    cells = h.append(cells, uiLib.row([uiLib.embed_title(uiLib.clip(embed.title, 256))]));
  }

  if (!h.is_empty(embed.description)) {
    cells = h.append(cells, uiLib.row([uiLib.text(uiLib.clip(embed.description, 600))]));
  }

  {
    let value24;
    let src;
    if (pictures && ((value24 = picture(embed)), value24 != null) && ((src = value24), true)) {
      cells = h.append(
        cells,
        uiLib.row([
          uiLib.image(
            src,
            (() => {
              if (h.is_empty(embed.title)) {
                return embed.url;
              } else {
                return embed.title;
              }
            })(),
          ),
        ]),
      );
    }
  }
  let footer = messageLib.words_of(embed.footer);
  if (!h.is_empty(footer)) {
    cells = h.append(cells, uiLib.row([uiLib.small(uiLib.muted(footer))]));
  }

  if (h.is_empty(cells)) {
    cells = h.append(cells, uiLib.row([uiLib.muted(embed.url)]));
  }

  return uiLib.embed(
    messageLib.Embed.prototype.$colour_code.call(embed) ?? "",
    h.map(h.iter(cells), (row) => h.clone(row?.["cells"][0])),
  );
}
export class Show {
  host = new hostLib.Host();
  shown = Object.create(null);
  order = [];
  hidden = [];
  asked = Object.create(null);
  $say(words) {
    if (this.host.boolean("failure_toast")) {
      uiLib.toast(words);
    }
  }
  $keep(id, embeds) {
    if (h.insert(this.shown, id, embeds) == null) {
      h.push_back(this.order, id);
      while (h.len(this.order) > KEPT) {
        let old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.shown, old);
        }
      }
    }
  }
  $show(target, room) {
    let value26 = room;
    if (!(value26 != null)) {
      return;
    }
    let room27 = value26;
    let id = key(target);
    h.remove(this.hidden, id);
    this.$ask("messages.get", { room: room27, message: target }, `get:${id}`);
    indexLib.redecorate();
  }
  $remove(target, room) {
    let id = key(target);
    let had_shown = h.remove(this.shown, id) != null;
    h.retain(this.order, (known) => !h.equal(known, id));
    h.insert(this.hidden, h.clone(id));
    {
      let value28;
      let room29;
      if (!had_shown && ((value28 = room), value28 != null) && ((room29 = value28), true)) {
        this.$ask("messages.get", { room: room29, message: target }, `rm:${id}`);
      }
    }
    indexLib.redecorate();
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let id = h.strip_prefix(tag, "rm:");
    if (id != null) {
      let value32 = answer;
      if (!h.has(value32, "ok")) {
        return;
      }
      let value = value32.ok;
      let value33 = value;
      if (!!h.failed(value33)) {
        return;
      }
      let message = value33;
      if (h.is_empty(message.embeds)) {
        h.remove(this.hidden, id);
        this.$say("This message has no embeds");
        indexLib.redecorate();
      }
    } else {
      let id = h.strip_prefix(tag, "get:");
      if (id != null) {
        let id35 = id;
        let value36 = answer;
        if (!h.has(value36, "ok")) {
          this.$say("Failed to get embed");
          return;
        }
        let value = value36.ok;
        let value37 = value;
        if (!!h.failed(value37)) {
          this.$say("Failed to get embed");
          return;
        }
        let message = value37;
        let embeds = h.collect(
          h.filter_map(h.iter(message.embeds), (embed) => h.map(h.as_str(embed?.["url"]), h.to_owned)),
        );
        let text38;
        if (h.is_empty(message.body_raw)) {
          text38 = message.body;
        } else {
          text38 = message.body_raw;
        }

        let most = h.integer(h.clamp(hostLib.integer(this.host, "max_links"), 1, 10));
        let wanted = h.collect(h.iter(without_embed(text38, embeds)).take(most));
        if (h.is_empty(wanted)) {
          this.$say(
            (() => {
              if (h.is_empty(links(text38))) {
                return "No links in this message";
              } else {
                return "Every link already has an embed";
              }
            })(),
          );
          return;
        }

        h.insert(this.asked, h.clone(id35), h.clone(wanted));
        this.$ask("discord.unfurl", { urls: wanted }, `unfurl:${id35}`);
      } else {
        let id = h.strip_prefix(tag, "unfurl:");
        if (id != null) {
          let id40 = id;
          let wanted = h.remove(this.asked, id40) ?? "";
          let value41 = messageLib.unfurl_answer(answer);
          if (!(value41 != null)) {
            this.$say("Failed to get embed");
            return;
          }
          let links42 = value41.links;
          let other = value41.other;
          let found = [];
          for (const item43 of h.items(wanted)) {
            let url = item43;
            {
              let value44;
              let link;
              if (
                ((value44 = h.find(h.iter(links42), (link) => h.equal(link.url, url))), value44 != null) &&
                ((link = value44), true)
              ) {
                found = h.extended(found, h.clone(h.iter(link.embeds)));
              }
            }
          }
          found = h.extended(found, other);
          if (h.is_empty(found)) {
            this.$say("No embeds found");
            return;
          }

          this.$keep(id40, found);
          indexLib.redecorate();
        }
      }
    }
  }
  $decorate(request) {
    let id = key(request.message);
    let hidden = h.contains(this.hidden, id);
    let shown = h.get(this.shown, id);
    if (!hidden && shown == null) {
      return undefined;
    }

    let pictures = this.host.boolean("pictures");
    let answer = Object.assign(new indexLib.Decoration(), { hide_embeds: hidden });
    {
      let embeds = shown;
      if (embeds != null) {
        answer.tree = uiLib.tree(h.map(h.iter(embeds), (embed) => card(embed, pictures)));
      }
    }
    return answer.$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.redecorate();
    }

    for (const item46 of h.items(answers.replies)) {
      let tag = item46[0];
      let answer = item46[1];
      this.$reply(tag, answer);
    }
  }
  $input(ctx, input) {
    let value47;
    let action;
    let target;
    if (
      ((value47 = input), value47?.kind === "menu") &&
      ((action = value47.action), true) &&
      ((target = value47.target), true)
    ) {
      const value48 = h.as_str(action);
      if (value48 === "sme-show") {
        this.$show(target, ctx.room);
      } else if (value48 === "sme-remove") {
        this.$remove(target, ctx.room);
      } else {
      }
    }
  }
}
const plugin = new Show();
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
