import { register, type Batch, type Message } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { Decoration, TextSwap, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";

/** A message's id without the `e:` a click's subject may carry. */
export function bare(id: string) {
  return h.strip_prefix(id, "e:") ?? id;
}

export function escapedAt(chars: string[], index: number) {
  return h.take_while(h.rev(h.iter(chars.slice(0, index))), (c) => c === "\\").count() % 2 === 1;
}

export function hasUnescapedPipe(line: string) {
  const chars = [...line];
  return chars.some((char, index) => char === "|" && !escapedAt(chars, index));
}

export function hasPipe(line: string) {
  const chars = [...line];
  let escaped = 0;
  return chars.some((char, index) => char === "|" && (!escapedAt(chars, index) || ++escaped >= 2));
}

export function fenceOpen(line: string) {
  try {
    const rest = h.trim_start_matches(line, " ");
    if (line.length - h.len(rest) > 3) return;
    const c = h.requireValue(h.filter(h.chars(rest).next(), (c) => c === "`" || c === "~"));
    const n = h.take_while(h.chars(rest), (x) => h.equal(x, c)).count();
    return n >= 3 ? [c, n] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function indentedCode(line: string) {
  return line.startsWith("    ") || line.startsWith("\t");
}

export function tableLine(line: string) {
  return line.trim().length !== 0 && !indentedCode(line) && fenceOpen(line) == null && hasPipe(line);
}

export function stripOuter(line: string) {
  const chars = h.collect(h.chars(line.trim()));
  const start = Number(h.first(chars) === "|");
  let end = chars.length;
  if (end > start && chars[end - 1] === "|" && !escapedAt(chars, end - 1)) {
    end -= 1;
  }
  return h.clone(chars.slice(start, end));
}

export function outerPipes(line: string) {
  const t = line.trim();
  return (t.startsWith("|") || t.startsWith("\\|")) && (t.endsWith("|") || t.endsWith("\\|"));
}

/** A line's cells, split on pipes that are not escaped. */
export function cells(line: string) {
  const source = hasUnescapedPipe(line) ? line : h.replace(line, "\\|", "|");
  const row = stripOuter(source);
  let out = [];
  let current = "";
  let i = 0;
  while (i < h.len(row)) {
    const c = row[i];
    if (c === "\\" && h.get(row, i + 1) === "|" && !escapedAt(row, i)) {
      current += "|";
      i += 2;
      continue;
    }
    if (c === "|" && !escapedAt(row, i)) {
      out.push(h.take(current, (next) => (current = next)).trim());
    } else {
      current += c;
    }
    i += 1;
  }
  out.push(current.trim());
  return out;
}

export function alignment(cell: string) {
  const c = cell.trim();
  const inner = h.strip_prefix(c, ":") ?? c;
  const nextInner = h.strip_suffix(inner, ":") ?? inner;
  if (h.len(nextInner) < 3 || !h.all(h.chars(nextInner), (x) => x === "-")) return;
  {
    const entry = [c.startsWith(":"), c.endsWith(":")] as const;
    if (entry[0] === true && entry[1] === true) return "Center";
    if (entry[0] === true && entry[1] === false) return "Left";
    if (entry[0] === false && entry[1] === true) return "Right";
    return "None";
  }
}

export function separator(line: string) {
  if (!tableLine(line)) return;
  const found = cells(line);
  if (found.length < 2) return;
  return found.map((c) => alignment(c));
}

export function fit(nextCells: string[], width: number) {
  h.resize(nextCells, width, "");
  return nextCells;
}

export function nextContent(lines: string[], from: number, fenced: boolean[]) {
  for (const item of h.items(h.skip(h.enumerate(h.iter(lines)), from))) {
    const [i, line] = item;
    if (fenced[i]) return;
    if (!h.is_empty(line.trim())) return i;
  }
}

export function canContinue(lines: string[], at: number | undefined, fenced: boolean[]) {
  if (at == null) return false;
  if (fenced[at] || !tableLine(lines[at]) || separator(lines[at]) != null) return false;
  return at + 1 >= lines.length || fenced[at + 1] || separator(lines[at + 1]) == null;
}

export function fenceMask(lines: string[]) {
  const mask = Array.from(
    {
      length: lines.length,
    },
    () => false,
  );
  let open = undefined;
  for (const item of h.items(h.enumerate(h.iter(lines)))) {
    const [i, line] = item;
    const entry = open;
    if (entry == null) {
      const fence = fenceOpen(line);
      if (fence != null) {
        open = fence;
        mask[i] = true;
      }
    } else {
      const [c, n] = entry;
      mask[i] = true;
      const t = line.trimStart();
      const run = h.take_while(h.chars(t), (x) => h.equal(x, c)).count();
      if (run >= n && h.is_empty(t.slice(run * h.len_utf8(c), undefined).trim())) {
        open = undefined;
      }
    }
  }
  return mask;
}

export function tableAt(lines: string[], at: number, fenced: boolean[]) {
  try {
    if (
      at + 1 >= lines.length ||
      fenced[at] ||
      fenced[at + 1] ||
      !tableLine(lines[at]) ||
      !tableLine(lines[at + 1])
    )
      return;
    const header = cells(lines[at]);
    if (header.length < 2) return;
    const aligns = h.requireValue(separator(lines[at + 1]));
    const width = h.len(aligns);
    let rows = [];
    let cursor = at + 2;
    while (cursor < lines.length && !fenced[cursor]) {
      const line = lines[cursor];
      if (tableLine(line)) {
        rows.push(fit(cells(line), width));
        cursor += 1;
        continue;
      }
      if (rows.length !== 0) {
        const next = nextContent(lines, cursor + 1, fenced);
        if (line.trim().length === 0) {
          if (canContinue(lines, next, fenced)) {
            cursor = next ?? cursor;
            continue;
          }
        } else if (canContinue(lines, next, fenced)) {
          const last = h.last_mut(rows);
          let cell = last[width - 1];
          cell = `${cell}\n${line.trim()}`.trim();
          cursor += 1;
          continue;
        }
      }
      break;
    }
    while (cursor > at + 2 && lines[cursor - 1].trim().length === 0) {
      cursor -= 1;
    }
    if (rows.length === 0) return;
    return [
      Object.assign(new Table(), {
        header: fit(header, width),
        aligns,
        rows,
        first: at,
        last: cursor - 1,
      }),
      cursor,
    ];
  } catch (error) {
    return h.propagate(error);
  }
}

export function looseAt(lines: string[], at: number, fenced: boolean[]) {
  if (fenced[at] || !tableLine(lines[at]) || !outerPipes(lines[at])) return;
  const width = cells(lines[at]).length;
  if (width < 3) return;
  let rows = [];
  let cursor = at;
  while (cursor < lines.length && !fenced[cursor] && tableLine(lines[cursor]) && outerPipes(lines[cursor])) {
    const row = cells(lines[cursor]);
    if (row.length < 3) break;
    rows.push(fit(row, width));
    cursor += 1;
  }
  return rows.length >= 2
    ? [
        Object.assign(new Table(), {
          header: [],
          aligns: Array.from(
            {
              length: width,
            },
            () => "None",
          ),
          rows,
          first: at,
          last: cursor - 1,
        }),
        cursor,
      ]
    : undefined;
}

/** The tables in `body`, outside code blocks, in order. */
export function tables(body: string) {
  const lines = h.collect(h.split(body, "\n"));
  const fenced = fenceMask(lines);
  let out = [];
  let i = 0;
  while (i + 1 < lines.length) {
    const otherwiseResult = h.otherwise(tableAt(lines, i, fenced), () => looseAt(lines, i, fenced));
    if (otherwiseResult != null) {
      const [table, next] = otherwiseResult;
      out.push(table);
      i = next;
    } else {
      i += 1;
    }
  }
  return out;
}

export function pieces(lines: string[], table: Table, whole: boolean) {
  try {
    let out = [];
    for (const line of lines.slice(table.first, table.last + 1)) {
      const n = h.chars(line).count();
      if (n > TextSwap.FROM_CHARS) return;
      const lastMutResult = h.last_mut(out);
      if (lastMutResult != null && h.chars(lastMutResult).count() + 1 + n <= TextSwap.FROM_CHARS) {
        let piece = lastMutResult;
        piece = h.append(piece, "\n");
        out[out.length - 1] = piece + line;
      } else {
        out.push(line);
      }
    }
    if (whole) {
      if (table.last + 1 < lines.length) {
        const last = h.requireValue(h.last_mut(out));
        if (h.chars(last).count() < TextSwap.FROM_CHARS) {
          out[out.length - 1] = last + "\n";
        }
      } else if (table.first > 0) {
        const first = h.requireValue(h.first_mut(out));
        if (h.chars(first).count() < TextSwap.FROM_CHARS) {
          out[0] = "\n" + first;
        }
      }
    }
    return out;
  } catch (error) {
    return h.propagate(error);
  }
}

export function plain(cell: string) {
  return h.replace(h.replace(cell, ["*", "_", "`", "~"], ""), "\n", " ");
}

export function cut(cell: string, most: number) {
  if (h.chars(cell).count() > most) return `${h.joinText(h.chars(cell).take(h.saturating_sub(most, 1)))}…`;
  return cell;
}

export function pad(cell: string, width: number, align: string) {
  const gap = h.saturating_sub(width, h.chars(cell).count());
  if (align === "Right") return `${h.repeat(" ", gap)}${cell}`;
  if (align === "Center")
    return `${h.repeat(" ", Math.trunc(gap / 2))}${cell}${h.repeat(" ", gap - Math.trunc(gap / 2))}`;
  return `${cell}${h.repeat(" ", gap)}`;
}

/** The table as aligned columns in a code block, honouring the alignments. Rows are left out (and counted) to stay inside what one swap can show. */
export function aligned(table: Table, rows: number, most: number) {
  const all =
    table.header.length === 0
      ? [...table.rows]
      : h.collect(h.chain(h.iter_once(table.header), h.iter(table.rows)));
  const width = table.aligns.length;
  const shownRows = Math.min(rows + Number(table.header.length !== 0), all.length);
  const text = (row: string[]) => row.map((c) => cut(plain(c), most));
  const grid = h.collect(h.map(h.iter(all).take(shownRows), (r) => text(r)));
  const widths = h.collect(
    h.map(h.range(0, width), (c) =>
      Math.max(h.max(h.map(h.iter(grid), (r) => h.chars(r[c]).count())) ?? 0, 3),
    ),
  );
  const line = (row: string[]) => {
    const nextCells = h.collect(
      h.map(h.enumerate(h.iter(row)), (item) => {
        const [c, v] = item;
        return pad(v, widths[c], table.header.length === 0 ? "None" : table.aligns[c]);
      }),
    );
    return `| ${nextCells.join(" | ")} |`;
  };
  let out = [];
  for (const item of h.items(h.enumerate(h.iter(grid)))) {
    const [n, row] = item;
    out.push(line(row));
    if (n === 0 && table.header.length !== 0) {
      const rule = widths.map((w) => h.repeat("-", w));
      out.push(`|-${rule.join("-|-")}-|`);
    }
  }
  if (shownRows < all.length) {
    out.push(`… ${all.length - shownRows} more rows`);
  }
  let block = `\`\`\`\n${out.join("\n")}\n\`\`\``;
  while (h.chars(block).count() > TextSwap.TO_CHARS && out.length > 3) {
    h.remove(out, h.saturating_sub(out.length, 2));
    block = `\`\`\`\n${out.join("\n")}\n\`\`\``;
  }
  return block;
}

export class Tables {
  host = new Host();

  /** Messages switched to Raw with the Table / Raw control. */
  raw: string[] = [];

  answer(row: Message) {
    const rawText = h.is_empty(row.body_raw) ? row.body : h.as_str(row.body_raw);
    if (h.is_empty(rawText) || !h.contains(rawText, "|") || (row.own && !this.host.boolean("mine"))) return;
    const found = tables(rawText);
    if (found.length === 0) return;
    const lines = h.collect(h.split(rawText, "\n"));
    const most = Math.trunc(Math.max(integerSetting(this.host, "most"), 1));
    const allowedRows = Math.trunc(Math.max(integerSetting(this.host, "rows"), 1));
    const inPlace = this.host.string("style") === "text";
    const hideSource = !inPlace && this.host.boolean("hide_source");
    const plainCells = !this.host.boolean("markdown");
    const maxCell = Math.trunc(Math.max(integerSetting(this.host, "max_cell"), 8));
    const toggle = !this.host.boolean("hide_toggle");
    const raw = toggle && h.contains(this.raw, bare(row.message));
    let treeRows = [];
    let swaps = [];
    let budget = 60;
    if (toggle) {
      treeRows.push(uiLib.row([uiLib.segmented("view", ["Table", "Raw"], raw ? "Raw" : "Table")]));
      budget -= 2;
    }
    for (const item of h.items(h.iter(found).take(most))) {
      const table = item;
      const parts: string[] =
        h.filter(
          pieces(lines, table, hideSource && !raw),
          (parts) => swaps.length + h.len(parts) <= TextSwap.MAX,
        ) ?? "";
      const source = lines.slice(table.first, table.last + 1).join("\n");
      let replacement;
      if (raw) {
        replacement =
          h.chars(source).count() + 12 <= TextSwap.TO_CHARS ? `\`\`\`markdown\n${source}\n\`\`\`` : undefined;
      } else if (inPlace) {
        replacement = aligned(table, allowedRows, maxCell);
      } else if (hideSource) {
        replacement = "";
      } else {
        replacement = undefined;
      }
      const filterResult = h.filter(replacement, (nextItem) => parts.length !== 0);
      if (filterResult != null) {
        const first = filterResult;
        for (const nextItem of h.items(h.enumerate(h.iter(parts)))) {
          const [n, piece] = nextItem;
          swaps.push(TextSwap.create(h.clone(piece), n === 0 ? first : ""));
        }
      }
      if (raw || inPlace) continue;
      const width = Math.min(h.len(table.aligns), 8);
      const fits = Math.max(h.saturating_sub(budget / width, 1), 1);
      const shown = Math.min(Math.min(h.len(table.rows), allowedRows), fits);
      const strip = (cell: string) => {
        if (plainCells) return plain(cell);
        return h.replace(cell, "\n", " ");
      };
      const header = h.collect(h.map(h.iter(table.header).take(width), strip));
      const body = h.collect(
        h.map(h.iter(table.rows).take(shown), (r) => h.collect(h.map(h.iter(r).take(width), strip))),
      );
      if (!plainCells && header.length !== 0) {
        const bold = h.collect(
          h.map(h.drain(header, h.range(0, undefined)), (name) => {
            if (h.is_empty(name.trim()) || h.contains(name, "*")) return name;
            return `**${name.trim()}**`;
          }),
        );
        h.insert(body, 0, bold);
      }
      const refs = h.collect(h.map(h.iter(header), h.as_str));
      budget = h.saturating_sub(budget, width * (shown + 1));
      treeRows.push(uiLib.row([uiLib.table(refs, body)]));
      if (shown < h.len(table.rows)) {
        treeRows.push(uiLib.row([uiLib.muted(`${h.len(table.rows) - shown} more rows not drawn`)]));
      }
      if (budget < 4) break;
    }
    const hasTree = treeRows.length > Number(toggle);
    const tree = hasTree || (toggle && (raw || inPlace)) ? uiLib.tree(treeRows) : undefined;
    return Object.assign(new Decoration(), {
      tree,
      replace: swaps,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      redecorate();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    const subject = input.subject;
    if (slot !== "message" || id !== "view") return;
    const message = bare(subject);
    if (value === "Raw") {
      h.insert(this.raw, message);
    } else {
      h.remove(this.raw, message);
    }
    redecorate();
  }
}

export class Row {
  message = "";
  body = "";
  body_raw = "";
  own = false;
}

export class Table {
  header: string[] = [];
  aligns: string[] = [];
  rows: string[][] = [];
  first = 0;
  last = 0;
}

const plugin = new Tables();
register({
  decorate(request) {
    return plugin.answer(request);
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
