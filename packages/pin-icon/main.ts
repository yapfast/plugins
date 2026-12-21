import { register, type Batch, type Message } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, redecorate, tone_or } from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";

/** The badge's words: the icon chosen, or the person's own, at most 24 characters; the pin when that is empty. `pin` (or another name of Yapfast's icons) draws as that icon, Yapfast's own pin glyph. */
export function iconText(icon: string, custom: string) {
  const text = icon === "custom" ? custom.trim() : icon.trim();
  const nextText = text.length === 0 ? "pin" : text;
  return h.joinText(h.chars(nextText).take(24));
}

/** What to answer for a row: nothing unless it is pinned. */
export function answer(pinned: boolean, look: Look) {
  if (!pinned) return;
  const tone = tone_or(look.tone, "muted");
  const tooltip = look.tooltip.trim();
  if (look.place === "card") {
    let nextBadge = uiLib.is_icon(look.icon)
      ? uiLib.icon_badge(look.icon, "", tone)
      : uiLib.badge(look.icon, tone);
    if (tooltip.length !== 0) {
      nextBadge = uiLib.tip(nextBadge, tooltip);
    }
    const words = tooltip.length === 0 ? "Pinned" : tooltip;
    return Decoration.card(uiLib.tree([uiLib.row([nextBadge, uiLib.muted(words)])])).intoAnswer();
  }
  const badge = h.otherwise(AuthorBadge.icon_only(look.icon, tooltip, tone), () =>
    AuthorBadge.create(look.icon, tone).tip(tooltip),
  );
  return Decoration.author([badge]).intoAnswer();
}

export class Look {
  icon = "";

  /** `author` for the author line, `card` for a card under the message. */
  place = "";
  tone = "";
  tooltip = "";
}

export class PinIcon {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  look: Look | undefined = undefined;

  withLook() {
    const nextLook = this.look;
    if (nextLook != null) {
      return h.clone(nextLook);
    }
    const look = Object.assign(new Look(), {
      icon: iconText(this.host.string("icon"), this.host.string("custom_icon")),
      place: this.host.string("place"),
      tone: this.host.string("tone"),
      tooltip: this.host.string("tooltip"),
    });
    this.look = h.clone(look);
    return look;
  }

  page() {
    const look = this.withLook();
    const tone = tone_or(look.tone, "muted");
    const tooltip = look.tooltip.trim();
    let place;
    const asStrResult = h.as_str(look.place);
    if (asStrResult === "card") {
      place = "A card under each pinned message";
    } else {
      place = "After the author's name on each pinned message";
    }
    const tip = h.is_empty(tooltip) ? "" : `Its tooltip says “${tooltip}”.`;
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
            place,
            tip,
            uiLib.is_icon(look.icon) ? uiLib.icon_badge(look.icon, "", tone) : uiLib.badge(look.icon, tone),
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
    rows = h.extended(rows, this.picker.rows("Show the pin"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  decorate(row: Message) {
    if (!row.pinned || (row.own && !this.host.boolean("own")) || !this.picker.scope.covers(row.room)) return;
    const look = this.withLook();
    return answer(true, look);
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    this.look = undefined;
    this.refreshPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, nextAnswer] = item;
      if (h.equal(tag, scopeLib.SERVERS_TAG) && this.picker.serversAnswered(nextAnswer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.look = undefined;
      redecorate();
      this.page();
    }
    if (redraw) {
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      this.refreshPage();
    } else if (this.picker.handleInput(this.host, id, value)) {
      redecorate();
      this.page();
    } else if (this.picker.takeRedraw()) {
      this.page();
    }
  }
}

const plugin = new PinIcon();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
