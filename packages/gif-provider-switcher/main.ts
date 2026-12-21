import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, httpBodyText, integerSetting, post } from "../../kit/host";
import { url_encode } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const TENOR_KEY = "3Z0688EVWYKH";
export const GIPHY_KEY = "Gc7131jiJuvI7IdN0HZ1D7nh0ow5BU6g";

/** Tenor's `locale` as Vencord sends it: the app's, `-` for `_`, lower case. */
export function tenorLocale(locale: string) {
  return h.replace(locale, "-", "_").toLowerCase();
}

/** Giphy's `lang` as Vencord sends it: two letters, or `zh-CN` / `zh-TW`. */
export function giphyLang(locale: string) {
  const nextLocale = locale.toLowerCase();
  if (nextLocale.startsWith("zh"))
    return h.contains(nextLocale, "tw") || h.contains(nextLocale, "hant") ? "zh-TW" : "zh-CN";
  return h.split(nextLocale, ["-", "_"]).next() ?? "en";
}

/** The search address (Vencord's: Tenor's v1 API and Giphy's v1 API with the keys above; no query asks for what is trending). */
export function searchUrl(provider: string, query: string, count: number, rating: string, locale: string) {
  const nextQuery = url_encode(query.trim());
  if (provider === "giphy") {
    const base = nextQuery.length === 0 ? "trending" : "search";
    const q4 = nextQuery.length === 0 ? "" : `&q=${nextQuery}`;
    const nextRating = rating === "any" ? "" : `&rating=${rating}`;
    return `https://api.giphy.com/v1/gifs/${base}?api_key=${GIPHY_KEY}&lang=${giphyLang(locale)}${q4}&limit=${count}${nextRating}`;
  } else {
    let filter;
    if (rating === "g") {
      filter = "&contentfilter=high";
    } else if (rating === "pg") {
      filter = "&contentfilter=medium";
    } else if (rating === "pg-13") {
      filter = "&contentfilter=low";
    } else if (rating === "r") {
      filter = "&contentfilter=off";
    } else {
      filter = "";
    }
    const entry = nextQuery.length === 0 ? ["trending", ""] : ["search", `&q=${nextQuery}`];
    const [base, q] = entry;
    return `https://api.tenor.com/v1/${base}?key=${TENOR_KEY}&locale=${tenorLocale(locale)}${q}&limit=${count}${filter}`;
  }
}

/** Tenor's `registershare`, which the original asks when a GIF is picked. */
export function shareUrl(id: string, query: string, locale: string) {
  return `https://api.tenor.com/v1/registershare?key=${TENOR_KEY}&locale=${tenorLocale(locale)}&id=${url_encode(id)}&q=${url_encode(query.trim())}`;
}

