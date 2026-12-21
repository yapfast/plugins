import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export const HELD = 300;
export const IN_FLIGHT = 6;
export const RETRY_MS = 1_000;
export const PICTURE_HOST = "images.steamusercontent.com";
export const SERVICE_URL = "https://doggybootsy.com/api/v1/plugins/SteamWorkshopEmbedder/%c";
export function item_of(url, steam) {
  try {
    let all_digits = (id) =>
      !h.is_empty(id) && h.len(id) <= 20 && h.bytes(id).all((b) => h.is_ascii_digit(b));
    {
      let value1;
      let rest;
      if (
        ((value1 = h.otherwise(h.strip_prefix(url, "https://"), () => h.strip_prefix(url, "http://"))),
        value1 != null) &&
        ((rest = value1), true)
      ) {
        let value2 = h.requireValue(h.split_once(rest, "/"));
        let host = value2[0];
        let path = value2[1];
        let host3 = host.toLowerCase();
        if (!h.equal(host3, "steamcommunity.com") && !h.equal(host3, "www.steamcommunity.com")) {
          return undefined;
        }

        let value4 = h.requireValue(h.split_once(path, "?"));
        let path5 = value4[0];
        let query = value4[1];
        if (!h.equal(h.trim_end_matches(path5, "/"), "sharedfiles/filedetails")) {
          return undefined;
        }

        let query6 = h.split(query, "#").next() ?? "";
        let id = h.requireValue(h.split(query6, "&").find_map((pair) => h.strip_prefix(pair, "id=")));
        return all_digits(id) ? (() => id)() : undefined;
      }
    }
    {
      let value7;
      let rest;
      if (
        steam &&
        ((value7 = h.strip_prefix(url, "steam://url/CommunityFilePage/")), value7 != null) &&
        ((rest = value7), true)
      ) {
        let id = h.split(rest, ["/", "?", "#"]).next() ?? "";
        return all_digits(id) ? (() => id)() : undefined;
      }
    }
    return undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function items(body, steam) {
  let out = [];
  let plain = "";
  let value8 = [false, false];
  let inline = value8[0];
  let block = value8[1];
  let chars = h.collect(h.chars(body));
  let at = 0;
  while (at < h.len(chars)) {
    if (h.starts_with(chars.slice(at, undefined), ["`", "`", "`"]) && !inline) {
      block = !block;
      plain = h.append(plain, "\n");
      at += 3;
      continue;
    }

    if (h.equal(chars[at], "`") && !block) {
      inline = !inline;
      plain = h.append(plain, "\n");
      at += 1;
      continue;
    }

    if (!inline && !block) {
      plain = h.append(plain, chars[at]);
    }

    at += 1;
  }

  let text9 = h.collect(h.chars(plain));
  let at10 = 0;
  while (at10 < h.len(text9)) {
    let rest = h.joinText(h.iter(text9.slice(at10, undefined)).take(12));
    let web = h.starts_with(rest, "http://") || h.starts_with(rest, "https://");
    let angle_steam =
      steam && h.equal(text9[at10], "<") && h.starts_with(rest.slice(1, undefined), "steam://");
    if (!web && !angle_steam) {
      at10 += 1;
      continue;
    }

    let start11;
    if (angle_steam) {
      start11 = at10 + 1;
    } else {
      start11 = at10;
    }

    let suppressed = web && at10 > 0 && h.equal(text9[at10 - 1], "<");
    let end = start11;
    while (
      end < h.len(text9) &&
      !h.is_whitespace(text9[end]) &&
      !(() => {
        const value12 = text9[end];
        if (value12 === "<" || value12 === ">" || value12 === "(" || value12 === ")") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      end += 1;
    }

    let link = h.joinText(h.iter(text9.slice(start11, end)));
    {
      let value13;
      let id;
      if (
        !suppressed &&
        ((value13 = item_of(link, steam)), value13 != null) &&
        ((id = value13), true) &&
        !h.contains(out, id)
      ) {
        out = h.append(out, id);
      }
    }
    at10 = Math.max(end, at10 + 1);
  }

  return out;
}
export function text(value) {
  return h.as_str(value) ?? "";
}
export function parse(body) {
  try {
    let embed = h.requireValue(h.filter(h.get(body, "embed"), (e) => h.is_object(e)));
    let colour =
      h.map(
        h.filter(h.as_u64(embed?.["color"]), (c) => c <= 0xff_ffff),
        (c) => `#${h.format(c, "06x")}`,
      ) ?? 0;
    let footer = text(embed?.["footer"]?.["text"]);
    {
      let value14;
      let when;
      if (
        ((value14 = h.and_then(h.as_str(embed?.["timestamp"]), (t) => h.get(t, h.range(0, 10)))),
        value14 != null) &&
        ((when = value14), true)
      ) {
        footer = (() => {
          if (h.is_empty(footer)) {
            return when;
          } else {
            return `${footer} • ${when}`;
          }
        })();
      }
    }
    let fields = h.collect(
      h
        .filter(
          h.map(h.iter(h.as_array(embed?.["fields"])), (f) => [
            text(f?.["name"]),
            text(f?.["value"]),
            h.as_bool(f?.["inline"]) ?? false,
          ]),
          (arg15) => {
            let name = arg15[0];
            let value = arg15[1];
            return !h.is_empty(name) || !h.is_empty(value);
          },
        )
        .take(25),
    );
    let item = Object.assign(new Item(), {
      title: text(embed?.["title"]),
      url: text(embed?.["url"]),
      author: text(embed?.["author"]?.["name"]),
      colour: colour,
      description: h.replace(text(embed?.["description"]), "\r", ""),
      fields: fields,
      picture: h.map(
        h.iter(["url", "proxy_url"]).find_map((k) => h.as_str(embed?.["thumbnail"][k])),
        h.to_owned,
      ),
      footer: footer,
    });
    return !h.is_empty(item.title) || !h.is_empty(item.description) ? item : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function clip_words(text16, most) {
  if (h.chars(text16).count() <= most) {
    return text16;
  }

  let cut = h.joinText(h.chars(text16).take(most));
  let cut18 = h.map_or(h.rsplit_once(cut, " "), h.as_str(cut), (arg17) => {
    let head = arg17[0];
    return head;
  });
  return `${h.trim_end_matches(cut18, [",", ";", ":", "-", " "])}…`;
}
export function page_url(id) {
  return `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`;
}
export class Item {
  title = "";
  url = "";
  author = "";
  colour = "";
  description = "";
  fields = [];
  picture = undefined;
  footer = "";
}
export class Workshop {
  host = new hostLib.Host();
  held = Object.create(null);
  order = [];
  asked = [];
  $remember(id, held) {
    if (h.insert(this.held, id, held) == null) {
      this.order = h.append(this.order, id);
      while (h.len(this.order) > HELD) {
        let old = h.remove(this.order, 0);
        h.remove(this.held, old);
      }
    }
  }
  $ttl_ms() {
    return h.integer(h.clamp(this.host.integer("cache_minutes"), 1, 1440)) * 60_000;
  }
  $ask(id) {
    let now = hostLib.now_ms();
    let fresh19;
    {
      const value20 = h.get(this.held, id);
      if (value20 != null && value20?.variant === "Item") {
        let at = value20.data[1];
        fresh19 = now < at + this.$ttl_ms();
      } else if (value20 != null && value20?.variant === "Failed") {
        let at = value20.data;
        fresh19 = now < at + RETRY_MS;
      } else if (value20 == null) {
        fresh19 = false;
      }
    }
    if (fresh19 || h.contains(this.asked, id) || h.len(this.asked) >= IN_FLIGHT) {
      return;
    }

    h.insert(this.asked, id);
    let address = this.host.string("url");
    if (!h.contains(address, "%c")) {
      address = SERVICE_URL;
    }

    let request = h.http_HttpRequest_get(h.replace(address, "%c", id));
    {
      let answer = this.host.ask("http.fetch", request, `page:${id}`);
      if (answer != null) {
        this.$arrived(id, answer);
      }
    }
  }
  $arrived(id, answer) {
    h.remove(this.asked, id);
    let now = hostLib.now_ms();
    let held22;
    {
      const value23 = hostLib.body_text(answer);
      if (!h.failed(value23) && value23[0] === 200) {
        let body = value23[1];
        {
          const value24 = h.and_then(h.ok(h.json(body)), (json) => parse(json));
          if (value24 != null) {
            let item = value24;
            held22 = { variant: "Item", data: [item, now] };
          } else if (value24 == null) {
            held22 = { variant: "Failed", data: now };
          }
        }
      } else if (!h.failed(value23)) {
        let status = value23[0];

        h.log_warn(`The service answered ${status} for an item`);
        held22 = { variant: "Failed", data: now };
      } else if (h.failed(value23)) {
        let why = value23.failure;

        h.log_warn(`Steam Workshop Embed: ${why}`);
        held22 = { variant: "Failed", data: now };
      }
    }
    if (
      (() => {
        const value25 = held22;
        if (value25?.variant === "Failed") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      {
        let value26;
        let old;
        if (
          ((value26 = h.get(this.held, id)), value26 != null && value26?.variant === "Item") &&
          ((old = value26.data[0]), true)
        ) {
          let old27 = h.clone(old);
          this.$remember(id, {
            variant: "Item",
            data: [old27, h.saturating_sub(now, this.$ttl_ms()) + RETRY_MS],
          });
        } else {
          this.$remember(id, held22);
        }
      }
      return;
    }

    this.$remember(id, held22);
    indexLib.redecorate();
  }
  $card(id, item) {
    let h28 = this.host;
    let cells = [];
    if (h28.boolean("show_author") && !h.is_empty(item.author)) {
      cells = h.append(cells, uiLib.small(uiLib.text(item.author)));
    }

    if (!h.is_empty(item.title)) {
      cells = h.append(cells, uiLib.link(`web.${id}`, uiLib.clip(item.title, 256)));
    }

    let length = h.integer(h.clamp(h28.integer("description_length"), 40, 4096));
    if (h28.boolean("description") && !h.is_empty(item.description)) {
      cells = h.append(cells, uiLib.text(clip_words(item.description, length)));
    }

    if (h28.boolean("show_fields")) {
      let inline = [];
      for (const item29 of h.items(item.fields)) {
        let name = item29[0];
        let value = item29[1];
        let flag = item29[2];
        if (flag) {
          inline = h.append(inline, [name, value]);
          continue;
        }

        this.$flush(cells, inline);
        cells = h.append(cells, uiLib.small(uiLib.muted(name)));
        cells = h.append(cells, uiLib.text(value));
      }
      this.$flush(cells, inline);
    }

    {
      let value30;
      let src;
      if (
        h28.boolean("picture") &&
        ((value30 = h.filter(item.picture, (src) =>
          h.equal(
            h.and_then(h.strip_prefix(src, "https://"), (r) => h.split(r, ["/", "?"]).next()),
            PICTURE_HOST,
          ),
        )),
        value30 != null) &&
        ((src = value30), true)
      ) {
        cells = h.append(cells, uiLib.image(src, item.title));
      }
    }
    if (h28.boolean("show_footer") && !h.is_empty(item.footer)) {
      cells = h.append(cells, uiLib.small(uiLib.muted(item.footer)));
    }

    if (h28.boolean("button_steam")) {
      cells = h.append(
        cells,
        uiLib.end_buttons([uiLib.small(uiLib.secondary(`steam.${id}`, "Open in Steam"))]),
      );
    }

    return uiLib.embed(item.colour, cells);
  }
  $flush(cells, inline) {
    for (const item31 of h.items(h.chunks(inline, 3))) {
      let line = item31;
      let names = h.map(h.iter(line), (arg32) => {
        let name = arg32[0];
        return uiLib.small(uiLib.muted(name));
      });
      let values = h.map(h.iter(line), (arg33) => {
        let value = arg33[1];
        return uiLib.text(value);
      });
      cells = h.append(cells, uiLib.grid(h.integer(h.len(line)), h.collect(names.chain(values))));
    }
    inline = h.clear(inline);
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Service", [form(["url", "cache_minutes"])]);
    rows = h.extended(
      rows,
      uiLib.group("Which links", [form(["most", "own", "steam_links", "hide_discord"])]),
    );
    let what = ["picture", "description"];
    if (this.host.boolean("description")) {
      what = h.append(what, "description_length");
    }

    what = h.extended(what, ["show_author", "show_fields", "show_footer", "button_steam"]);
    rows = h.extended(rows, uiLib.group("What a card shows", [form(what)]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $decorate(request) {
    if (request.own && !this.host.boolean("own")) {
      return undefined;
    }

    let text34;
    if (h.is_empty(request.body_raw)) {
      text34 = request.body;
    } else {
      text34 = request.body_raw;
    }

    if (!h.contains(text34, "steam")) {
      return undefined;
    }

    let most = h.integer(h.clamp(this.host.integer("most"), 1, 10));
    let ids = h.collect(h.iter(items(text34, this.host.boolean("steam_links"))).take(most));
    let cards = [];
    for (const item35 of h.items(ids)) {
      let id = item35;
      this.$ask(id);
      {
        let value36;
        let item;
        if (
          ((value36 = h.get(this.held, id)), value36 != null && value36?.variant === "Item") &&
          ((item = value36.data[0]), true)
        ) {
          cards = h.append(cards, this.$card(id, item));
        }
      }
    }
    if (h.is_empty(cards)) {
      return undefined;
    }

    return Object.assign(new indexLib.Decoration(), {
      tree: uiLib.tree(cards),
      hide_embeds: this.host.boolean("hide_discord"),
    }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.redecorate();
      this.$page();
    }

    for (const item37 of h.items(answers.replies)) {
      let tag = item37[0];
      let answer = item37[1];
      {
        let id = h.strip_prefix(tag, "page:");
        if (id != null) {
          this.$arrived(id, answer);
        }
      }
    }
  }
  $input(_ctx, input) {
    let value39 = input;
    if (!(value39?.kind === "widget")) {
      return;
    }
    let slot = value39.slot;
    let id = value39.id;
    if (!h.equal(slot, "message")) {
      return;
    }

    let value40 = h.split_once(id, ".");
    if (!(value40 != null)) {
      return;
    }
    let what = value40[0];
    let item = value40[1];
    if (h.is_empty(item) || !h.bytes(item).all((b) => h.is_ascii_digit(b))) {
      return;
    }

    {
      const value41 = what;
      if (value41 === "web") {
        hostLib.post("open.url", { url: page_url(item) });
      } else if (value41 === "steam") {
        hostLib.post("open.url", { url: `steam://url/CommunityFilePage/${item}` });
      } else {
      }
    }
  }
}
const plugin = new Workshop();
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
