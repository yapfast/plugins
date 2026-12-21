import type { Host } from "../../kit/host";
import type { Answer } from "@yapfast/sdk";
import * as h from "../../kit/helpers";
import * as uiLib from "../../kit/ui";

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

export class Server {
  id = "";
  name = "";
  icon = "";
}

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
    try {
      if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return false;
      const servers = answer.ok;
      this.candidates = h.collect(
        h.filter_map(h.iter(servers), (server) => {
          try {
            return Object.assign(new Server(), {
              id: h.requireValue(h.as_str(h.get(server, "id"))),
              name: h.requireValue(h.as_str(h.get(server, "name"))),
              icon:
                h.filter(h.as_str(h.get(server, "icon")), (icon) => h.starts_with(icon, "https://")) ?? "",
            });
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      h.sort_by(this.candidates, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      return true;
    } catch (error) {
      return h.propagate(error);
    }
  }

  named(id: string) {
    return (
      h.clone(this.candidates.find((c) => c.id === id)) ??
      Object.assign(new Server(), {
        id,
        name: id,
        icon: "",
      })
    );
  }

  offered(list: string, taken: string[]) {
    const find = h.map(h.get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "";
    const matching = h.collect(
      h.filter(
        h.filter(h.iter(this.candidates), (c) => !h.contains(taken, c.id)),
        (c) => h.is_empty(find) || h.contains(c.name.toLowerCase(), find),
      ),
    );
    const more = h.saturating_sub(matching.length, OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more] as const;
  }

  /** The list's rows under its caption: each server with its icon and Remove, then a search on a long list, the picker and Add. */
  rows(list: string, caption: string, description: string, empty: string, taken: string[]) {
    const title = taken.length === 0 ? caption : `${caption} · ${taken.length}`;
    let rows = [uiLib.row([uiLib.caption(title)])];
    if (description.length !== 0) {
      rows.push(uiLib.row([uiLib.muted(description)]));
    }
    if (taken.length === 0) {
      rows.push(uiLib.row([uiLib.muted(empty)]));
    }
    for (const item of h.items(h.enumerate(h.iter(taken)))) {
      const [index, id] = item;
      const server = this.named(id);
      rows.push(
        uiLib.row([
          uiLib.list_row(server.icon, server.name, "", false, [
            uiLib.ghost(`${list}.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    const offeredResult = this.offered(list, taken);
    const [free, more] = offeredResult;
    const finding = h.clone(h.get(this.finding, list)) ?? "";
    if (this.candidates.length > 12) {
      rows.push(uiLib.row([uiLib.input(`${list}.find`, "Search for a server", finding)]));
    }
    if (free.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.muted(
            (() => {
              if (!h.is_empty(finding)) return "Nothing matches the search.";
              if (this.candidates.length === 0) return "Your servers load here.";
              return "Nothing more to add.";
            })(),
          ),
        ]),
      );
    } else {
      const options = free.map((c) => [h.clone(c.name), h.clone(c.icon)]);
      const chosen = h.otherwise(
        h.clone(h.filter(h.get(this.choosing, list), (chosen) => free.some((c) => h.equal(c.name, chosen)))),
        () => h.clone(free[0].name),
      );
      rows.push(
        uiLib.row([
          uiLib.setting_with("Add a server", "", [
            uiLib.picker_with_icons(`${list}.pick`, "", options, chosen),
            uiLib.small(uiLib.secondary(`${list}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows.push(uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
      }
    }
    return rows;
  }

  handleInput(list: string, id: string, value: string, taken: string[]) {
    try {
      const rest = h.requireValue(h.strip_prefix(h.requireValue(h.strip_prefix(id, list)), "."));
      if (rest === "pick") {
        h.insert(this.choosing, list, value);
        return;
      } else if (rest === "find") {
        h.insert(this.finding, list, value);
        this.redraw = true;
        return;
      } else if (rest === "add") {
        const chosen = h.clone(h.get(this.choosing, list));
        const offeredResult = this.offered(list, taken);
        const free = offeredResult[0];
        const pick = h.clone(h.requireValue(free.find((c) => h.equal(c.name, chosen)) ?? h.first(free)).id);
        let out = h.clone(taken);
        out = h.append(out, pick);
        return out;
      } else {
        const index = h.requireValue(h.ok(h.parse(h.requireValue(h.strip_prefix(rest, "remove.")))));
        return index < taken.length
          ? (() => {
              const out = h.clone(taken);
              h.remove(out, index);
              return out;
            })()
          : undefined;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Whether a search changed, so the page wants drawing again. */
  takeRedraw() {
    return h.take(this.redraw, (next) => (this.redraw = next));
  }
}