/** The GIFs in an answer. */
export function parse(provider: string, text: string) {
  try {
    const jsonResult = h.json(text);
    if (h.failed(jsonResult)) return [];
    const value = jsonResult;
    if (provider === "giphy")
      return h.collect(
        h.filter_map(h.iter(h.as_array(value?.data)), (g) => {
          try {
            return Object.assign(new Gif(), {
              id: h.as_str(g?.id) ?? "",
              title: h.as_str(g?.title) ?? "",
              preview: h.requireValue(
                h.as_str(g?.images?.fixed_height_small_still?.url) ??
                  h.as_str(g?.images?.fixed_height_still?.url) ??
                  h.as_str(g?.images?.fixed_height_small?.url) ??
                  h.as_str(g?.images?.original?.url),
              ),
              link: h.requireValue(h.as_str(g?.url)),
            });
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
    return h.collect(
      h.filter_map(h.iter(h.as_array(value?.results)), (g) => {
        try {
          const media = g?.media?.[0];
          return Object.assign(new Gif(), {
            id: h.as_str(g?.id) ?? "",
            title: h.filter(h.as_str(g?.title), (t) => !h.is_empty(t)) ?? h.as_str(g?.h1_title) ?? "",
            preview: h.requireValue(
              h.filter(h.as_str(media?.tinygif?.preview), (p) => !h.is_empty(p)) ??
                h.as_str(media?.tinygif?.url) ??
                h.as_str(media?.gif?.url),
            ),
            link: h.requireValue(h.as_str(g?.itemurl)),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** Several providers' GIFs, one of each in turn, Tenor's first. */
export function merge(each: [string, Gif[]][]) {
  h.sort_by_key(each, (item) => {
    const provider = item[0];
    return provider !== "tenor";
  });
  const longest =
    h.max(
      h.map(h.iter(each), (item) => {
        const gifs = item[1];
        return gifs.length;
      }),
    ) ?? 0;
  let out = [];
  for (const i of h.items(h.range(0, longest))) {
    for (const nextItem of each) {
      const gifs = nextItem[1];
      const gif = h.get(gifs, i);
      if (gif != null) {
        out.push(h.clone(gif));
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
  host = new Host();
  room = "";
  query = "";
  results: Gif[] = [];

  /** Equicord's several providers: each one's GIFs while both are asked. */
  each: [string, Gif[]][] = [];
  waiting = 0;
  loading = false;
  error = "";

  /** The provider chosen in the tab, over the setting. */
  chosen: string | undefined = undefined;
  started = false;

  /** The app's language, asked once. */
  locale = "";

  provider() {
    return h.otherwise(h.clone(this.chosen), () => this.host.string("provider"));
  }

  /** The providers a search asks: the chosen one, and with Equicord's "several providers" switch both Tenor and Giphy. */
  providers() {
    const provider = this.provider();
    if (provider !== "klipy" && this.host.boolean("both")) return ["tenor", "giphy"];
    return [provider];
  }

  draw() {
    const PROVIDERS = ["Tenor", "Giphy", "Klipy"];
    const provider = this.provider();
    let shown;
    const asStrResult = h.as_str(provider);
    if (asStrResult === "giphy") {
      shown = PROVIDERS[1];
    } else if (asStrResult === "klipy") {
      shown = PROVIDERS[2];
    } else {
      shown = PROVIDERS[0];
    }
    const searching = this.providers().length > 1 ? "Search Tenor and Giphy" : `Search ${shown}`;
    let rows = [
      uiLib.row([
        uiLib.input("q", searching, this.query),
        uiLib.icon_button("search", "search", "Search"),
        uiLib.tip(uiLib.dropdown("provider", "", PROVIDERS, shown), "Provider"),
      ]),
    ];
    if (provider === "klipy") {
      rows.push(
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
      rows.push(uiLib.row([uiLib.spinner("Looking for GIFs")]));
    } else if (this.error.length !== 0) {
      rows.push(uiLib.row([uiLib.empty_state("search", this.error, "")]));
    } else if (this.results.length === 0 && this.started) {
      rows.push(uiLib.row([uiLib.empty_state("gif", "No GIFs found", "Try other words.")]));
    }
    const cells = h.collect(
      h.map(h.enumerate(h.iter(this.results)).take(24), (item) => {
        const [i, gif] = item;
        const cell = uiLib.image(gif.preview, gif.title);
        cell.id = `g${i}`;
        return uiLib.tip(cell, gif.title);
      }),
    );
    if (cells.length !== 0) {
      rows.push(uiLib.row([uiLib.grid(2, cells)]));
    }
    uiLib.set_slot("picker.tab", uiLib.tree(rows));
  }

  search() {
    const providers = this.providers();
    if (h.equal(providers, ["klipy"])) {
      this.results = h.clear(this.results);
      this.draw();
      return;
    }
    const count = Math.trunc(h.clamp(integerSetting(this.host, "count"), 3, 24));
    const eachCount = providers.length > 1 ? h.div_ceil(count, providers.length) : count;
    let entry;
    let app;
    if (
      this.locale.length === 0 &&
      ((entry = this.host.ask("app.locale", {}, "locale")), entry != null && h.has(entry, "ok")) &&
      ((app = h.get(entry, "ok")), true)
    ) {
      this.locale = h.as_str(app?.locale) ?? "en-US";
    }
    const rating = this.host.string("rating");
    const urls = providers.map((provider) => [
      h.clone(provider),
      searchUrl(provider, this.query, eachCount, rating, this.locale),
    ]);
    this.error = h.clear(this.error);
    this.loading = true;
    this.started = true;
    this.each = h.clear(this.each);
    this.waiting = urls.length;
    for (const item of urls) {
      const [provider, url] = item;
      const tag = `gifs:${provider}`;
      const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
    if (this.loading) {
      this.draw();
    }
  }

  handleReply(tag: string, answer: Answer) {
    const stripPrefixResult = h.strip_prefix(tag, "gifs:");
    if (stripPrefixResult == null) return;
    const provider = stripPrefixResult;
    if (this.waiting > 1) {
      this.waiting -= 1;
      const nextBodyTextResult = httpBodyText(answer);
      if (!h.failed(nextBodyTextResult) && nextBodyTextResult[0] === 200) {
        const text = nextBodyTextResult[1];
        this.each.push([provider, parse(provider, text)]);
      }
      return;
    }
    this.waiting = 0;
    this.loading = false;
    if (this.each.length !== 0) {
      const nextBodyTextResult = httpBodyText(answer);
      if (!h.failed(nextBodyTextResult) && nextBodyTextResult[0] === 200) {
        const text = nextBodyTextResult[1];
        this.each.push([provider, parse(provider, text)]);
      }
      this.results = merge(h.take(this.each, (next) => (this.each = next)));
      this.draw();
      return;
    }
    const bodyTextResult = httpBodyText(answer);
    if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
      const text = bodyTextResult[1];
      this.results = parse(provider, text);
    } else if (!h.failed(bodyTextResult) && (bodyTextResult[0] === 401 || bodyTextResult[0] === 403)) {
      this.results = h.clear(this.results);
      this.error = "Couldn't search: the provider refused the request";
    } else if (!h.failed(bodyTextResult)) {
      const status = bodyTextResult[0];
      this.results = h.clear(this.results);
      this.error = `Couldn't search: the provider answered ${status}`;
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      this.results = h.clear(this.results);
      this.error = `Couldn't search: ${why}`;
    }
    this.draw();
  }

  /** The page: Vencord's Provider first, then the keys and the picker. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Provider", [form(["provider", "both"])]);
    rows = h.extended(rows, uiLib.group("Picker", [form(["when_picked", "count", "rating"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  pick(index: number, room: string) {
    const cloneResult = h.clone(h.get(this.results, index));
    if (cloneResult == null) return;
    const gif = cloneResult;
    const nextRoom = room.length === 0 ? this.room : room;
    if (this.host.string("when_picked") === "insert") {
      post("composer.insert", {
        room: nextRoom,
        text: `${gif.link} `,
      });
    } else {
      post("messages.send", {
        room: nextRoom,
        body: gif.link,
      });
    }
    if (h.contains(gif.link, "tenor.com") && !h.is_empty(gif.id)) {
      this.host.ask("http.fetch", h.http_HttpRequest_get(shareUrl(gif.id, this.query, this.locale)), "share");
    }
  }

  activate() {
    this.host.load(manifest);
    this.draw();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
      this.page();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    const subject = input.subject;
    if (slot === "settings.page" && id === "#opened") {
      this.page();
    }
    if (slot !== "picker.tab") return;
    if (id === "q") {
      this.query = value;
    } else if (id === "provider") {
      this.chosen = value.toLowerCase();
      this.results = h.clear(this.results);
      this.search();
    } else if (id === "search") {
      this.search();
    } else {
      const index = h.and_then(h.strip_prefix(id, "g"), (n) => h.ok(h.parse(n)));
      if (index != null) {
        this.pick(index, subject);
      }
    }
  }
}

const plugin = new Gifs();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
