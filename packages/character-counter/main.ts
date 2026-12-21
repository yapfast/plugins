import { register, type Answer, type Batch, type Event, type Tone } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_bytes as utf8Bytes,
  as_str as asString,
  as_u64 as asUnsigned,
  clamp,
  from_utf8 as fromUtf8,
  get as getField,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting, numericSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

export const SECTIONS = [
  ["Limit", ["plan", "custom_limit", "count_spaces"]],
  ["Counter", ["where", "format", "show_after", "show_empty", "show_selected"]],
  ["Colours", ["colour_effects", "warn_at", "danger_at"]],
];

/** The box's length as Discord counts it: UTF-16 units, spaces and line breaks included unless asked. */
export function length(text: string, spaces: boolean) {
  return spaces ? text.length : text.replace(/\s/gu, "").length;
}

/** The selection's length: `selection` is `[start, end]` as byte offsets in `body`. */
export function selected(body: string, selection: [number, number] | undefined, spaces: boolean) {
  if (!selection) return 0;
  const bytes = utf8Bytes(body);
  const lo = Math.min(...selection),
    hi = Math.max(...selection);
  if (lo < 0 || hi > bytes.length) return 0;
  const part = fromUtf8(bytes.subarray(lo, hi));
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
export function view(count: Counted, look: Look): View | undefined {
  if (count.length === 0 && !look.show_empty) return;
  const limit = Math.max(look.limit, 1);
  const percent = (count.length * 100.0) / limit;
  if (percent < look.show_after && count.length !== 0) return;
  let shown;
  const format = look.format;
  if (format === "left") {
    const left = Math.trunc(limit) - Math.trunc(count.length);
    if (left >= 0) {
      shown = `${left} left`;
    } else {
      shown = `${-left} over`;
    }
  } else if (format === "used") {
    shown = String(count.length);
  } else if (format === "percent") {
    shown = `${Math.floor(percent)}%`;
  } else {
    shown = `${count.length}/${limit}`;
  }
  const words = look.show_selected && count.selected > 0 ? `${count.selected}/${shown}` : shown;
  let detail = `${count.length} of ${limit} characters (${Math.floor(percent)}%)`;
  if (count.length > limit) {
    detail += `, ${count.length - limit} over: it needs ${Math.ceil(count.length / limit)} messages`;
  } else {
    detail += `, ${limit - count.length} left`;
  }
  if (count.selected > 0) {
    detail += `; ${count.selected} selected`;
  }
  return {
    words,
    tone: tone(percent, look),
    detail,
  };
}

export function composerTree(nextView: View) {
  const cells = [];
  if (nextView.tone === "warning" || nextView.tone === "danger") {
    const glyph = ui.icon_button("level", "text-case", nextView.detail);
    glyph.tone = nextView.tone;
    glyph.selected = true;
    cells.push(glyph);
  }
  cells.push(ui.tip(ui.button("count", nextView.words), nextView.detail));
  return ui.tree([ui.row(cells)]);
}

/** The banner's tree: the count in its tone and what it comes to. */
export function bannerTree(nextView: View) {
  return ui.tree([
    ui.row([
      ui.with_icon(ui.toned(ui.text(nextView.words), nextView.tone), "text-case"),
      ui.muted(nextView.detail),
    ]),
  ]);
}

export type Look = {
  limit: number;
  format: string;
  show_after: number;
  show_empty: boolean;
  show_selected: boolean;
  effects: boolean;
  warn_at: number;
  danger_at: number;
};

export type Counted = {
  length: number;
  selected: number;
};

export type View = {
  words: string;
  tone: Tone;
  detail: string;
};

const host = new Host();
/** The conversation on screen. */
let currentRoom = "";
const counts: Record<string, Counted> = Object.create(null);
/** Which slot holds the drawing now. */
let drawn: string | undefined;

function withLook(): Look {
  let limit;
  const plan = host.string("plan");
  if (plan === "nitro") {
    limit = 4000;
  } else if (plan === "custom") {
    limit = Math.trunc(clamp(integerSetting(host, "custom_limit"), 1, 100_000));
  } else {
    limit = 2000;
  }
  return {
    limit,
    format: host.string("format"),
    show_after: clamp(numericSetting(host, "show_after"), 0.0, 100.0),
    show_empty: host.boolean("show_empty"),
    show_selected: host.boolean("show_selected"),
    effects: host.boolean("colour_effects"),
    warn_at: numericSetting(host, "warn_at"),
    danger_at: numericSetting(host, "danger_at"),
  };
}

function clear() {
  const slot = drawn;
  drawn = undefined;
  if (slot != null) {
    ui.clear_slot(slot);
  }
}
/** Draws the open conversation's count where the person chose. */
function draw() {
  const look = withLook();
  const count = counts[currentRoom] ?? "";
  const display = view(count, look);
  if (display == null) {
    clear();
    return;
  }
  const [slot, tree] =
    host.string("where") === "banner" ? ["banner", bannerTree(display)] : ["composer", composerTree(display)];
  if (drawn != null && drawn !== slot) {
    clear();
  }
  ui.set_slot(slot, tree);
  drawn = slot;
}

function askDraft(room: string) {
  if (room.length === 0) return;
  const tag = `draft:${room}`;
  const answer = host.ask(
    "composer.get_draft",
    {
      room,
      detail: true,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  const room = stripPrefix(tag, "draft:");
  if (room == null) return;
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const draft = answer.ok;
  const spaces = host.boolean("count_spaces");
  const body = typeof draft === "string" ? draft : (asString(getField(draft, "body")) ?? "");
  const pair = asArray(getField(draft, "selection"));
  const start = asUnsigned(pair?.[0]);
  const end = asUnsigned(pair?.[1]);
  const selection: [number, number] | undefined = start == null || end == null ? undefined : [start, end];
  const count: Counted = {
    length: length(body, spaces),
    selected: selected(body, selection, spaces),
  };
  counts[room] = count;
  if (room === currentRoom) {
    draw();
  }
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    clear();
    draw();
    const room = currentRoom;
    if (room.length !== 0) {
      askDraft(room);
    }
  }
}

function handleEvent(event: Event) {
  const kind = event.kind;
  if (kind === "room_selected") {
    currentRoom = event.room ?? "";
    const room = currentRoom;
    draw();
    askDraft(room);
  } else if (kind === "composer_change") {
    const room = asString(getField(event.payload, "room")) ?? event.room ?? "";
    const text = event.payload?.text ?? "";
    const spaces = host.boolean("count_spaces");
    counts[room] = {
      length: length(text, spaces),
      selected: 0,
    };
    if (currentRoom.length === 0) {
      currentRoom = room;
    }
    if (room === currentRoom) {
      draw();
      if (host.boolean("show_selected")) {
        askDraft(room);
      }
    }
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    showForm(
      "Counts what you type in the message box against Discord's limit, and warns you before a message gets too long.",
      SECTIONS,
    );
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const { slot, id } = input;
    if (slot === "composer" && (id === "count" || id === "level")) {
      const room = currentRoom;
      askDraft(room);
      const look = withLook();
      const count = counts[room] ?? "";
      const shown = Object.assign(look, {
        show_after: 0.0,
        show_empty: true,
      });
      const nextView = view(count, shown);
      if (nextView != null) {
        ui.toast(nextView.detail);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
