import { register, type Batch, type Message } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  chars as dataChars,
  filter as filterValue,
  get as getField,
  len_utf8 as utf8Length,
  remove,
  repeat,
  replace as replaceText,
  resize,
  strip_prefix as stripPrefix,
  strip_suffix as stripSuffix,
  take_while as takeWhile,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { Decoration, TextSwap, redecorate } from "../../kit/index";
import * as ui from "../../kit/ui";

/** A message's id without the `e:` a click's subject may carry. */
export function bare(id: string) {
  return stripPrefix(id, "e:") ?? id;
}

export function escapedAt(chars: string[], index: number) {
  let start = index;
  while (start > 0 && chars[start - 1] === "\\") start--;
  return (index - start) % 2 === 1;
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
  const rest = trimStartMatches(line, " ");
  if (line.length - rest.length > 3) return;
  const c = filterValue(dataChars(rest).next(), (c) => c === "`" || c === "~");
  if (c == null) return;
  const n = takeWhile(dataChars(rest), (x) => x === c).count();
  return n >= 3 ? [c, n] : undefined;
}

export function indentedCode(line: string) {
  return line.startsWith("    ") || line.startsWith("\t");
}

export function tableLine(line: string) {
  return line.trim().length !== 0 && !indentedCode(line) && fenceOpen(line) == null && hasPipe(line);
}

export function stripOuter(line: string) {
  const chars = [...line.trim()];
  const start = Number(chars[0] === "|");
  let end = chars.length;
  if (end > start && chars[end - 1] === "|" && !escapedAt(chars, end - 1)) {
    end -= 1;
  }
  return chars.slice(start, end);
}

export function outerPipes(line: string) {
  const t = line.trim();
  return (t.startsWith("|") || t.startsWith("\\|")) && (t.endsWith("|") || t.endsWith("\\|"));
}

