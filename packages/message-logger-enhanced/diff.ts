import * as h from "../../kit/helpers";
import * as uiLib from "../../kit/ui";

export const MOST = 700;

/** `text` as the characters the diff compares: a custom emoji `<:a:1>`, `<a:a:1>` or a mention `<@1>`, `<@!1>`, `<@&1>`, `<#1>` is one. */
export function tokens(text: string) {
  let out = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    const special =
      rest.startsWith("<:") || rest.startsWith("<a:") || rest.startsWith("<@") || rest.startsWith("<#");
    let entry;
    let end;
    if (special && ((entry = h.find(rest, ">")), entry != null) && ((end = entry), true)) {
      out.push(rest.slice(0, end + 1));
      at += end + 1;
      continue;
    }
    const len = h.map_or(h.chars(rest).next(), 1, h.len_utf8);
    out.push(rest.slice(0, len));
    at += len;
  }
  return out;
}

export function push(parts: Part[], kind: string, text: string) {
  if (text.length === 0) return;
  const last = h.last_mut(parts);
  if (last != null && h.equal(last.kind, kind)) {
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
export function diff(old: string, new_: any) {
  const entry = [tokens(old), tokens(new_)] as const;
  const [nextOld, nextNew_] = entry;
  const parts: Part[] = [];
  const prefix = h
    .take_while(h.zip(h.iter(nextOld), nextNew_), (item) => {
      const [a, b] = item;
      return a === b;
    })
    .count();
  const suffix = h
    .take_while(
      h.zip(h.rev(h.iter(nextOld.slice(prefix))), h.rev(h.iter(nextNew_.slice(prefix)))),
      (item) => {
        const [a, b] = item;
        return h.equal(a, b);
      },
    )
    .count();
  const nextEntry = [
    nextOld.slice(prefix, nextOld.length - suffix),
    nextNew_.slice(prefix, nextNew_.length - suffix),
  ] as const;
  const [oldMid, newMid] = nextEntry;

  push(parts, "Same", h.concat(nextOld.slice(0, prefix)));
  if (oldMid.length > MOST || newMid.length > MOST) {
    push(parts, "Removed", h.concat(oldMid));
    push(parts, "Added", h.concat(newMid));
  } else {
    const value9 = [oldMid.length, newMid.length];
    const [n, m] = value9;
    const table = Array.from(
      {
        length: (n + 1) * (m + 1),
      },
      () => 0,
    );
    const at = (i: number, j: number) => i * (m + 1) + j;
    for (const item of h.items(h.range(1, n + 1))) {
      const i = item;
      for (const nextItem of h.items(h.range(1, m + 1))) {
        const j = nextItem;
        table[at(i, j)] =
          oldMid[i - 1] === newMid[j - 1]
            ? table[at(i - 1, j - 1)] + 1
            : Math.max(table[at(i - 1, j)], table[at(i, j - 1)]);
      }
    }
    let [i, j] = [n, m];
    let back = [];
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
    for (const item of h.items(h.rev(h.iter(back)))) {
      const [kind, token] = item;
      push(parts, kind, token);
    }
  }

  push(parts, "Same", h.concat(nextOld.slice(nextOld.length - suffix, undefined)));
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
    const plain = h.joinText(h.map(h.iter(shown), (part) => h.as_str(part.text)));
    return uiLib.row([uiLib.text(plain)]);
  }
  return uiLib.row(
    h.map(h.iter(shown), (part) => {
      const kind = part.kind;
      if (kind === "Same") return uiLib.text(part.text);
      if (kind === "Added") return uiLib.toned(uiLib.text(part.text), "success");
      if (kind === "Removed") return uiLib.toned(uiLib.text(`~~${part.text.trimEnd()}~~`), "danger");
    }),
  );
}

export class Part {
  kind = "Same";
  text = "";
}
