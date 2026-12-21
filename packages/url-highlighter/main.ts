import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored, settingField, settingFlag, settingRows } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, Tooltip, redecorate } from "../../kit/index";
import { Pattern, links, plainAddresses } from "./matching";
import * as scopeLib from "../../kit/scope";
import { room_parts, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** What one decoration says about the links that matched: `(url, pattern)` for the links, `(words, pattern)` for addresses written as plain words. */
export function answer(
  matched: [string, any][],
  words: [string, any][],
  tooltip: boolean,
  list: string,
  bold: boolean,
) {
  if (matched.length === 0 && words.length === 0) return;
  const out = new Decoration();
  const says = (pattern: Pattern) => clean(`Matches “${pattern.withShown()}”`);
  if (tooltip) {
    out.tooltips = matched.map((item) => {
      const [url, pattern] = item;
      return Tooltip.link(url, says(pattern));
    });
  }
  const style = bold ? "bold" : "colour";
  out.marks = h.collect(
    h.map(
      h.filter(h.chain(h.iter(words), h.iter(matched)), (item) => {
        const word = item[0];
        return h.contains(h.range(1, Mark.MAX_CHARS + 1), h.chars(word).count());
      }),
      (item) => {
        const [word, pattern] = item;
        return Mark.create(h.as_str(word), style).withColour(pattern.colour).tip(says(pattern));
      },
    ),
  );
  const all = h.collect(h.chain(h.iter(matched), h.iter(words)));
  if (list === "line") {
    const named = all.map((item) => {
      const [url, pattern] = item;
      return `${pattern.withShown()}: ${short(url)}`;
    });
    const text = clean(named.join(" · "));
    out.annotation = Decoration.annotation(text, "normal").annotationColour(all[0][1].colour).annotation;
  } else if (list === "card") {
    const rows = h.collect(
      h.map(h.iter(all).take(20), (item) => {
        const [url, pattern] = item;
        return uiLib.row([
          {
            ...uiLib.badge(clean(pattern.withShown()), "normal"),
            colour: pattern.colour,
          },
          uiLib.tip(uiLib.text(escape(short(url))), url),
        ]);
      }),
    );
    out.tree = uiLib.tree(rows);
  }
  return out.intoAnswer();
}

/** An address without its scheme, shortened for a line. */
export function short(url: string) {
  const bare = h.otherwise(h.strip_prefix(url, "https://"), () => h.strip_prefix(url, "http://")) ?? url;
  return uiLib.clip(h.trim_end_matches(bare, "/"), 60);
}

/** Escapes what Markdown would read as formatting or a link. */
export function escape(text: string) {
  let out = "";
  for (const c of h.items(h.chars(text))) {
    if (
      !!(
        c === "\\" ||
        c === "*" ||
        c === "_" ||
        c === "~" ||
        c === "`" ||
        c === "|" ||
        c === "[" ||
        c === "]" ||
        c === "<" ||
        c === ">" ||
        c === "#" ||
        c === ":"
      )
    ) {
      out += "\\";
    }
    out += c;
  }
  return out;
}

/** Text as one line a tooltip or a line may carry: no breaks, control characters or characters that hide or turn text. */
export function clean(text: string) {
  const out = h.joinText(
    h.filter(
      h.map(h.chars(text), (c) => {
        if (h.is_control(c) || !!(c === "\u{2028}" || c === "\u{2029}")) return " ";
        return c;
      }),
      (item) => {
        const c = item;
        return !!!(
          c === "\u{00AD}" ||
          c === "\u{034F}" ||
          c === "\u{061C}" ||
          c === "\u{115F}" ||
          c === "\u{1160}" ||
          c === "\u{17B4}" ||
          c === "\u{17B5}" ||
          c === "\u{180E}" ||
          (c >= "\u{200B}" && c <= "\u{200F}") ||
          (c >= "\u{202A}" && c <= "\u{202E}") ||
          (c >= "\u{2060}" && c <= "\u{2064}") ||
          (c >= "\u{2066}" && c <= "\u{206F}") ||
          c === "\u{3164}" ||
          c === "\u{FEFF}" ||
          c === "\u{FFA0}" ||
          (c >= "\u{FFF9}" && c <= "\u{FFFB}") ||
          (c >= "\u{E0000}" && c <= "\u{E007F}")
        );
      },
    ),
  );
  return h.collect(h.split_whitespace(out)).join(" ");
}

/** Keeps the entries whose label holds the search, ignoring case. */
export function narrow(entries: [string, Named][], find: string | undefined) {
  const nextFind = h.map(find, (find13) => find13.trim().toLowerCase()) ?? "";
  if (nextFind.length !== 0) {
    h.retain(entries, (item) => {
      const label = item[0];
      return h.contains(label.toLowerCase(), nextFind);
    });
  }
}

/** Labels a picker can tell apart: a second "general" becomes "general (2)". */
export function uniqueLabels(entries: [string, Named][]) {
  const seen = Object.create(null);
  for (const entry of entries) {
    const label = entry[0];
    const count = (seen[label] = (seen[label] ?? 0) + 1);
    if (count > 1) entry[0] = label + " (" + count + ")";
  }
}

export class Named {
  id = "";
  name = "";
}

export class Scope {
  servers: Named[] = [];
  channels: Named[] = [];

  /** Whether links in `room` are pointed out: in the block mode anywhere nothing listed holds, in the allow mode only where something does. */
  covers(room: string, allow: boolean, dms: boolean) {
    const roomPartsResult = room_parts(room);
    if (roomPartsResult == null) return true;
    const server = roomPartsResult[0];
    if (server === "@me") return dms;
    const listed =
      this.servers.some((entry) => server_id(entry.id) === server) ||
      this.channels.some((entry) => entry.id === room);
    return listed === allow;
  }

  listMut(list: string) {
    if (list === "servers") return this.servers;
    if (list === "channels") return this.channels;
  }
}

export class Highlighter {
  host = new Host();
  patterns: any[] = [];

  /** Rows that can't match, by their place in the list, and why. */
  refused: [number, string, string][] = [];
  scope = new Scope();

  /** The sidebar's rooms, `rooms.list`'s answer. */
  rooms: Json[] = [];

  /** Servers' names, from `servers.list`. */
  server_names: Record<string, string> = Object.create(null);

  /** Servers' icons, from the same answer. */
  server_icons: Record<string, string> = Object.create(null);

  /** What each picker shows chosen, by its id. */
  choosing: Record<string, string> = Object.create(null);

  /** What each list's picker offers, label to entry, as last drawn. */
  candidates: Record<string, [string, Named][]> = Object.create(null);

  /** What each list's search holds, and how many candidates it had before a drop-down's 64 were kept. */
  finding: Record<string, string> = Object.create(null);
  found: Record<string, number> = Object.create(null);
  probe = "";

  rebuild() {
    const case_ = this.host.boolean("case");
    this.patterns = h.clear(this.patterns);
    this.refused = h.clear(this.refused);
    for (const item of h.items(h.enumerate(h.iter(settingRows(this.host, "patterns"))))) {
      const [index, row] = item;
      if (!settingFlag(row, "on", true)) continue;
      const pattern = settingField(row, "pattern");
      if (pattern.trim().length === 0) continue;
      const nextPattern = Pattern.create(
        settingField(row, "kind"),
        pattern,
        settingField(row, "label"),
        settingField(row, "colour"),
        case_,
      );
      if (!h.failed(nextPattern)) {
        this.patterns = h.append(this.patterns, nextPattern);
      } else if (h.failed(nextPattern)) {
        const why = nextPattern.failure;
        this.refused = h.append(this.refused, [index + 1, pattern, why]);
      }
    }
  }

  firstMatch(url: string) {
    const case_ = this.host.boolean("case");
    return this.patterns.find((pattern) => pattern.matches(url, case_));
  }

  ask(method: string, payload: Json, tag: string) {
    const nextAnswer = this.host.ask(method, payload, tag);
    if (nextAnswer != null) {
      this.handleReply(tag, nextAnswer);
    }
  }

  handleReply(tag: string, nextAnswer: Answer) {
    if (!h.has(nextAnswer, "ok")) return;
    const value = nextAnswer.ok;
    if (tag === "rooms") {
      this.rooms = h.clone(h.as_array(value)) ?? [];
    } else if (tag === "servers") {
      for (const server of h.items(h.iter(h.as_array(value)))) {
        const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, name] = entry;
          h.insert(this.server_names, id, name);
          const filterResult = h.filter(h.as_str(server?.icon), (icon) => h.starts_with(icon, "https://"));
          if (filterResult != null) {
            const icon = filterResult;
            h.insert(this.server_icons, id, icon);
          }
        }
      }
    }
  }

  serverName(server: string) {
    {
      const name = h.get(this.server_names, server);
      if (name != null) return h.clone(name);
    }
    const channels = h.collect(
      h
        .filter_map(
          h.filter(h.iter(this.rooms), (room) => h.equal(h.get(room, "server"), server)),
          (room) => h.as_str(h.get(room, "name")),
        )
        .take(2),
    );
    if (channels.length === 0) return `Server ${server}`;
    return `Server with #${channels.join(", #")}`;
  }

  saveScope() {
    const scope = h.clone(this.scope);
    putStored(this.host, "scope", scope);
    redecorate();
  }

  /** Adds an entry to a list, or takes it away. */
  scopeEdit(list: string, entry: Named, add: boolean) {
    let items = this.scope.listMut(list);
    if (items != null) {
      h.retain(items, (item) => item.id !== entry.id);
      if (add) {
        items = h.append(items, entry);
      }
    }
    this.saveScope();
  }

  /** What the pickers offer: the servers, and the chosen server's channels. */
  refreshCandidates() {
    try {
      let servers = [];
      for (const item of h.items(this.rooms)) {
        const room = item;
        if (room?.dm === true) continue;
        const asStrResult = h.as_str(room?.server);
        if (asStrResult == null) continue;
        const server = asStrResult;
        if (
          !h.any(h.iter(servers), (nextItem) => {
            const entry = nextItem[1];
            return h.equal(entry.id, server);
          })
        ) {
          const name = this.serverName(server);
          servers = h.append(servers, [
            h.clone(name),
            Object.assign(new Named(), {
              id: server,
              name,
            }),
          ]);
        }
      }
      for (const item of h.items(this.server_names)) {
        const [id, name] = item;
        if (
          !h.any(h.iter(servers), (nextItem) => {
            const entry = nextItem[1];
            return h.equal(entry.id, id);
          })
        ) {
          servers = h.append(servers, [
            h.clone(name),
            Object.assign(new Named(), {
              id: h.clone(id),
              name: h.clone(name),
            }),
          ]);
        }
      }
      h.sort_by(servers, (a, b) => h.cmp(a[0].toLowerCase(), b[0].toLowerCase()));
      uniqueLabels(servers);
      narrow(servers, h.get(this.finding, "servers"));
      h.insert(this.found, "servers", h.len(servers));
      h.truncate(servers, 64);
      const chosenServer =
        h.map(
          h.otherwise(
            h.and_then(h.get(this.choosing, "pick.channel_server"), (label) =>
              h.find(h.iter(servers), (item) => {
                const l = item[0];
                return h.equal(l, label);
              }),
            ),
            () => h.first(servers),
          ),
          (item) => {
            const entry = item[1];
            return h.clone(entry.id);
          },
        ) ?? "";
      const channels = h.collect(
        h.filter_map(
          h.filter(
            h.iter(this.rooms),
            (room) => h.equal(h.get(room, "server"), h.as_str(chosenServer)) && h.get(room, "dm") !== true,
          ),
          (room) => {
            try {
              const id = h.requireValue(h.as_str(h.get(room, "id")));
              const label = `#${h.as_str(h.get(room, "name")) ?? "channel"}`;
              const server = this.serverName(chosenServer);
              return [
                label,
                Object.assign(new Named(), {
                  id,
                  name: `${label} in ${server}`,
                }),
              ];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
      uniqueLabels(channels);
      narrow(channels, h.get(this.finding, "channels"));
      h.insert(this.found, "channels", channels.length);
      h.truncate(channels, 64);
      this.candidates = h.std_collections_HashMap_from([
        ["servers", h.clone(servers)],
        ["channel_server", servers],
        ["channels", channels],
      ]);
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The icon of a server, or of a channel's server, when it has one. */
  iconOf(list: string, id: string) {
    const server = list === "servers" ? id : h.map(room_parts(id), (item) => item[0]);
    return h.clone(h.and_then(server, (nextServer) => h.get(this.server_icons, nextServer))) ?? "";
  }

  drawPage() {
    this.refreshCandidates();
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [
      uiLib.row([
        uiLib.muted(
          "URL Highlighter points out the links in messages that match your patterns. The first pattern a link matches names it, in that pattern's colour. The link itself is recoloured in its pattern's colour (bold with Bold URLs), as the original does, and a line over it on hover says which pattern it matched. Addresses written without http(s):// are coloured the same way. A line or card under the message naming them is there if you want it.",
        ),
      ]),
    ];
    let patterns = [form(["patterns", "case"])];
    for (const item of h.items(this.refused)) {
      const row = item[0];
      const pattern = item[1];
      const why = item[2];
      patterns = h.append(
        patterns,
        uiLib.row([
          uiLib.list_row("", `Row ${row}: ${uiLib.clip(pattern, 80)}`, why, false, [
            uiLib.badge("Never matches", "danger"),
          ]),
        ]),
      );
    }
    rows = h.extended(rows, uiLib.group("URL Patterns", patterns));
    let probeRows = [
      uiLib.row([uiLib.input("probe", "Try an address, such as https://docs.example.com/a", this.probe)]),
    ];
    const probe = this.probe.trim();
    if (probe.length !== 0) {
      const url = h.contains(probe, "://") ? probe : `https://${probe}`;
      const firstMatchResult = this.firstMatch(url);
      if (firstMatchResult != null) {
        const pattern = firstMatchResult;
        probeRows = h.append(
          probeRows,
          uiLib.row([
            uiLib.muted("It matches"),
            {
              ...uiLib.badge(clean(pattern.withShown()), "normal"),
              colour: pattern.colour,
            },
          ]),
        );
      } else {
        probeRows = h.append(probeRows, uiLib.row([uiLib.muted("No pattern matches it.")]));
      }
    }
    rows = h.extended(rows, uiLib.group("Try a link", probeRows));
    rows = h.extended(
      rows,
      uiLib.group("How matches show", [form(["tooltip", "list", "masked", "plain", "bold", "own"])]),
    );
    const allow = this.host.string("scope") === "allow";
    const modes = [scopeLib.EXCEPT, scopeLib.ONLY];
    rows = h.extended(
      rows,
      uiLib.group("Where it works", [
        uiLib.row([uiLib.setting("Where", "", uiLib.segmented("where", modes, modes[Number(allow)]))]),
        uiLib.row([uiLib.switch_("where.dms", "In DMs and group DMs", "", this.host.boolean("dms"))]),
      ]),
    );
    for (const item of h.items([
      ["servers", "Servers", "a server"],
      ["channels", "Channels", "a channel"],
    ])) {
      const list = item[0];
      const title = item[1];
      const singular = item[2];
      const entries = list === "servers" ? h.clone(this.scope.servers) : h.clone(this.scope.channels);
      const caption = h.is_empty(entries) ? title : `${title} · ${h.len(entries)}`;
      rows = h.append(rows, uiLib.row([uiLib.caption(caption)]));
      if (h.is_empty(entries)) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.muted(
              allow
                ? "None yet. Links are pointed out nowhere until you add one."
                : "None yet, so links are pointed out in all of them.",
            ),
          ]),
        );
      }
      for (const nextItem of h.items(h.enumerate(h.iter(entries)))) {
        const [index, entry] = nextItem;
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.tip(
              uiLib.list_row(this.iconOf(list, entry.id), entry.name, "", false, [
                uiLib.ghost(`remove.${list}.${index}`, "Remove"),
              ]),
              list === "channels"
                ? h.map_or(room_parts(entry.id), h.as_str(entry.id), (arg49) => arg49[1])
                : entry.id,
            ),
          ]),
        );
      }
      if (list === "channels") {
        const servers =
          h.map(h.get(this.candidates, "channel_server"), (all) =>
            h.collect(
              h.map(h.iter(all), (nextItem) => {
                const [label, entry] = nextItem;
                return [h.clone(label), this.iconOf("servers", entry.id)];
              }),
            ),
          ) ?? [];
        if (!h.is_empty(servers)) {
          const chosen = h.otherwise(h.clone(h.get(this.choosing, "pick.channel_server")), () =>
            h.clone(servers[0][0]),
          );
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.setting(
                "From the server",
                "",
                uiLib.picker_with_icons("pick.channel_server", "", servers, chosen),
              ),
            ]),
          );
        }
      }
      const finding = h.clone(h.get(this.finding, list)) ?? "";
      const found = h.get(this.found, list) ?? 0;
      if (found > 64 || !h.is_empty(finding)) {
        rows = h.append(rows, uiLib.row([uiLib.input(`find.${list}`, `Search for ${singular}`, finding)]));
      }
      if (found > 64) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${found - 64} more: search to find them.`)]));
      }
      const options =
        h.map(h.get(this.candidates, list), (all) =>
          h.collect(
            h.map(h.iter(all), (nextItem) => {
              const [label, entry] = nextItem;
              return [h.clone(label), this.iconOf(list, entry.id)];
            }),
          ),
        ) ?? [];
      if (h.is_empty(options) && !h.is_empty(finding)) {
        rows = h.append(rows, uiLib.row([uiLib.muted("Nothing matches the search.")]));
      } else if (h.is_empty(options)) {
        rows = h.append(rows, uiLib.row([uiLib.muted("Nothing to add yet: the sidebar hasn't listed any.")]));
      } else {
        const key = `pick.${list}`;
        const chosen = h.otherwise(
          h.clone(
            h.filter(h.get(this.choosing, key), (label) =>
              h.any(h.iter(options), (nextItem) => {
                const option = nextItem[0];
                return h.equal(option, label);
              }),
            ),
          ),
          () => h.clone(options[0][0]),
        );
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting_with(`Add ${singular}`, "", [
              uiLib.picker_with_icons(key, "", options, chosen),
              uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
            ]),
          ]),
        );
      }
    }
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "Right-click a server or a channel for Highlight URLs here or Don't highlight URLs here.",
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  pageInput(id: string, value: string) {
    if (id !== "#opened")
      if (id === "probe") {
        this.probe = value;
      } else if (id === "where") {
        this.host.set("scope", value === scopeLib.ONLY ? "allow" : "block");
      } else if (id === "where.dms") {
        this.host.set("dms", value === "true");
      } else if (id.startsWith("find.")) {
        h.insert(this.finding, id.slice("find.".length, undefined), value);
      } else if (id.startsWith("pick.")) {
        h.insert(this.choosing, id, value);
        if (id !== "pick.channel_server") return;
        h.remove(this.choosing, "pick.channels");
      } else if (id.startsWith("add.")) {
        const list = id.slice("add.".length, undefined);
        const cloneResult = h.clone(h.get(this.candidates, list));
        if (cloneResult == null) return;
        const candidates = cloneResult;
        const label = h.clone(h.get(this.choosing, `pick.${list}`));
        const entry = h.map(
          h.otherwise(
            h.find(h.iter(candidates), (item) => {
              const l = item[0];
              return h.equal(l, label);
            }),
            () => h.first(candidates),
          ),
          (item) => {
            const entry = item[1];
            return h.clone(entry);
          },
        );
        if (entry != null) {
          this.scopeEdit(list, entry, true);
        }
      } else if (id.startsWith("remove.")) {
        const splitOnceResult = h.split_once(id.slice("remove.".length, undefined), ".");
        if (splitOnceResult == null) return;
        const [list, index] = splitOnceResult;
        const parseResult = h.parse(index);
        if (parseResult == null) return;
        const items = this.scope.listMut(list);
        if (items != null) {
          if (parseResult < items.length) {
            h.remove(items, parseResult);
            this.saveScope();
          }
        }
      } else {
        return;
      }
    this.drawPage();
  }

  /** A context menu's row on a server or a channel. */
  menu(action: string, target: string) {
    const result = (() => {
      if (action === "allow-server") return [true, "servers"] as const;
      if (action === "block-server") return [false, "servers"] as const;
      if (action === "allow-channel") return [true, "channels"] as const;
      if (action === "block-channel") return [false, "channels"] as const;
    })();
    if (!result) return;
    const [highlight, list] = result;
    if (this.rooms.length === 0) {
      this.ask(
        "rooms.list",
        {
          limit: 1000,
        },
        "rooms",
      );
    }
    const nextTarget = list === "servers" ? server_id(target) : target;
    let nextName;
    if (list === "servers") {
      nextName = this.serverName(nextTarget);
    } else {
      const room = this.rooms.find((room) => h.equal(h.get(room, "id"), nextTarget));
      const channel = h.map_or_else(
        h.and_then(room, (nextRoom) => h.as_str(h.get(nextRoom, "name"))),
        () => "a channel",
        (name) => `#${name}`,
      );
      const andThenResult = h.and_then(room, (nextRoom) => h.as_str(h.get(nextRoom, "server")));
      if (andThenResult != null) {
        const server = andThenResult;
        nextName = `${channel} in ${this.serverName(server)}`;
      } else {
        nextName = channel;
      }
    }
    const allow = this.host.string("scope") === "allow";
    this.scopeEdit(
      list,
      Object.assign(new Named(), {
        id: nextTarget,
        name: h.clone(nextName),
      }),
      highlight === allow,
    );
    uiLib.toast(
      highlight ? `Links in ${nextName} are pointed out now` : `Links in ${nextName} are left alone now`,
    );
    this.drawPage();
  }

  decorate(request: DecorateRequest) {
    if (this.patterns.length === 0 || request.body.length === 0) return;
    if (request.own && !this.host.boolean("own")) return;
    if (!this.scope.covers(request.room, this.host.string("scope") === "allow", this.host.boolean("dms")))
      return;
    const masked = this.host.boolean("masked");
    const matched = h.collect(
      h
        .filter_map(
          h.filter(h.iter(links(request.body)), (found) => masked || !found.masked),
          (found) => h.map(this.firstMatch(found.url), (pattern) => [found.url, pattern]),
        )
        .take(16),
    );
    const words = this.host.boolean("plain")
      ? h.collect(
          h
            .filter_map(h.iter(plainAddresses(request.body)), (word) =>
              h.map(this.firstMatch(`https://${word}`), (pattern) => [word, pattern]),
            )
            .take(16),
        )
      : [];
    return answer(
      matched,
      words,
      this.host.boolean("tooltip"),
      this.host.string("list"),
      this.host.boolean("bold"),
    );
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.scope = getStored(this.host, "scope") ?? new Scope();
    this.rebuild();
    this.ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
    this.ask("servers.list", {}, "servers");
    this.drawPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    let redraw = false;
    for (const item of h.items(answers.replies)) {
      const [tag, nextAnswer] = item;
      this.handleReply(tag, nextAnswer);
      redraw = true;
    }
    if (touched) {
      this.rebuild();
      redecorate();
      redraw = true;
    }
    if (redraw) {
      this.drawPage();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.ask(
          "rooms.list",
          {
            limit: 1000,
          },
          "rooms",
        );
      }
      this.pageInput(id, value);
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.menu(action, target);
    }
  }
}

const plugin = new Highlighter();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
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
