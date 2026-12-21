import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const MOST_BYTES = 760 << 10;
export const AT_ONCE = 6;
export const GESTURE_MS = 4_500;
export function parse(value) {
  return h.collect(
    h.filter_map(h.iter(h.as_array(value)), (gif) => {
      let url = (h.as_str(gif?.["url"]) ?? "").trim();
      let src = (h.as_str(gif?.["src"]) ?? "").trim();
      if (h.is_empty(url) && h.is_empty(src)) {
        return undefined;
      }

      return Object.assign(new Gif(), {
        url: (() => {
          if (h.is_empty(url)) {
            return h.clone(src);
          } else {
            return url;
          }
        })(),
        src: src,
        video: h.as_bool(gif?.["video"]) ?? false,
        width: h.as_u64(gif?.["width"]) ?? 0,
        height: h.as_u64(gif?.["height"]) ?? 0,
      });
    }),
  );
}
export function host_of(url) {
  try {
    let rest = h.requireValue(
      h.otherwise(h.strip_prefix(url, "https://"), () => h.strip_prefix(url, "http://")),
    );
    let host = h.requireValue(h.split(h.requireValue(h.split(rest, ["/", "?", "#"]).next()), ":").next());
    return !h.is_empty(host) ? (() => host.toLowerCase())() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function under(host, domain) {
  return h.equal(host, domain) || h.ends_with(host, `.${domain}`);
}
export function way(url, check_discord) {
  let value1 = host_of(url);
  if (!(value1 != null)) {
    return "None";
  }
  let host = value1;
  if (
    (() => {
      const value2 = h.as_str(host);
      if (value2 === "cdn.discordapp.com" || value2 === "media.discordapp.net") {
        return true;
      } else {
        return false;
      }
    })() &&
    h.starts_with(url, "https://")
  ) {
    return (() => {
      if (check_discord) {
        return "Discord";
      } else {
        return "None";
      }
    })();
  }

  if (
    h.starts_with(url, "https://") &&
    h.any(h.iter(["tenor.com", "giphy.com", "imgur.com"]), (domain) => under(host, domain))
  ) {
    return "Site";
  }

  return "None";
}
export function checked_address(gif) {
  if (h.is_empty(gif.src)) {
    return gif.url;
  } else {
    return gif.src;
  }
}
export function date(ms) {
  let days = h.integer(Math.trunc(ms / 86_400_000));
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month3;
  if (mp < 10) {
    month3 = mp + 3;
  } else {
    month3 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month3 <= 2);
  return `${h.format(year, "04")}-${h.format(month3, "02")}-${h.format(day, "02")}`;
}
export function extension(format) {
  const value4 = format;
  if (value4 === "json") {
    return "json";
  } else if (value4 === "csv") {
    return "csv";
  } else if (value4 === "md") {
    return "md";
  } else if (value4 === "html") {
    return "html";
  } else {
    return "txt";
  }
}
export function csv_field(text) {
  if (h.contains(text, [",", '"', "\n", "\r"])) {
    return `\"${h.replace(text, '"', '""')}\"`;
  } else {
    return text;
  }
}
export function html_escape(text) {
  return h.replace(
    h.replace(h.replace(h.replace(text, "&", "&amp;"), "<", "&lt;"), ">", "&gt;"),
    '"',
    "&quot;",
  );
}
export function addresses(gif, address) {
  const value5 = address;
  if (value5 === "file" && (() => !h.is_empty(gif.src))()) {
    return [gif.src];
  } else if (value5 === "both" && (() => !h.is_empty(gif.src) && !h.equal(gif.src, gif.url))()) {
    return [gif.url, gif.src];
  } else {
    return [gif.url];
  }
}
export function render(gifs, format, address, title) {
  const value6 = format;
  if (value6 === "json") {
    let list = h.collect(
      h.map(h.iter(gifs), (gif) => ({
        url: gif.url,
        src: gif.src,
        video: gif.video,
        width: gif.width,
        height: gif.height,
      })),
    );
    return h.json_to_string_pretty({ gifs: list }) ?? "";
  } else if (value6 === "csv") {
    let out = "url,src,video,width,height\n";
    for (const item7 of h.items(gifs)) {
      let gif = item7;
      out += `${csv_field(gif.url)},${csv_field(gif.src)},${gif.video},${gif.width},${gif.height}\n`;
    }
    return out;
  } else if (value6 === "md") {
    let out = `# ${title}\n\n`;
    for (const item8 of h.items(h.enumerate(h.iter(gifs)))) {
      let index = item8[0];
      let gif = item8[1];
      let links = h.collect(h.map(h.iter(addresses(gif, address)), (url) => `<${url}>`));
      out += `${index + 1}. ${links.join(" · ")}\n`;
    }
    return out;
  } else if (value6 === "html") {
    let out = `<!doctype html>\n<html><head><meta charset=\"utf-8\"><title>${html_escape(title)}</title>\n<style>body{font-family:sans-serif;background:#1e1f22;color:#dbdee1}main{display:flex;flex-wrap:wrap;gap:8px}a{color:#00a8fc}figure{margin:0;width:200px}img,video{width:200px;border-radius:6px}</style></head>\n<body><h1>${html_escape(title)}</h1><p>${h.len(gifs)} GIFs</p><main>\n`;
    for (const item9 of h.items(gifs)) {
      let gif = item9;
      let shown10;
      if (h.is_empty(gif.src)) {
        shown10 = gif.url;
      } else {
        shown10 = gif.src;
      }

      let picture11;
      if (gif.video) {
        picture11 = `<video src=\"${html_escape(shown10)}\" autoplay loop muted playsinline></video>`;
      } else {
        picture11 = `<img src=\"${html_escape(shown10)}\" loading=\"lazy\" alt=\"\">`;
      }

      out += `<figure>${picture11}<figcaption><a href=\"${html_escape(gif.url)}\">${html_escape(gif.url)}</a></figcaption></figure>\n`;
    }
    out += "</main></body></html>\n";
    return out;
  } else {
    let out = "";
    for (const item12 of h.items(gifs)) {
      let gif = item12;
      out += addresses(gif, address).join(" ");
      out = h.append(out, "\n");
    }
    return out;
  }
}
export function parts(name, text, most) {
  if (h.len(text) <= most) {
    return [[name, text]];
  }

  let pieces = [];
  let piece = "";
  for (const item13 of h.items(h.split_inclusive(text, "\n"))) {
    let line = item13;
    if (!h.is_empty(piece) && h.len(piece) + h.len(line) > most) {
      pieces = h.append(
        pieces,
        h.take(piece, (next) => (piece = next)),
      );
    }

    piece += line;
  }
  if (!h.is_empty(piece)) {
    pieces = h.append(pieces, piece);
  }

  let value14 = h.rsplit_once(name, ".") ?? [name, "txt"];
  let stem = value14[0];
  let ext = value14[1];
  let count = h.len(pieces);
  return h.collect(
    h.map(h.enumerate(h.iter(pieces)), (arg15) => {
      let index = arg15[0];
      let text16 = arg15[1];
      return [`${stem}-part${index + 1}of${count}.${ext}`, text16];
    }),
  );
}
export class Gif {
  url = "";
  src = "";
  video = false;
  width = 0;
  height = 0;
}
export class Saver {
  host = new hostLib.Host();
  want = undefined;
  asked_at = 0;
  gifs = [];
  found = [];
  next = 0;
  out = 0;
  checking = false;
  queue = [];
  dialog = false;
  status = "";
  $toast(text) {
    if (this.host.boolean("toasts")) {
      uiLib.toast(text);
    }
  }
  $start(want) {
    if (this.checking || this.want != null) {
      this.$toast("Already saving your GIFs");
      return;
    }

    this.asked_at = hostLib.now_ms();
    this.want = want;
    this.status = "Reading your favourite GIFs…";
    this.$draw();
    {
      let answer = this.host.ask("gifs.favourites", {}, "favourites");
      if (answer != null) {
        this.$reply("favourites", answer);
      }
    }
  }
  $file_name(stem) {
    let format = this.host.string("format");
    let name = stem;
    if (this.host.boolean("dated")) {
      let now = hostLib.now_ms();
      if (now > 0) {
        name = h.append(name, "-");
        name += date(now);
      }
    }

    return `${name}.${extension(format)}`;
  }
  $render(gifs, title) {
    return render(gifs, this.host.string("format"), this.host.string("address"), title);
  }
  $favourites(gifs) {
    let want = h.take(this.want, (v) => (this.want = undefined));
    if (h.is_empty(gifs)) {
      this.status = "You have no favourite GIFs.";
      this.$toast(
        (() => {
          if (h.equal(want, "Working")) {
            return "No favorite GIFs found?";
          } else {
            return "No favorite GIFs found..?";
          }
        })(),
      );
      this.$draw();
      return;
    }

    {
      const value18 = want;
      if (value18 != null && value18 === "All") {
        let text = this.$render(gifs, "Favourite GIFs");
        let name = this.$file_name("favorite-gifs");
        this.status = `${h.len(gifs)} favourite GIFs.`;
        this.$offer(parts(name, text, MOST_BYTES));
      } else if (value18 != null && value18 === "Working") {
        this.found = Array.from({ length: h.len(gifs) }, () => "Waiting");
        this.gifs = gifs;
        this.next = 0;
        this.out = 0;
        this.checking = true;
        this.$toast(`Testing ${h.len(this.gifs)} GIFs.. This may take a moment...`);
        this.$pump();
      } else if (value18 == null) {
      }
    }
    this.$draw();
  }
  $pump() {
    let discord = this.host.boolean("check_discord");
    while (this.checking && this.out < AT_ONCE && this.next < h.len(this.gifs)) {
      let index = this.next;
      this.next += 1;
      let address = checked_address(this.gifs[index]);
      {
        const value19 = way(address, discord);
        if (value19 === "None") {
          this.found[index] = "Unchecked";
        } else if (value19 === "Site") {
          this.out += 1;
          let tag = `head:${index}`;
          let request = Object.assign(h.http_HttpRequest_get(address), { method: "HEAD" });
          {
            let answer = this.host.ask("http.fetch", request, tag);
            if (answer != null) {
              this.$reply(tag, answer);
            }
          }
        } else if (value19 === "Discord") {
          this.out += 1;
          let tag = `media:${index}`;
          {
            let answer = this.host.ask("media.get", { url: address }, tag);
            if (answer != null) {
              this.$reply(tag, answer);
            }
          }
        }
      }
    }

    if (this.checking && h.equal(this.out, 0) && this.next >= h.len(this.gifs)) {
      this.$checked();
    }
  }
  $checked() {
    this.checking = false;
    let keep_unchecked = this.host.boolean("keep_unchecked");
    let count = (wanted) => h.filter(h.iter(this.found), (found) => h.equal(found, wanted)).count();
    let value22 = [count("Works"), count("Broken"), count("Unchecked")];
    let works = value22[0];
    let broken = value22[1];
    let unchecked = value22[2];
    let kept = h.collect(
      h.map(
        h.filter(h.zip(h.iter(this.gifs), this.found), (arg24) => {
          let found = arg24[1];
          return h.equal(found, "Works") || (keep_unchecked && h.equal(found, "Unchecked"));
        }),
        (arg23) => {
          let gif = arg23[0];
          return h.clone(gif);
        },
      ),
    );
    this.status = `${works} work, ${broken} look broken, ${unchecked} couldn't be checked.`;
    if (h.is_empty(kept)) {
      this.$toast("None of your saved GIFs appear to be working.");
      this.$draw();
      return;
    }

    let text = this.$render(kept, "Working favourite GIFs");
    let name = this.$file_name("working-gifs");
    this.$toast(`Filtered ${broken} possibly broken GIFs. Saved ${h.len(kept)} working GIFs.`);
    this.$offer(parts(name, text, MOST_BYTES));
    this.$draw();
  }
  $offer(files) {
    this.queue = files;
    if (!this.dialog && h.saturating_sub(hostLib.now_ms(), this.asked_at) <= GESTURE_MS) {
      this.$save_next();
    } else {
      this.$ask_click();
    }
  }
  $ask_click() {
    let value25 = h.first(this.queue);
    if (!(value25 != null)) {
      return;
    }
    let name = value25[0];
    uiLib.toast_with(`Click here to save ${name}`, undefined, "save");
  }
  $save_next() {
    if (this.dialog || h.is_empty(this.queue)) {
      return;
    }

    let value26 = h.remove(this.queue, 0);
    let name = value26[0];
    let text = value26[1];
    this.dialog = true;
    {
      let answer = this.host.ask("files.save", { name: name, text: text }, "saved");
      if (answer != null) {
        this.$reply("saved", answer);
      }
    }
  }
  $check_done(index, found) {
    {
      let slot = h.get_mut(this.found, index);
      if (slot != null) {
        this.found[index] = found;
      }
    }
    this.out = h.saturating_sub(this.out, 1);
    this.status = `Checked ${h
      .filter(h.iter(this.found), (found29) => !h.equal(found29, "Waiting"))
      .count()} of ${h.len(this.found)}…`;
    this.$pump();
    this.$draw();
  }
  $reply(tag, answer) {
    if (h.equal(tag, "favourites")) {
      {
        const value30 = answer;
        if (h.has(value30, "ok")) {
          let value = value30.ok;
          this.$favourites(parse(value));
        } else if (h.has(value30, "denied") || h.has(value30, "error")) {
          let reason = value30.error?.message ?? value30.denied?.reason;

          this.want = undefined;
          this.status = `Couldn't read your favourite GIFs: ${reason}`;
          uiLib.toast(this.status);
          this.$draw();
        } else {
          this.want = undefined;
          this.status = "This Yapfast can't read favourite GIFs.";
          this.$draw();
        }
      }
      return;
    }

    if (h.equal(tag, "saved")) {
      this.dialog = false;
      {
        const value31 = answer;
        if (
          h.has(value31, "ok") &&
          (() => {
            let value = value31.ok;
            return h.as_bool(value?.["saved"]) ?? false;
          })()
        ) {
          let value = value31.ok;
          {
            let name = h.as_str(value?.["name"]) ?? "the file";
            this.$toast(`Saved GIFs successfully as ${name}`);
          }
        } else if (h.has(value31, "ok")) {
          this.$toast("Didn't save the GIFs");
        } else if (h.has(value31, "denied") || h.has(value31, "error")) {
          let reason = value31.error?.message ?? value31.denied?.reason;

          uiLib.toast(`Failed to save GIFs: ${reason}`);
        } else {
        }
      }
      this.$ask_click();
      return;
    }

    let value32 = h.split_once(tag, ":");
    if (!(value32 != null)) {
      return;
    }
    let kind = value32[0];
    let index = value32[1];
    let value33 = h.parse(index);
    if (!!h.failed(value33)) {
      return;
    }
    let index34 = value33;
    {
      const value35 = kind;
      if (value35 === "head" || value35 === "get") {
        let value36;
        {
          const value37 = answer;
          if (h.has(value37, "ok")) {
            let value = value37.ok;
            value36 = value;
          } else {
            value36 = null;
          }
        }
        {
          let body = h.as_u64(value36?.["body_id"]);
          if (body != null) {
            hostLib.post("http.release", { body: body });
          }
        }
        let status = h.as_u64(value36?.["status"]) ?? 0;
        if (h.contains(h.range(200, 300), status)) {
          this.$check_done(index34, "Works");
        } else {
          if (
            h.equal(kind, "head") &&
            !(() => {
              const value39 = status;
              if (value39 === 404 || value39 === 410) {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            let tag40 = `get:${index34}`;
            let address = h.map(h.get(this.gifs, index34), (gif) => checked_address(gif)) ?? "";
            {
              let answer42 = this.host.ask("http.fetch", h.http_HttpRequest_get(address), tag40);
              if (answer42 != null) {
                this.$reply(tag40, answer42);
              }
            }
          } else {
            this.$check_done(index34, "Broken");
          }
        }
      } else if (value35 === "media") {
        let found43;
        {
          const value44 = answer;
          if (h.has(value44, "ok")) {
            found43 = "Works";
          } else if (
            h.has(value44, "denied") &&
            (() => {
              let reason = value44.error?.message ?? value44.denied?.reason;
              return h.contains(reason, "bytes");
            })()
          ) {
            let reason = value44.error?.message ?? value44.denied?.reason;
            found43 = "Works";
          } else if (value44 === "unsupported") {
            found43 = "Unchecked";
          } else {
            found43 = "Broken";
          }
        }
        this.$check_done(index34, found43);
      } else {
      }
    }
  }
  $draw() {
    let busy = this.checking || this.want != null;
    let rows = [
      uiLib.row([
        uiLib.setting(
          "Save favorite GIFs",
          "Save all favorite GIF URLs to a file",
          uiLib.small(uiLib.secondary("all", "Save")),
        ),
      ]),
      uiLib.row([
        uiLib.setting(
          "Save only working GIFs",
          "Test all favorite GIFs and only save the ones that are still working",
          uiLib.small(uiLib.secondary("working", "Save")),
        ),
      ]),
    ];
    if (busy) {
      rows = h.append(rows, uiLib.row([uiLib.spinner(this.status)]));
    } else {
      if (!h.is_empty(this.status)) {
        rows = h.append(rows, uiLib.row([uiLib.muted(this.status)]));
      }
    }

    if (!h.is_empty(this.queue)) {
      let left = h.len(this.queue);
      let files45;
      if (h.equal(left, 1)) {
        files45 = "1 file is left to save";
      } else {
        files45 = `${left} files are left to save`;
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            files45,
            "Yapfast saves one at a time, each on a click.",
            uiLib.small(uiLib.primary("next", "Save the next one")),
          ),
        ]),
      );
    }

    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    rows = h.extended(rows, uiLib.group("The file", [form(["format", "address", "dated"])]));
    rows = h.extended(
      rows,
      uiLib.group("Working check", [form(["check_discord", "keep_unchecked", "toasts"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    for (const item46 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item46[0];
      let answer = item46[1];
      this.$reply(tag, answer);
    }
  }
  $command(_ctx, command) {
    {
      const value47 = h.as_str(command.name);
      if (value47 === "savegifs") {
        this.$start("All");
      } else if (value47 === "saveworkinggifs") {
        this.$start("Working");
      } else {
      }
    }
    return "none";
  }
  $input(_ctx, input) {
    const value48 = input;
    if (
      value48?.kind === "clicked" &&
      (() => {
        let id = value48.id;
        return h.equal(id, "save");
      })()
    ) {
      let id = value48.id;

      this.asked_at = hostLib.now_ms();
      this.$save_next();
    } else if (
      value48?.kind === "widget" &&
      (() => {
        let slot = value48.slot;
        let id = value48.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value48.slot;
      let id = value48.id;
      {
        const value49 = h.as_str(id);
        if (value49 === "all") {
          this.$start("All");
        } else if (value49 === "working") {
          this.$start("Working");
        } else if (value49 === "next") {
          this.asked_at = hostLib.now_ms();
          this.$save_next();
        } else {
          this.$draw();
        }
      }
    } else {
    }
  }
}
const plugin = new Saver();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
