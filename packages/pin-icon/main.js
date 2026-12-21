import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
export function icon_text(icon, custom) {
  let text1;
  if (h.equal(icon, "custom")) {
    text1 = custom.trim();
  } else {
    text1 = icon.trim();
  }

  let text2;
  if (h.is_empty(text1)) {
    text2 = "pin";
  } else {
    text2 = text1;
  }

  return h.joinText(h.chars(text2).take(24));
}
export function answer(pinned, look) {
  if (!pinned) {
    return undefined;
  }

  let tone = indexLib.tone_or(look.tone, "muted");
  let tooltip = look.tooltip.trim();
  if (h.equal(look.place, "card")) {
    let badge3;
    if (uiLib.is_icon(look.icon)) {
      badge3 = uiLib.icon_badge(look.icon, "", tone);
    } else {
      badge3 = uiLib.badge(look.icon, tone);
    }

    if (!h.is_empty(tooltip)) {
      badge3 = uiLib.tip(badge3, tooltip);
    }

    let words4;
    if (h.is_empty(tooltip)) {
      words4 = "Pinned";
    } else {
      words4 = tooltip;
    }

    return indexLib.Decoration.card(uiLib.tree([uiLib.row([badge3, uiLib.muted(words4)])])).$into_answer();
  }

  let badge = h.otherwise(indexLib.AuthorBadge.icon_only(look.icon, tooltip, tone), () =>
    indexLib.AuthorBadge.new_(look.icon, tone).$tip(tooltip),
  );
  return indexLib.Decoration.author([badge]).$into_answer();
}
export class Look {
  icon = "";
  place = "";
  tone = "";
  tooltip = "";
}
export class PinIcon {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  look = undefined;
  $look() {
    {
      let value5;
      let look;
      if (((value5 = this.look), value5 != null) && ((look = value5), true)) {
        return h.clone(look);
      }
    }
    let look = Object.assign(new Look(), {
      icon: icon_text(this.host.string("icon"), this.host.string("custom_icon")),
      place: this.host.string("place"),
      tone: this.host.string("tone"),
      tooltip: this.host.string("tooltip"),
    });
    this.look = h.clone(look);
    return look;
  }
  $page() {
    let look = this.$look();
    let tone = indexLib.tone_or(look.tone, "muted");
    let tooltip = look.tooltip.trim();
    let place6;
    {
      const value7 = h.as_str(look.place);
      if (value7 === "card") {
        place6 = "A card under each pinned message";
      } else {
        place6 = "After the author's name on each pinned message";
      }
    }
    let tip8;
    if (h.is_empty(tooltip)) {
      tip8 = "";
    } else {
      tip8 = `Its tooltip says “${tooltip}”.`;
    }

    let rows = [
      uiLib.row([
        uiLib.muted(
          "Pin Icon marks the messages that are pinned in their conversation, so you can tell them apart as you read.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      uiLib.group("Preview", [
        uiLib.row([
          uiLib.setting(
            place6,
            tip8,
            (() => {
              if (uiLib.is_icon(look.icon)) {
                return uiLib.icon_badge(look.icon, "", tone);
              } else {
                return uiLib.badge(look.icon, tone);
              }
            })(),
          ),
        ]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("The pin", [
        uiLib.row([uiLib.settings_form(["icon", "custom_icon", "place", "tone", "tooltip", "own"])]),
      ]),
    );
    rows = h.extended(rows, this.picker.$rows("Show the pin"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  $decorate(row) {
    if (!row.pinned || (row.own && !this.host.boolean("own")) || !this.picker.scope.$covers(row.room)) {
      return undefined;
    }

    let look = this.$look();
    return answer(true, look);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    this.look = undefined;
    this.$refresh_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item9 of h.items(answers.replies)) {
      let tag = item9[0];
      let answer10 = item9[1];
      if (h.equal(tag, scopeLib.SERVERS_TAG) && this.picker.$servers_answered(answer10)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.look = undefined;
      indexLib.redecorate();
      this.$page();
    }

    if (redraw) {
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value11 = input;
    if (!(value11?.kind === "widget")) {
      return;
    }
    let slot = value11.slot;
    let id = value11.id;
    let value = value11.value;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    if (h.equal(id, "#opened")) {
      this.$refresh_page();
    } else {
      if (this.picker.$input(this.host, id, value)) {
        indexLib.redecorate();
        this.$page();
      } else {
        if (this.picker.$take_redraw()) {
          this.$page();
        }
      }
    }
  }
}
const plugin = new PinIcon();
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
