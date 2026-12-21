import { register, type Answer, type Batch, type Event, type Tone, type Tree } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting, numericSetting } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Limit", ["plan", "custom_limit", "count_spaces"]],
  ["Counter", ["where", "format", "show_after", "show_empty", "show_selected"]],
  ["Colours", ["colour_effects", "warn_at", "danger_at"]],
];

/** The box's length as Discord counts it: UTF-16 units, spaces and line breaks included unless asked. */
export function length(text: string, spaces: boolean) {
  if (spaces) return h.encode_utf16(text).count();
  return h.sum(
    h.map(
      h.filter(h.chars(text), (c) => !h.is_whitespace(c)),
      h.len_utf16,
    ),
  );
}

/** The selection's length: `selection` is `[start, end]` as byte offsets in `body`. */
export function selected(body: string, selection: [number, number] | undefined, spaces: boolean) {
  if (!selection) return 0;
  const bytes = h.as_bytes(body);
  const lo = Math.min(...selection),
    hi = Math.max(...selection);
  if (lo < 0 || hi > bytes.length) return 0;
  const part = h.from_utf8(bytes.subarray(lo, hi));
  return typeof part === "string" ? length(part, spaces) : 0;
}

/** The tone for `percent` of the limit: muted, then warning, then danger (the originals' yellow, orange and red); `normal` when the effects are off. */
export function tone(percent: number, look: Look) {
  if (!look.effects) return "normal";
  if (percent >= look.danger_at) return "danger";
  if (percent >= look.warn_at) return "warning";
  return "muted";
}

/** What to draw for a box, or `undefined` when nothing shows (empty, or before the level the person set). */
export function view(count: Counted, look: Look) {
  if (count.length === 0 && !look.show_empty) return;
  const limit = Math.max(look.limit, 1);
  const percent = (count.length * 100.0) / limit;
  if (percent < look.show_after && count.length !== 0) return;
  let shown;
  const asStrResult = look.format;
  if (asStrResult === "left") {
    const left = Math.trunc(limit) - Math.trunc(count.length);
    if (left >= 0) {
      shown = `${left} left`;
    } else {
      shown = `${-left} over`;
    }
  } else if (asStrResult === "used") {
    shown = h.to_string(count.length);
  } else if (asStrResult === "percent") {
    shown = `${Math.trunc(Math.floor(percent))}%`;
  } else {
    shown = `${count.length}/${limit}`;
  }
  const words = look.show_selected && count.selected > 0 ? `${count.selected}/${shown}` : shown;
  let detail = `${count.length} of ${limit} characters (${Math.trunc(Math.floor(percent))}%)`;
  if (count.length > limit) {
    detail += `, ${count.length - limit} over: it needs ${h.div_ceil(count.length, limit)} messages`;
  } else {
    detail += `, ${limit - count.length} left`;
  }
  if (count.selected > 0) {
    detail += `; ${count.selected} selected`;
  }
  return Object.assign(new View(), {
    words,
    tone: tone(percent, look),
    detail,
  });
}

export function composerTree(nextView: View) {
  let cells = [];
  if (nextView.tone === "warning" || nextView.tone === "danger") {
    const glyph = uiLib.icon_button("level", "text-case", nextView.detail);
    glyph.tone = nextView.tone;
    glyph.selected = true;
    cells.push(glyph);
  }
  cells.push(uiLib.tip(uiLib.button("count", nextView.words), nextView.detail));
  return uiLib.tree([uiLib.row(cells)]);
}

/** The banner's tree: the count in its tone and what it comes to. */
export function bannerTree(nextView: View) {
  return uiLib.tree([
    uiLib.row([
      uiLib.with_icon(uiLib.toned(uiLib.text(nextView.words), nextView.tone), "text-case"),
      uiLib.muted(nextView.detail),
    ]),
  ]);
}

export class Look {
  limit = 0;
  format = "";
  show_after = 0;
  show_empty = false;
  show_selected = false;
  effects = false;
  warn_at = 0;
  danger_at = 0;
}

export class Counted {
  length = 0;
  selected = 0;
}

export class View {
  words = "";
  tone: Tone = "normal";
  detail = "";
}

export class Counter {
  host = new Host();

  /** The conversation on screen. */
  room = "";
  counts: Record<string, Counted> = Object.create(null);

  /** Which slot holds the drawing now. */
  drawn: string | undefined = undefined;

