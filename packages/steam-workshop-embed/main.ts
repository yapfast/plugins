import { register, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, integerSetting, post } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";

export const HELD = 300;
export const IN_FLIGHT = 6;
export const RETRY_MS = 1_000;
export const PICTURE_HOST = "images.steamusercontent.com";
export const SERVICE_URL = "https://doggybootsy.com/api/v1/plugins/SteamWorkshopEmbedder/%c";

/** The item an address names: a `steamcommunity.com/sharedfiles/filedetails/?id=` page, or (when `steam` is on) a `steam://url/CommunityFilePage/<id>` link. */
export function itemOf(url: string, steam: boolean) {
  try {
    const allDigits = (id: string) => id.length !== 0 && id.length <= 20 && /^[0-9]*$/.test(id);
    const otherwiseResult = h.otherwise(h.strip_prefix(url, "https://"), () =>
      h.strip_prefix(url, "http://"),
    );
    if (otherwiseResult != null) {
      const rest = otherwiseResult;
      const requireValueResult = h.requireValue(h.split_once(rest, "/"));
      const [host, path] = requireValueResult;
      const nextHost = host.toLowerCase();
      if (nextHost !== "steamcommunity.com" && nextHost !== "www.steamcommunity.com") return;
      const nextRequireValueResult = h.requireValue(h.split_once(path, "?"));
      const [nextPath, query] = nextRequireValueResult;
      if (h.trim_end_matches(nextPath, "/") !== "sharedfiles/filedetails") return;
      const nextQuery = h.split(query, "#").next() ?? "";
      const id = h.requireValue(h.find_map(h.split(nextQuery, "&"), (pair) => h.strip_prefix(pair, "id=")));
      return allDigits(id) ? id : undefined;
    }
    {
      let entry;
      let rest;
      if (
        steam &&
        ((entry = h.strip_prefix(url, "steam://url/CommunityFilePage/")), entry != null) &&
        ((rest = entry), true)
      ) {
        const id = h.split(rest, ["/", "?", "#"]).next() ?? "";
        return allDigits(id) ? id : undefined;
      }
    }
    return;
  } catch (error) {
    return h.propagate(error);
  }
}

export function items(body: string, steam: boolean) {
  let out = [];
  let plain = "";
  let [inline, block] = [false, false];
  const chars = h.collect(h.chars(body));
  let at = 0;
  while (at < chars.length) {
    if (h.starts_with(chars.slice(at), ["`", "`", "`"]) && !inline) {
      block = !block;
      plain += "\n";
      at += 3;
      continue;
    }
    if (chars[at] === "`" && !block) {
      inline = !inline;
      plain += "\n";
      at += 1;
      continue;
    }
    if (!inline && !block) {
      plain += chars[at];
    }
    at += 1;
  }
  const nextText = h.collect(h.chars(plain));
  let nextAt = 0;
  while (nextAt < nextText.length) {
    const rest = h.joinText(h.iter(nextText.slice(nextAt)).take(12));
    const web = rest.startsWith("http://") || rest.startsWith("https://");
    const angleSteam = steam && nextText[nextAt] === "<" && rest.slice(1).startsWith("steam://");
    if (!web && !angleSteam) {
      nextAt += 1;
      continue;
    }
    const start = angleSteam ? nextAt + 1 : nextAt;
    const suppressed = web && nextAt > 0 && nextText[nextAt - 1] === "<";
    let end = start;
    while (
      end < nextText.length &&
      !h.is_whitespace(nextText[end]) &&
      !(() => {
        const nextEnd = nextText[end];
        return nextEnd === "<" || nextEnd === ">" || nextEnd === "(" || nextEnd === ")";
      })()
    ) {
      end += 1;
    }
    const link = h.joinText(h.iter(nextText.slice(start, end)));
    let entry;
    let id;
    if (
      !suppressed &&
      ((entry = itemOf(link, steam)), entry != null) &&
      ((id = entry), true) &&
      !h.contains(out, id)
    ) {
      out.push(id);
    }
    nextAt = Math.max(end, nextAt + 1);
  }
  return out;
}

export function text(value: Json) {
  return h.as_str(value) ?? "";
}

