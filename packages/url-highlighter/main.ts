import { inRange } from "../../kit/collections";
import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asArray,
  asString,
  clone,
  compare,
  equal,
  isFailure,
  getField,
  hasField,
  hydrate,
  isControl,
  isEmpty,
  parseInteger,
  filterInPlace,
  splitOnce,
  splitWhitespace,
  trimEndMatches,
  truncate,
} from "../../kit/helpers";
import { Host, getStored, putStored, settingField, settingFlag, settingRows } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, Tooltip, redecorate } from "../../kit/index";
import { Pattern, links, plainAddresses } from "./matching";
import * as scopeLib from "../../kit/scope";
import { roomParts, serverId } from "../../kit/text";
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
  out.marks = [...words, ...matched]
    .filter(([word]) => inRange(Array.from(word).length, 1, Mark.MAX_CHARS + 1))
    .map((item) => {
      const [word, pattern] = item;
      return Mark.create(String(word), style).withColour(pattern.colour).tip(says(pattern));
    });
  const all = [...matched, ...words];
  if (list === "line") {
    const named = all.map((item) => {
      const [url, pattern] = item;
      return `${pattern.withShown()}: ${short(url)}`;
    });
    const text = clean(named.join(" · "));
    out.annotation = Decoration.annotation(text, "normal").annotationColour(all[0][1].colour).annotation;
  } else if (list === "card") {
    const rows = all.slice(0, 20).map((item) => {
      const [url, pattern] = item;
      return uiLib.row([
        {
          ...uiLib.badge(clean(pattern.withShown()), "normal"),
          colour: pattern.colour,
        },
        uiLib.tip(uiLib.text(escape(short(url))), url),
      ]);
    });
    out.tree = uiLib.tree(rows);
  }
  return out.toAnswer();
}

/** An address without its scheme, shortened for a line. */
export function short(url: string) {
  const bare =
    (url.startsWith("https://") ? url.slice("https://".length) : undefined) ??
    (url.startsWith("http://") ? url.slice("http://".length) : undefined) ??
    url;
  return uiLib.clip(trimEndMatches(bare, "/"), 60);
}

