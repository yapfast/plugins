import * as ui from "../../kit/ui";

export const MOST = 700;

/** `text` as the characters the diff compares: a custom emoji `<:a:1>`, `<a:a:1>` or a mention `<@1>`, `<@!1>`, `<@&1>`, `<#1>` is one. */
export function tokens(text: string) {
  return text.match(/<(?:a?:|@|#)[^>]*>|[\s\S]/gu) ?? [];
}

export function push(parts: Part[], kind: string, text: string) {
  if (text.length === 0) return;
  const last = parts.at(-1);
  if (last != null && last.kind === kind) {
    last.text += text;
  } else {
    parts.push(
      Object.assign(new Part(), {
        kind,
        text,
      }),
    );
  }
}

/** The parts from `old` to `new`, runs of one kind joined. */
export function diff(previous: string, updated: string) {
  const before = tokens(previous),
    after = tokens(updated);
  const parts: Part[] = [];
  const shorter = Math.min(before.length, after.length);
  let prefix = 0;
  while (prefix < shorter && before[prefix] === after[prefix]) prefix++;
  let suffix = 0;
  while (suffix < shorter - prefix && before.at(-1 - suffix) === after.at(-1 - suffix)) suffix++;
  const [oldMid, newMid] = [
    before.slice(prefix, before.length - suffix),
    after.slice(prefix, after.length - suffix),
  ] as const;
  push(parts, "Same", before.slice(0, prefix).join(""));
  if (oldMid.length > MOST || newMid.length > MOST) {
    push(parts, "Removed", oldMid.join(""));
    push(parts, "Added", newMid.join(""));
  } else {
    const [n, m] = [oldMid.length, newMid.length];
    // Every subsequence is bounded by MOST.
    const table = new Uint16Array((n + 1) * (m + 1));
    const at = (i: number, j: number) => i * (m + 1) + j;
    for (let i = 1; i < n + 1; i++) {
      for (let j = 1; j < m + 1; j++) {
        table[at(i, j)] =
          oldMid[i - 1] === newMid[j - 1]
            ? table[at(i - 1, j - 1)] + 1
            : Math.max(table[at(i - 1, j)], table[at(i, j - 1)]);
      }
    }
    let [i, j] = [n, m];
    const back = [];
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && oldMid[i - 1] === newMid[j - 1]) {
        back.push(["Same", oldMid[i - 1]]);
        i -= 1;
        j -= 1;
      } else if (j > 0 && (i === 0 || table[at(i, j - 1)] > table[at(i - 1, j)])) {
        back.push(["Added", newMid[j - 1]]);
        j -= 1;
      } else {
        back.push(["Removed", oldMid[i - 1]]);
        i -= 1;
      }
    }
    for (const [kind, token] of back.reverse()) {
      push(parts, kind, token);
    }
  }
  push(parts, "Same", before.slice(before.length - suffix).join(""));
  return parts;
}

export const CELLS = 40;

/** One row of cells for `parts` as `view` shows them: unchanged words in the normal ink, removals struck in the danger tone, additions in the success tone. Too many runs draw as plain text. */
export function row(parts: Part[], view: string) {
  const shown = parts.filter(
    (part) =>
      !(view === "Original" && part.kind === "Added") && !(view === "Updated" && part.kind === "Removed"),
  );
  if (shown.length > CELLS) {
    const plain = shown.map((part) => part.text).join("");
    return ui.row([ui.text(plain)]);
  }
  return ui.row(
    shown.map((part) => {
      const kind = part.kind;
      if (kind === "Same") return ui.text(part.text);
      if (kind === "Added") return ui.toned(ui.text(part.text), "success");
      if (kind === "Removed") return ui.toned(ui.text(`~~${part.text.trimEnd()}~~`), "danger");
    }),
  );
}

export class Part {
  kind = "Same";
  text = "";
}
