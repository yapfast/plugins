import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const PICTURE_SIDE = 512;
export const BANNER_HEIGHT = 205;
export function is_animated(url) {
  let value1 = h.split_once(url, "?") ?? [url, ""];
  let path = value1[0];
  let query = value1[1];
  let file = h.rsplit(path, "/").next() ?? "";
  return (
    h.starts_with(file, "a_") ||
    h.ends_with(file, ".gif") ||
    h.any(h.split(query, "&"), (part) => h.equal(part, "animated=true"))
  );
}
export function restyled(url, format, animated_format, size) {
  let animated = is_animated(url);
  let value2 = h.split_once(url, "?") ?? [url, ""];
  let path = value2[0];
  let query = value2[1];
  let wanted3;
  if (animated) {
    wanted3 = animated_format;
  } else {
    wanted3 = format;
  }

  let path4;
  {
    const value5 = h.rsplit_once(path, ".");
    if (
      value5 != null &&
      (() => {
        let stem = value5[0];
        let ext = value5[1];
        return (
          !h.contains(ext, "/") &&
          (() => {
            const value6 = ext;
            if (
              value6 === "png" ||
              value6 === "jpg" ||
              value6 === "jpeg" ||
              value6 === "webp" ||
              value6 === "gif"
            ) {
              return true;
            } else {
              return false;
            }
          })()
        );
      })()
    ) {
      let stem = value5[0];
      let ext = value5[1];
      path4 = `${stem}.${wanted3}`;
    } else {
      path4 = path;
    }
  }
  let parts = h.collect(
    h.filter(h.split(query, "&"), (part) => !h.is_empty(part) && !h.starts_with(part, "size=")),
  );
  let size7 = `size=${size}`;
  parts = h.append(parts, size7);
  return `${path4}?${parts.join("&")}`;
}
export function describe(url) {
  let value8 = h.split_once(url, "?") ?? [url, ""];
  let path = value8[0];
  let query = value8[1];
  let kind = (h.rsplit(path, ".").next() ?? "").toUpperCase();
  let size = h.find_map(h.split(query, "&"), (part) => h.strip_prefix(part, "size="));
  {
    const value9 = size;
    if (value9 != null) {
      let size10 = value9;
      return `${kind}, ${size10} px`;
    } else if (value9 == null) {
      return kind;
    }
  }
}
export function hex(colour) {
  return `#${h.format(colour & 0xff_ffff, "06x")}`;
}
export function name_of(value) {
  return (
    h.filter(h.as_str(value?.["display_name"]), (n) => !h.is_empty(n)) ?? h.as_str(value?.["name"]) ?? "They"
  );
}
export class View {
  title = "";
  shown = "";
  full = "";
  colour = undefined;
  banner = false;
}
export class ViewIcons {
  host = new hostLib.Host();
  room = "";
  view = new View();
  base = [];
  $open_room() {
    return h.clone(this.room);
  }
  $server() {
    this.$open_room();
    return h.filter(
      h.map(textLib.room_parts(this.room), (arg11) => {
        let server = arg11[0];
        return server;
      }),
      (server) => !h.equal(server, "@me"),
    );
  }
  $full_of(url) {
    let size12;
    if (this.host.boolean("full_size")) {
      size12 = "4096";
    } else {
      size12 = this.host.string("size");
    }

    return restyled(url, this.host.string("format"), this.host.string("animated_format"), size12);
  }
  $say(text) {
    if (this.host.boolean("toast")) {
      uiLib.toast(text);
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $start(action, target) {
    const value14 = action;
    if (value14 === "avatar" || value14 === "server_avatar") {
      this.$ask("people.get", { person: target }, `${action}:${target}`);
    } else if (value14 === "banner") {
      let payload = { person: target };
      this.$ask("people.profile", payload, "banner");
    } else if (value14 === "icon") {
      this.$ask("servers.list", {}, `icon:${textLib.server_id(target)}`);
    } else {
    }
  }
  $reply(tag, answer) {
    let value15;
    {
      const value16 = answer;
      if (h.has(value16, "ok")) {
        let value = value16.ok;
        value15 = value;
      } else if (h.has(value16, "denied") || h.has(value16, "error")) {
        let reason = value16.error?.message ?? value16.denied?.reason;

        if (h.equal(tag, "open") || h.equal(tag, "copy")) {
          this.$say(`Couldn't do that: ${reason}`);
        } else {
          this.$say(`Couldn't read the picture: ${reason}`);
        }

        return;
      } else {
        return;
      }
    }
    if (h.equal(tag, "open") || h.equal(tag, "copy") || h.equal(tag, "colour")) {
      return;
    }

    let value17 = h.split_once(tag, ":") ?? [tag, ""];
    let kind = value17[0];
    let subject = value17[1];
    {
      const value18 = kind;
      if (value18 === "avatar") {
        let name = name_of(value15);
        {
          const value19 = h.filter(h.as_str(value15?.["avatar"]), (a) => !h.is_empty(a));
          if (value19 != null) {
            let url = value19;
            this.$offer(`${name}'s avatar`, url, undefined);
          } else if (value19 == null) {
            this.$say(`${name} has no avatar to show`);
          }
        }
      } else if (value18 === "server_avatar") {
        this.base = [h.as_str(value15?.["avatar"]) ?? "", name_of(value15)];
        {
          const value20 = this.$server();
          if (value20 != null) {
            let server = value20;
            this.$ask("people.member", { server: server, person: subject }, "member");
          } else if (value20 == null) {
            this.$say("This isn't a server, so there is no server avatar");
          }
        }
      } else if (value18 === "member") {
        let value21 = h.clone(this.base);
        let base = value21[0];
        let name = value21[1];
        {
          const value22 = h.filter(h.as_str(value15?.["avatar"]), (a) => !h.is_empty(a) && !h.equal(a, base));
          if (value22 != null) {
            let url = value22;
            this.$offer(`${name}'s server avatar`, url, undefined);
          } else if (value22 == null) {
            this.$say(`${name} has no server avatar here`);
          }
        }
      } else if (value18 === "banner") {
        let name = name_of(value15);
        let url = h.filter(h.as_str(value15?.["banner"]), (b) => !h.is_empty(b));
        let colour = h.map(h.as_u64(value15?.["accent"]), (c) => h.integer(c));
        let colour23;
        {
          const value24 = h.as_str(this.host.string("banner_colour"));
          if (value24 === "always") {
            colour23 = colour;
          } else if (value24 === "never") {
            colour23 = undefined;
          } else if (true && (() => url == null)()) {
            colour23 = colour;
          } else {
            colour23 = undefined;
          }
        }
        {
          const value25 = [url, colour23];
          if (value25[0] != null) {
            let url26 = value25[0];
            let colour27 = value25[1];

            this.$offer(`${name}'s banner`, url26, colour27);
          } else if (value25[0] == null && value25[1] != null) {
            let colour28 = value25[1];
            this.$offer_colour(`${name}'s banner colour`, colour28);
          } else if (value25[0] == null && value25[1] == null) {
            this.$say(`${name} has no banner to show`);
          }
        }
      } else if (value18 === "icon") {
        let found = h.and_then(h.as_array(value15), (all) =>
          h.find(h.iter(all), (s) => h.equal(h.as_str(s?.["id"]), subject)),
        );
        let name = h.and_then(found, (s) => h.as_str(s?.["name"])) ?? "This server";
        {
          const value29 = h.filter(
            h.and_then(found, (s) => h.as_str(s?.["icon"])),
            (i) => !h.is_empty(i),
          );
          if (value29 != null) {
            let url = value29;
            this.$offer(`${name}'s icon`, url, undefined);
          } else if (value29 == null) {
            this.$say(`${name} has no icon to show`);
          }
        }
      } else {
      }
    }
  }
  $offer(title, url, colour) {
    let banner = h.ends_with(title, "'s banner");
    this.view = Object.assign(new View(), {
      title: title,
      shown: url,
      full: this.$full_of(url),
      colour: colour,
      banner: banner,
    });
    this.$act();
  }
  $offer_colour(title, colour) {
    this.view = Object.assign(new View(), {
      title: title,
      shown: "",
      full: "",
      colour: colour,
      banner: false,
    });
    this.$act();
  }
  $act() {
    const value30 = h.as_str(this.host.string("click"));
    if (value30 === "browser" && (() => !h.is_empty(this.view.full))()) {
      if (!this.$open_full()) {
        this.$window();
      }
    } else if (value30 === "copy") {
      let text31;
      if (h.is_empty(this.view.full)) {
        text31 = h.map(this.view.colour, hex) ?? "";
      } else {
        text31 = h.clone(this.view.full);
      }

      if (!this.$copy(text31)) {
        this.$window();
      }
    } else {
      this.$window();
    }
  }
  $open_full() {
    let url = h.clone(this.view.full);
    return !(() => {
      const value32 = this.host.ask("open.url", { url: url }, "open");
      if (value32 != null && (h.has(value32, "denied") || h.has(value32, "error"))) {
        return true;
      } else {
        return false;
      }
    })();
  }
  $copy(text) {
    const value33 = this.host.ask("clipboard.write", { text: text }, "copy");
    if (value33 != null && (h.has(value33, "denied") || h.has(value33, "error"))) {
      return false;
    } else {
      this.$say("Copied to clipboard");
      return true;
    }
  }
  $window() {
    let view = this.view;
    let rows = [uiLib.row([uiLib.title(view.title)])];
    if (!h.is_empty(view.shown)) {
      let picture = uiLib.image(
        restyled(view.shown, this.host.string("format"), this.host.string("animated_format"), "512"),
        view.title,
      );
      picture["width"] = PICTURE_SIDE;
      picture["height"] = (() => {
        if (view.banner) {
          return BANNER_HEIGHT;
        } else {
          return PICTURE_SIDE;
        }
      })();
      rows = h.append(rows, uiLib.row([picture]));
      if (this.host.boolean("details")) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`Opens as ${describe(view.full)}`)]));
      }
    }

    {
      let value34;
      let colour;
      if (((value34 = view.colour), value34 != null) && ((colour = value34), true)) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.swatch(hex(colour), ""),
            uiLib.code(hex(colour)),
            uiLib.small(uiLib.secondary("copy_colour", "Copy colour")),
          ]),
        );
      }
    }
    let buttons = [];
    if (!h.is_empty(view.full)) {
      buttons = h.append(buttons, uiLib.secondary("copy", "Copy link"));
      buttons = h.append(buttons, uiLib.primary("open", "Open full size"));
    }

    if (!h.is_empty(buttons)) {
      rows = h.append(rows, uiLib.end_buttons(buttons));
    }

    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show("Rows on a person's and a server's menu that show their avatar, banner or icon.", [
      ["Picture", ["format", "animated_format", "full_size", "size"]],
      ["When you choose a row", ["click", "details", "toast"]],
      ["Rows", ["show_avatar", "show_server_avatar", "show_banner", "show_icon", "banner_colour"]],
    ]);
    return undefined;
  }
  $answered(ctx) {
    for (const item35 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item35[0];
      let answer = item35[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value36;
      if (((value36 = event), value36?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value37 = input;
    if (value37?.kind === "menu") {
      let action = value37.action;
      let target = value37.target;
      this.$start(action, target);
    } else if (
      value37?.kind === "widget" &&
      (() => {
        let slot = value37.slot;
        let id = value37.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value37.slot;
      let id = value37.id;
      {
        const value38 = h.as_str(id);
        if (value38 === "open") {
          if (!this.$open_full()) {
            this.$say("Yapfast couldn't open the link; use Copy link");
          }
        } else if (value38 === "copy") {
          let text = h.clone(this.view.full);
          if (!this.$copy(text)) {
            this.$say("Yapfast couldn't copy the link");
          }
        } else if (value38 === "copy_colour") {
          let text = h.map(this.view.colour, hex) ?? "";
          if (!this.$copy(text)) {
            this.$say("Yapfast couldn't copy the colour");
          }
        } else {
        }
      }
    } else {
    }
  }
}
const plugin = new ViewIcons();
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
