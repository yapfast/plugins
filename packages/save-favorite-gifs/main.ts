import { register, post, type Answer, type Batch, type Command, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  as_u64 as asUnsigned,
  contains,
  div_euclid as divEuclid,
  format as kitFormat,
  get as getField,
  get_mut as getMutableField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  json_to_string_pretty as jsonToStringPretty,
  map as mapValue,
  parse as parseInteger,
  reason as answerReason,
  rem_euclid as remEuclid,
  rsplit_once as rsplitOnce,
  split_inclusive as splitInclusive,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import * as ui from "../../kit/ui";

export const MOST_BYTES = 760 << 10;
export const AT_ONCE = 6;
export const GESTURE_MS = 4_500;

/** The favourites in `gifs.favourites`' answer; an entry without a link is left out. */
export function parse(value: Json) {
  return (asArray(value) ?? [])
    .map((gif) => {
      const url = (asString(gif?.url) ?? "").trim();
      const src = (asString(gif?.src) ?? "").trim();
      if (!url?.length && !src?.length) return;
      return Object.assign(new Gif(), {
        url: !url?.length ? src : url,
        src,
        video: asBoolean(gif?.video) ?? false,
        width: asUnsigned(gif?.width) ?? 0,
        height: asUnsigned(gif?.height) ?? 0,
      });
    })
    .filter((value) => value != null);
}

/** An address's host, lowercased. */
export function hostOf(url: string) {
  const rest = stripPrefix(url, "https://") ?? stripPrefix(url, "http://");
  if (rest == null) return;
  const host = rest.split(/[/:?#]/, 1)[0];
  return host ? host.toLowerCase() : undefined;
}
export function under(host: string, domain: string) {
  return host === domain || host.endsWith(`.${domain}`);
}

/** How the address is checked: the sites the manifest lists over HTTPS, and Discord's own through Yapfast when the person allows it. */
export function way(url: string, checkDiscord: boolean) {
  const host = hostOf(url);
  if (!host) return "None";
  if ((host === "cdn.discordapp.com" || host === "media.discordapp.net") && url.startsWith("https://"))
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
  const era = divEuclid(z, 146_097);
  const doe = remEuclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${kitFormat(year, "04")}-${kitFormat(month, "02")}-${kitFormat(day, "02")}`;
}

export function extension(format: string) {
  if (format === "json") return "json";
  if (format === "csv") return "csv";
  if (format === "md") return "md";
  if (format === "html") return "html";
  return "txt";
}

export function csvField(text: string) {
  if (contains(text, [",", '"', "\n", "\r"])) return `\"${text.replaceAll('"', '""')}\"`;
  return text;
}

export function htmlEscape(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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
      jsonToStringPretty({
        gifs: list,
      }) ?? ""
    );
  } else if (format === "csv") {
    let out = "url,src,video,width,height\n";
    for (const gif of gifs) {
      out += `${csvField(gif.url)},${csvField(gif.src)},${gif.video},${gif.width},${gif.height}\n`;
    }
    return out;
  } else if (format === "md") {
    let out = `# ${title}\n\n`;
    for (const [index, gif] of gifs.entries()) {
      const links = addresses(gif, address).map((url) => `<${url}>`);
      out += `${index + 1}. ${links.join(" · ")}\n`;
    }
    return out;
  } else if (format === "html") {
    let out = `<!doctype html>\n<html><head><meta charset=\"utf-8\"><title>${htmlEscape(title)}</title>\n<style>body{font-family:sans-serif;background:#1e1f22;color:#dbdee1}main{display:flex;flex-wrap:wrap;gap:8px}a{color:#00a8fc}figure{margin:0;width:200px}img,video{width:200px;border-radius:6px}</style></head>\n<body><h1>${htmlEscape(title)}</h1><p>${gifs.length} GIFs</p><main>\n`;
    for (const gif of gifs) {
      const shown = !gif.src?.length ? gif.url : gif.src;
      const picture = gif.video
        ? `<video src=\"${htmlEscape(shown)}\" autoplay loop muted playsinline></video>`
        : `<img src=\"${htmlEscape(shown)}\" loading=\"lazy\" alt=\"\">`;
      out += `<figure>${picture}<figcaption><a href=\"${htmlEscape(gif.url)}\">${htmlEscape(gif.url)}</a></figcaption></figure>\n`;
    }
    out += "</main></body></html>\n";
    return out;
  } else {
    let out = "";
    for (const gif of gifs) {
      out += addresses(gif, address).join(" ");
      out += "\n";
    }
    return out;
  }
}

/** A text cut into files the save dialog takes, at line ends: one when it fits, else numbered parts. */
export function parts(name: string, text: string, most: number): [string, string][] {
  if (text.length <= most) return [[name, text]];
  const pieces = [];
  let piece = "";
  for (const line of splitInclusive(text, "\n")) {
    if (piece.length !== 0 && piece.length + line.length > most) {
      pieces.push(piece);
      piece = "";
    }
    piece += line;
  }
  if (piece.length !== 0) {
    pieces.push(piece);
  }
  const entry = rsplitOnce(name, ".") ?? [name, "txt"];
  const [stem, ext] = entry;
  const count = pieces.length;
  return pieces.map((nextText, index): [string, string] => [
    `${stem}-part${index + 1}of${count}.${ext}`,
    nextText,
  ]);
}

export class Gif {
  url = "";
  src = "";
  video = false;
  width = 0;
  height = 0;
}
const currentHost = new Host();

/** What to do when the favourites arrive. */
let currentWant: string | undefined = undefined;

/** When the person last asked for something, for the save's gesture. */
let askedAt = 0;
let currentGifs: Gif[] = [];
let currentFound: string[] = [];
let currentNext = 0;
let currentOut = 0;
let checking = false;

/** Files waiting for the person's click, and whether a dialog is open. */
let queue: [string, string][] = [];
let dialog = false;
let currentStatus = "";

function toast(text: string) {
  if (currentHost.boolean("toasts")) {
    ui.toast(text);
  }
}

function start(want: string) {
  if (checking || currentWant != null) {
    toast("Already saving your GIFs");
    return;
  }
  askedAt = appNowMs();
  currentWant = want;
  currentStatus = "Reading your favourite GIFs…";
  draw();
  const answer = currentHost.ask("gifs.favourites", {}, "favourites");
  if (answer != null) {
    handleReply("favourites", answer);
  }
}

function fileName(stem: string) {
  const format = currentHost.string("format");
  let name = stem;
  if (currentHost.boolean("dated")) {
    const now = appNowMs();
    if (now > 0) {
      name += "-";
      name += date(now);
    }
  }
  return `${name}.${extension(format)}`;
}

function renderFile(gifs: Gif[], title: string) {
  return render(gifs, currentHost.string("format"), currentHost.string("address"), title);
}

function favourites(gifs: Gif[]) {
  const want = currentWant;
  currentWant = undefined;
  if (gifs.length === 0) {
    currentStatus = "You have no favourite GIFs.";
    toast(want === "Working" ? "No favorite GIFs found?" : "No favorite GIFs found..?");
    draw();
    return;
  }
  if (want != null && want === "All") {
    const text = renderFile(gifs, "Favourite GIFs");
    const name = fileName("favorite-gifs");
    currentStatus = `${gifs.length} favourite GIFs.`;
    offer(parts(name, text, MOST_BYTES));
  } else if (want != null && want === "Working") {
    currentFound = Array.from(
      {
        length: gifs.length,
      },
      () => "Waiting",
    );
    currentGifs = gifs;
    currentNext = 0;
    currentOut = 0;
    checking = true;
    toast(`Testing ${currentGifs.length} GIFs.. This may take a moment...`);
    pump();
  }
  draw();
}

/** Starts checks until `AT_ONCE` are out, and finishes when all came back. */
function pump() {
  const discord = currentHost.boolean("check_discord");
  while (checking && currentOut < AT_ONCE && currentNext < currentGifs.length) {
    const index = currentNext;
    currentNext += 1;
    const address = checkedAddress(currentGifs[index]);
    const wayValue = way(address, discord);
    if (wayValue === "None") {
      currentFound[index] = "Unchecked";
    } else if (wayValue === "Site") {
      currentOut += 1;
      const tag = `head:${index}`;
      const request = Object.assign(httpGet(address), {
        method: "HEAD",
      });
      const answer = currentHost.ask("http.fetch", request, tag);
      if (answer != null) {
        handleReply(tag, answer);
      }
    } else if (wayValue === "Discord") {
      currentOut += 1;
      const tag = `media:${index}`;
      const answer = currentHost.ask(
        "media.get",
        {
          url: address,
        },
        tag,
      );
      if (answer != null) {
        handleReply(tag, answer);
      }
    }
  }
  if (checking && currentOut === 0 && currentNext >= currentGifs.length) {
    checked();
  }
}

function checked() {
  checking = false;
  const keepUnchecked = currentHost.boolean("keep_unchecked");
  const count = (wanted: string) => currentFound.filter((found) => found === wanted).length;
  const entry = [count("Works"), count("Broken"), count("Unchecked")] as const;
  const works = entry[0];
  const broken = entry[1];
  const unchecked = entry[2];
  const kept = currentGifs.filter(
    (_, index) => currentFound[index] === "Works" || (keepUnchecked && currentFound[index] === "Unchecked"),
  );
  currentStatus = `${works} work, ${broken} look broken, ${unchecked} couldn't be checked.`;
  if (kept.length === 0) {
    toast("None of your saved GIFs appear to be working.");
    draw();
    return;
  }
  const text = renderFile(kept, "Working favourite GIFs");
  const name = fileName("working-gifs");
  toast(`Filtered ${broken} possibly broken GIFs. Saved ${kept.length} working GIFs.`);
  offer(parts(name, text, MOST_BYTES));
  draw();
}

/** Queues files to save: the first goes at once while the person's click is fresh, and each after it waits for a click on a toast. */
function offer(files: [string, string][]) {
  queue = files;
  if (!dialog && Math.max(0, appNowMs() - askedAt) <= GESTURE_MS) {
    saveNext();
  } else {
    askClick();
  }
}

function askClick() {
  const first = queue?.[0];
  if (first == null) return;
  const name = first[0];
  ui.toast_with(`Click here to save ${name}`, undefined, "save");
}

function saveNext() {
  if (dialog || queue.length === 0) return;
  const [name, text] = queue.shift()!;
  dialog = true;
  const answer = currentHost.ask(
    "files.save",
    {
      name,
      text,
    },
    "saved",
  );
  if (answer != null) {
    handleReply("saved", answer);
  }
}

function checkDone(index: number, found: string) {
  const slot = getMutableField(currentFound, index);
  if (slot != null) {
    currentFound[index] = found;
  }
  currentOut = Math.max(0, currentOut - 1);
  currentStatus = `Checked ${currentFound.filter((nextFound) => nextFound !== "Waiting").length} of ${currentFound.length}…`;
  pump();
  draw();
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "favourites") {
    if (hasField(answer, "ok")) {
      const value = answer.ok;
      favourites(parse(value));
    } else if (hasField(answer, "denied") || hasField(answer, "error")) {
      const reason = answerReason(answer);
      currentWant = undefined;
      currentStatus = `Couldn't read your favourite GIFs: ${reason}`;
      ui.toast(currentStatus);
      draw();
    } else {
      currentWant = undefined;
      currentStatus = "This Yapfast can't read favourite GIFs.";
      draw();
    }
    return;
  }
  if (tag === "saved") {
    dialog = false;
    if (hasField(answer, "ok") && (asBoolean(getField(answer.ok, "saved")) ?? false)) {
      const value = answer.ok;
      const name = asString(getField(value, "name")) ?? "the file";
      toast(`Saved GIFs successfully as ${name}`);
    } else if (hasField(answer, "ok")) {
      toast("Didn't save the GIFs");
    } else if (hasField(answer, "denied") || hasField(answer, "error")) {
      const reason = answerReason(answer);
      ui.toast(`Failed to save GIFs: ${reason}`);
    }
    askClick();
    return;
  }
  const partsOfTag = splitOnce(tag, ":");
  if (partsOfTag == null) return;
  const [kind, index] = partsOfTag;
  const parsed = parseInteger(index);
  if (parsed == null) return;
  if (kind === "head" || kind === "get") {
    let entry;
    if (hasField(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else {
      entry = null;
    }
    const body = asUnsigned(getField(entry, "body_id"));
    if (body != null) {
      post("http.release", {
        body,
      });
    }
    const status = asUnsigned(getField(entry, "status")) ?? 0;
    if (status >= 200 && status < 300) {
      checkDone(parsed, "Works");
    } else if (kind === "head" && !!!(status === 404 || status === 410)) {
      const nextTag = `get:${parsed}`;
      const address = mapValue(getField(currentGifs, parsed), (gif) => checkedAddress(gif)) ?? "";
      const nextAnswer = currentHost.ask("http.fetch", httpGet(address), nextTag);
      if (nextAnswer != null) {
        handleReply(nextTag, nextAnswer);
      }
    } else {
      checkDone(parsed, "Broken");
    }
  } else if (kind === "media") {
    let found;
    if (hasField(answer, "ok")) {
      found = "Works";
    } else if (hasField(answer, "denied") && answerReason(answer)?.includes("bytes")) {
      found = "Works";
    } else if (answer === "unsupported") {
      found = "Unchecked";
    } else {
      found = "Broken";
    }
    checkDone(parsed, found);
  }
}

function draw() {
  const busy = checking || currentWant != null;
  const rows = [
    ui.row([
      ui.setting(
        "Save favorite GIFs",
        "Save all favorite GIF URLs to a file",
        ui.small(ui.secondary("all", "Save")),
      ),
    ]),
    ui.row([
      ui.setting(
        "Save only working GIFs",
        "Test all favorite GIFs and only save the ones that are still working",
        ui.small(ui.secondary("working", "Save")),
      ),
    ]),
  ];
  if (busy) {
    rows.push(ui.row([ui.spinner(currentStatus)]));
  } else if (currentStatus.length !== 0) {
    rows.push(ui.row([ui.muted(currentStatus)]));
  }
  if (queue.length !== 0) {
    const left = queue.length;
    const files = left === 1 ? "1 file is left to save" : `${left} files are left to save`;
    rows.push(
      ui.row([
        ui.setting(
          files,
          "Yapfast saves one at a time, each on a click.",
          ui.small(ui.primary("next", "Save the next one")),
        ),
      ]),
    );
  }
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  rows.push(...ui.group("The file", [form(["format", "address", "dated"])]));
  rows.push(...ui.group("Working check", [form(["check_discord", "keep_unchecked", "toasts"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function activate(): undefined {
  currentHost.load(manifest);
  draw();
}

function handleResults(ctx: Batch) {
  for (const [tag, answer] of currentHost.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}

function handleCommand(command: Command): Reply {
  const name = command.name;
  if (name === "savegifs") {
    start("All");
  } else if (name === "saveworkinggifs") {
    start("Working");
  }
  return "none";
}

function handleInput(input: Input): undefined {
  if (input.kind === "clicked" && input.id === "save") {
    askedAt = appNowMs();
    saveNext();
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    if (id === "all") {
      start("All");
    } else if (id === "working") {
      start("Working");
    } else if (id === "next") {
      askedAt = appNowMs();
      saveNext();
    } else {
      draw();
    }
  }
}

register({
  activate,
  command: handleCommand,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
