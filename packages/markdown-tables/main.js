import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export function bare(id) {
  return h.strip_prefix(id, "e:") ?? id;
}
export function escaped_at(chars, index) {
  return h.equal(
    h
      .iter(chars.slice(0, index))
      .rev()
      .take_while((c) => h.equal(c, "\\"))
      .count() % 2,
    1,
  );
}
export function has_unescaped_pipe(line) {
  let chars = h.collect(h.chars(line));
  return h.range(0, h.len(chars)).any((i) => h.equal(chars[i], "|") && !escaped_at(chars, i));
}
export function has_pipe(line) {
  let chars = h.collect(h.chars(line));
  return (
    has_unescaped_pipe(line) ||
    h.filter(h.range(0, h.len(chars)), (i) => h.equal(chars[i], "|") && escaped_at(chars, i)).count() >= 2
  );
}
export function fence_open(line) {
  try {
    let rest = h.trim_start_matches(line, " ");
    if (h.len(line) - h.len(rest) > 3) {
      return undefined;
    }

    let c = h.requireValue(h.filter(h.chars(rest).next(), (c) => h.equal(c, "`") || h.equal(c, "~")));
    let n = h
      .chars(rest)
      .take_while((x) => h.equal(x, c))
      .count();
    return n >= 3 ? [c, n] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function indented_code(line) {
  return h.starts_with(line, "    ") || h.starts_with(line, "\t");
}
export function table_line(line) {
  return !h.is_empty(line.trim()) && !indented_code(line) && fence_open(line) == null && has_pipe(line);
}
export function strip_outer(line) {
  let chars = h.collect(h.chars(line.trim()));
  let start = Number(h.equal(h.first(chars), "|"));
  let end = h.len(chars);
  if (end > start && h.equal(chars[end - 1], "|") && !escaped_at(chars, end - 1)) {
    end -= 1;
  }

  return h.clone(chars.slice(start, end));
}
export function outer_pipes(line) {
  let t = line.trim();
  return (h.starts_with(t, "|") || h.starts_with(t, "\\|")) && (h.ends_with(t, "|") || h.ends_with(t, "\\|"));
}
export function cells(line) {
  let source1;
  if (has_unescaped_pipe(line)) {
    source1 = line;
  } else {
    source1 = h.replace(line, "\\|", "|");
  }

  let row = strip_outer(source1);
  let out = [];
  let current = "";
  let i = 0;
  while (i < h.len(row)) {
    let c = row[i];
    if (h.equal(c, "\\") && h.equal(h.get(row, i + 1), "|") && !escaped_at(row, i)) {
      current = h.append(current, "|");
      i += 2;
      continue;
    }

    if (h.equal(c, "|") && !escaped_at(row, i)) {
      out = h.append(out, h.take(current, (next) => (current = next)).trim());
    } else {
      current = h.append(current, c);
    }

    i += 1;
  }

  out = h.append(out, current.trim());
  return out;
}
export function alignment(cell) {
  let c = cell.trim();
  let inner = h.strip_prefix(c, ":") ?? c;
  let inner2 = h.strip_suffix(inner, ":") ?? inner;
  if (h.len(inner2) < 3 || !h.chars(inner2).all((x) => h.equal(x, "-"))) {
    return undefined;
  }

  return (() => {
    const value3 = [h.starts_with(c, ":"), h.ends_with(c, ":")];
    if (value3[0] === true && value3[1] === true) {
      return "Center";
    } else if (value3[0] === true && value3[1] === false) {
      return "Left";
    } else if (value3[0] === false && value3[1] === true) {
      return "Right";
    } else {
      return "None";
    }
  })();
}
export function separator(line) {
  if (!table_line(line)) {
    return undefined;
  }

  let found = cells(line);
  if (h.len(found) < 2) {
    return undefined;
  }

  return h.collect(h.map(h.iter(found), (c) => alignment(c)));
}
export function fit(cells4, width) {
  h.resize(cells4, width, "");
  return cells4;
}
export function next_content(lines, from, fenced) {
  for (const item5 of h.items(h.iter(lines).enumerate().skip(from))) {
    let i = item5[0];
    let line = item5[1];
    if (fenced[i]) {
      return undefined;
    }

    if (!h.is_empty(line.trim())) {
      return i;
    }
  }
  return undefined;
}
export function can_continue(lines, at, fenced) {
  let value6 = at;
  if (!(value6 != null)) {
    return false;
  }
  let i = value6;
  if (fenced[i] || !table_line(lines[i]) || separator(lines[i]) != null) {
    return false;
  }

  return i + 1 >= h.len(lines) || fenced[i + 1] || separator(lines[i + 1]) == null;
}
export function fence_mask(lines) {
  let mask = Array.from({ length: h.len(lines) }, () => false);
  let open = undefined;
  for (const item7 of h.items(h.iter(lines).enumerate())) {
    let i = item7[0];
    let line = item7[1];
    {
      const value8 = open;
      if (value8 == null) {
        let fence = fence_open(line);
        if (fence != null) {
          open = fence;
          mask[i] = true;
        }
      } else if (value8 != null) {
        let c = value8[0];
        let n = value8[1];
        {
          mask[i] = true;
          let t = line.trimStart();
          let run = h
            .chars(t)
            .take_while((x) => h.equal(x, c))
            .count();
          if (run >= n && h.is_empty(t.slice(run * h.len_utf8(c), undefined).trim())) {
            open = undefined;
          }
        }
      }
    }
  }
  return mask;
}
export function table_at(lines, at, fenced) {
  try {
    if (
      at + 1 >= h.len(lines) ||
      fenced[at] ||
      fenced[at + 1] ||
      !table_line(lines[at]) ||
      !table_line(lines[at + 1])
    ) {
      return undefined;
    }

    let header = cells(lines[at]);
    if (h.len(header) < 2) {
      return undefined;
    }

    let aligns = h.requireValue(separator(lines[at + 1]));
    let width = h.len(aligns);
    let rows = [];
    let cursor = at + 2;
    while (cursor < h.len(lines) && !fenced[cursor]) {
      let line = lines[cursor];
      if (table_line(line)) {
        rows = h.append(rows, fit(cells(line), width));
        cursor += 1;
        continue;
      }

      if (!h.is_empty(rows)) {
        let next = next_content(lines, cursor + 1, fenced);
        if (h.is_empty(line.trim())) {
          if (can_continue(lines, next, fenced)) {
            cursor = next ?? cursor;
            continue;
          }
        } else {
          if (can_continue(lines, next, fenced)) {
            let last = h.last_mut(rows);
            let cell = last[width - 1];
            cell = `${cell}\n${line.trim()}`.trim();
            cursor += 1;
            continue;
          }
        }
      }

      break;
    }

    while (cursor > at + 2 && h.is_empty(lines[cursor - 1].trim())) {
      cursor -= 1;
    }

    if (h.is_empty(rows)) {
      return undefined;
    }

    return [
      Object.assign(new Table(), {
        header: fit(header, width),
        aligns: aligns,
        rows: rows,
        first: at,
        last: cursor - 1,
      }),
      cursor,
    ];
  } catch (error) {
    return h.propagate(error);
  }
}
export function loose_at(lines, at, fenced) {
  if (fenced[at] || !table_line(lines[at]) || !outer_pipes(lines[at])) {
    return undefined;
  }

  let width = h.len(cells(lines[at]));
  if (width < 3) {
    return undefined;
  }

  let rows = [];
  let cursor = at;
  while (
    cursor < h.len(lines) &&
    !fenced[cursor] &&
    table_line(lines[cursor]) &&
    outer_pipes(lines[cursor])
  ) {
    let row = cells(lines[cursor]);
    if (h.len(row) < 3) {
      break;
    }

    rows = h.append(rows, fit(row, width));
    cursor += 1;
  }

  return h.len(rows) >= 2
    ? (() => [
        Object.assign(new Table(), {
          header: [],
          aligns: Array.from({ length: width }, () => "None"),
          rows: rows,
          first: at,
          last: cursor - 1,
        }),
        cursor,
      ])()
    : undefined;
}
export function tables(body) {
  let lines = h.collect(h.split(body, "\n"));
  let fenced = fence_mask(lines);
  let out = [];
  let i = 0;
  while (i + 1 < h.len(lines)) {
    let value10;
    let table;
    let next;
    if (
      ((value10 = h.otherwise(table_at(lines, i, fenced), () => loose_at(lines, i, fenced))),
      value10 != null) &&
      ((table = value10[0]), true) &&
      ((next = value10[1]), true)
    ) {
      out = h.append(out, table);
      i = next;
    } else {
      i += 1;
    }
  }

  return out;
}
export function pieces(lines, table, whole) {
  try {
    let out = [];
    for (const item11 of h.items(lines.slice(table.first, table.last + 1))) {
      let line = item11;
      let n = h.chars(line).count();
      if (n > indexLib.TextSwap.FROM_CHARS) {
        return undefined;
      }

      {
        const value12 = h.last_mut(out);
        if (
          value12 != null &&
          (() => {
            let piece = value12;
            return h.chars(piece).count() + 1 + n <= indexLib.TextSwap.FROM_CHARS;
          })()
        ) {
          let piece = value12;

          piece = h.append(piece, "\n");
          out[out.length - 1] = piece + line;
        } else {
          out = h.append(out, line);
        }
      }
    }
    if (whole) {
      if (table.last + 1 < h.len(lines)) {
        let last = h.requireValue(h.last_mut(out));
        if (h.chars(last).count() < indexLib.TextSwap.FROM_CHARS) {
          out[out.length - 1] = last + "\n";
        }
      } else {
        if (table.first > 0) {
          let first = h.requireValue(h.first_mut(out));
          if (h.chars(first).count() < indexLib.TextSwap.FROM_CHARS) {
            out[0] = "\n" + first;
          }
        }
      }
    }

    return out;
  } catch (error) {
    return h.propagate(error);
  }
}
export function plain(cell) {
  return h.replace(h.replace(cell, ["*", "_", "`", "~"], ""), "\n", " ");
}
export function cut(cell, most) {
  if (h.chars(cell).count() > most) {
    return `${h.joinText(h.chars(cell).take(h.saturating_sub(most, 1)))}…`;
  } else {
    return cell;
  }
}
export function pad(cell, width, align) {
  let gap = h.saturating_sub(width, h.chars(cell).count());
  {
    const value13 = align;
    if (value13 === "Right") {
      return `${h.repeat(" ", gap)}${cell}`;
    } else if (value13 === "Center") {
      return `${h.repeat(" ", Math.trunc(gap / 2))}${cell}${h.repeat(" ", gap - Math.trunc(gap / 2))}`;
    } else {
      return `${cell}${h.repeat(" ", gap)}`;
    }
  }
}
export function aligned(table, rows, most) {
  let all14;
  if (h.is_empty(table.header)) {
    all14 = h.collect(h.iter(table.rows));
  } else {
    all14 = h.collect(h.iter_once(table.header).chain(h.iter(table.rows)));
  }

  let width = h.len(table.aligns);
  let shown_rows = Math.min(rows + Number(!h.is_empty(table.header)), h.len(all14));
  let text = (row) => h.collect(h.map(h.iter(row), (c) => cut(plain(c), most)));
  let grid = h.collect(h.map(h.iter(all14).take(shown_rows), (r) => text(r)));
  let widths = h.collect(
    h.map(h.range(0, width), (c) =>
      Math.max(h.map(h.iter(grid), (r) => h.chars(r[c]).count()).max() ?? 0, 3),
    ),
  );
  let line = (row) => {
    let cells16 = h.collect(
      h.map(h.iter(row).enumerate(), (arg15) => {
        let c = arg15[0];
        let v = arg15[1];
        return pad(
          v,
          widths[c],
          (() => {
            if (h.is_empty(table.header)) {
              return "None";
            } else {
              return table.aligns[c];
            }
          })(),
        );
      }),
    );
    return `| ${cells16.join(" | ")} |`;
  };
  let out = [];
  for (const item17 of h.items(h.iter(grid).enumerate())) {
    let n = item17[0];
    let row = item17[1];
    out = h.append(out, line(row));
    if (h.equal(n, 0) && !h.is_empty(table.header)) {
      let rule = h.collect(h.map(h.iter(widths), (w) => h.repeat("-", w)));
      out = h.append(out, `|-${rule.join("-|-")}-|`);
    }
  }
  if (shown_rows < h.len(all14)) {
    out = h.append(out, `… ${h.len(all14) - shown_rows} more rows`);
  }

  let block = `\`\`\`\n${out.join("\n")}\n\`\`\``;
  while (h.chars(block).count() > indexLib.TextSwap.TO_CHARS && h.len(out) > 3) {
    h.remove(out, h.saturating_sub(h.len(out), 2));
    block = `\`\`\`\n${out.join("\n")}\n\`\`\``;
  }

  return block;
}
export class Tables {
  host = new hostLib.Host();
  raw = [];
  $answer(row) {
    let raw_text18;
    if (h.is_empty(row.body_raw)) {
      raw_text18 = h.as_str(row.body);
    } else {
      raw_text18 = h.as_str(row.body_raw);
    }

    if (h.is_empty(raw_text18) || !h.contains(raw_text18, "|") || (row.own && !this.host.boolean("mine"))) {
      return undefined;
    }

    let found = tables(raw_text18);
    if (h.is_empty(found)) {
      return undefined;
    }

    let lines = h.collect(h.split(raw_text18, "\n"));
    let most = h.integer(Math.max(this.host.integer("most"), 1));
    let allowed_rows = h.integer(Math.max(this.host.integer("rows"), 1));
    let in_place = h.equal(this.host.string("style"), "text");
    let hide_source = !in_place && this.host.boolean("hide_source");
    let plain_cells = !this.host.boolean("markdown");
    let max_cell = h.integer(Math.max(this.host.integer("max_cell"), 8));
    let toggle = !this.host.boolean("hide_toggle");
    let raw = toggle && h.contains(this.raw, bare(row.message));
    let tree_rows = [];
    let swaps = [];
    let budget = 60;
    if (toggle) {
      tree_rows = h.append(
        tree_rows,
        uiLib.row([
          uiLib.segmented(
            "view",
            ["Table", "Raw"],
            (() => {
              if (raw) {
                return "Raw";
              } else {
                return "Table";
              }
            })(),
          ),
        ]),
      );
      budget -= 2;
    }

    for (const item19 of h.items(h.iter(found).take(most))) {
      let table = item19;
      let parts =
        h.filter(
          pieces(lines, table, hide_source && !raw),
          (parts) => h.len(swaps) + h.len(parts) <= indexLib.TextSwap.MAX,
        ) ?? "";
      let source = lines.slice(table.first, table.last + 1).join("\n");
      let replacement20;
      if (raw) {
        replacement20 =
          h.chars(source).count() + 12 <= indexLib.TextSwap.TO_CHARS
            ? (() => `\`\`\`markdown\n${source}\n\`\`\``)()
            : undefined;
      } else {
        if (in_place) {
          replacement20 = aligned(table, allowed_rows, max_cell);
        } else {
          if (hide_source) {
            replacement20 = "";
          } else {
            replacement20 = undefined;
          }
        }
      }

      {
        let value21;
        let first;
        if (
          ((value21 = h.filter(replacement20, (arg22) => !h.is_empty(parts))), value21 != null) &&
          ((first = value21), true)
        ) {
          for (const item23 of h.items(h.iter(parts).enumerate())) {
            let n = item23[0];
            let piece = item23[1];
            swaps = h.append(
              swaps,
              indexLib.TextSwap.new_(
                h.clone(piece),
                (() => {
                  if (h.equal(n, 0)) {
                    return h.clone(first);
                  } else {
                    return "";
                  }
                })(),
              ),
            );
          }
        }
      }
      if (raw || in_place) {
        continue;
      }

      let width = Math.min(h.len(table.aligns), 8);
      let fits = Math.max(h.saturating_sub(budget / width, 1), 1);
      let shown = Math.min(Math.min(h.len(table.rows), allowed_rows), fits);
      let strip = (cell) => {
        if (plain_cells) {
          return plain(cell);
        } else {
          return h.replace(cell, "\n", " ");
        }
      };
      let header = h.collect(h.map(h.iter(table.header).take(width), strip));
      let body = h.collect(
        h.map(h.iter(table.rows).take(shown), (r) => h.collect(h.map(h.iter(r).take(width), strip))),
      );
      if (!plain_cells && !h.is_empty(header)) {
        let bold = h.collect(
          h.map(h.drain(header, h.range(0, undefined)), (name) => {
            if (h.is_empty(name.trim()) || h.contains(name, "*")) {
              return name;
            } else {
              return `**${name.trim()}**`;
            }
          }),
        );
        h.insert(body, 0, bold);
      }

      let refs = h.collect(h.map(h.iter(header), h.as_str));
      budget = h.saturating_sub(budget, width * (shown + 1));
      tree_rows = h.append(tree_rows, uiLib.row([uiLib.table(refs, body)]));
      if (shown < h.len(table.rows)) {
        tree_rows = h.append(
          tree_rows,
          uiLib.row([uiLib.muted(`${h.len(table.rows) - shown} more rows not drawn`)]),
        );
      }

      if (budget < 4) {
        break;
      }
    }
    let has_tree = h.len(tree_rows) > Number(toggle);
    let tree = has_tree || (toggle && (raw || in_place)) ? (() => uiLib.tree(tree_rows))() : undefined;
    return Object.assign(new indexLib.Decoration(), { tree: tree, replace: swaps }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.redecorate();
    }
  }
  $input(_ctx, input) {
    let value24 = input;
    if (!(value24?.kind === "widget")) {
      return;
    }
    let slot = value24.slot;
    let id = value24.id;
    let value = value24.value;
    let subject = value24.subject;
    if (!h.equal(slot, "message") || !h.equal(id, "view")) {
      return;
    }

    let message = bare(subject);
    if (h.equal(value, "Raw")) {
      h.insert(this.raw, message);
    } else {
      h.remove(this.raw, message);
    }

    indexLib.redecorate();
  }
}
export class Row {
  message = "";
  body = "";
  body_raw = "";
  own = false;
}
export class Table {
  header = [];
  aligns = [];
  rows = [];
  first = 0;
  last = 0;
}
const plugin = new Tables();
register({
  decorate(request) {
    return plugin.$answer(request);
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
