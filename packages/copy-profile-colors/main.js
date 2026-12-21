import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function hex(colour, upper) {
  let text = `#${h.format(colour & 0xff_ffff, "06x")}`;
  if (upper) {
    return text.toUpperCase();
  } else {
    return text;
  }
}
export function rgb_parts(colour) {
  return [h.integer(colour >> 16), (colour >> 8) & 255, colour & 255];
}
export function rgb(colour) {
  let value1 = rgb_parts(colour);
  let r = value1[0];
  let g = value1[1];
  let b = value1[2];
  return `rgb(${r}, ${g}, ${b})`;
}
export function hsl(colour) {
  let value2 = rgb_parts(colour);
  let r = value2[0];
  let g = value2[1];
  let b = value2[2];
  let value3 = [Number(r) / 255.0, Number(g) / 255.0, Number(b) / 255.0];
  let r4 = value3[0];
  let g5 = value3[1];
  let b6 = value3[2];
  let max = Math.max(Math.max(r4, g5), b6);
  let min = Math.min(Math.min(r4, g5), b6);
  let light = (max + min) / 2.0;
  let delta = max - min;
  let value8 = (() => {
    if (h.equal(delta, 0.0)) {
      return [0.0, 0.0];
    } else {
      let saturation = delta / (1.0 - Math.abs(2.0 * light - 1.0));
      let hue7;
      if (h.equal(max, r4)) {
        hue7 = 60.0 * h.rem_euclid((g5 - b6) / delta, 6.0);
      } else {
        if (h.equal(max, g5)) {
          hue7 = 60.0 * ((b6 - r4) / delta + 2.0);
        } else {
          hue7 = 60.0 * ((r4 - g5) / delta + 4.0);
        }
      }

      return [hue7, saturation];
    }
  })();
  let hue = value8[0];
  let saturation = value8[1];
  return `hsl(${h.integer(Math.round(hue)) % 360}, ${h.integer(Math.round(saturation * 100.0))}%, ${h.integer(Math.round(light * 100.0))}%)`;
}
export function formatted(colours, format, upper) {
  let hexes = h.collect(h.map(h.iter(colours), (c) => hex(c, upper)));
  {
    const value9 = [format, colours];
    if (value9[0] === "equicord" && value9[1].length === 2) {
      let primary = value9[1][0];
      let secondary = value9[1][1];
      return `Primary-color ${hex(primary, upper)}, Secondary-Color ${hex(secondary, upper)}`;
    } else if (value9[0] === "equicord" && value9[1].length === 1) {
      let only = value9[1][0];
      return `Banner-color ${hex(only, upper)}`;
    } else if (value9[0] === "hex_lines") {
      return hexes.join("\n");
    } else if (value9[0] === "rgb") {
      return h.collect(h.map(h.iter(colours), (c) => rgb(c))).join(", ");
    } else if (value9[0] === "hsl") {
      return h.collect(h.map(h.iter(colours), (c) => hsl(c))).join(", ");
    } else if (value9[0] === "css" && value9[1].length === 2) {
      let primary = value9[1][0];
      let secondary = value9[1][1];
      return `linear-gradient(${hex(primary, upper)}, ${hex(secondary, upper)})`;
    } else if (value9[0] === "decimal") {
      return h.collect(h.map(h.iter(colours), (c) => h.to_string(c & 0xff_ffff))).join(", ");
    } else if (value9[0] === "json") {
      return `[${h.collect(h.map(h.iter(hexes), (h10) => `\"${h10}\"`)).join(", ")}]`;
    } else {
      return hexes.join(", ");
    }
  }
}
export function colours_of(profile, accent) {
  let theme = h.collect(
    h.filter_map(h.iter(h.as_array(profile?.["theme_colours"])), (c) =>
      h.map(h.as_u64(c), (c11) => h.integer(c11)),
    ),
  );
  if (h.len(theme) >= 2) {
    return [h.clone(theme.slice(0, 2)), true];
  }

  {
    let value12;
    let colour;
    if (
      accent &&
      ((value12 = h.as_u64(profile?.["accent"])), value12 != null) &&
      ((colour = value12), true)
    ) {
      return [[h.integer(colour)], false];
    }
  }
  return undefined;
}
export class CopyColours {
  host = new hostLib.Host();
  room = "";
  offered = [];
  offered_names = [];
  $server() {
    return h.filter(
      h.map(textLib.room_parts(this.room), (arg13) => {
        let server = arg13[0];
        return server;
      }),
      (server) => !h.equal(server, "@me"),
    );
  }
  $start(person, in_server) {
    let server14;
    if (in_server) {
      server14 = this.$server();
    } else {
      server14 = undefined;
    }

    if (in_server && server14 == null) {
      uiLib.toast("This is a DM, so it copies their main profile's colours");
    }

    let tag15;
    if (server14 != null) {
      tag15 = "server";
    } else {
      tag15 = "main";
    }

    let payload16;
    {
      const value17 = server14;
      if (value17 != null) {
        let server18 = value17;
        payload16 = { person: person, server: server18 };
      } else if (value17 == null) {
        payload16 = { person: person };
      }
    }
    {
      let answer = this.host.ask("people.profile", payload16, tag15);
      if (answer != null) {
        this.$reply(tag15, answer);
      }
    }
  }
  $reply(tag, answer) {
    if (h.equal(tag, "selected")) {
      return;
    }

    if (h.equal(tag, "copy")) {
      {
        let value20;
        let reason;
        if (
          ((value20 = answer), h.has(value20, "denied") || h.has(value20, "error")) &&
          ((reason = value20.error?.message ?? value20.denied?.reason), true)
        ) {
          uiLib.toast(`Error copying profile colors! ${reason}`);
        }
      }
      return;
    }

    let profile21;
    {
      const value22 = answer;
      if (h.has(value22, "ok")) {
        let profile = value22.ok;
        profile21 = profile;
      } else if (h.has(value22, "denied") || h.has(value22, "error")) {
        let reason = value22.error?.message ?? value22.denied?.reason;

        uiLib.toast(`Couldn't read their profile: ${reason}`);
        return;
      } else {
        return;
      }
    }
    let name = h.filter(h.as_str(profile21?.["name"]), (n) => !h.is_empty(n)) ?? "They";
    let value23 = colours_of(profile21, this.host.boolean("accent"));
    if (!(value23 != null)) {
      let place24;
      if (h.equal(tag, "server")) {
        place24 = "server profile";
      } else {
        place24 = "profile";
      }

      uiLib.toast(`No profile colors found! ${name} hasn't given their ${place24} a theme`);
      return;
    }
    let colours = value23[0];
    let theme = value23[1];
    let format = this.host.string("format");
    let upper = this.host.boolean("upper");
    if (h.equal(format, "pick")) {
      this.$offer(name, colours, theme, upper);
      return;
    }

    let text = formatted(colours, format, upper);
    let value25 = (() => {
      if (theme) {
        return ["profile colors", "Profile colors copied to clipboard!"];
      } else {
        return ["banner color (no theme)", "Banner color copied to clipboard!"];
      }
    })();
    let what = value25[0];
    let said = value25[1];
    this.$copy(text, `${name}'s ${what}`, said);
  }
  $copy(text, what, said) {
    const value26 = this.host.ask("clipboard.write", { text: text }, "copy");
    if (value26 != null && h.has(value26, "denied")) {
      this.offered = [text];
      this.offered_names = [what];
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title(what)]),
          uiLib.row([uiLib.muted("The profile came after the click could copy. Copy it from here.")]),
          uiLib.row([uiLib.code(text)]),
          uiLib.end_buttons([uiLib.primary("copy.0", "Copy")]),
        ]),
      );
    } else if (value26 != null && h.has(value26, "error")) {
      let message = value26.error?.message ?? value26.denied?.reason;
      uiLib.toast(`Error copying profile colors! ${message}`);
    } else {
      if (this.host.boolean("toast")) {
        uiLib.toast(said);
      }
    }
  }
  $offer(name, colours, theme, upper) {
    let rows = [
      uiLib.row([
        uiLib.title(
          `${name}'s ${(() => {
            if (theme) {
              return "profile colors";
            } else {
              return "banner color";
            }
          })()}`,
        ),
      ]),
    ];
    let offered = [];
    let names = [];
    let labels27;
    if (theme) {
      labels27 = ["Primary", "Secondary"];
    } else {
      labels27 = ["Banner"];
    }

    for (const item28 of h.items(h.zip(h.iter(colours), labels27))) {
      let colour = item28[0];
      let label = item28[1];
      if (h.len(rows) > 1) {
        rows = h.append(rows, uiLib.row([uiLib.divider()]));
      }

      rows = h.append(rows, uiLib.row([uiLib.swatch(hex(colour, upper), ""), uiLib.caption(label)]));
      for (const item29 of h.items([
        ["Hex", hex(colour, upper)],
        ["RGB", rgb(colour)],
        ["HSL", hsl(colour)],
        ["Discord's number", h.to_string(colour & 0xff_ffff)],
      ])) {
        let kind = item29[0];
        let form = item29[1];
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting(form, kind, uiLib.small(uiLib.secondary(`copy.${h.len(offered)}`, "Copy"))),
          ]),
        );
        names = h.append(
          names,
          `the ${label.toLowerCase()} colour's ${(() => {
            if (h.equal(kind, "Discord's number")) {
              return "number";
            } else {
              return kind;
            }
          })()}`,
        );
        offered = h.append(offered, form);
      }
    }
    if (h.equal(h.len(colours), 2)) {
      let both = formatted(colours, "equicord", upper);
      let css = formatted(colours, "css", upper);
      rows = h.append(rows, uiLib.row([uiLib.divider()]));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.swatch(hex(colours[0], upper), ""),
          uiLib.swatch(hex(colours[1], upper), ""),
          uiLib.caption("Both"),
        ]),
      );
      for (const item30 of h.items([
        ["As the original copies them", both, "both colours"],
        ["CSS gradient", css, "the CSS gradient"],
      ])) {
        let kind = item30[0];
        let form = item30[1];
        let what = item30[2];
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting(form, kind, uiLib.small(uiLib.secondary(`copy.${h.len(offered)}`, "Copy"))),
          ]),
        );
        names = h.append(names, what);
        offered = h.append(offered, form);
      }
    }

    this.offered = offered;
    this.offered_names = names;
    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    for (const item31 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item31[0];
      let answer = item31[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value32;
      if (((value32 = event), value32?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value33 = input;
    if (value33?.kind === "menu") {
      let action = value33.action;
      let target = value33.target;
      {
        const value34 = h.as_str(action);
        if (value34 === "main") {
          this.$start(target, false);
        } else if (value34 === "server") {
          this.$start(target, true);
        } else {
        }
      }
    } else if (
      value33?.kind === "widget" &&
      (() => {
        let slot = value33.slot;
        let id = value33.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value33.slot;
      let id = value33.id;
      {
        let index = h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n)));
        {
          let value35;
          let text;
          if (
            ((value35 = h.and_then(index, (n) => h.clone(h.get(this.offered, n)))), value35 != null) &&
            ((text = value35), true)
          ) {
            let what = h.otherwise(
              h.and_then(index, (n) => h.clone(h.get(this.offered_names, n))),
              () => "the colour",
            );
            this.$copy(text, what, "Copied to clipboard!");
          }
        }
      }
    } else {
    }
  }
}
const plugin = new CopyColours();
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
