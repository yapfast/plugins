import { register, type Answer, type Batch, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  append,
  as_array as asArray,
  as_bool as asBoolean,
  as_slice as asSlice,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  clone,
  collect,
  contains,
  dedup,
  discord_emoji_url as discordEmojiUrl,
  entry as kitEntry,
  enumerate,
  equal,
  error as failure,
  extend_from_slice as extendFromSlice,
  extended,
  failed,
  filter as filterValue,
  find as findItem,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  has as hasField,
  hydrate,
  insert as kitInsert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  items as kitItems,
  iter as sequence,
  json,
  json_to_string_pretty as jsonToStringPretty,
  len as lengthOf,
  map as mapValue,
  map_err as mapErr,
  ok as success,
  ok_or as okOr,
  otherwise,
  parse as parseInteger,
  position,
  reason as answerReason,
  remove,
  retain,
  sort_by_key as sortByKey,
  split_once as splitOnce,
  take,
  trim_end_matches as trimEndMatches,
  trim_matches as trimMatches,
  trim_start_matches as trimStartMatches,
  unique,
} from "../../kit/helpers";
import { base, scan, unicodeIn } from "./emoji";
import { Host, getStored, post, putStored } from "../../kit/host";
import { PickerOptions, Suggestion, suggestions } from "../../kit/picker";
import { migrate } from "../../kit/settings";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const COMMON = [
  "😂",
  "😭",
  "❤️",
  "👍",
  "👎",
  "🙏",
  "😊",
  "😍",
  "🥺",
  "😅",
  "🤣",
  "😎",
  "😢",
  "😡",
  "🔥",
  "✨",
  "💀",
  "👀",
  "🎉",
  "💯",
  "✅",
  "❌",
  "👋",
  "🤔",
  "😳",
  "🙄",
  "😴",
  "🥰",
  "😘",
  "💖",
  "🫡",
  "🤷",
];
export const SHOWN = 80;
export const OPTIONS = 64;
export const ALLOWED_MARK = " \u{b7} allowed";
export const PICTURES = 4000;

/** The suggestions the plugin offers for the custom emoji on the list: each as Discord writes it. Names Yapfast takes are 2 to 32 letters, digits, `_`, `-` or `+`; shorter ones are left out. */
export function suggested(list: Allowed[]) {
  const out: Suggestion[] = [];
  for (const item of list.filter((entry) => entry.id.length !== 0)) {
    const insert = `<${item.animated ? "a" : ""}:${item.name}:${item.id}>`;
    const suggestion = Suggestion.create(item.name, insert).withDetail(item.server_name);
    if (suggestion.usable() && !out.some((known) => known.insert === suggestion.insert)) {
      out.push(suggestion);
    }
  }
  return out;
}

/** An emoji as a menu or a reaction names it: `name:id`, `<:name:id>` or the character. */
export function reaction(key: string) {
  const text = key.trim();
  const first = scan(text)[0];
  const animated = text.startsWith("<a:");
  if (first?.variant === "Custom") {
    return Object.assign(Allowed.custom(first.id, first.name, "", ""), { animated });
  }
  const split = text.lastIndexOf(":");
  if (split >= 0) {
    const id = text.slice(split + 1);
    const name = text.slice(0, split).replace(/^(?:a:)+/, "");
    if (/^[0-9]+$/.test(id)) return Object.assign(Allowed.custom(id, name, "", ""), { animated });
  }
  if (first) return Allowed.unicode(first.data);
}
export function importEmojis(text: string) {
  const value = mapErr(json(text), (error: unknown) => `it isn't JSON: ${error}`);
  if (value == null) return failure("Missing emoji data");
  if (failed(value)) return value;
  const items = okOr(asArray(value?.emojis), "it has no `emojis` list");
  if (failed(items)) return items;
  const out: Allowed[] = [];
  for (const item of kitItems(items)) {
    const surrogates = asString(item?.surrogates) ?? asString(item?.text) ?? "";
    const id = asString(item?.id) ?? "";
    let entry;
    if (!isEmpty(surrogates)) {
      entry = Object.assign(Allowed.unicode(surrogates), {
        name: asString(item?.name) ?? "",
      });
    } else if (!isEmpty(id) && /^[0-9]*$/.test(id)) {
      entry = Object.assign(
        Allowed.custom(
          id,
          asString(item?.name) ?? "emoji",
          asString(item?.guildId) ?? asString(item?.server) ?? "",
          asString(item?.guildName) ?? "",
        ),
        {
          animated: item?.animated === true,
        },
      );
    } else {
      continue;
    }
    if (!out.some((known) => known.same(entry))) {
      out.push(entry);
    }
  }
  return out;
}
export function exportEmojis(list: Allowed[]) {
  const emojis = list.map((entry) => {
    if (isEmpty(entry.id))
      return {
        type: "emoji",
        id: "",
        name: entry.name,
        surrogates: entry.text,
      };
    return {
      type: "emoji",
      id: entry.id,
      name: entry.name,
      guildId: entry.server,
      guildName: entry.server_name,
      animated: entry.animated,
    };
  });
  return (
    jsonToStringPretty({
      emojis,
    }) ?? ""
  );
}

