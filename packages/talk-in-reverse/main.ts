import { settingsChanges } from "../../kit/replies";
import { post, register, setting, ui } from "@yapfast/sdk";
import { icon_button as iconButton, toast } from "../../kit/ui";

let enabled = false;
let settingsChanged: ReturnType<typeof settingsChanges>;

const flip = (text: string) => Array.from(text).reverse().join("");

function protectedWord(word: string) {
  return /^(https?:\/\/|<(@|#|a?:|t:)|@.)/.test(word) || /^:\w+:[.,!?);]*$/.test(word);
}

function reverseText(text: string, mode: string, keep: boolean) {
  if (mode === "letters" && !keep) return flip(text);
  const parts = text.split(/(\s+)/);
  const movable = (part: string) => !!part && !/^\s/.test(part) && !(keep && protectedWord(part));
  if (mode === "letters") {
    return parts
      .reverse()
      .map((part) => (protectedWord(part) ? part : flip(part)))
      .join("");
  }
  if (mode === "words") {
    const words = parts.filter(movable);
    return parts.map((part) => (movable(part) ? words.pop() : part)).join("");
  }
  return parts.map((part) => (movable(part) ? flip(part) : part)).join("");
}

function reversed(text: string, mode: string, keep: boolean) {
  if (!keep) return reverseText(text, mode, false);

  // Match a whole backtick run. An unclosed fence protects the rest of the draft.
  const parts: string[] = [];
  let start = 0;
  while (start < text.length) {
    const open = text.indexOf("`", start);
    if (open < 0) {
      parts.push(reverseText(text.slice(start), mode, true));
      break;
    }
    parts.push(reverseText(text.slice(start, open), mode, true));
    let end = open + 1;
    while (text[end] === "`") end++;
    const fence = text.slice(open, end);
    const close = text.indexOf(fence, end);
    start = close < 0 ? text.length : close + fence.length;
    parts.push(text.slice(open, start));
  }
  return (mode === "letters" ? parts.reverse() : parts).join("");
}

function draw() {
  if (!setting("show_button", true)) {
    post("ui.clear_slot", { slot: "composer" });
    return;
  }
  const button = iconButton(
    "toggle",
    "refresh",
    enabled ? "Disable Reverse Message" : "Enable Reverse Message",
  );
  if (enabled) {
    button.selected = true;
    button.tone = "success";
  }
  post("ui.set_slot", { slot: "composer", tree: ui.row(button) });
}

register({
  activate() {
    settingsChanged = settingsChanges();
    draw();
  },
  event(batch) {
    if (settingsChanged(batch)) draw();
  },
  input({ kind, id, action }) {
    if (!(kind === "widget" && id === "toggle") && !(kind === "keybind" && action === "toggle")) return;
    enabled = !enabled;
    if (!setting("show_button", true)) toast(enabled ? "Sending backwards" : "Sending normally");
    draw();
  },
  hook({ hook, subject }) {
    if (!enabled || hook !== "message_pre_send" || !subject.draft.body.trim()) return "unchanged";
    const { draft } = subject;
    const body = reversed(draft.body, setting("mode", "letters"), setting("keep", false));
    return { changed: { draft: { ...draft, body } } };
  },
});