  withLook() {
    let limit;
    const asStrResult = this.host.string("plan");
    if (asStrResult === "nitro") {
      limit = 4000;
    } else if (asStrResult === "custom") {
      limit = Math.trunc(h.clamp(integerSetting(this.host, "custom_limit"), 1, 100_000));
    } else {
      limit = 2000;
    }
    return Object.assign(new Look(), {
      limit,
      format: this.host.string("format"),
      show_after: h.clamp(numericSetting(this.host, "show_after"), 0.0, 100.0),
      show_empty: this.host.boolean("show_empty"),
      show_selected: this.host.boolean("show_selected"),
      effects: this.host.boolean("colour_effects"),
      warn_at: numericSetting(this.host, "warn_at"),
      danger_at: numericSetting(this.host, "danger_at"),
    });
  }

  clear() {
    const slot = h.take(this.drawn, (v) => (this.drawn = undefined));
    if (slot != null) {
      uiLib.clear_slot(slot);
    }
  }

  /** Draws the open conversation's count where the person chose. */
  draw() {
    const look = this.withLook();
    const count = h.get(this.counts, this.room) ?? "";
    const viewResult = view(count, look);
    if (viewResult == null) {
      this.clear();
      return;
    }
    const entry: [string, Tree] =
      this.host.string("where") === "banner"
        ? ["banner", bannerTree(viewResult)]
        : ["composer", composerTree(viewResult)];
    const [slot, tree] = entry;
    if (h.is_some_and(this.drawn, (old) => old !== slot)) {
      this.clear();
    }
    uiLib.set_slot(slot, tree);
    this.drawn = slot;
  }

  askDraft(room: string) {
    if (room.length === 0) return;
    const tag = `draft:${room}`;
    const answer = this.host.ask(
      "composer.get_draft",
      {
        room,
        detail: true,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      const stripPrefixResult = h.strip_prefix(tag, "draft:");
      if (stripPrefixResult == null) return;
      const room = stripPrefixResult;
      if (!h.has(answer, "ok")) return;
      const draft = answer.ok;
      const spaces = this.host.boolean("count_spaces");
      const result = (() => {
        if (typeof draft === "string") {
          return [draft, undefined];
        } else {
          return [
            h.as_str(h.get(draft, "body")) ?? "",
            h.and_then(h.as_array(h.get(draft, "selection")), (pair) => {
              try {
                return [
                  h.integer(h.requireValue(h.as_u64(h.requireValue(h.first(pair))))),
                  h.integer(h.requireValue(h.as_u64(h.requireValue(h.get(pair, 1))))),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          ];
        }
      })();
      const [body, selection] = result;
      const count = Object.assign(new Counted(), {
        length: length(body, spaces),
        selected: selected(body, selection, spaces),
      });
      h.insert(this.counts, room, count);
      if (h.equal(room, this.room)) {
        this.draw();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    showForm(
      "Counts what you type in the message box against Discord's limit, and warns you before a message gets too long.",
      SECTIONS,
    );
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.clear();
      this.draw();
      const room = this.room;
      if (!h.is_empty(room)) {
        this.askDraft(room);
      }
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "room_selected") {
      this.room = event.room ?? "";
      const room = this.room;
      this.draw();
      this.askDraft(room);
    } else if (kind === "composer_change") {
      const room = h.as_str(h.get(event.payload, "room")) ?? event.room ?? "";
      const text = event.payload?.text ?? "";
      const spaces = this.host.boolean("count_spaces");
      h.insert(
        this.counts,
        h.clone(room),
        Object.assign(new Counted(), {
          length: length(text, spaces),
          selected: 0,
        }),
      );
      if (this.room.length === 0) {
        this.room = h.clone(room);
      }
      if (h.equal(room, this.room)) {
        this.draw();
        if (this.host.boolean("show_selected")) {
          this.askDraft(room);
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    if (slot === "composer" && (id === "count" || id === "level")) {
      const room = this.room;
      this.askDraft(room);
      const look = this.withLook();
      const count = h.get(this.counts, room) ?? "";
      const shown = Object.assign(look, {
        show_after: 0.0,
        show_empty: true,
      });
      const nextView = view(count, shown);
      if (nextView != null) {
        uiLib.toast(nextView.detail);
      }
    }
  }
}

const plugin = new Counter();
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