export function parse(body: Json) {
  try {
    const embed = h.requireValue(h.filter(h.get(body, "embed"), (e) => h.is_object(e)));
    const colour =
      h.map(
        h.filter(h.as_u64(embed?.color), (c) => c <= 0xff_ffff),
        (c) => `#${h.format(c, "06x")}`,
      ) ?? 0;
    let footer = text(embed?.footer?.text);
    const when = h.and_then(h.as_str(embed?.timestamp), (t) => h.get(t, h.range(0, 10)));
    if (when != null) {
      footer = h.is_empty(footer) ? when : `${footer} • ${when}`;
    }
    const fields = h.collect(
      h
        .filter(
          h.map(h.iter(h.as_array(embed?.fields)), (f) => [
            text(f?.name),
            text(f?.value),
            h.as_bool(f?.inline) ?? false,
          ]),
          (nextItem) => {
            const [name, value] = nextItem;
            return !h.is_empty(name) || !h.is_empty(value);
          },
        )
        .take(25),
    );
    const item = Object.assign(new Item(), {
      title: text(embed?.title),
      url: text(embed?.url),
      author: text(embed?.author?.name),
      colour,
      description: h.replace(text(embed?.description), "\r", ""),
      fields,
      picture: h.find_map(h.iter(["url", "proxy_url"]), (k) => h.as_str(embed?.thumbnail[k])),
      footer,
    });
    return !h.is_empty(item.title) || !h.is_empty(item.description) ? item : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function clipWords(nextText: string, most: number) {
  if (h.chars(nextText).count() <= most) return nextText;
  const cut = h.joinText(h.chars(nextText).take(most));
  const nextCut = h.map_or(h.rsplit_once(cut, " "), cut, (item) => item[0]);
  return `${h.trim_end_matches(nextCut, [",", ";", ":", "-", " "])}…`;
}

/** An item's page on Steam's site. */
export function pageUrl(id: string) {
  return `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`;
}

export class Item {
  title = "";
  url = "";
  author = "";
  colour = "";
  description = "";
  fields: [string, string, boolean][] = [];
  picture: string | undefined = undefined;
  footer = "";
}

export class Workshop {
  host = new Host();
  held: Record<string, any> = Object.create(null);
  order: string[] = [];
  asked: string[] = [];

  remember(id: string, held: any) {
    if (h.insert(this.held, id, held) == null) {
      this.order.push(id);
      while (this.order.length > HELD) {
        const old = h.remove(this.order, 0);
        h.remove(this.held, old);
      }
    }
  }

  ttlMs() {
    return Math.trunc(h.clamp(integerSetting(this.host, "cache_minutes"), 1, 1440)) * 60_000;
  }

  /** Asks the service for an item's embed unless it is fresh, being asked for or lately failed. */
  ask(id: string) {
    const now = appNowMs();
    let fresh;
    const getResult = h.get(this.held, id);
    if (getResult != null && getResult?.variant === "Item") {
      const at = getResult.data[1];
      fresh = now < at + this.ttlMs();
    } else if (getResult != null && getResult?.variant === "Failed") {
      const at = getResult.data;
      fresh = now < at + RETRY_MS;
    } else if (getResult == null) {
      fresh = false;
    }
    if (fresh || h.contains(this.asked, id) || this.asked.length >= IN_FLIGHT) return;
    h.insert(this.asked, id);
    let address = this.host.string("url");
    if (!h.contains(address, "%c")) {
      address = SERVICE_URL;
    }
    const request = h.http_HttpRequest_get(h.replace(address, "%c", id));
    const answer = this.host.ask("http.fetch", request, `page:${id}`);
    if (answer != null) {
      this.arrived(id, answer);
    }
  }

  arrived(id: string, answer: any) {
    h.remove(this.asked, id);
    const now = appNowMs();
    let held;
    const bodyTextResult = httpBodyText(answer);
    if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
      const body = bodyTextResult[1];
      const item = h.and_then(h.ok(h.json(body)), (json) => parse(json));
      if (item != null) {
        held = {
          variant: "Item",
          data: [item, now],
        };
      } else {
        held = {
          variant: "Failed",
          data: now,
        };
      }
    } else if (!h.failed(bodyTextResult)) {
      const status = bodyTextResult[0];
      h.log_warn(`The service answered ${status} for an item`);
      held = {
        variant: "Failed",
        data: now,
      };
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      h.log_warn(`Steam Workshop Embed: ${why}`);
      held = {
        variant: "Failed",
        data: now,
      };
    }
    if (held?.variant === "Failed") {
      const getResult = h.get(this.held, id);
      if (getResult != null && getResult?.variant === "Item") {
        const old = getResult.data[0];
        const nextOld = h.clone(old);
        this.remember(id, {
          variant: "Item",
          data: [nextOld, h.saturating_sub(now, this.ttlMs()) + RETRY_MS],
        });
      } else {
        this.remember(id, held);
      }
      return;
    }
    this.remember(id, held);
    redecorate();
  }

  card(id: string, item: Item) {
    const h28 = this.host;
    let cells = [];
    if (h28.boolean("show_author") && item.author.length !== 0) {
      cells.push(uiLib.small(uiLib.text(item.author)));
    }
    if (item.title.length !== 0) {
      cells.push(uiLib.link(`web.${id}`, uiLib.clip(item.title, 256)));
    }
    const length = Math.trunc(h.clamp(integerSetting(h28, "description_length"), 40, 4096));
    if (h28.boolean("description") && item.description.length !== 0) {
      cells.push(uiLib.text(clipWords(item.description, length)));
    }
    if (h28.boolean("show_fields")) {
      const inline: [string, string][] = [];
      for (const nextItem of item.fields) {
        const name = nextItem[0];
        const value = nextItem[1];
        const flag = nextItem[2];
        if (flag) {
          inline.push([name, value]);
          continue;
        }
        this.flush(cells, inline);
        cells.push(uiLib.small(uiLib.muted(name)));
        cells.push(uiLib.text(value));
      }
      this.flush(cells, inline);
    }
    let entry;
    let src;
    if (
      h28.boolean("picture") &&
      ((entry = h.filter(item.picture, (src) =>
        h.equal(
          h.and_then(h.strip_prefix(src, "https://"), (r) => h.split(r, ["/", "?"]).next()),
          PICTURE_HOST,
        ),
      )),
      entry != null) &&
      ((src = entry), true)
    ) {
      cells.push(uiLib.image(src, item.title));
    }
    if (h28.boolean("show_footer") && item.footer.length !== 0) {
      cells.push(uiLib.small(uiLib.muted(item.footer)));
    }
    if (h28.boolean("button_steam")) {
      cells.push(uiLib.end_buttons([uiLib.small(uiLib.secondary(`steam.${id}`, "Open in Steam"))]));
    }
    return uiLib.embed(item.colour, cells);
  }

  /** Inline fields side by side, three to a line as Discord lays them out: names over values. */
  flush(cells: Json[], inline: [string, string][]) {
    for (const line of h.items(h.chunks(inline, 3))) {
      const names = h.map(h.iter(line), (nextItem) => {
        const name = nextItem[0];
        return uiLib.small(uiLib.muted(name));
      });
      const values = h.map(h.iter(line), (nextItem) => {
        const value = nextItem[1];
        return uiLib.text(value);
      });
      cells.push(uiLib.grid(h.integer(h.len(line)), h.collect(h.chain(names, values))));
    }
    inline = h.clear(inline);
  }

  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Service", [form(["url", "cache_minutes"])]);
    rows = h.extended(
      rows,
      uiLib.group("Which links", [form(["most", "own", "steam_links", "hide_discord"])]),
    );
    let what = ["picture", "description"];
    if (this.host.boolean("description")) {
      what.push("description_length");
    }
    what = h.extended(what, ["show_author", "show_fields", "show_footer", "button_steam"]);
    rows = h.extended(rows, uiLib.group("What a card shows", [form(what)]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  decorate(request: DecorateRequest) {
    if (request.own && !this.host.boolean("own")) return;
    const nextText = request.body_raw.length === 0 ? request.body : request.body_raw;
    if (!h.contains(nextText, "steam")) return;
    const most = Math.trunc(h.clamp(integerSetting(this.host, "most"), 1, 10));
    const ids = h.collect(h.iter(items(nextText, this.host.boolean("steam_links"))).take(most));
    let cards = [];
    for (const id of ids) {
      this.ask(id);
      const getResult = h.get(this.held, id);
      if (getResult != null && getResult?.variant === "Item") {
        const item = getResult.data[0];
        cards.push(this.card(id, item));
      }
    }
    if (cards.length === 0) return;
    return Object.assign(new Decoration(), {
      tree: uiLib.tree(cards),
      hide_embeds: this.host.boolean("hide_discord"),
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
      this.page();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const id = h.strip_prefix(tag, "page:");
      if (id != null) {
        this.arrived(id, answer);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    if (slot !== "message") return;
    const splitOnceResult = h.split_once(id, ".");
    if (splitOnceResult == null) return;
    const [what, item] = splitOnceResult;
    if (h.is_empty(item) || !/^[0-9]*$/.test(item)) return;
    if (what === "web") {
      post("open.url", {
        url: pageUrl(item),
      });
    } else if (what === "steam") {
      post("open.url", {
        url: `steam://url/CommunityFilePage/${item}`,
      });
    }
  }
}

const plugin = new Workshop();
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
