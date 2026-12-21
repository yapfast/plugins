import { register, type Answer, type Batch, type Command, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const MOST_BYTES = 760 << 10;
export const AT_ONCE = 6;
export const GESTURE_MS = 4_500;

/** The favourites in `gifs.favourites`' answer; an entry without a link is left out. */
export function parse(value: Json) {
  return h.collect(
    h.filter_map(h.iter(h.as_array(value)), (gif) => {
      const url = (h.as_str(gif?.url) ?? "").trim();
      const src = (h.as_str(gif?.src) ?? "").trim();
      if (h.is_empty(url) && h.is_empty(src)) return;
      return Object.assign(new Gif(), {
        url: h.is_empty(url) ? h.clone(src) : url,
        src,
        video: h.as_bool(gif?.video) ?? false,
        width: h.as_u64(gif?.width) ?? 0,
        height: h.as_u64(gif?.height) ?? 0,
      });
    }),
  );
}

/** An address's host, lowercased. */
export function hostOf(url: string) {
  try {
    const rest = h.requireValue(
      h.otherwise(h.strip_prefix(url, "https://"), () => h.strip_prefix(url, "http://")),
    );
    const host = h.requireValue(h.split(h.requireValue(h.split(rest, ["/", "?", "#"]).next()), ":").next());
    return !h.is_empty(host) ? host.toLowerCase() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function under(host: string, domain: string) {
  return host === domain || h.ends_with(host, `.${domain}`);
}

/** How the address is checked: the sites the manifest lists over HTTPS, and Discord's own through Yapfast when the person allows it. */
export function way(url: string, checkDiscord: boolean) {
  const hostOfResult = hostOf(url);
  if (hostOfResult == null) return "None";
  const host = hostOfResult;
  if (
    (() => {
      const asStrResult = h.as_str(host);
      return asStrResult === "cdn.discordapp.com" || asStrResult === "media.discordapp.net";
    })() &&
    url.startsWith("https://")
  )
    return checkDiscord ? "Discord" : "None";
  if (
    url.startsWith("https://") &&
    ["tenor.com", "giphy.com", "imgur.com"].some((domain) => under(host, domain))
  )
    return "Site";
  return "None";
}

/** The address a check reads: the file when there is one, since that is what plays; else the link. */
export function checkedAddress(gif: Gif) {
  if (gif.src.length === 0) return gif.url;
  return gif.src;
}

/** `YYYY-MM-DD` in UTC for Unix milliseconds. */
export function date(ms: number) {
  const days = Math.trunc(Math.trunc(ms / 86_400_000));
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${h.format(year, "04")}-${h.format(month, "02")}-${h.format(day, "02")}`;
}

export function extension(format: string) {
  if (format === "json") return "json";
  if (format === "csv") return "csv";
  if (format === "md") return "md";
  if (format === "html") return "html";
  return "txt";
}

export function csvField(text: string) {
  if (h.contains(text, [",", '"', "\n", "\r"])) return `\"${h.replace(text, '"', '""')}\"`;
  return text;
}

export function htmlEscape(text: string) {
  return h.replace(
    h.replace(h.replace(h.replace(text, "&", "&amp;"), "<", "&lt;"), ">", "&gt;"),
    '"',
    "&quot;",
  );
}

/** The addresses a line carries, as the setting says. */
export function addresses(gif: Gif, address: string) {
  if (address === "file" && gif.src.length !== 0) return [gif.src];
  if (address === "both" && gif.src.length !== 0 && gif.src !== gif.url) return [gif.url, gif.src];
  return [gif.url];
}

/** The file's text. */
export function render(gifs: Gif[], format: string, address: string, title: string) {
  if (format === "json") {
    const list = gifs.map((gif) => ({
      url: gif.url,
      src: gif.src,
      video: gif.video,
      width: gif.width,
      height: gif.height,
    }));
    return (
      h.json_to_string_pretty({
        gifs: list,
      }) ?? ""
    );
  } else if (format === "csv") {
    let out = "url,src,video,width,height\n";
    for (const item of gifs) {
      const gif = item;
      out += `${csvField(gif.url)},${csvField(gif.src)},${gif.video},${gif.width},${gif.height}\n`;
    }
    return out;
  } else if (format === "md") {
    let out = `# ${title}\n\n`;
    for (const item of h.items(h.enumerate(h.iter(gifs)))) {
      const [index, gif] = item;
      const links = addresses(gif, address).map((url) => `<${url}>`);
      out += `${index + 1}. ${links.join(" · ")}\n`;
    }
    return out;
  } else if (format === "html") {
    let out = `<!doctype html>\n<html><head><meta charset=\"utf-8\"><title>${htmlEscape(title)}</title>\n<style>body{font-family:sans-serif;background:#1e1f22;color:#dbdee1}main{display:flex;flex-wrap:wrap;gap:8px}a{color:#00a8fc}figure{margin:0;width:200px}img,video{width:200px;border-radius:6px}</style></head>\n<body><h1>${htmlEscape(title)}</h1><p>${gifs.length} GIFs</p><main>\n`;
    for (const item of gifs) {
      const gif = item;
      const shown = h.is_empty(gif.src) ? gif.url : gif.src;
      const picture = gif.video
        ? `<video src=\"${htmlEscape(shown)}\" autoplay loop muted playsinline></video>`
        : `<img src=\"${htmlEscape(shown)}\" loading=\"lazy\" alt=\"\">`;
      out += `<figure>${picture}<figcaption><a href=\"${htmlEscape(gif.url)}\">${htmlEscape(gif.url)}</a></figcaption></figure>\n`;
    }
    out += "</main></body></html>\n";
    return out;
  } else {
    let out = "";
    for (const item of gifs) {
      const gif = item;
      out += addresses(gif, address).join(" ");
      out += "\n";
    }
    return out;
  }
}

/** A text cut into files the save dialog takes, at line ends: one when it fits, else numbered parts. */
export function parts(name: string, text: string, most: number) {
  if (text.length <= most) return [[name, text]];
  let pieces = [];
  let piece = "";
  for (const line of h.items(h.split_inclusive(text, "\n"))) {
    if (piece.length !== 0 && piece.length + h.len(line) > most) {
      pieces.push(h.take(piece, (next) => (piece = next)));
    }
    piece += line;
  }
  if (piece.length !== 0) {
    pieces.push(piece);
  }
  const entry = h.rsplit_once(name, ".") ?? [name, "txt"];
  const [stem, ext] = entry;
  const count = pieces.length;
  return h.collect(
    h.map(h.enumerate(h.iter(pieces)), (item) => {
      const [index, nextText] = item;
      return [`${stem}-part${index + 1}of${count}.${ext}`, nextText];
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
  host = new Host();

  /** What to do when the favourites arrive. */
  want: string | undefined = undefined;

  /** When the person last asked for something, for the save's gesture. */
  asked_at = 0;
  gifs: Gif[] = [];
  found: string[] = [];
  next = 0;
  out = 0;
  checking = false;

  /** Files waiting for the person's click, and whether a dialog is open. */
  queue: [string, string][] = [];
  dialog = false;
  status = "";

  toast(text: string) {
    if (this.host.boolean("toasts")) {
      uiLib.toast(text);
    }
  }

  start(want: string) {
    if (this.checking || this.want != null) {
      this.toast("Already saving your GIFs");
      return;
    }
    this.asked_at = appNowMs();
    this.want = want;
    this.status = "Reading your favourite GIFs…";
    this.draw();
    const answer = this.host.ask("gifs.favourites", {}, "favourites");
    if (answer != null) {
      this.handleReply("favourites", answer);
    }
  }

  fileName(stem: string) {
    const format = this.host.string("format");
    let name = stem;
    if (this.host.boolean("dated")) {
      const now = appNowMs();
      if (now > 0) {
        name += "-";
        name += date(now);
      }
    }
    return `${name}.${extension(format)}`;
  }

  render(gifs: Gif[], title: string) {
    return render(gifs, this.host.string("format"), this.host.string("address"), title);
  }

  favourites(gifs: Gif[]) {
    const want = h.take(this.want, (v) => (this.want = undefined));
    if (gifs.length === 0) {
      this.status = "You have no favourite GIFs.";
      this.toast(want === "Working" ? "No favorite GIFs found?" : "No favorite GIFs found..?");
      this.draw();
      return;
    }
    if (want != null && want === "All") {
      const text = this.render(gifs, "Favourite GIFs");
      const name = this.fileName("favorite-gifs");
      this.status = `${gifs.length} favourite GIFs.`;
      this.offer(parts(name, text, MOST_BYTES));
    } else if (want != null && want === "Working") {
      this.found = Array.from(
        {
          length: gifs.length,
        },
        () => "Waiting",
      );
      this.gifs = gifs;
      this.next = 0;
      this.out = 0;
      this.checking = true;
      this.toast(`Testing ${this.gifs.length} GIFs.. This may take a moment...`);
      this.pump();
    } else if (want == null) {
    }
    this.draw();
  }

  /** Starts checks until `AT_ONCE` are out, and finishes when all came back. */
  pump() {
    const discord = this.host.boolean("check_discord");
    while (this.checking && this.out < AT_ONCE && this.next < this.gifs.length) {
      const index = this.next;
      this.next += 1;
      const address = checkedAddress(this.gifs[index]);
      const wayResult = way(address, discord);
      if (wayResult === "None") {
        this.found[index] = "Unchecked";
      } else if (wayResult === "Site") {
        this.out += 1;
        const tag = `head:${index}`;
        const request = Object.assign(h.http_HttpRequest_get(address), {
          method: "HEAD",
        });
        const answer = this.host.ask("http.fetch", request, tag);
        if (answer != null) {
          this.handleReply(tag, answer);
        }
      } else if (wayResult === "Discord") {
        this.out += 1;
        const tag = `media:${index}`;
        const answer = this.host.ask(
          "media.get",
          {
            url: address,
          },
          tag,
        );
        if (answer != null) {
          this.handleReply(tag, answer);
        }
      }
    }
    if (this.checking && this.out === 0 && this.next >= this.gifs.length) {
      this.checked();
    }
  }

  checked() {
    this.checking = false;
    const keepUnchecked = this.host.boolean("keep_unchecked");
    const count = (wanted: string) => h.filter(h.iter(this.found), (found) => found === wanted).count();
    const entry = [count("Works"), count("Broken"), count("Unchecked")] as const;
    const works = entry[0];
    const broken = entry[1];
    const unchecked = entry[2];
    const kept = h.collect(
      h.map(
        h.filter(h.zip(h.iter(this.gifs), this.found), (item) => {
          const found = item[1];
          return found === "Works" || (keepUnchecked && found === "Unchecked");
        }),
        (item) => {
          const gif = item[0];
          return h.clone(gif);
        },
      ),
    );
    this.status = `${works} work, ${broken} look broken, ${unchecked} couldn't be checked.`;
    if (kept.length === 0) {
      this.toast("None of your saved GIFs appear to be working.");
      this.draw();
      return;
    }
    const text = this.render(kept, "Working favourite GIFs");
    const name = this.fileName("working-gifs");
    this.toast(`Filtered ${broken} possibly broken GIFs. Saved ${kept.length} working GIFs.`);
    this.offer(parts(name, text, MOST_BYTES));
    this.draw();
  }

  /** Queues files to save: the first goes at once while the person's click is fresh, and each after it waits for a click on a toast. */
  offer(files: [string, string][]) {
    this.queue = files;
    if (!this.dialog && h.saturating_sub(appNowMs(), this.asked_at) <= GESTURE_MS) {
      this.saveNext();
    } else {
      this.askClick();
    }
  }

  askClick() {
    const firstResult = h.first(this.queue);
    if (firstResult == null) return;
    const name = firstResult[0];
    uiLib.toast_with(`Click here to save ${name}`, undefined, "save");
  }

  saveNext() {
    if (this.dialog || this.queue.length === 0) return;
    const removeResult = h.remove(this.queue, 0);
    const [name, text] = removeResult;
    this.dialog = true;
    const answer = this.host.ask(
      "files.save",
      {
        name,
        text,
      },
      "saved",
    );
    if (answer != null) {
      this.handleReply("saved", answer);
    }
  }

  checkDone(index: number, found: string) {
    const slot = h.get_mut(this.found, index);
    if (slot != null) {
      this.found[index] = found;
    }
    this.out = h.saturating_sub(this.out, 1);
    this.status = `Checked ${h.filter(h.iter(this.found), (nextFound) => nextFound !== "Waiting").count()} of ${this.found.length}…`;
    this.pump();
    this.draw();
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "favourites") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.favourites(parse(value));
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        this.want = undefined;
        this.status = `Couldn't read your favourite GIFs: ${reason}`;
        uiLib.toast(this.status);
        this.draw();
      } else {
        this.want = undefined;
        this.status = "This Yapfast can't read favourite GIFs.";
        this.draw();
      }
      return;
    }
    if (tag === "saved") {
      this.dialog = false;
      if (h.has(answer, "ok") && (h.as_bool(h.get(answer.ok, "saved")) ?? false)) {
        const value = answer.ok;
        const name = h.as_str(h.get(value, "name")) ?? "the file";
        this.toast(`Saved GIFs successfully as ${name}`);
      } else if (h.has(answer, "ok")) {
        this.toast("Didn't save the GIFs");
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        uiLib.toast(`Failed to save GIFs: ${reason}`);
      }
      this.askClick();
      return;
    }
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [kind, index] = splitOnceResult;
    const parseResult = h.parse(index);
    if (parseResult == null) return;
    if (kind === "head" || kind === "get") {
      let entry;
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        entry = value;
      } else {
        entry = null;
      }
      const body = h.as_u64(h.get(entry, "body_id"));
      if (body != null) {
        post("http.release", {
          body,
        });
      }
      const status = h.as_u64(h.get(entry, "status")) ?? 0;
      if (h.contains(h.range(200, 300), status)) {
        this.checkDone(parseResult, "Works");
      } else if (kind === "head" && !!!(status === 404 || status === 410)) {
        const nextTag = `get:${parseResult}`;
        const address = h.map(h.get(this.gifs, parseResult), (gif) => checkedAddress(gif)) ?? "";
        const nextAnswer = this.host.ask("http.fetch", h.http_HttpRequest_get(address), nextTag);
        if (nextAnswer != null) {
          this.handleReply(nextTag, nextAnswer);
        }
      } else {
        this.checkDone(parseResult, "Broken");
      }
    } else if (kind === "media") {
      let found;
      if (h.has(answer, "ok")) {
        found = "Works";
      } else if (
        h.has(answer, "denied") &&
        (() => {
          const reason = h.reason(answer);
          return h.contains(reason, "bytes");
        })()
      ) {
        found = "Works";
      } else if (answer === "unsupported") {
        found = "Unchecked";
      } else {
        found = "Broken";
      }
      this.checkDone(parseResult, found);
    }
  }

  draw() {
    const busy = this.checking || this.want != null;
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
      rows.push(uiLib.row([uiLib.spinner(this.status)]));
    } else if (this.status.length !== 0) {
      rows.push(uiLib.row([uiLib.muted(this.status)]));
    }
    if (this.queue.length !== 0) {
      const left = this.queue.length;
      const files = left === 1 ? "1 file is left to save" : `${left} files are left to save`;
      rows.push(
        uiLib.row([
          uiLib.setting(
            files,
            "Yapfast saves one at a time, each on a click.",
            uiLib.small(uiLib.primary("next", "Save the next one")),
          ),
        ]),
      );
    }
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    rows = h.extended(rows, uiLib.group("The file", [form(["format", "address", "dated"])]));
    rows = h.extended(
      rows,
      uiLib.group("Working check", [form(["check_discord", "keep_unchecked", "toasts"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.draw();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleCommand(command: Command): Reply {
    const asStrResult = command.name;
    if (asStrResult === "savegifs") {
      this.start("All");
    } else if (asStrResult === "saveworkinggifs") {
      this.start("Working");
    }
    return "none";
  }

  handleInput(input: Input) {
    if (input.kind === "clicked" && input.id === "save") {
      this.asked_at = appNowMs();
      this.saveNext();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "all") {
        this.start("All");
      } else if (id === "working") {
        this.start("Working");
      } else if (id === "next") {
        this.asked_at = appNowMs();
        this.saveNext();
      } else {
        this.draw();
      }
    }
  }
}

const plugin = new Saver();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
