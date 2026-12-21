import * as h from "../../kit/helpers";
import * as uiLib from "../../kit/ui";
export const MOST = 700;
export function tokens(text) {
  let out = [];
  let at = 0;
  while (at < h.len(text)) {
    let rest = text.slice(at, undefined);
    let special =
      h.starts_with(rest, "<:") ||
      h.starts_with(rest, "<a:") ||
      h.starts_with(rest, "<@") ||
      h.starts_with(rest, "<#");
    {
      let value1;
      let end;
      if (special && ((value1 = h.find(rest, ">")), value1 != null) && ((end = value1), true)) {
        out = h.append(out, rest.slice(0, end + 1));
        at += end + 1;
        continue;
      }
    }
    let len = h.map_or(h.chars(rest).next(), 1, h.len_utf8);
    out = h.append(out, rest.slice(0, len));
    at += len;
  }

  return out;
}
export function push(parts, kind, text) {
  if (h.is_empty(text)) {
    return;
  }

  {
    const value2 = h.last_mut(parts);
    if (
      value2 != null &&
      (() => {
        let last = value2;
        return h.equal(last.kind, kind);
      })()
    ) {
      let last = value2;
      last.text += text;
    } else {
      parts = h.append(parts, Object.assign(new Part(), { kind: kind, text: text }));
    }
  }
}
export function diff(old, new_) {
  let value3 = [tokens(old), tokens(new_)];
  let old4 = value3[0];
  let new_5 = value3[1];
  let parts = [];
  let prefix = h
    .take_while(h.zip(h.iter(old4), new_5), (arg6) => {
      let a = arg6[0];
      let b = arg6[1];
      return h.equal(a, b);
    })
    .count();
  let suffix = h
    .take_while(
      h.zip(h.rev(h.iter(old4.slice(prefix, undefined))), h.rev(h.iter(new_5.slice(prefix, undefined)))),
      (arg7) => {
        let a = arg7[0];
        let b = arg7[1];
        return h.equal(a, b);
      },
    )
    .count();
  let value8 = [old4.slice(prefix, h.len(old4) - suffix), new_5.slice(prefix, h.len(new_5) - suffix)];
  let old_mid = value8[0];
  let new_mid = value8[1];
  push(parts, "Same", h.concat(old4.slice(0, prefix)));
  if (h.len(old_mid) > MOST || h.len(new_mid) > MOST) {
    push(parts, "Removed", h.concat(old_mid));
    push(parts, "Added", h.concat(new_mid));
  } else {
    let value9 = [h.len(old_mid), h.len(new_mid)];
    let n = value9[0];
    let m = value9[1];
    let table = Array.from({ length: (n + 1) * (m + 1) }, () => 0);
    let at = (i, j) => i * (m + 1) + j;
    for (const item10 of h.items(h.range(1, n + 1))) {
      let i = item10;
      for (const item11 of h.items(h.range(1, m + 1))) {
        let j = item11;
        table[at(i, j)] = (() => {
          if (h.equal(old_mid[i - 1], new_mid[j - 1])) {
            return table[at(i - 1, j - 1)] + 1;
          } else {
            return Math.max(table[at(i - 1, j)], table[at(i, j - 1)]);
          }
        })();
      }
    }
    let value12 = [n, m];
    let i = value12[0];
    let j = value12[1];
    let back = [];
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && h.equal(old_mid[i - 1], new_mid[j - 1])) {
        back = h.append(back, ["Same", old_mid[i - 1]]);
        i -= 1;
        j -= 1;
      } else {
        if (j > 0 && (h.equal(i, 0) || table[at(i, j - 1)] > table[at(i - 1, j)])) {
          back = h.append(back, ["Added", new_mid[j - 1]]);
          j -= 1;
        } else {
          back = h.append(back, ["Removed", old_mid[i - 1]]);
          i -= 1;
        }
      }
    }

    for (const item13 of h.items(h.rev(h.iter(back)))) {
      let kind = item13[0];
      let token = item13[1];
      push(parts, kind, token);
    }
  }

  push(parts, "Same", h.concat(old4.slice(h.len(old4) - suffix, undefined)));
  return parts;
}
export const CELLS = 40;
export function row(parts, view) {
  let shown = h.collect(
    h.filter(
      h.iter(parts),
      (part) =>
        !(h.equal(view, "Original") && h.equal(part.kind, "Added")) &&
        !(h.equal(view, "Updated") && h.equal(part.kind, "Removed")),
    ),
  );
  if (h.len(shown) > CELLS) {
    let plain = h.joinText(h.map(h.iter(shown), (part) => h.as_str(part.text)));
    return uiLib.row([uiLib.text(plain)]);
  }

  return uiLib.row(
    h.map(h.iter(shown), (part) => {
      const value14 = part.kind;
      if (value14 === "Same") {
        return uiLib.text(part.text);
      } else if (value14 === "Added") {
        return uiLib.toned(uiLib.text(part.text), "success");
      } else if (value14 === "Removed") {
        return uiLib.toned(uiLib.text(`~~${part.text.trimEnd()}~~`), "danger");
      }
    }),
  );
}
export class Part {
  kind = "Same";
  text = "";
}
