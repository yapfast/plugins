import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host } from "../../kit/host";
import { room_parts, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const PICTURE_SIDE = 512;
export const BANNER_HEIGHT = 205;

/** Whether a Discord CDN address is a moving picture: an `a_` hash, a GIF, or the `animated=true` the originals look for. */
export function isAnimated(url: string) {
  const entry = h.split_once(url, "?") ?? [url, ""];
  const [path, query] = entry;
  const file = h.rsplit(path, "/").next() ?? "";
  return (
    h.starts_with(file, "a_") ||
    h.ends_with(file, ".gif") ||
    h.any(h.split(query, "&"), (part) => part === "animated=true")
  );
}

/** The address as a file of `format` (`animated_format` for a moving picture) `size` pixels wide, the way the originals rewrite it: the extension is replaced, `size` set, and every other query part kept. */
export function restyled(url: string, format: string, animatedFormat: string, size: string) {
  const animated = isAnimated(url);
  const entry = h.split_once(url, "?") ?? [url, ""];
  const [path, query] = entry;
  const wanted = animated ? animatedFormat : format;
  let nextPath;
  const rsplitOnceResult = h.rsplit_once(path, ".");
  if (
    rsplitOnceResult != null &&
    (() => {
      const [, ext] = rsplitOnceResult;
      return (
        !h.contains(ext, "/") &&
        !!(ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "gif")
      );
    })()
  ) {
    const [stem] = rsplitOnceResult;
    nextPath = `${stem}.${wanted}`;
  } else {
    nextPath = path;
  }
  let parts = h.collect(
    h.filter(h.split(query, "&"), (part) => !h.is_empty(part) && !h.starts_with(part, "size=")),
  );
  const nextSize = `size=${size}`;
  parts.push(nextSize);
  return `${nextPath}?${parts.join("&")}`;
}

/** The file type and size an address names, for a line under the picture. */
export function describe(url: string) {
  const entry = h.split_once(url, "?") ?? [url, ""];
  const [path, query] = entry;
  const kind = (h.rsplit(path, ".").next() ?? "").toUpperCase();
  const size = h.find_map(h.split(query, "&"), (part) => h.strip_prefix(part, "size="));
  if (size != null) {
    return `${kind}, ${size} px`;
  } else return kind;
}

export function hex(colour: number) {
  return `#${h.format(colour & 0xff_ffff, "06x")}`;
}

export function nameOf(value: Json) {
  return (
    h.filter(h.as_str(h.get(value, "display_name")), (n) => !h.is_empty(n)) ??
    h.as_str(h.get(value, "name")) ??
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

export class ViewIcons {
  host = new Host();
  room = "";
  view = new View();

  /** The person's own avatar and name, while their server avatar is asked. */
  base: any[] = [];

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  server() {
    this.openRoom();
    return h.filter(
      h.map(room_parts(this.room), (item) => item[0]),
      (server) => server !== "@me",
    );
  }

  fullOf(url: string) {
    const size = this.host.boolean("full_size") ? "4096" : this.host.string("size");
    return restyled(url, this.host.string("format"), this.host.string("animated_format"), size);
  }

  say(text: string) {
    if (this.host.boolean("toast")) {
      uiLib.toast(text);
    }
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  start(action: string, target: string) {
    if (action === "avatar" || action === "server_avatar") {
      this.ask(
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
      this.ask("people.profile", payload, "banner");
    } else if (action === "icon") {
      this.ask("servers.list", {}, `icon:${server_id(target)}`);
    }
  }

  handleReply(tag: string, answer: Answer) {
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      if (tag === "open" || tag === "copy") {
        this.say(`Couldn't do that: ${reason}`);
      } else {
        this.say(`Couldn't read the picture: ${reason}`);
      }
      return;
    } else {
      return;
    }
    if (tag === "open" || tag === "copy" || tag === "colour") return;
    const nextEntry = h.split_once(tag, ":") ?? [tag, ""];
    const [kind, subject] = nextEntry;
    if (kind === "avatar") {
      const name = nameOf(entry);
      const filterResult = h.filter(h.as_str(h.get(entry, "avatar")), (a) => !h.is_empty(a));
      if (filterResult != null) {
        const url = filterResult;
        this.offer(`${name}'s avatar`, url, undefined);
      } else {
        this.say(`${name} has no avatar to show`);
      }
    } else if (kind === "server_avatar") {
      this.base = [h.as_str(h.get(entry, "avatar")) ?? "", nameOf(entry)];
      const serverResult = this.server();
      if (serverResult != null) {
        const server = serverResult;
        this.ask(
          "people.member",
          {
            server,
            person: subject,
          },
          "member",
        );
      } else {
        this.say("This isn't a server, so there is no server avatar");
      }
    } else if (kind === "member") {
      const cloneResult = h.clone(this.base);
      const [base, name] = cloneResult;
      const filterResult = h.filter(
        h.as_str(h.get(entry, "avatar")),
        (a) => !h.is_empty(a) && !h.equal(a, base),
      );
      if (filterResult != null) {
        const url = filterResult;
        this.offer(`${name}'s server avatar`, url, undefined);
      } else {
        this.say(`${name} has no server avatar here`);
      }
    } else if (kind === "banner") {
      const name = nameOf(entry);
      const url = h.filter(h.as_str(h.get(entry, "banner")), (b) => !h.is_empty(b));
      const colour = h.map(h.as_u64(h.get(entry, "accent")), (c) => h.integer(c));
      let nextColour;
      const asStrResult = this.host.string("banner_colour");
      if (asStrResult === "always") {
        nextColour = colour;
      } else if (asStrResult === "never") {
        nextColour = undefined;
      } else if (url == null) {
        nextColour = colour;
      } else {
        nextColour = undefined;
      }
      const value25 = [url, nextColour];
      if (value25[0] != null) {
        const [nextUrl, colour27] = value25;
        this.offer(`${name}'s banner`, nextUrl, colour27);
      } else if (value25[0] == null && value25[1] != null) {
        const colour28 = value25[1];
        this.offerColour(`${name}'s banner colour`, colour28);
      } else if (value25[0] == null && value25[1] == null) {
        this.say(`${name} has no banner to show`);
      }
    } else if (kind === "icon") {
      const found = h.and_then(h.as_array(entry), (all) =>
        all.find((s) => h.equal(h.as_str(s?.id), subject)),
      );
      const name = h.and_then(found, (s) => h.as_str(h.get(s, "name"))) ?? "This server";
      const filterResult = h.filter(
        h.and_then(found, (s) => h.as_str(h.get(s, "icon"))),
        (i) => !h.is_empty(i),
      );
      if (filterResult != null) {
        const url = filterResult;
        this.offer(`${name}'s icon`, url, undefined);
      } else {
        this.say(`${name} has no icon to show`);
      }
    }
  }

  offer(title: string, url: string, colour: number | undefined) {
    const banner = title.endsWith("'s banner");
    this.view = Object.assign(new View(), {
      title,
      shown: url,
      full: this.fullOf(url),
      colour,
      banner,
    });
    this.act();
  }

  offerColour(title: string, colour: number) {
    this.view = Object.assign(new View(), {
      title,
      shown: "",
      full: "",
      colour,
      banner: false,
    });
    this.act();
  }

  /** What the chosen row does by the "A row opens" setting. */
  act() {
    const asStrResult = this.host.string("click");
    if (asStrResult === "browser" && this.view.full.length !== 0) {
      if (!this.openFull()) {
        this.window();
      }
    } else if (asStrResult === "copy") {
      const text = this.view.full.length === 0 ? (h.map(this.view.colour, hex) ?? "") : this.view.full;
      if (!this.copy(text)) {
        this.window();
      }
    } else {
      this.window();
    }
  }

  /** Opens the full-size file. `false` when Yapfast turned the call down. */
  openFull() {
    const url = this.view.full;
    return !(() => {
      const askResult = this.host.ask(
        "open.url",
        {
          url,
        },
        "open",
      );
      return askResult != null && (h.has(askResult, "denied") || h.has(askResult, "error"));
    })();
  }

  copy(text: string) {
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    if (askResult != null && (h.has(askResult, "denied") || h.has(askResult, "error"))) return false;
    this.say("Copied to clipboard");
    return true;
  }

  window() {
    const view = this.view;
    let rows = [uiLib.row([uiLib.title(view.title)])];
    if (view.shown.length !== 0) {
      const picture = uiLib.image(
        restyled(view.shown, this.host.string("format"), this.host.string("animated_format"), "512"),
        view.title,
      );
      picture.width = PICTURE_SIDE;
      picture.height = view.banner ? BANNER_HEIGHT : PICTURE_SIDE;
      rows.push(uiLib.row([picture]));
      if (this.host.boolean("details")) {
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
    let buttons = [];
    if (view.full.length !== 0) {
      buttons.push(uiLib.secondary("copy", "Copy link"));
      buttons.push(uiLib.primary("open", "Open full size"));
    }
    if (buttons.length !== 0) {
      rows.push(uiLib.end_buttons(buttons));
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    showForm("Rows on a person's and a server's menu that show their avatar, banner or icon.", [
      ["Picture", ["format", "animated_format", "full_size", "size"]],
      ["When you choose a row", ["click", "details", "toast"]],
      ["Rows", ["show_avatar", "show_server_avatar", "show_banner", "show_icon", "banner_colour"]],
    ]);
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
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
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.start(action, target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "open") {
        if (!this.openFull()) {
          this.say("Yapfast couldn't open the link; use Copy link");
        }
      } else if (id === "copy") {
        const text = this.view.full;
        if (!this.copy(text)) {
          this.say("Yapfast couldn't copy the link");
        }
      } else if (id === "copy_colour") {
        const text = h.map(this.view.colour, hex) ?? "";
        if (!this.copy(text)) {
          this.say("Yapfast couldn't copy the colour");
        }
      }
    }
  }
}

const plugin = new ViewIcons();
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
