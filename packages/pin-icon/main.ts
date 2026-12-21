import { register, type Batch, type Message } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { as_str as asString, hydrate } from "../../kit/helpers";
import { Host } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, redecorate, tone_or } from "../../kit/index";
import { Picker as ScopePicker, SERVERS_TAG } from "../../kit/scope";
import * as ui from "../../kit/ui";

/** The badge's words: the icon chosen, or the person's own, at most 24 characters; the pin when that is empty. `pin` (or another name of Yapfast's icons) draws as that icon, Yapfast's own pin glyph. */
export function iconText(icon: string, custom: string) {
  const text = icon === "custom" ? custom.trim() : icon.trim();
  const nextText = text.length === 0 ? "pin" : text;
  return [...nextText].slice(0, 24).join("");
}

/** What to answer for a row: nothing unless it is pinned. */
export function answer(pinned: boolean, look: Look) {
  if (!pinned) return;
  const tone = tone_or(look.tone, "muted");
  const tooltip = look.tooltip.trim();
  if (look.place === "card") {
    let nextBadge = ui.is_icon(look.icon) ? ui.icon_badge(look.icon, "", tone) : ui.badge(look.icon, tone);
    if (tooltip.length !== 0) {
      nextBadge = ui.tip(nextBadge, tooltip);
    }
    const words = tooltip.length === 0 ? "Pinned" : tooltip;
    return Decoration.card(ui.tree([ui.row([nextBadge, ui.muted(words)])])).intoAnswer();
  }
  const badge =
    AuthorBadge.icon_only(look.icon, tooltip, tone) ?? AuthorBadge.create(look.icon, tone).tip(tooltip);
  return Decoration.author([badge]).intoAnswer();
}

export class Look {
  icon = "";

  /** `author` for the author line, `card` for a card under the message. */
  place = "";
  tone = "";
  tooltip = "";
}
const host = new Host();
const picker = ScopePicker.defaults();
let currentLook: Look | undefined = undefined;

function withLook() {
  const nextLook = currentLook;
  if (nextLook != null) {
    return nextLook;
  }
  const look = Object.assign(new Look(), {
    icon: iconText(host.string("icon"), host.string("custom_icon")),
    place: host.string("place"),
    tone: host.string("tone"),
    tooltip: host.string("tooltip"),
  });
  currentLook = look;
  return look;
}

function page() {
  const look = withLook();
  const tone = tone_or(look.tone, "muted");
  const tooltip = look.tooltip.trim();
  let place;
  const placement = asString(look.place);
  if (placement === "card") {
    place = "A card under each pinned message";
  } else {
    place = "After the author's name on each pinned message";
  }
  const tip = !tooltip?.length ? "" : `Its tooltip says “${tooltip}”.`;
  const rows = [
    ui.row([
      ui.muted(
        "Pin Icon marks the messages that are pinned in their conversation, so you can tell them apart as you read.",
      ),
    ]),
  ];
  rows.push(
    ...ui.group("Preview", [
      ui.row([
        ui.setting(
          place,
          tip,
          ui.is_icon(look.icon) ? ui.icon_badge(look.icon, "", tone) : ui.badge(look.icon, tone),
        ),
      ]),
    ]),
  );
  rows.push(
    ...ui.group("The pin", [
      ui.row([ui.settings_form(["icon", "custom_icon", "place", "tone", "tooltip", "own"])]),
    ]),
  );
  rows.push(...picker.rows("Show the pin"));
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  picker.refresh(host);
  page();
}

function decorate(row: Message) {
  if (!row.pinned || (row.own && !host.boolean("own")) || !picker.scope.covers(row.room)) return;
  const look = withLook();
  return answer(true, look);
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  picker.load(host);
  currentLook = undefined;
  refreshPage();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  for (const [tag, nextAnswer] of answers.replies) {
    if (tag === SERVERS_TAG && picker.serversAnswered(nextAnswer)) {
      redraw = true;
    }
  }
  if (answers.touched()) {
    currentLook = undefined;
    redecorate();
    page();
  }
  if (redraw) {
    page();
  }
}

function handleInput(input: Input): undefined {
  if (input.kind !== "widget") return;
  const slot = input.slot;
  const id = input.id;
  const value = input.value;
  if (slot !== "settings.page") return;
  if (id === "#opened") {
    refreshPage();
  } else if (picker.handleInput(host, id, value)) {
    redecorate();
    page();
  } else if (picker.takeRedraw()) {
    page();
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
