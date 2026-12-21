import { post, register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  base64_decode as base64Decode,
  clamp,
  from_utf8 as fromUtf8,
  get as getField,
  is_control as isControl,
  is_whitespace as isWhitespace,
  object,
  parse as parseInteger,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

/** What each Base64-looking piece of `body` decodes to, when it is readable. */
export function decoded(body: string, minLength: number) {
  const decoded = new Set<string>();
  for (const piece of body.split(/[^A-Za-z0-9+/=_-]+/)) {
    const raw = piece.replace(/^=+|=+$/g, "");
    if (raw.length < minLength || raw.length % 4 === 1) continue;
    const standard = raw.replaceAll("-", "+").replaceAll("_", "/");
    const bytes = base64Decode(standard.padEnd(Math.ceil(raw.length / 4) * 4, "="));
    if (!bytes) continue;
    const text = fromUtf8(bytes);
    if (typeof text !== "string" || !text) continue;
    let controls = 0,
      total = 0;
    for (const c of text) {
      total++;
      if (isControl(c) && !isWhitespace(c)) controls++;
    }
    if (controls * 10 <= total) decoded.add(text);
  }
  return [...decoded];
}

const host = new Host();

let currentRoom = "";
let found: string[] = [];

function draw() {
  if (host.boolean("button")) {
    ui.set_slot("message.actions", ui.tree([ui.row([ui.icon_button("decode", "eye", "Decode Base64")])]));
  } else {
    ui.clear_slot("message.actions");
  }
}

function start(message: string) {
  const room = currentRoom;
  const tag = `get:${message}`;
  const answer = host.ask(
    "messages.get",
    {
      room,
      message,
    },
    tag,
  );
  if (answer != null) {
    handleReply(answer);
  }
}

function handleReply(answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && object(answer.ok))) return;
  const message = answer.ok;
  const body = asString(getField(message, "body")) ?? "";
  found = decoded(body, Math.trunc(clamp(integerSetting(host, "min_length"), 4, 64)));
  if (found.length === 0) {
    ui.toast("No Base64 that reads as text in that message");
    return;
  }
  if (host.string("action") === "copy") {
    post("clipboard.write", {
      text: found.join("\n"),
    });
    ui.toast("Copied to clipboard!");
    return;
  }
  const rows = [ui.row([ui.title("Decoded Base64 Content")]), ui.row([ui.caption("Decoded Content")])];
  for (const text of found) {
    rows.push(ui.row([ui.code(ui.clip(text, 1500))]));
  }
  rows.push(
    ui.end_buttons(
      found.map((_, i) => {
        const words = found.length > 1 ? `Copy Decoded Content ${i + 1}` : "Copy Decoded Content";
        return ui.primary(`copy${i}`, words);
      }),
    ),
  );
  ui.dialog(ui.tree(rows));
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  if (answers.touched()) {
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    if (tag.startsWith("get:")) {
      handleReply(answer);
    }
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

register({
  activate() {
    host.load(manifest);
    draw();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.id === "decode") {
      const subject = input.subject;
      start(subject);
    } else if (input.kind === "widget") {
      const id = input.id;
      const index = parseInteger(stripPrefix(id, "copy"));
      if (index != null) {
        const text = found[index];
        if (text != null) {
          post("clipboard.write", {
            text,
          });
          ui.toast("Decoded content copied to clipboard!");
        }
      }
    } else if (input.kind === "menu" && input.action === "decode") {
      const target = input.target;
      start(target);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