/** A line's cells, split on pipes that are not escaped. */
export function cells(line: string) {
  const source = hasUnescapedPipe(line) ? line : replaceText(line, "\\|", "|");
  const row = stripOuter(source);
  const out = [];
  let current = "";
  let i = 0;
  while (i < row.length) {
    const c = row[i];
    if (c === "\\" && getField(row, i + 1) === "|" && !escapedAt(row, i)) {
      current += "|";
      i += 2;
      continue;
    }
    if (c === "|" && !escapedAt(row, i)) {
      out.push(current.trim());
      current = "";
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
  const inner = stripPrefix(c, ":") ?? c;
  const nextInner = stripSuffix(inner, ":") ?? inner;
  if (nextInner.length < 3 || ![...nextInner].every((x) => x === "-")) return;
  const left = c.startsWith(":");
  const right = c.endsWith(":");
  if (left && right) return "Center";
  if (left) return "Left";
  return right ? "Right" : "None";
}

export function separator(line: string) {
  if (!tableLine(line)) return;
  const found = cells(line);
  if (found.length < 2) return;
  return found.map((cell) => alignment(cell) ?? "None");
}

export function fit(nextCells: string[], width: number) {
  resize(nextCells, width, "");
  return nextCells;
}

export function nextContent(lines: string[], from: number, fenced: boolean[]) {
  for (let i = from; i < lines.length; i++) {
    if (fenced[i]) return;
    if (lines[i].trim()) return i;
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
  for (const [i, line] of lines.entries()) {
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
      const run = takeWhile(dataChars(t), (x) => x === c).count();
      if (run >= n && !t.slice(run * utf8Length(c)).trim()?.length) {
        open = undefined;
      }
    }
  }
  return mask;
}

export function tableAt(lines: string[], at: number, fenced: boolean[]): [Table, number] | undefined {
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
  const aligns = separator(lines[at + 1]);
  if (aligns == null) return;
  const width = aligns.length;
  const rows = [];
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
        const last = rows[rows.length - 1];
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
    {
      header: fit(header, width),
      aligns,
      rows,
      first: at,
      last: cursor - 1,
    } satisfies Table,
    cursor,
  ];
}

export function looseAt(lines: string[], at: number, fenced: boolean[]): [Table, number] | undefined {
  if (fenced[at] || !tableLine(lines[at]) || !outerPipes(lines[at])) return;
  const width = cells(lines[at]).length;
  if (width < 3) return;
  const rows = [];
  let cursor = at;
  while (cursor < lines.length && !fenced[cursor] && tableLine(lines[cursor]) && outerPipes(lines[cursor])) {
    const row = cells(lines[cursor]);
    if (row.length < 3) break;
    rows.push(fit(row, width));
    cursor += 1;
  }
  return rows.length >= 2
    ? [
        {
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
        } satisfies Table,
        cursor,
      ]
    : undefined;
}

/** The tables in `body`, outside code blocks, in order. */
export function tables(body: string) {
  const lines = body.split("\n");
  const fenced = fenceMask(lines);
  const out = [];
  let i = 0;
  while (i + 1 < lines.length) {
    const match = tableAt(lines, i, fenced) ?? looseAt(lines, i, fenced);
    if (match != null) {
      const [table, next] = match;
      out.push(table);
      i = next;
    } else {
      i += 1;
    }
  }
  return out;
}

export function pieces(lines: string[], table: Table, whole: boolean) {
  const parts: string[] = [];
  for (const line of lines.slice(table.first, table.last + 1)) {
    const size = [...line].length;
    if (size > TextSwap.FROM_CHARS) return;
    const last = parts.at(-1);
    if (last != null && [...last].length + 1 + size <= TextSwap.FROM_CHARS)
      parts[parts.length - 1] += "\n" + line;
    else parts.push(line);
  }
  if (whole && parts.length) {
    const end = parts.length - 1;
    if (table.last + 1 < lines.length) {
      if ([...parts[end]].length < TextSwap.FROM_CHARS) parts[end] += "\n";
    } else if (table.first > 0 && [...parts[0]].length < TextSwap.FROM_CHARS) parts[0] = "\n" + parts[0];
  }
  return parts;
}

export function plain(cell: string) {
  return replaceText(replaceText(cell, ["*", "_", "`", "~"], ""), "\n", " ");
}

export function cut(cell: string, most: number) {
  if ([...cell].length > most) return `${[...cell].slice(0, Math.max(0, most - 1)).join("")}…`;
  return cell;
}

export function pad(cell: string, width: number, align: string) {
  const gap = Math.max(0, width - [...cell].length);
  if (align === "Right") return `${repeat(" ", gap)}${cell}`;
  if (align === "Center")
    return `${repeat(" ", Math.trunc(gap / 2))}${cell}${repeat(" ", gap - Math.trunc(gap / 2))}`;
  return `${cell}${repeat(" ", gap)}`;
}

/** The table as aligned columns in a code block, honouring the alignments. Rows are left out (and counted) to stay inside what one swap can show. */
export function aligned(table: Table, rows: number, most: number) {
  const all = table.header.length === 0 ? [...table.rows] : [table.header, ...table.rows];
  const width = table.aligns.length;
  const shownRows = Math.min(rows + Number(table.header.length !== 0), all.length);
  const text = (row: string[]) => row.map((c) => cut(plain(c), most));
  const grid = all.slice(0, shownRows).map((r) => text(r));
  const widths = Array.from(
    {
      length: width,
    },
    (_, column) => grid.reduce((size, row) => Math.max(size, [...row[column]].length), 3),
  );
  const line = (row: string[]) => {
    const nextCells = Array.from(row.entries()).map(([c, v]) =>
      pad(v, widths[c], table.header.length === 0 ? "None" : table.aligns[c]),
    );
    return `| ${nextCells.join(" | ")} |`;
  };
  const out = [];
  for (const [n, row] of grid.entries()) {
    out.push(line(row));
    if (n === 0 && table.header.length !== 0) {
      const rule = widths.map((w) => repeat("-", w));
      out.push(`|-${rule.join("-|-")}-|`);
    }
  }
  if (shownRows < all.length) {
    out.push(`… ${all.length - shownRows} more rows`);
  }
  let block = `\`\`\`\n${out.join("\n")}\n\`\`\``;
  while ([...block].length > TextSwap.TO_CHARS && out.length > 3) {
    remove(out, Math.max(0, out.length - 2));
    block = `\`\`\`\n${out.join("\n")}\n\`\`\``;
  }
  return block;
}

const host = new Host();

/** Messages switched to Raw with the Table / Raw control. */
const currentRaw: string[] = [];

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    redecorate();
  }
}

