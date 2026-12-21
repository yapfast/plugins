import { register, type Batch, type Answer } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_f64 as asNumber,
  failed,
  get as getField,
  http_HttpRequest_get as httpGet,
  hydrate,
  json,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, getStored, httpBodyText, integerSetting, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as ui from "../../kit/ui";

export const KEPT = 400;

export function isId(text: string) {
  return /^[\w-]{11}$/.test(text);
}

export function videos(body: string) {
  const ids = new Set<string>();
  for (const word of body.split(/[\s<>]+/)) {
    const match =
      /^https?:\/\/(?:(?:www|m|music)\.)?(?:youtu\.be\/|youtube\.com\/(?:shorts|embed|live)\/|youtube\.com\/watch[^?&]*(?:[?&](?!v=)[^?&]*)*[?&]v=)([\w-]{11})/.exec(
        word,
      );
    if (match) ids.add(match[1]);
  }
  return [...ids];
}

export function clean(title: string) {
  return title
    .split(" ")
    .map((word) => (word.length > 1 && word.startsWith(">") ? word.slice(1) : word))
    .join(" ");
}

export function readBranding(body: string): Branding {
  const value = json(body);
  const first = value?.titles?.[0],
    image = value?.thumbnails?.[0];
  const title =
    Number.isInteger(first?.votes) && first.votes >= 0 && typeof first.title === "string"
      ? clean(first.title)
      : undefined;
  const thumb =
    Number.isInteger(image?.votes) && image.votes >= 0 && image.original !== true
      ? asNumber(image.timestamp)
      : undefined;
  return [title?.trim() ? title : undefined, thumb];
}

const host = new Host();
type Branding = [string | null | undefined, number | null | undefined];
let currentKept: Record<string, Branding> | undefined;
const asked = new Set<string>();
/** Videos whose Dearrow button was clicked: they show the other way from Dearrow By Default until Yapfast restarts, as Vencord's embeds do. */
const flipped = new Set<string>();

function loadCache(): Record<string, Branding> {
  return (currentKept ??= getStored(host, "kept") ?? Object.create(null));
}

function arrived(id: string, answer: Answer) {
  asked.delete(id);
  let branding: Branding;
  const response = httpBodyText(answer);
  if (!failed(response) && response[0] === 200) {
    const body = response[1];
    branding = readBranding(body);
  } else if (!failed(response) && response[0] === 404) {
    branding = [undefined, undefined];
  } else {
    return;
  }
  const kept = loadCache();
  kept[id] = branding;
  const ids = Object.keys(kept);
  for (let i = 0; i < ids.length - KEPT; i++) delete kept[ids[i]];
  putStored(host, "kept", kept);
  redecorate();
}

function decorate(request: DecorateRequest) {
  if (request.body.length === 0 || !request.body.includes("yout") || (request.own && !host.boolean("mine")))
    return;
  const replace = host.string("replace_elements");
  const [titles, thumbs] = [replace !== "thumbnails", replace !== "titles"] as const;
  const [byDefault, button] = [host.boolean("dearrow_by_default"), !host.boolean("hide_button")] as const;
  const most = Math.min(Math.trunc(Math.max(integerSetting(host, "most"), 1)), 16);
  const rows = [];
  for (const id of videos(request.body).slice(0, most)) {
    const known = getField(loadCache(), id);
    if (known == null) {
      if (!asked.has(id)) {
        asked.add(id);
        const url = `https://sponsor.ajay.app/api/branding?videoID=${id}`;
        const answer = host.ask("http.fetch", httpGet(url), `branding:${id}`);
        if (answer != null) {
          arrived(id, answer);
        }
      }
      continue;
    }
    const [title, thumb] = known;
    const nextTitle = titles ? title : undefined;
    const nextThumb = thumbs ? thumb : undefined;
    if (nextTitle == null && nextThumb == null) continue;
    const on = byDefault !== flipped.has(id);
    if (!on && !button) continue;
    if (rows.length !== 0) {
      rows.push(ui.row([ui.divider()]));
    }
    const head = [ui.muted("YouTube")];
    if (button) {
      const logo = ui.image(on ? "asset:assets/logo.png" : "asset:assets/logo-off.png", "Dearrow");
      logo.id = `dearrow.${id}`;
      logo.width = 24;
      logo.height = 24;
      head.push(
        ui.at_end(ui.tip(logo, on ? "This embed has been dearrowed, click to restore" : "Click to dearrow")),
      );
    }
    rows.push(ui.row(head));
    if (!on) continue;
    if (nextTitle != null) {
      const heading = ui.heading(nextTitle);
      heading.tone = "accent";
      rows.push(ui.row([heading]));
    }
    if (nextThumb != null) {
      const src = `https://dearrow-thumb.ajay.app/api/v1/getThumbnail?videoID=${id}&time=${nextThumb}`;
      const picture = ui.image(src, nextTitle ?? "DeArrow thumbnail");
      picture.width = 400;
      picture.height = 225;
      rows.push(ui.row([picture]));
    }
  }
  if (rows.length === 0) return;
  return Decoration.card(ui.tree(rows)).intoAnswer();
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  if (answers.touched()) {
    redecorate();
  }
  for (const [tag, answer] of answers.replies) {
    const id = stripPrefix(tag, "branding:");
    if (id != null) {
      arrived(id, answer);
    }
  }
}

function clicked(id: string) {
  const video = stripPrefix(id, "dearrow.");
  if (video != null) {
    if (!flipped.delete(video)) flipped.add(video);
    redecorate();
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    loadCache();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      clicked(id);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
