import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  any as some,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  clone,
  collect,
  contains,
  ends_with as endsWith,
  equal,
  filter as filterValue,
  find_map as findMap,
  format as kitFormat,
  get as getField,
  has as hasField,
  integer,
  is_empty as isEmpty,
  map as mapValue,
  reason as answerReason,
  rsplit,
  rsplit_once as rsplitOnce,
  split as splitText,
  split_once as splitOnce,
  starts_with as startsWith,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host } from "../../kit/host";
import { room_parts, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const PICTURE_SIDE = 512;
export const BANNER_HEIGHT = 205;

/** Whether a Discord CDN address is a moving picture: an `a_` hash, a GIF, or the `animated=true` the originals look for. */
export function isAnimated(url: string) {
  const [path, query] = splitOnce(url, "?") ?? [url, ""];
  const file = rsplit(path, "/").next() ?? "";
  return (
    startsWith(file, "a_") ||
    endsWith(file, ".gif") ||
    some(splitText(query, "&"), (part) => part === "animated=true")
  );
}

/** The address as a file of `format` (`animated_format` for a moving picture) `size` pixels wide, the way the originals rewrite it: the extension is replaced, `size` set, and every other query part kept. */
export function restyled(url: string, format: string, animatedFormat: string, size: string) {
  const animated = isAnimated(url);
  const [path, query] = splitOnce(url, "?") ?? [url, ""];
  const wanted = animated ? animatedFormat : format;
  let nextPath;
  const rsplitOnceResult = rsplitOnce(path, ".");
  if (
    rsplitOnceResult != null &&
    (() => {
      const [, ext] = rsplitOnceResult;
      return (
        !contains(ext, "/") &&
        !!(ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "gif")
      );
    })()
  ) {
    const [stem] = rsplitOnceResult;
    nextPath = `${stem}.${wanted}`;
  } else {
    nextPath = path;
  }
  const parts = collect(
    filterValue(splitText(query, "&"), (part) => !isEmpty(part) && !startsWith(part, "size=")),
  );
  const nextSize = `size=${size}`;
  parts.push(nextSize);
  return `${nextPath}?${parts.join("&")}`;
}

/** The file type and size an address names, for a line under the picture. */
export function describe(url: string) {
  const [path, query] = splitOnce(url, "?") ?? [url, ""];
  const kind = (rsplit(path, ".").next() ?? "").toUpperCase();
  const size = findMap(splitText(query, "&"), (part) => stripPrefix(part, "size="));
  if (size != null) {
    return `${kind}, ${size} px`;
  }
  return kind;
}
export function hex(colour: number) {
  return `#${kitFormat(colour & 0xff_ffff, "06x")}`;
}
export function nameOf(value: Json) {
  return (
    filterValue(asString(getField(value, "display_name")), (n) => !isEmpty(n)) ??
    asString(getField(value, "name")) ??
    "They"
  );
}
export class View {
  title = "";

  /** The address Yapfast shows in the window (empty for a colour alone). */
  shown = "";

  /** The address the buttons open and copy. */
  full = "";
  colour: number | undefined = undefined;

  /** A banner is wide: the window shows it at 512 x 205, not square. */
  banner = false;
}
const host = new Host();
let room = "";
let currentView = new View();
/** The person's own avatar and name, while their server avatar is asked. */
let baseUrl: any[] = [];
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return room;
}
function currentServer() {
  openRoom();
  return filterValue(
    mapValue(room_parts(room), (item) => item[0]),
    (server) => server !== "@me",
  );
}
function fullOf(url: string) {
  const size = host.boolean("full_size") ? "4096" : host.string("size");
  return restyled(url, host.string("format"), host.string("animated_format"), size);
}
function say(text: string) {
  if (host.boolean("toast")) {
    uiLib.toast(text);
  }
}
function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function start(action: string, target: string) {
  if (action === "avatar" || action === "server_avatar") {
    ask(
      "people.get",
      {
        person: target,
      },
      `${action}:${target}`,
    );
  } else if (action === "banner") {
    const payload = {
      person: target,
    };
    ask("people.profile", payload, "banner");
  } else if (action === "icon") {
    ask("servers.list", {}, `icon:${server_id(target)}`);
  }
}
function handleReply(tag: string, answer: Answer) {
  let entry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    entry = value;
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    if (tag === "open" || tag === "copy") {
      say(`Couldn't do that: ${reason}`);
    } else {
      say(`Couldn't read the picture: ${reason}`);
    }
    return;
  } else {
    return;
  }
  if (tag === "open" || tag === "copy" || tag === "colour") return;
  const [kind, subject] = splitOnce(tag, ":") ?? [tag, ""];
  if (kind === "avatar") {
    const name = nameOf(entry);
    const url = filterValue(asString(getField(entry, "avatar")), (a) => !isEmpty(a));
    if (url != null) {
      offer(`${name}'s avatar`, url, undefined);
    } else {
      say(`${name} has no avatar to show`);
    }
  } else if (kind === "server_avatar") {
    baseUrl = [asString(getField(entry, "avatar")) ?? "", nameOf(entry)];
    const server = currentServer();
    if (server != null) {
      ask(
        "people.member",
        {
          server,
          person: subject,
        },
        "member",
      );
    } else {
      say("This isn't a server, so there is no server avatar");
    }
  } else if (kind === "member") {
    const [base, name] = clone(baseUrl);
    const url = filterValue(asString(getField(entry, "avatar")), (a) => !isEmpty(a) && !equal(a, base));
    if (url != null) {
      offer(`${name}'s server avatar`, url, undefined);
    } else {
      say(`${name} has no server avatar here`);
    }
  } else if (kind === "banner") {
    const name = nameOf(entry);
    const url = filterValue(asString(getField(entry, "banner")), (b) => !isEmpty(b));
    const colour = mapValue(asUnsigned(getField(entry, "accent")), (c) => integer(c));
    let nextColour;
    const textValue = host.string("banner_colour");
    if (textValue === "always") {
      nextColour = colour;
    } else if (textValue === "never") {
      nextColour = undefined;
    } else if (url == null) {
      nextColour = colour;
    } else {
      nextColour = undefined;
    }
    const value25 = [url, nextColour] as const;
    if (value25[0] != null) {
      const [nextUrl, colour27] = value25;
      offer(`${name}'s banner`, nextUrl, colour27);
    } else if (value25[0] == null && value25[1] != null) {
      const colour28 = value25[1];
      offerColour(`${name}'s banner colour`, colour28);
    } else if (value25[0] == null && value25[1] == null) {
      say(`${name} has no banner to show`);
    }
  } else if (kind === "icon") {
    const found = andThen(asArray(entry), (all) => all.find((s) => equal(asString(s?.id), subject)));
    const name = andThen(found, (s) => asString(s?.name)) ?? "This server";
    const url = filterValue(
      andThen(found, (s) => asString(s?.icon)),
      (i) => !isEmpty(i),
    );
    if (url != null) {
      offer(`${name}'s icon`, url, undefined);
    } else {
      say(`${name} has no icon to show`);
    }
  }
}
function offer(title: string, url: string, colour: number | undefined) {
  const banner = title.endsWith("'s banner");
  currentView = Object.assign(new View(), {
    title,
    shown: url,
    full: fullOf(url),
    colour,
    banner,
  });
  act();
}
function offerColour(title: string, colour: number) {
  currentView = Object.assign(new View(), {
    title,
    shown: "",
    full: "",
    colour,
    banner: false,
  });
  act();
}
/** What the chosen row does by the "A row opens" setting. */
function act() {
  const asStrResult = host.string("click");
  if (asStrResult === "browser" && currentView.full.length !== 0) {
    if (!openFull()) {
      getWindow();
    }
  } else if (asStrResult === "copy") {
    const text = currentView.full.length === 0 ? (mapValue(currentView.colour, hex) ?? "") : currentView.full;
    if (!copy(text)) {
      getWindow();
    }
  } else {
    getWindow();
  }
}
/** Opens the full-size file. `false` when Yapfast turned the call down. */
function openFull() {
  const url = currentView.full;
  return !(() => {
    const reply = host.ask(
      "open.url",
      {
        url,
      },
      "open",
    );
    return reply != null && (hasField(reply, "denied") || hasField(reply, "error"));
  })();
}
function copy(text: string) {
  const askResult = host.ask(
    "clipboard.write",
    {
      text,
    },
    "copy",
  );
  if (askResult != null && (hasField(askResult, "denied") || hasField(askResult, "error"))) return false;
  say("Copied to clipboard");
  return true;
}
function getWindow() {
  const view = currentView;
  const rows = [uiLib.row([uiLib.title(view.title)])];
  if (view.shown.length !== 0) {
    const picture = uiLib.image(
      restyled(view.shown, host.string("format"), host.string("animated_format"), "512"),
      view.title,
    );
    picture.width = PICTURE_SIDE;
    picture.height = view.banner ? BANNER_HEIGHT : PICTURE_SIDE;
    rows.push(uiLib.row([picture]));
    if (host.boolean("details")) {
      rows.push(uiLib.row([uiLib.muted(`Opens as ${describe(view.full)}`)]));
    }
  }
  const nextColour = view.colour;
  if (nextColour != null) {
    rows.push(
      uiLib.row([
        uiLib.swatch(hex(nextColour), ""),
        uiLib.code(hex(nextColour)),
        uiLib.small(uiLib.secondary("copy_colour", "Copy colour")),
      ]),
    );
  }
  const buttons = [];
  if (view.full.length !== 0) {
    buttons.push(uiLib.secondary("copy", "Copy link"));
    buttons.push(uiLib.primary("open", "Open full size"));
  }
  if (buttons.length !== 0) {
    rows.push(uiLib.end_buttons(buttons));
  }
  uiLib.dialog(uiLib.tree(rows));
}
function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    room = event.room ?? "";
  }
}
register({
  activate() {
    host.load(manifest);
    showForm("Rows on a person's and a server's menu that show their avatar, banner or icon.", [
      ["Picture", ["format", "animated_format", "full_size", "size"]],
      ["When you choose a row", ["click", "details", "toast"]],
      ["Rows", ["show_avatar", "show_server_avatar", "show_banner", "show_icon", "banner_colour"]],
    ]);
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      start(action, target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "open") {
        if (!openFull()) {
          say("Yapfast couldn't open the link; use Copy link");
        }
      } else if (id === "copy") {
        const text = currentView.full;
        if (!copy(text)) {
          say("Yapfast couldn't copy the link");
        }
      } else if (id === "copy_colour") {
        const text = mapValue(currentView.colour, hex) ?? "";
        if (!copy(text)) {
          say("Yapfast couldn't copy the colour");
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
