import type { Host } from "../../kit/host";
import type { Answer } from "@yapfast/sdk";
import {
  as_str as asString,
  clone,
  cmp,
  equal,
  filter as filterValue,
  get as getField,
  parse as parseInteger,
  sort_by as sortBy,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import * as ui from "../../kit/ui";

export const SERVERS_TAG = "servers.list";
export const OPTIONS = 64;

/** Writes a list back into its setting. */
export function store(host: Host, key: string, ids: string[]) {
  host.ask(
    "settings.set",
    {
      key,
      value: ids.join(", "),
    },
    "servers.set",
  );
}

export type Server = {
  id: string;
  name: string;
  icon: string;
};

export class Servers {
  candidates: Server[] = [];
  choosing: Record<string, string> = Object.create(null);
  finding: Record<string, string> = Object.create(null);
  redraw = false;

  /** Asks for your servers. */
  refresh(host: Host) {
    const answer = host.ask("servers.list", {}, SERVERS_TAG);
    if (answer != null) {
      this.serversAnswered(answer);
    }
  }

  /** `servers.list`'s answer: only rebuilds; asking again from here would ask for ever. */
  serversAnswered(answer: Answer) {
    if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return false;
    const servers = answer.ok;
    this.candidates = servers
      .map((server) => {
        const id = asString(getField(server, "id"));
        if (id == null) return;
        const name = asString(getField(server, "name"));
        if (name == null) return;
        return {
          id,
          name,
          icon: filterValue(asString(getField(server, "icon")), (icon) => icon.startsWith("https://")) ?? "",
        };
      })
      .filter((value) => value != null);
    sortBy(this.candidates, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    return true;
  }
  named(id: string) {
    return (
      this.candidates.find((c) => c.id === id) ?? {
        id,
        name: id,
        icon: "",
      }
    );
  }
  offered(list: string, taken: string[]) {
    const find = this.finding[list]?.trim().toLowerCase() ?? "";
    const matching = this.candidates
      .filter((c) => !taken.includes(c.id))
      .filter((c) => !find?.length || c.name.toLowerCase().includes(find));
    const more = Math.max(0, matching.length - OPTIONS);
    return [matching.slice(0, OPTIONS), more] as const;
  }

  /** The list's rows under its caption: each server with its icon and Remove, then a search on a long list, the picker and Add. */
  rows(list: string, caption: string, description: string, empty: string, taken: string[]) {
    const title = taken.length === 0 ? caption : `${caption} · ${taken.length}`;
    const rows = [ui.row([ui.caption(title)])];
    if (description.length !== 0) {
      rows.push(ui.row([ui.muted(description)]));
    }
    if (taken.length === 0) {
      rows.push(ui.row([ui.muted(empty)]));
    }
    for (const [index, id] of taken.entries()) {
      const server = this.named(id);
      rows.push(
        ui.row([
          ui.list_row(server.icon, server.name, "", false, [ui.ghost(`${list}.remove.${index}`, "Remove")]),
        ]),
      );
    }
    const [free, more] = this.offered(list, taken);
    const finding = this.finding[list] ?? "";
    if (this.candidates.length > 12) {
      rows.push(ui.row([ui.input(`${list}.find`, "Search for a server", finding)]));
    }
    if (free.length === 0) {
      const emptyMessage = finding
        ? "Nothing matches the search."
        : this.candidates.length
          ? "Nothing more to add."
          : "Your servers load here.";
      rows.push(ui.row([ui.muted(emptyMessage)]));
    } else {
      const options = free.map((c) => [c.name, c.icon]);
      const chosen =
        clone(filterValue(this.choosing[list], (chosen) => free.some((c) => equal(c.name, chosen)))) ??
        clone(free[0].name);
      rows.push(
        ui.row([
          ui.setting_with("Add a server", "", [
            ui.picker_with_icons(`${list}.pick`, "", options, chosen),
            ui.small(ui.secondary(`${list}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows.push(ui.row([ui.muted(`${more} more: search to find them.`)]));
      }
    }
    return rows;
  }
  handleInput(list: string, id: string, value: string, taken: string[]) {
    const suffix = stripPrefix(id, list);
    if (suffix == null) return;
    const rest = stripPrefix(suffix, ".");
    if (rest == null) return;
    if (rest === "pick") {
      this.choosing[list] = value;
      return;
    } else if (rest === "find") {
      this.finding[list] = value;
      this.redraw = true;
      return;
    } else if (rest === "add") {
      const chosen = this.choosing[list];
      const choice = this.offered(list, taken);
      const free = choice[0];
      const parsedValue = free.find((c) => equal(c.name, chosen)) ?? free?.[0];
      if (parsedValue == null) return;
      const pick = parsedValue.id;
      const out = [...taken];
      out.push(pick);
      return out;
    } else {
      const suffix = stripPrefix(rest, "remove.");
      if (suffix == null) return;
      const index = parseInteger(suffix);
      if (index == null) return;
      if (index >= taken.length) return;
      const out = [...taken];
      if (index >= 0) out.splice(index, 1);
      return out;
    }
  }

  /** Whether a search changed, so the page wants drawing again. */
  takeRedraw() {
    const redraw = this.redraw;
    this.redraw = false;
    return redraw;
  }
}
