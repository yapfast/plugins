import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const TENOR_KEY = "3Z0688EVWYKH";
export const GIPHY_KEY = "Gc7131jiJuvI7IdN0HZ1D7nh0ow5BU6g";
export function tenor_locale(locale) {
  return h.replace(locale, "-", "_").toLowerCase();
}
export function giphy_lang(locale) {
  let locale1 = locale.toLowerCase();
  if (h.starts_with(locale1, "zh")) {
    return (() => {
      if (h.contains(locale1, "tw") || h.contains(locale1, "hant")) {
        return "zh-TW";
      } else {
        return "zh-CN";
      }
    })();
  }

  return h.split(locale1, ["-", "_"]).next() ?? "en";
}
export function search_url(provider, query, count, rating, locale) {
  let query2 = textLib.url_encode(query.trim());
  if (h.equal(provider, "giphy")) {
    let base3;
    if (h.is_empty(query2)) {
      base3 = "trending";
    } else {
      base3 = "search";
    }

    let q4;
    if (h.is_empty(query2)) {
      q4 = "";
    } else {
      q4 = `&q=${query2}`;
    }

    let rating5;
    if (h.equal(rating, "any")) {
      rating5 = "";
    } else {
      rating5 = `&rating=${rating}`;
    }

    return `https://api.giphy.com/v1/gifs/${base3}?api_key=${GIPHY_KEY}&lang=${giphy_lang(locale)}${q4}&limit=${count}${rating5}`;
  } else {
    let filter6;
    {
      const value7 = rating;
      if (value7 === "g") {
        filter6 = "&contentfilter=high";
      } else if (value7 === "pg") {
        filter6 = "&contentfilter=medium";
      } else if (value7 === "pg-13") {
        filter6 = "&contentfilter=low";
      } else if (value7 === "r") {
        filter6 = "&contentfilter=off";
      } else {
        filter6 = "";
      }
    }
    let value8 = (() => {
      if (h.is_empty(query2)) {
        return ["trending", ""];
      } else {
        return ["search", `&q=${query2}`];
      }
    })();
    let base = value8[0];
    let q = value8[1];
    return `https://api.tenor.com/v1/${base}?key=${TENOR_KEY}&locale=${tenor_locale(locale)}${q}&limit=${count}${filter6}`;
  }
}
export function share_url(id, query, locale) {
  return `https://api.tenor.com/v1/registershare?key=${TENOR_KEY}&locale=${tenor_locale(locale)}&id=${textLib.url_encode(id)}&q=${textLib.url_encode(query.trim())}`;
}
export function parse(provider, text) {
  try {
    let value9 = h.json(text);
    if (!!h.failed(value9)) {
      return [];
    }
    let value = value9;
    if (h.equal(provider, "giphy")) {
      return h.collect(
        h.filter_map(h.iter(h.as_array(value?.["data"])), (g) => {
          try {
            return Object.assign(new Gif(), {
              id: h.as_str(g?.["id"]) ?? "",
              title: h.as_str(g?.["title"]) ?? "",
              preview: h.requireValue(
                h.as_str(g?.["images"]?.["fixed_height_small_still"]?.["url"]) ??
                  h.as_str(g?.["images"]?.["fixed_height_still"]?.["url"]) ??
                  h.as_str(g?.["images"]?.["fixed_height_small"]?.["url"]) ??
                  h.as_str(g?.["images"]?.["original"]?.["url"]),
              ),
              link: h.requireValue(h.as_str(g?.["url"])),
            });
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
    } else {
      return h.collect(
        h.filter_map(h.iter(h.as_array(value?.["results"])), (g) => {
          try {
            let media = g?.["media"]?.[0];
            return Object.assign(new Gif(), {
              id: h.as_str(g?.["id"]) ?? "",
              title:
                h.filter(h.as_str(g?.["title"]), (t) => !h.is_empty(t)) ?? h.as_str(g?.["h1_title"]) ?? "",
              preview: h.requireValue(
                h.filter(h.as_str(media?.["tinygif"]?.["preview"]), (p) => !h.is_empty(p)) ??
                  h.as_str(media?.["tinygif"]?.["url"]) ??
                  h.as_str(media?.["gif"]?.["url"]),
              ),
              link: h.requireValue(h.as_str(g?.["itemurl"])),
            });
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export function merge(each) {
  h.sort_by_key(each, (arg10) => {
    let provider = arg10[0];
    return !h.equal(provider, "tenor");
  });
  let longest =
    h.max(
      h.map(h.iter(each), (arg11) => {
        let gifs = arg11[1];
        return h.len(gifs);
      }),
    ) ?? 0;
  let out = [];
  for (const item12 of h.items(h.range(0, longest))) {
    let i = item12;
    for (const item13 of h.items(each)) {
      let gifs = item13[1];
      {
        let gif = h.get(gifs, i);
        if (gif != null) {
          out = h.append(out, h.clone(gif));
        }
      }
    }
  }
  return out;
}
export class Gif {
  id = "";
  title = "";
  preview = "";
  link = "";
}
export class Gifs {
  host = new hostLib.Host();
  room = "";
  query = "";
  results = [];
  each = [];
  waiting = 0;
  loading = false;
  error = "";
  chosen = undefined;
  started = false;
  locale = "";
  $provider() {
    return h.otherwise(h.clone(this.chosen), () => this.host.string("provider"));
  }
  $providers() {
    let provider = this.$provider();
    if (!h.equal(provider, "klipy") && this.host.boolean("both")) {
      return ["tenor", "giphy"];
    } else {
      return [provider];
    }
  }
  $draw() {
    const PROVIDERS = ["Tenor", "Giphy", "Klipy"];
    let provider = this.$provider();
    let shown15;
    {
      const value16 = h.as_str(provider);
      if (value16 === "giphy") {
        shown15 = PROVIDERS[1];
      } else if (value16 === "klipy") {
        shown15 = PROVIDERS[2];
      } else {
        shown15 = PROVIDERS[0];
      }
    }
    let searching17;
    if (h.len(this.$providers()) > 1) {
      searching17 = "Search Tenor and Giphy";
    } else {
      searching17 = `Search ${shown15}`;
    }

    let rows = [
      uiLib.row([
        uiLib.input("q", searching17, this.query),
        uiLib.icon_button("search", "search", "Search"),
        uiLib.tip(uiLib.dropdown("provider", "", PROVIDERS, shown15), "Provider"),
      ]),
    ];
    if (h.equal(provider, "klipy")) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "gif",
            "Klipy is Discord's own GIF search",
            "Yapfast's own GIF tab searches it. Pick Tenor or Giphy above to search here.",
          ),
        ]),
      );
      uiLib.set_slot("picker.tab", uiLib.tree(rows));
      return;
    }

    if (this.loading) {
      rows = h.append(rows, uiLib.row([uiLib.spinner("Looking for GIFs")]));
    } else {
      if (!h.is_empty(this.error)) {
        rows = h.append(rows, uiLib.row([uiLib.empty_state("search", this.error, "")]));
      } else {
        if (h.is_empty(this.results) && this.started) {
          rows = h.append(rows, uiLib.row([uiLib.empty_state("gif", "No GIFs found", "Try other words.")]));
        }
      }
    }

    let cells = h.collect(
      h.map(h.enumerate(h.iter(this.results)).take(24), (arg18) => {
        let i = arg18[0];
        let gif = arg18[1];
        let cell = uiLib.image(gif.preview, gif.title);
        cell["id"] = `g${i}`;
        return uiLib.tip(cell, gif.title);
      }),
    );
    if (!h.is_empty(cells)) {
      rows = h.append(rows, uiLib.row([uiLib.grid(2, cells)]));
    }

    uiLib.set_slot("picker.tab", uiLib.tree(rows));
  }
  $search() {
    let providers = this.$providers();
    if (h.equal(providers, ["klipy"])) {
      this.results = h.clear(this.results);
      this.$draw();
      return;
    }

    let count = h.integer(h.clamp(hostLib.integer(this.host, "count"), 3, 24));
    let each_count19;
    if (h.len(providers) > 1) {
      each_count19 = h.div_ceil(count, h.len(providers));
    } else {
      each_count19 = count;
    }

    {
      let value20;
      let app;
      if (
        h.is_empty(this.locale) &&
        ((value20 = this.host.ask("app.locale", {}, "locale")), value20 != null && h.has(value20, "ok")) &&
        ((app = value20.ok), true)
      ) {
        this.locale = h.as_str(app?.["locale"]) ?? "en-US";
      }
    }
    let rating = this.host.string("rating");
    let urls = h.collect(
      h.map(h.iter(providers), (provider) => [
        h.clone(provider),
        search_url(provider, this.query, each_count19, rating, this.locale),
      ]),
    );
    this.error = h.clear(this.error);
    this.loading = true;
    this.started = true;
    this.each = h.clear(this.each);
    this.waiting = h.len(urls);
    for (const item21 of h.items(urls)) {
      let provider = item21[0];
      let url = item21[1];
      let tag = `gifs:${provider}`;
      {
        let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), tag);
        if (answer != null) {
          this.$reply(tag, answer);
        }
      }
    }
    if (this.loading) {
      this.$draw();
    }
  }
  $reply(tag, answer) {
    let value23 = h.strip_prefix(tag, "gifs:");
    if (!(value23 != null)) {
      return;
    }
    let provider = value23;
    if (this.waiting > 1) {
      this.waiting -= 1;
      {
        let value24;
        let text;
        if (
          ((value24 = hostLib.body_text(answer)), !h.failed(value24) && value24[0] === 200) &&
          ((text = value24[1]), true)
        ) {
          this.each = h.append(this.each, [provider, parse(provider, text)]);
        }
      }
      return;
    }

    this.waiting = 0;
    this.loading = false;
    if (!h.is_empty(this.each)) {
      {
        let value25;
        let text;
        if (
          ((value25 = hostLib.body_text(answer)), !h.failed(value25) && value25[0] === 200) &&
          ((text = value25[1]), true)
        ) {
          this.each = h.append(this.each, [provider, parse(provider, text)]);
        }
      }
      this.results = merge(h.take(this.each, (next) => (this.each = next)));
      this.$draw();
      return;
    }

    {
      const value26 = hostLib.body_text(answer);
      if (!h.failed(value26) && value26[0] === 200) {
        let text = value26[1];
        this.results = parse(provider, text);
      } else if (!h.failed(value26) && (value26[0] === 401 || value26[0] === 403)) {
        this.results = h.clear(this.results);
        this.error = "Couldn't search: the provider refused the request";
      } else if (!h.failed(value26)) {
        let status = value26[0];

        this.results = h.clear(this.results);
        this.error = `Couldn't search: the provider answered ${status}`;
      } else if (h.failed(value26)) {
        let why = value26.failure;

        this.results = h.clear(this.results);
        this.error = `Couldn't search: ${why}`;
      }
    }
    this.$draw();
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Provider", [form(["provider", "both"])]);
    rows = h.extended(rows, uiLib.group("Picker", [form(["when_picked", "count", "rating"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $pick(index, room) {
    let value27 = h.clone(h.get(this.results, index));
    if (!(value27 != null)) {
      return;
    }
    let gif = value27;
    let room28;
    if (h.is_empty(room)) {
      room28 = h.clone(this.room);
    } else {
      room28 = room;
    }

    if (h.equal(this.host.string("when_picked"), "insert")) {
      hostLib.post("composer.insert", { room: room28, text: `${gif.link} ` });
    } else {
      hostLib.post("messages.send", { room: room28, body: gif.link });
    }

    if (h.contains(gif.link, "tenor.com") && !h.is_empty(gif.id)) {
      this.host.ask(
        "http.fetch",
        h.http_HttpRequest_get(share_url(gif.id, this.query, this.locale)),
        "share",
      );
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
      this.$page();
    }

    for (const item29 of h.items(answers.replies)) {
      let tag = item29[0];
      let answer = item29[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value30;
      if (((value30 = event), value30?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value31 = input;
    if (!(value31?.kind === "widget")) {
      return;
    }
    let slot = value31.slot;
    let id = value31.id;
    let value = value31.value;
    let subject = value31.subject;
    if (h.equal(slot, "settings.page") && h.equal(id, "#opened")) {
      this.$page();
    }

    if (!h.equal(slot, "picker.tab")) {
      return;
    }

    {
      const value32 = h.as_str(id);
      if (value32 === "q") {
        this.query = value;
      } else if (value32 === "provider") {
        this.chosen = value.toLowerCase();
        this.results = h.clear(this.results);
        this.$search();
      } else if (value32 === "search") {
        this.$search();
      } else {
        let other = value32;

        let value33;
        let index;
        if (
          ((value33 = h.and_then(h.strip_prefix(other, "g"), (n) => h.ok(h.parse(n)))), value33 != null) &&
          ((index = value33), true)
        ) {
          this.$pick(index, subject);
        }
      }
    }
  }
}
const plugin = new Gifs();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