export class Row {
  message = "";
  body = "";
  body_raw = "";
  own = false;
}

export interface Table {
  header: string[];
  aligns: string[];
  rows: string[][];
  first: number;
  last: number;
}

register({
  decorate(row: Message) {
    const rawText = asString(row.body_raw) || row.body;
    if (!rawText?.length || !rawText.includes("|") || (row.own && !host.boolean("mine"))) return;
    const found = tables(rawText);
    if (found.length === 0) return;
    const lines = rawText.split("\n");
    const most = Math.trunc(Math.max(integerSetting(host, "most"), 1));
    const allowedRows = Math.trunc(Math.max(integerSetting(host, "rows"), 1));
    const inPlace = host.string("style") === "text";
    const hideSource = !inPlace && host.boolean("hide_source");
    const plainCells = !host.boolean("markdown");
    const maxCell = Math.trunc(Math.max(integerSetting(host, "max_cell"), 8));
    const toggle = !host.boolean("hide_toggle");
    const raw = toggle && currentRaw.includes(bare(row.message));
    const treeRows = [];
    const swaps = [];
    let budget = 60;
    if (toggle) {
      treeRows.push(ui.row([ui.segmented("view", ["Table", "Raw"], raw ? "Raw" : "Table")]));
      budget -= 2;
    }
    for (const table of found.slice(0, most)) {
      const chunks = pieces(lines, table, hideSource && !raw);
      const parts: string[] = chunks && chunks.length + swaps.length <= TextSwap.MAX ? chunks : [];
      const source = lines.slice(table.first, table.last + 1).join("\n");
      let replacement;
      if (raw) {
        replacement =
          [...source].length + 12 <= TextSwap.TO_CHARS ? `\`\`\`markdown\n${source}\n\`\`\`` : undefined;
      } else if (inPlace) {
        replacement = aligned(table, allowedRows, maxCell);
      } else if (hideSource) {
        replacement = "";
      } else {
        replacement = undefined;
      }
      const first = replacement;
      if (first != null) {
        for (const [n, piece] of parts.entries()) {
          swaps.push(TextSwap.create(piece, n === 0 ? first : ""));
        }
      }
      if (raw || inPlace) continue;
      const width = Math.min(table.aligns.length, 8);
      const fits = Math.max(Math.max(0, budget / width - 1), 1);
      const shown = Math.min(Math.min(table.rows.length, allowedRows), fits);
      const strip = (cell: string) => {
        if (plainCells) return plain(cell);
        return replaceText(cell, "\n", " ");
      };
      const header = table.header.slice(0, width).map(strip);
      const body = table.rows.slice(0, shown).map((r) => r.slice(0, width).map(strip));
      if (!plainCells && header.length !== 0) {
        const bold = header.splice(0).map((name) => {
          if (!name.trim()?.length || name.includes("*")) return name;
          return `**${name.trim()}**`;
        });
        body.unshift(bold);
      }
      const refs = header.map(asString);
      budget = Math.max(0, budget - width * (shown + 1));
      treeRows.push(ui.row([ui.table(refs, body)]));
      if (shown < table.rows.length) {
        treeRows.push(ui.row([ui.muted(`${table.rows.length - shown} more rows not drawn`)]));
      }
      if (budget < 4) break;
    }
    const hasTree = treeRows.length > Number(toggle);
    const tree = hasTree || (toggle && (raw || inPlace)) ? ui.tree(treeRows) : undefined;
    return Object.assign(new Decoration(), {
      tree,
      replace: swaps,
    }).intoAnswer();
  },
  activate() {
    host.load(manifest);
    host.read_all();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    const subject = input.subject;
    if (slot !== "message" || id !== "view") return;
    const message = bare(subject);
    if (value === "Raw") {
      if (!currentRaw.includes(message)) currentRaw.push(message);
    } else {
      remove(currentRaw, message);
    }
    redecorate();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