/** Servers named by their channels, for a Yapfast without `servers.list`. */
export function serversOfRooms(rooms: Json[]) {
  const servers: Named[] = [];
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const textValue = asString(room?.server);
    if (textValue == null) continue;
    if (textValue === "@me" || servers.some((entry) => equal(entry.id, textValue))) continue;
    const names = rooms
      .filter((other) => equal(getField(other, "server"), textValue))
      .map((other) => asString(getField(other, "name")))
      .filter((item) => item != null);
    let nextName;
    const more = names.length;
    if (more === 0) {
      nextName = `Server ${textValue}`;
    } else if (more === 1 || more === 2) {
      nextName = `Server · ${names.map((name) => `#${name}`).join(", ")}`;
    } else {
      nextName = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
    }
    servers.push(
      Object.assign(new Named(), {
        id: textValue,
        name: nextName,
      }),
    );
  }
  return servers;
}
export class Allowed {
  id = "";
  name = "";
  text = "";
  server = "";
  server_name = "";

  /** A custom emoji that moves, which Discord writes `<a:name:id>`. */
  animated = false;
  static custom(id: string, name: string, server: string, serverName: string) {
    return Object.assign(new Allowed(), {
      id,
      name,
      server,
      server_name: serverName,
    });
  }
  static unicode(text: string) {
    return Object.assign(new Allowed(), {
      text,
    });
  }
  same(other: Allowed) {
    if (this.id.length === 0 && other.id.length === 0) return base(this.text) === base(other.text);
    return this.id === other.id;
  }
}
export class Named {
  id = "";
  name = "";
}
const host = new Host();
let allowed: Allowed[] = [];
let currentServers: Named[] = [];
/** Each server's emoji as `(id, name)`, once read. */
const currentEmojis: Record<string, [string, string][]> = Object.create(null);
/** The ids of the custom emoji seen that move. */
const moving: string[] = [];
const currentChosen: Record<string, string> = Object.create(null);
/** What each picker's search holds. */
const currentFinding: Record<string, string> = Object.create(null);
let typed = "";
/** Pictures for the pickers, by id: servers' icons and emoji's own. */
const pictures: Record<string, string> = Object.create(null);
let pageOpen = false;
/** An imported file's body as it is read, piece by piece. */
let currentReading: [number, number[]] | undefined = undefined;
/** What the `:` suggestions do: with Server Emojis on, no server's emoji (Unicode's alone), and the allowed custom ones as the plugin's own. A refused call is quiet: the suggestions stay as Yapfast has them. */
function apply() {
  if (host.boolean("custom")) {
    PickerOptions.create().withSuggest("Unicode").send();
    suggestions(suggested(allowed)).done();
  } else {
    PickerOptions.create().send();
    suggestions([]).done();
  }
}
function toast(text: string) {
  if (!host.boolean("disable_toasts")) {
    uiLib.toast(text);
  }
}
function save() {
  const list = clone(allowed);
  putStored(host, "list", list);
  apply();
  if (pageOpen) {
    drawPage();
  }
}
function addMany(entries: Allowed[]) {
  let added = 0;
  for (const entry of entries) {
    if (!allowed.some((known) => known.same(entry))) {
      allowed.push(entry);
      added += 1;
    }
  }
  return added;
}
/** An older version's Show Toasts, turned off, becomes Disable Toasts on, once (the original's switch is the other way round). */
function migrateToasts() {
  migrate(host, "toasts", "disable_toasts", (old: Json) => mapValue(asBoolean(old), (show) => !show));
}
function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function getServerName(id: string) {
  return otherwise(
    mapValue(
      currentServers.find((server) => server.id === id),
      (server) => server.name,
    ),
    () => `Server ${id}`,
  );
}
function details(server: string, tag: string) {
  ask(
    "servers.details",
    {
      server,
    },
    `${tag}:${server}`,
  );
}
function handleReply(tag: string, answer: Answer) {
  if (tag === "servers" && answer === "unsupported") {
    ask(
      "rooms.list",
      {
        limit: 400,
      },
      "rooms",
    );
    return;
  }
  if (tag === "opened" || tag === "read") {
    importReply(tag, answer);
    return;
  }
  if (tag === "saved") {
    if (hasField(answer, "ok") && getField(answer.ok, "saved") === true) {
      toast("Successfully exported emojis");
    } else if (!hasField(answer, "ok"))
      if (hasField(answer, "denied") || hasField(answer, "error")) {
        const reason = answerReason(answer);
        uiLib.toast(`Couldn't export: ${reason}`);
      } else {
        uiLib.toast("Couldn't export: this Yapfast can't save files");
      }
    return;
  }
  let nextEntry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    nextEntry = value;
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    if (tag.startsWith("allow:")) {
      uiLib.toast(`Couldn't read that server's emoji: ${reason}`);
    }
    return;
  } else {
    return;
  }
  if (tag === "servers") {
    currentServers = (asArray(nextEntry) ?? [])
      .map((server) => {
        const id = asString(server?.id);
        if (id == null) return;
        return Object.assign(new Named(), {
          id,
          name: asString(server?.name) ?? "Server",
        });
      })
      .filter((item) => item != null);
    sortByKey(currentServers, (server) => server.name.toLowerCase());
    for (const server of asArray(nextEntry) ?? []) {
      keepPicture(asString(server?.id), asString(server?.icon));
    }
  } else if (tag === "rooms") {
    currentServers = serversOfRooms(mapValue(asArray(nextEntry), asSlice) ?? []);
  } else {
    const parts = splitOnce(tag, ":");
    if (parts == null) return;
    const [kind, server] = parts;
    const list = (asArray(getField(nextEntry, "emojis")) ?? [])
      .map((emoji) => {
        const id = asString(emoji?.id);
        if (id == null) return;
        return [id, asString(emoji?.name) ?? "emoji"] as [string, string];
      })
      .filter((item) => item != null);
    currentEmojis[server] = clone(list);
    for (const emoji of asArray(getField(nextEntry, "emojis")) ?? []) {
      const entry = [asString(emoji?.id), asBoolean(emoji?.animated)] as const;
      if (entry[0] != null && entry[1] != null && entry[1] === true) {
        const id = entry[0];
        kitInsert(moving, id);
      }
    }
    for (const emoji of asArray(getField(nextEntry, "emojis")) ?? []) {
      keepPicture(asString(emoji?.id), asString(emoji?.url));
    }
    const serverName = getServerName(server);
    if (kind === "allow") {
      const added = addMany(
        list.map((item) => {
          const [id, name] = item;
          return Object.assign(Allowed.custom(id, name, server, serverName), {
            animated: contains(moving, id),
          });
        }),
      );
      toast(`Added ${added} emojis to the list, ${list.length - added} already in the list`);
      save();
      return;
    }
    if (kind === "remove") {
      const before = allowed.length;
      const ids = unique(mapValue(sequence(list), (item) => item[0]));
      retain(allowed, (entry) => entry.server !== server && !ids.includes(entry.id));
      toast(`Removed ${before - allowed.length} emojis from the list`);
      save();
      return;
    }
  }
  if (pageOpen) {
    drawPage();
  }
}
function importReply(tag: string, answer: Answer) {
  let entry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    entry = value;
  } else if (answer === "unsupported") {
    uiLib.toast("Couldn't import: this Yapfast can't open files for plugins yet");
    currentReading = undefined;
    return;
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    uiLib.toast(`Couldn't import: ${reason}`);
    currentReading = undefined;
    return;
  } else if (hasField(answer, "pending")) return;
  if (tag === "opened") {
    if (getField(entry, "opened") !== true) return;
    const number = asUnsigned(getField(entry, "body"));
    if (number == null) return;
    currentReading = [number, []];
    readMore();
    return;
  }
  const pending = take(currentReading, (v) => (currentReading = undefined));
  if (pending == null) return;
  const [body, bytes] = pending;
  const piece = andThen(asString(getField(entry, "data_base64")), base64Decode) ?? "";
  extendFromSlice(bytes, piece);
  if (getField(entry, "eof") === true || isEmpty(piece)) {
    post("http.release", {
      body,
    });
    const imported = importEmojis(fromUtf8Lossy(bytes));
    if (!failed(imported)) {
      allowed = imported;
      toast("Successfully imported emojis");
      save();
    } else if (failed(imported)) {
      const why = imported.failure;
      uiLib.toast(`Failed to import emojis: ${why}`);
    }
    return;
  }
  currentReading = [body, bytes];
  readMore();
}
function readMore() {
  const reading = currentReading;
  if (reading == null) return;
  const [body, bytes] = reading;
  const payload = {
    body,
    offset: bytes.length,
    length: 512 * 1024,
  };
  ask("http.read", payload, "read");
}
function openPage() {
  pageOpen = true;
  ask("servers.list", {}, "servers");
  drawPage();
}
/** The servers the picker offers under its search, a drop-down's worth, and how many more match. */
function offeredServers() {
  const find = mapValue(currentFinding?.server, (find) => find.trim().toLowerCase()) ?? "";
  const matching = currentServers.filter((server) => !find || server.name.toLowerCase().includes(find));
  const more = Math.max(0, matching.length - OPTIONS);
  return [matching.slice(0, OPTIONS), more] as const;
}
/** A server's emoji under the emoji search, a drop-down's worth, and how many more match. */
function offeredEmojis(server: string) {
  const find = mapValue(currentFinding?.emoji, (find) => trimMatches(find.trim(), ":").toLowerCase()) ?? "";
  const matching = collect(
    clone(
      filterValue(sequence(getField(currentEmojis, server)), (item) => {
        const name = item[1];
        return isEmpty(find) || contains(name.toLowerCase(), find);
      }),
    ),
  );
  const more = Math.max(0, matching.length - OPTIONS);
  return [matching.slice(0, OPTIONS), more] as const;
}
/** A search field over a picker with more than a drop-down takes, or one already searched. */
function searchRows(key: string, more: number, what: string) {
  const finding = clone(getField(currentFinding, key)) ?? "";
  const rows = [];
  if (more > 0 || !isEmpty(finding)) {
    rows.push(uiLib.row([uiLib.input(`find.${key}`, `Search for ${what}`, finding)]));
  }
  if (more > 0) {
    rows.push(uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
  }
  return rows;
}
/** The server the custom picker shows, its emoji asked for once. */
function pickedServer() {
  const label = currentChosen?.server;
  const offeredServersResult = offeredServers();
  const servers = offeredServersResult[0];
  const server = servers.find((server) => server.name === label) ?? servers[0];
  if (server == null) return;
  if (!Object.hasOwn(currentEmojis, server.id)) {
    kitInsert(currentEmojis, clone(server.id), []);
    details(server.id, "emojis");
  }
  return server;
}
/** Keeps an `https://` picture for `id`, at most `PICTURES` of them. */
function keepPicture(id: string | undefined, picture: string | undefined) {
  const entry = [id, picture] as const;
  if (!(entry[0] != null && entry[1] != null)) return;
  const [nextId, nextPicture] = entry;
  if (
    nextPicture.startsWith("https://") &&
    (Object.keys(pictures).length < PICTURES || Object.hasOwn(pictures, nextId))
  ) {
    pictures[nextId] = nextPicture;
  }
}
function getPicture(id: string) {
  return clone(getField(pictures, id)) ?? "";
}
/** A group's header as the original's: its name, and a small Remove all at the end. */
function groupHead(name: string, id: string) {
  return uiLib.row([uiLib.heading(name), uiLib.at_end(uiLib.small(uiLib.secondary(id, "Remove all")))]);
}
/** One whitelisted emoji as the original's item: its picture (a custom one's) and name, and Remove at the row's end. */
function emojiItem(index: number, entry: Allowed) {
  const [picture, name] = (() => {
    if (entry.id.length === 0) return ["", entry.text];
    const known = getPicture(entry.id);
    const nextPicture = isEmpty(known) ? `${discordEmojiUrl(entry.id, false)}?size=64` : known;
    return [nextPicture, entry.name];
  })();
  return uiLib.list_row(picture, name, "", false, [uiLib.ghost(`rm.${index}`, "Remove")]);
}
function drawPage() {
  let rows = [uiLib.row([uiLib.settings_form(["unicode", "custom", "disable_toasts"])])];
  let shown = 0;
  const defaults = Array.from(allowed.entries()).filter((item) => {
    const entry = item[1];
    return entry.server.length === 0;
  });
  const groups = Object.create(null);
  for (const [index, entry] of Array.from(allowed.entries()).filter((nextItem) => {
    const entry = nextItem[1];
    return entry.server.length !== 0;
  })) {
    append(kitEntry(groups, entry.server).orDefault(), [index, entry]);
  }
  const sections = [];
  if (defaults.length !== 0) {
    sections.push(["Default emojis", "rmgroup.default", defaults]);
  }
  for (const item of kitItems(enumerate(sequence(groups)))) {
    const group = item[0];
    const server = item[1][0];
    const entries = item[1][1];
    const name = otherwise(
      mapValue(
        findItem(sequence(entries), (nextItem) => {
          const entry = nextItem[1];
          return !isEmpty(entry.server_name);
        }),
        (nextItem) => {
          const entry = nextItem[1];
          return clone(entry.server_name);
        },
      ),
      () => getServerName(server),
    );
    sections.push([`${name} emojis`, `rmgroup.${group}`, entries]);
  }
  for (const item of sections) {
    const name = item[0];
    const removeAll = item[1];
    const entries = item[2];
    const room = Math.max(0, SHOWN - shown);
    const cells = collect(
      mapValue(sequence(entries).take(room), (nextItem) => {
        const [index, entry] = nextItem;
        return emojiItem(index, entry);
      }),
    );
    shown += cells.length;
    rows.push(groupHead(name, removeAll));
    rows = extended(
      rows,
      mapValue(sequence(cells), (cell) => uiLib.row([cell])),
    );
    if (lengthOf(entries) > room) {
      rows.push(uiLib.row([uiLib.muted(`${lengthOf(entries) - room} more`)]));
    }
  }
  if (allowed.length === 0) {
    rows.push(
      uiLib.row([
        uiLib.empty_state(
          "image",
          "No emojis in the whitelist",
          "Add them below, or from a reaction's or a server's menu.",
        ),
      ]),
    );
  }
  rows.push(
    uiLib.end_buttons([
      uiLib.secondary("export", "Export emojis"),
      uiLib.secondary("import", "Import emojis"),
      uiLib.secondary("reset", "Reset emojis"),
    ]),
  );
  const custom: Row[] = [];
  const [servers, moreServers] = offeredServers();
  custom.push(...searchRows("server", moreServers, "a server"));
  const pickedServerResult = pickedServer();
  if (pickedServerResult == null && currentServers.length === 0) {
    custom.push(
      uiLib.row([
        uiLib.muted(
          "Your servers load here. You can also right-click a server for Add all guild emojis, or a reaction to add or remove it.",
        ),
      ]),
    );
  } else if (pickedServerResult == null) {
    custom.push(uiLib.row([uiLib.muted("No server matches the search.")]));
  } else {
    const options = servers.map((nextServer) => [clone(nextServer.name), getPicture(nextServer.id)]);
    custom.push(
      uiLib.row([
        uiLib.setting(
          "Server",
          "",
          uiLib.picker_with_icons("pick.server", "", options, pickedServerResult.name),
        ),
      ]),
    );
    const [emojis, moreEmoji] = offeredEmojis(pickedServerResult.id);
    custom.push(...searchRows("emoji", moreEmoji, "an emoji"));
    if (emojis.length === 0) {
      const searched = matchesValue(currentFinding?.emoji, (find) => !(find.trim().length === 0));
      custom.push(
        uiLib.row([
          uiLib.muted(
            searched
              ? "No emoji matches the search."
              : "No custom emoji in this server, or they are still loading.",
          ),
        ]),
      );
    } else {
      const nextOptions = emojis.map((item) => {
        const [id, name] = item;
        const mark = allowed.some((entry) => entry.id === id) ? ALLOWED_MARK : "";
        return [`:${name}:${mark}`, getPicture(id)];
      });
      const chosen = otherwise(
        filterValue(currentChosen?.emoji, (label) =>
          nextOptions.some((item) => {
            const name = item[0];
            return name === label;
          }),
        ),
        () => clone(nextOptions[0][0]),
      );
      custom.push(
        uiLib.row([
          uiLib.setting_with("Emoji", "", [
            uiLib.picker_with_icons("pick.emoji", "", nextOptions, chosen),
            uiLib.small(uiLib.secondary("add.emoji", "Add")),
          ]),
        ]),
      );
    }
    custom.push(
      uiLib.row([
        uiLib.setting_with("All guild emojis", "", [
          uiLib.small(uiLib.secondary("remove.server", "Remove all")),
          uiLib.small(uiLib.secondary("add.server", "Add all")),
        ]),
      ]),
    );
  }
  rows.push(...uiLib.group("Add custom emojis", custom));
  const picks = Array.from(COMMON.entries())
    .filter((item) => {
      const text = item[1];
      return !allowed.some((entry) => entry.id.length === 0 && base(entry.text) === base(text));
    })
    .map((item) => {
      const [index, text] = item;
      return uiLib.tip(uiLib.small(uiLib.ghost(`common.${index}`, text)), "Add to Whitelist");
    });
  const unicodeRows = [];
  if (picks.length !== 0) {
    unicodeRows.push(uiLib.row([uiLib.grid(8, picks)]));
  }
  unicodeRows.push(
    uiLib.row([
      uiLib.input("typed", "Type or paste emoji", typed),
      uiLib.small(uiLib.secondary("add.typed", "Add these")),
    ]),
  );
  rows.push(...uiLib.group("Add Unicode emojis", unicodeRows));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
/** The original's "Are you sure?" alert before Import and Reset. */
function confirm(body: string, yes: [string, string]) {
  uiLib.dialog(
    uiLib.tree([
      uiLib.row([uiLib.title("Are you sure?")]),
      uiLib.row([uiLib.text(body)]),
      uiLib.dialog_buttons(["confirm.cancel", "Cancel"], yes, "danger"),
    ]),
  );
}
function pageInput(id: string, value: string) {
  if (id === "#opened") return openPage();
  if (id === "find.server" || id === "find.emoji") {
    currentFinding[trimStartMatches(id, "find.")] = value;
  } else if (id === "pick.server") {
    currentChosen["server"] = value;
    delete currentChosen["emoji"];
  } else if (id === "pick.emoji") {
    currentChosen["emoji"] = value;
    return;
  } else if (id === "typed") {
    typed = value;
    return;
  } else if (id === "add.emoji") {
    const pickedServerResult = pickedServer();
    if (pickedServerResult == null) return;
    const offeredEmojisResult = offeredEmojis(pickedServerResult.id);
    const emojis = offeredEmojisResult[0];
    const chosen = mapValue(currentChosen?.emoji, (label) =>
      trimMatches(trimEndMatches(label, ALLOWED_MARK), ":"),
    );
    const found = otherwise(
      andThen(chosen, (name) =>
        clone(
          emojis.find((item) => {
            const n = item[1];
            return equal(n, name);
          }),
        ),
      ),
      () => clone(emojis[0]),
    );
    if (found == null) return;
    const [emoji, name] = found;
    if (
      addMany([
        Object.assign(Allowed.custom(emoji, name, pickedServerResult.id, pickedServerResult.name), {
          animated: contains(moving, emoji),
        }),
      ]) > 0
    ) {
      toast(`Added \":${name}:\" to the list`);
    } else {
      toast(`\":${name}:\" is already in the list`);
    }
    return save();
  } else if (id === "add.server" || id === "remove.server") {
    const pickedServerResult = pickedServer();
    if (pickedServerResult == null) return;
    const kind = id === "add.server" ? "allow" : "remove";
    return details(pickedServerResult.id, kind);
  } else if (id === "add.typed") {
    const found = unicodeIn(typed);
    if (found.length === 0) {
      uiLib.toast("Couldn't allow them: there's no emoji in what you typed");
      return;
    }
    const added = addMany(found.map((text) => Allowed.unicode(text)));
    toast(`Added ${added} emojis to the list, ${found.length - added} already in the list`);
    typed = "";
    return save();
  } else if (id === "export") {
    const text = exportEmojis(allowed);
    const answer = host.ask(
      "files.save",
      {
        name: "whitelisted-emojis.json",
        text,
      },
      "saved",
    );
    if (answer != null) {
      handleReply("saved", answer);
    }
    return;
  } else if (id === "import") {
    return confirm("This will overwrite your current whitelist.", ["import.yes", "Import"]);
  } else if (id === "reset") {
    return confirm("This will remove all emojis from your whitelist.", ["reset.yes", "Reset"]);
  } else if (id === "confirm.cancel") {
    return uiLib.clear_slot("dialog");
  } else if (id === "import.yes") {
    uiLib.clear_slot("dialog");
    ask(
      "files.open",
      {
        title: "Import Emojis",
        extensions: ["json"],
      },
      "opened",
    );
    return;
  } else if (id === "reset.yes") {
    uiLib.clear_slot("dialog");
    allowed = [];
    toast("Reset emojis");
    return save();
  } else {
    const index = andThen(id.startsWith("rm.") ? id.slice("rm.".length) : undefined, (n) =>
      success(parseInteger(n)),
    );
    if (index != null) {
      if (index < allowed.length) {
        const gone = remove(allowed, index);
        toast(`Removed \"${isEmpty(gone.id) ? gone.text : `:${gone.name}:`}\" from the list`);
      }
      return save();
    }
    const group = id.startsWith("rmgroup.") ? id.slice("rmgroup.".length) : undefined;
    if (group != null) {
      const before = allowed.length;
      if (group === "default") {
        retain(allowed, (entry) => entry.server.length !== 0);
      } else {
        const nextGroup = parseInteger(group);
        if (nextGroup != null) {
          const servers = allowed.filter((entry) => entry.server.length !== 0).map((entry) => entry.server);
          servers.sort();
          dedup(servers);
          {
            const server = clone(servers[nextGroup]);
            if (server != null) {
              retain(allowed, (entry) => entry.server !== server);
            }
          }
        }
      }
      toast(`Removed ${before - allowed.length} emojis from the list`);
      return save();
    }
    const common = andThen(id.startsWith("common.") ? id.slice("common.".length) : undefined, (n) =>
      success(parseInteger(n)),
    );
    if (common != null) {
      const field = getField(COMMON, common);
      if (field == null) return;
      const entry = Allowed.unicode(field);
      const at = position(sequence(allowed), (known) => known.same(entry));
      if (at != null) {
        remove(allowed, at);
      } else {
        allowed.push(entry);
      }
      return save();
    }
    return;
  }
  drawPage();
}
function menu(action: string, target: string) {
  if (action === "emoji") {
    const reactionResult = reaction(target);
    if (reactionResult == null) {
      uiLib.toast("Couldn't read that emoji");
      return;
    }
    reactionResult.animated ||= contains(moving, reactionResult.id);
    const label = isEmpty(reactionResult.id) ? clone(reactionResult.text) : `:${reactionResult.name}:`;
    const at = position(sequence(allowed), (known) => known.same(reactionResult));
    if (at != null) {
      remove(allowed, at);
      toast(`Removed \"${label}\" from the list`);
    } else {
      allowed.push(reactionResult);
      toast(`Added \"${label}\" to the list`);
    }
    save();
  } else if (action === "allow-server") {
    const server = discord_id(target) ?? target;
    details(server, "allow");
  } else if (action === "remove-server") {
    const server = discord_id(target) ?? target;
    details(server, "remove");
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    apply();
    if (pageOpen) {
      drawPage();
    }
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
register({
  activate() {
    host.load(manifest);
    host.read_all();
    allowed = (getStored(host, "list") ?? []).map((item: Json) => hydrate(new Allowed(), item));
    migrateToasts();
    apply();
    ask("servers.list", {}, "servers");
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      menu(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      pageInput(id, value);
    } else if (
      input.kind === "widget" &&
      (() => {
        const slot = input.slot;
        const id = input.id;
        return slot === "dialog" && (id === "confirm.cancel" || id === "import.yes" || id === "reset.yes");
      })()
    ) {
      const id = input.id;
      const value = input.value;
      pageInput(id, value);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