/** Escapes what Markdown would read as formatting or a link. */
export function escape(text: string) {
  let out = "";
  for (const c of text) {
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
  const out = Array.from(text)
    .map((c) => {
      if (isControl(c) || !!(c === "\u{2028}" || c === "\u{2029}")) return " ";
      return c;
    })
    .filter(
      (item) =>
        !!!(
          item === "\u{00AD}" ||
          item === "\u{034F}" ||
          item === "\u{061C}" ||
          item === "\u{115F}" ||
          item === "\u{1160}" ||
          item === "\u{17B4}" ||
          item === "\u{17B5}" ||
          item === "\u{180E}" ||
          (item >= "\u{200B}" && item <= "\u{200F}") ||
          (item >= "\u{202A}" && item <= "\u{202E}") ||
          (item >= "\u{2060}" && item <= "\u{2064}") ||
          (item >= "\u{2066}" && item <= "\u{206F}") ||
          item === "\u{3164}" ||
          item === "\u{FEFF}" ||
          item === "\u{FFA0}" ||
          (item >= "\u{FFF9}" && item <= "\u{FFFB}") ||
          (item >= "\u{E0000}" && item <= "\u{E007F}")
        ),
    )
    .join("");
  return splitWhitespace(out).join(" ");
}

/** Keeps the entries whose label holds the search, ignoring case. */
export function narrow(entries: [string, Named][], find: string | undefined) {
  const nextFind = find?.trim().toLowerCase() ?? "";
  if (nextFind.length !== 0) {
    filterInPlace(entries, ([label]) => label.toLowerCase().includes(nextFind));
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
    const parts = roomParts(room);
    if (parts == null) return true;
    const server = parts[0];
    if (server === "@me") return dms;
    const listed =
      this.servers.some((entry) => serverId(entry.id) === server) ||
      this.channels.some((entry) => entry.id === room);
    return listed === allow;
  }
  editableList(list: string) {
    if (list === "servers") return this.servers;
    if (list === "channels") return this.channels;
  }
}
const host = new Host();
let currentPatterns: any[] = [];
/** Rows that can't match, by their place in the list, and why. */
let refused: [number, string, string][] = [];
let selectedScope = new Scope();
/** The sidebar's rooms, `rooms.list`'s answer. */
let rooms: Json[] = [];
/** Servers' names, from `servers.list`. */
const serverNames: Record<string, string> = Object.create(null);
/** Servers' icons, from the same answer. */
const serverIcons: Record<string, string> = Object.create(null);
/** What each picker shows chosen, by its id. */
const choosing: Record<string, string> = Object.create(null);
/** What each list's picker offers, label to entry, as last drawn. */
let currentCandidates: Record<string, [string, Named][]> = Object.create(null);
/** What each list's search holds, and how many candidates it had before a drop-down's 64 were kept. */
const currentFinding: Record<string, string> = Object.create(null);
const currentFound: Record<string, number> = Object.create(null);
let currentProbe = "";
function rebuild() {
  const case_ = host.boolean("case");
  currentPatterns = [];
  refused = [];
  for (const [index, row] of settingRows(host, "patterns").entries()) {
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
    if (!isFailure(nextPattern)) {
      currentPatterns.push(nextPattern);
    } else if (isFailure(nextPattern)) {
      const why = nextPattern.failure;
      refused.push([index + 1, pattern, why]);
    }
  }
}
function firstMatch(url: string) {
  const case_ = host.boolean("case");
  return currentPatterns.find((pattern) => pattern.matches(url, case_));
}
function ask(method: string, payload: Json, tag: string) {
  const nextAnswer = host.ask(method, payload, tag);
  if (nextAnswer != null) {
    handleReply(tag, nextAnswer);
  }
}
function handleReply(tag: string, nextAnswer: Answer) {
  if (!hasField(nextAnswer, "ok")) return;
  const value = nextAnswer.ok;
  if (tag === "rooms") {
    rooms = clone(asArray(value)) ?? [];
  } else if (tag === "servers") {
    for (const server of asArray(value) ?? []) {
      const entry = [asString(server?.id), asString(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        serverNames[id] = name;
        const matchedIcon = asString(server?.icon);
        const icon = matchedIcon != null && matchedIcon.startsWith("https://") ? matchedIcon : undefined;
        if (icon != null) {
          serverIcons[id] = icon;
        }
      }
    }
  }
}
function serverName(server: string) {
  {
    const name = getField(serverNames, server);
    if (name != null) return clone(name);
  }
  const channels = rooms
    .filter((room) => getField(room, "server") === server)
    .map((room) => asString(getField(room, "name")))
    .filter((item) => item != null)
    .slice(0, 2);
  if (channels.length === 0) return `Server ${server}`;
  return `Server with #${channels.join(", #")}`;
}
function saveScope() {
  const scope = clone(selectedScope);
  putStored(host, "scope", scope);
  redecorate();
}
/** Adds an entry to a list, or takes it away. */
function scopeEdit(list: string, entry: Named, add: boolean) {
  const items = selectedScope.editableList(list);
  if (items != null) {
    filterInPlace(items, (item) => item.id !== entry.id);
    if (add) {
      items.push(entry);
    }
  }
  saveScope();
}
/** What the pickers offer: the servers, and the chosen server's channels. */
function refreshCandidates() {
  const servers: [string, Named][] = [];
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    if (room?.dm === true) continue;
    const server = asString(room?.server);
    if (server == null) continue;
    if (!servers.some(([, entry]) => entry.id === server)) {
      const name = serverName(server);
      servers.push([
        clone(name),
        Object.assign(new Named(), {
          id: server,
          name,
        }),
      ]);
    }
  }
  for (const [id, name] of Object.entries(serverNames)) {
    if (!servers.some(([, entry]) => entry.id === id)) {
      servers.push([
        name,
        Object.assign(new Named(), {
          id,
          name,
        }),
      ]);
    }
  }
  servers.sort((a, b) => compare(a[0].toLowerCase(), b[0].toLowerCase()));
  uniqueLabels(servers);
  narrow(servers, currentFinding?.servers);
  currentFound["servers"] = servers.length;
  truncate(servers, 64);
  const matchedLabel = getField(choosing, "pick.channel_server");
  const matchedValue =
    (matchedLabel == null ? undefined : servers.find(([l]) => l === matchedLabel)) ?? servers[0];
  const chosenServer = (matchedValue == null ? undefined : matchedValue[1].id) ?? "";
  const channels = rooms
    .filter((room) => equal(getField(room, "server"), chosenServer) && getField(room, "dm") !== true)
    .map((room): [string, Named] | undefined => {
      const id = asString(getField(room, "id"));
      if (id == null) return;
      const label = `#${asString(getField(room, "name")) ?? "channel"}`;
      const server = serverName(chosenServer);
      return [
        label,
        Object.assign(new Named(), {
          id,
          name: `${label} in ${server}`,
        }),
      ];
    })
    .filter((item) => item != null);
  uniqueLabels(channels);
  narrow(channels, currentFinding?.channels);
  currentFound["channels"] = channels.length;
  truncate(channels, 64);
  currentCandidates = Object.fromEntries([
    ["servers", clone(servers)],
    ["channel_server", servers],
    ["channels", channels],
  ]);
}
/** The icon of a server, or of a channel's server, when it has one. */
function iconOf(list: string, id: string) {
  const server = list === "servers" ? id : roomParts(id)?.[0];
  return clone(server == null ? undefined : getField(serverIcons, server)) ?? "";
}
function drawPage() {
  refreshCandidates();
  const form = (keys: string[]) => uiLib.row([uiLib.settingsForm(keys)]);
  const rows = [
    uiLib.row([
      uiLib.muted(
        "URL Highlighter points out the links in messages that match your patterns. The first pattern a link matches names it, in that pattern's colour. The link itself is recoloured in its pattern's colour (bold with Bold URLs), as the original does, and a line over it on hover says which pattern it matched. Addresses written without http(s):// are coloured the same way. A line or card under the message naming them is there if you want it.",
      ),
    ]),
  ];
  const patterns = [form(["patterns", "case"])];
  for (const [row, pattern, why] of refused) {
    patterns.push(
      uiLib.row([
        uiLib.listRow("", `Row ${row}: ${uiLib.clip(pattern, 80)}`, why, false, [
          uiLib.badge("Never matches", "danger"),
        ]),
      ]),
    );
  }
  rows.push(...uiLib.group("URL Patterns", patterns));
  const probeRows = [
    uiLib.row([uiLib.input("probe", "Try an address, such as https://docs.example.com/a", currentProbe)]),
  ];
  const probe = currentProbe.trim();
  if (probe.length !== 0) {
    const url = probe.includes("://") ? probe : `https://${probe}`;
    const pattern = firstMatch(url);
    if (pattern != null) {
      probeRows.push(
        uiLib.row([
          uiLib.muted("It matches"),
          {
            ...uiLib.badge(clean(pattern.withShown()), "normal"),
            colour: pattern.colour,
          },
        ]),
      );
    } else {
      probeRows.push(uiLib.row([uiLib.muted("No pattern matches it.")]));
    }
  }
  rows.push(...uiLib.group("Try a link", probeRows));
  rows.push(
    ...uiLib.group("How matches show", [form(["tooltip", "list", "masked", "plain", "bold", "own"])]),
  );
  const allow = host.string("scope") === "allow";
  const modes = [scopeLib.EXCEPT, scopeLib.ONLY];
  rows.push(
    ...uiLib.group("Where it works", [
      uiLib.row([uiLib.setting("Where", "", uiLib.segmented("where", modes, modes[Number(allow)]))]),
      uiLib.row([uiLib.switch_("where.dms", "In DMs and group DMs", "", host.boolean("dms"))]),
    ]),
  );
  for (const [list, title, singular] of [
    ["servers", "Servers", "a server"],
    ["channels", "Channels", "a channel"],
  ]) {
    const entries = list === "servers" ? clone(selectedScope.servers) : clone(selectedScope.channels);
    const caption = entries.length === 0 ? title : `${title} · ${entries.length}`;
    rows.push(uiLib.row([uiLib.caption(caption)]));
    if (entries.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.muted(
            allow
              ? "None yet. Links are pointed out nowhere until you add one."
              : "None yet, so links are pointed out in all of them.",
          ),
        ]),
      );
    }
    for (const [index, entry] of entries.entries()) {
      rows.push(
        uiLib.row([
          uiLib.tip(
            uiLib.listRow(iconOf(list, entry.id), entry.name, "", false, [
              uiLib.ghost(`remove.${list}.${index}`, "Remove"),
            ]),
            list === "channels" ? (roomParts(entry.id)?.[1] ?? entry.id) : entry.id,
          ),
        ]),
      );
    }
    if (list === "channels") {
      const servers =
        currentCandidates?.channel_server?.map((nextItem) => {
          const [label, entry] = nextItem;
          return [label, iconOf("servers", entry.id)];
        }) ?? [];
      if (servers.length !== 0) {
        const chosen = clone(getField(choosing, "pick.channel_server")) ?? clone(servers[0][0]);
        rows.push(
          uiLib.row([
            uiLib.setting(
              "From the server",
              "",
              uiLib.pickerWithIcons("pick.channel_server", "", servers, chosen),
            ),
          ]),
        );
      }
    }
    const finding = clone(getField(currentFinding, list)) ?? "";
    const found = getField(currentFound, list) ?? 0;
    if (found > 64 || !isEmpty(finding)) {
      rows.push(uiLib.row([uiLib.input(`find.${list}`, `Search for ${singular}`, finding)]));
    }
    if (found > 64) {
      rows.push(uiLib.row([uiLib.muted(`${found - 64} more: search to find them.`)]));
    }
    const options = (currentCandidates[list] ?? []).map((nextItem) => {
      const [label, entry] = nextItem;
      return [label, iconOf(list, entry.id)];
    });
    if (options.length === 0 && !isEmpty(finding)) {
      rows.push(uiLib.row([uiLib.muted("Nothing matches the search.")]));
    } else if (options.length === 0) {
      rows.push(uiLib.row([uiLib.muted("Nothing to add yet: the sidebar hasn't listed any.")]));
    } else {
      const key = `pick.${list}`;
      const matchedLabel2 = getField(choosing, key);
      const chosen =
        clone(
          matchedLabel2 != null && (options ?? []).some(([option]) => equal(option, matchedLabel2))
            ? matchedLabel2
            : undefined,
        ) ?? clone(options[0][0]);
      rows.push(
        uiLib.row([
          uiLib.settingWith(`Add ${singular}`, "", [
            uiLib.pickerWithIcons(key, "", options, chosen),
            uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
          ]),
        ]),
      );
    }
  }
  rows.push(
    uiLib.row([
      uiLib.muted("Right-click a server or a channel for Highlight URLs here or Don't highlight URLs here."),
    ]),
  );
  uiLib.setSlot("settings.page", uiLib.tree(rows));
}
function pageInput(id: string, value: string) {
  if (id !== "#opened")
    if (id === "probe") {
      currentProbe = value;
    } else if (id === "where") {
      host.set("scope", value === scopeLib.ONLY ? "allow" : "block");
    } else if (id === "where.dms") {
      host.set("dms", value === "true");
    } else if (id.startsWith("find.")) {
      currentFinding[id.slice("find.".length, undefined)] = value;
    } else if (id.startsWith("pick.")) {
      choosing[id] = value;
      if (id !== "pick.channel_server") return;
      delete choosing["pick.channels"];
    } else if (id.startsWith("add.")) {
      const list = id.slice("add.".length, undefined);
      const copy = currentCandidates[list];
      if (copy == null) return;
      const label = clone(getField(choosing, `pick.${list}`));
      const matchedValue2 = (copy ?? []).find(([l]) => equal(l, label)) ?? copy?.[0];
      const entry = matchedValue2 == null ? undefined : clone(matchedValue2[1]);
      if (entry != null) {
        scopeEdit(list, entry, true);
      }
    } else if (id.startsWith("remove.")) {
      const parts = splitOnce(id.slice("remove.".length, undefined), ".");
      if (parts == null) return;
      const [list, index] = parts;
      const parsed = parseInteger(index);
      if (parsed == null) return;
      const items = selectedScope.editableList(list);
      if (items != null) {
        if (parsed < items.length) {
          items.splice(parsed, 1);
          saveScope();
        }
      }
    } else {
      return;
    }
  drawPage();
}
/** A context menu's row on a server or a channel. */
function menu(action: string, target: string) {
  const result = (() => {
    if (action === "allow-server") return [true, "servers"] as const;
    if (action === "block-server") return [false, "servers"] as const;
    if (action === "allow-channel") return [true, "channels"] as const;
    if (action === "block-channel") return [false, "channels"] as const;
  })();
  if (!result) return;
  const [highlight, list] = result;
  if (rooms.length === 0) {
    ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
  }
  const nextTarget = list === "servers" ? serverId(target) : target;
  let nextName;
  if (list === "servers") {
    nextName = serverName(nextTarget);
  } else {
    const room = rooms.find((room) => getField(room, "id") === nextTarget);
    const matchedName = room == null ? undefined : asString(getField(room, "name"));
    const channel = matchedName == null ? "a channel" : `#${matchedName}`;
    const server = room == null ? undefined : asString(getField(room, "server"));
    if (server != null) {
      nextName = `${channel} in ${serverName(server)}`;
    } else {
      nextName = channel;
    }
  }
  const allow = host.string("scope") === "allow";
  scopeEdit(
    list,
    Object.assign(new Named(), {
      id: nextTarget,
      name: clone(nextName),
    }),
    highlight === allow,
  );
  uiLib.toast(
    highlight ? `Links in ${nextName} are pointed out now` : `Links in ${nextName} are left alone now`,
  );
  drawPage();
}
function decorate(request: DecorateRequest) {
  if (currentPatterns.length === 0 || request.body.length === 0) return;
  if (request.own && !host.boolean("own")) return;
  if (!selectedScope.covers(request.room, host.string("scope") === "allow", host.boolean("dms"))) return;
  const masked = host.boolean("masked");
  const matched = links(request.body)
    .filter((found) => masked || !found.masked)
    .map((found) => {
      const matchedPattern = firstMatch(found.url);
      return matchedPattern == null
        ? undefined
        : ([found.url, matchedPattern] satisfies [string, typeof matchedPattern]);
    })
    .filter((item) => item != null)
    .slice(0, 16);
  const words = host.boolean("plain")
    ? plainAddresses(request.body)
        .map((word) => {
          const matchedPattern2 = firstMatch(`https://${word}`);
          return matchedPattern2 == null
            ? undefined
            : ([word, matchedPattern2] satisfies [string, typeof matchedPattern2]);
        })
        .filter((item) => item != null)
        .slice(0, 16)
    : [];
  return answer(matched, words, host.boolean("tooltip"), host.string("list"), host.boolean("bold"));
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  let redraw = false;
  for (const [tag, nextAnswer] of answers.replies) {
    handleReply(tag, nextAnswer);
    redraw = true;
  }
  if (touched) {
    rebuild();
    redecorate();
    redraw = true;
  }
  if (redraw) {
    drawPage();
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.readAll();
    selectedScope = getStored(host, "scope") ?? new Scope();
    rebuild();
    ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
    ask("servers.list", {}, "servers");
    drawPage();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        ask(
          "rooms.list",
          {
            limit: 1000,
          },
          "rooms",
        );
      }
      pageInput(id, value);
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      menu(action, target);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
