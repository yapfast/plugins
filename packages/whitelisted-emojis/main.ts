import { register, type Answer, type Batch, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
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
  for (const item of h.items(h.filter(h.iter(list), (entry) => entry.id.length !== 0))) {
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
  const nextKey = key.trim();
  const nextResult = h.iter(scan(nextKey)).next();
  if (nextResult != null && nextResult?.variant === "Custom") {
    const id = nextResult.id;
    const name = nextResult.name;
    const animated = nextKey.startsWith("<a:");
    return Object.assign(Allowed.custom(id, name, "", ""), {
      animated,
    });
  }
  const rsplitOnceResult = h.rsplit_once(h.trim_start_matches(nextKey, "a:"), ":");
  if (rsplitOnceResult != null) {
    const [name, id] = rsplitOnceResult;
    if (!h.is_empty(id) && /^[0-9]*$/.test(id))
      return Object.assign(Allowed.custom(id, name, "", ""), {
        animated: nextKey.startsWith("a:"),
      });
  }
  return h.map(h.iter(unicodeIn(nextKey)).next(), (text) => Allowed.unicode(text));
}

export function import_(text: string) {
  try {
    const value = h.requireValue(h.map_err(h.json(text), (error: unknown) => `it isn't JSON: ${error}`));
    const items = h.requireValue(h.ok_or(h.as_array(value?.emojis), "it has no `emojis` list"));
    const out: Allowed[] = [];
    for (const item of h.items(items)) {
      const surrogates = h.as_str(item?.surrogates) ?? h.as_str(item?.text) ?? "";
      const id = h.as_str(item?.id) ?? "";
      let entry;
      if (!h.is_empty(surrogates)) {
        entry = Object.assign(Allowed.unicode(surrogates), {
          name: h.as_str(item?.name) ?? "",
        });
      } else if (!h.is_empty(id) && /^[0-9]*$/.test(id)) {
        entry = Object.assign(
          Allowed.custom(
            id,
            h.as_str(item?.name) ?? "emoji",
            h.as_str(item?.guildId) ?? h.as_str(item?.server) ?? "",
            h.as_str(item?.guildName) ?? "",
          ),
          {
            animated: h.as_bool(item?.animated) ?? false,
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
  } catch (error) {
    return h.propagate(error);
  }
}

export function export_(list: any) {
  const emojis = h.collect(
    h.map(h.iter(list), (entry) => {
      if (h.is_empty(entry.id))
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
    }),
  );
  return (
    h.json_to_string_pretty({
      emojis,
    }) ?? ""
  );
}

/** Servers named by their channels, for a Yapfast without `servers.list`. */
export function serversOfRooms(rooms: Json[]) {
  let servers = [];
  for (const room of h.items(rooms)) {
    const asStrResult = h.as_str(room?.server);
    if (asStrResult == null) continue;
    const server = asStrResult;
    if (server === "@me" || h.any(h.iter(servers), (entry) => h.equal(entry.id, server))) continue;
    const names = h.collect(
      h.filter_map(
        h.filter(h.iter(rooms), (other) => h.equal(h.get(other, "server"), server)),
        (other) => h.as_str(h.get(other, "name")),
      ),
    );
    let nextName;
    const more = names.length;
    if (more === 0) {
      nextName = `Server ${server}`;
    } else if (more === 1 || more === 2) {
      nextName = `Server · ${names.map((name) => `#${name}`).join(", ")}`;
    } else {
      nextName = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
    }
    servers = h.append(
      servers,
      Object.assign(new Named(), {
        id: server,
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

export class Whitelist {
  host = new Host();
  list: Allowed[] = [];
  servers: Named[] = [];

  /** Each server's emoji as `(id, name)`, once read. */
  emojis: Record<string, [string, string][]> = Object.create(null);

  /** The ids of the custom emoji seen that move. */
  moving: string[] = [];
  chosen: Record<string, string> = Object.create(null);

  /** What each picker's search holds. */
  finding: Record<string, string> = Object.create(null);
  typed = "";

  /** Pictures for the pickers, by id: servers' icons and emoji's own. */
  pictures: Record<string, string> = Object.create(null);
  page_open = false;

  /** An imported file's body as it is read, piece by piece. */
  reading: [number, number[]] | undefined = undefined;

  /** What the `:` suggestions do: with Server Emojis on, no server's emoji (Unicode's alone), and the allowed custom ones as the plugin's own. A refused call is quiet: the suggestions stay as Yapfast has them. */
  apply() {
    if (this.host.boolean("custom")) {
      PickerOptions.create().withSuggest("Unicode").send();
      suggestions(suggested(this.list)).done();
    } else {
      PickerOptions.create().send();
      suggestions([]).done();
    }
  }

  toast(text: string) {
    if (!this.host.boolean("disable_toasts")) {
      uiLib.toast(text);
    }
  }

  save() {
    const list = h.clone(this.list);
    putStored(this.host, "list", list);
    this.apply();
    if (this.page_open) {
      this.drawPage();
    }
  }

  addMany(entries: Allowed[]) {
    let added = 0;
    for (const entry of h.items(entries)) {
      if (!this.list.some((known) => known.same(entry))) {
        this.list = h.append(this.list, entry);
        added += 1;
      }
    }
    return added;
  }

  /** An older version's Show Toasts, turned off, becomes Disable Toasts on, once (the original's switch is the other way round). */
  migrateToasts() {
    migrate(this.host, "toasts", "disable_toasts", (old: Json) => h.map(h.as_bool(old), (show) => !show));
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  serverName(id: string) {
    return h.otherwise(
      h.map(
        this.servers.find((server) => server.id === id),
        (server) => h.clone(server.name),
      ),
      () => `Server ${id}`,
    );
  }

  details(server: string, tag: string) {
    this.ask(
      "servers.details",
      {
        server,
      },
      `${tag}:${server}`,
    );
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "servers" && answer === "unsupported") {
        this.ask(
          "rooms.list",
          {
            limit: 400,
          },
          "rooms",
        );
        return;
      }
      if (tag === "opened" || tag === "read") {
        this.importReply(tag, answer);
        return;
      }
      if (tag === "saved") {
        if (h.has(answer, "ok") && h.get(answer.ok, "saved") === true) {
          this.toast("Successfully exported emojis");
        } else if (!h.has(answer, "ok"))
          if (h.has(answer, "denied") || h.has(answer, "error")) {
            const reason = h.reason(answer);
            uiLib.toast(`Couldn't export: ${reason}`);
          } else {
            uiLib.toast("Couldn't export: this Yapfast can't save files");
          }
        return;
      }
      let nextEntry;
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        nextEntry = value;
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        if (tag.startsWith("allow:")) {
          uiLib.toast(`Couldn't read that server's emoji: ${reason}`);
        }
        return;
      } else {
        return;
      }
      if (tag === "servers") {
        this.servers = h.collect(
          h.filter_map(h.iter(h.as_array(nextEntry)), (server) => {
            try {
              return Object.assign(new Named(), {
                id: h.requireValue(h.as_str(server?.id)),
                name: h.as_str(server?.name) ?? "Server",
              });
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        h.sort_by_key(this.servers, (server) => server.name.toLowerCase());
        for (const item of h.items(h.iter(h.as_array(nextEntry)))) {
          const server = item;
          this.keepPicture(h.as_str(server?.id), h.as_str(server?.icon));
        }
      } else if (tag === "rooms") {
        this.servers = serversOfRooms(h.map(h.as_array(nextEntry), h.as_slice) ?? []);
      } else {
        const splitOnceResult = h.split_once(tag, ":");
        if (splitOnceResult == null) return;
        const [kind, server] = splitOnceResult;
        const list = h.collect(
          h.filter_map(h.iter(h.as_array(h.get(nextEntry, "emojis"))), (emoji) => {
            try {
              return [h.requireValue(h.as_str(emoji?.id)), h.as_str(emoji?.name) ?? "emoji"];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        h.insert(this.emojis, server, h.clone(list));
        for (const item of h.items(h.iter(h.as_array(h.get(nextEntry, "emojis"))))) {
          const emoji = item;
          const entry = [h.as_str(emoji?.id), h.as_bool(emoji?.animated)] as const;
          if (entry[0] != null && entry[1] != null && entry[1] === true) {
            const id = entry[0];
            h.insert(this.moving, id);
          }
        }
        for (const item of h.items(h.iter(h.as_array(h.get(nextEntry, "emojis"))))) {
          const emoji = item;
          this.keepPicture(h.as_str(emoji?.id), h.as_str(emoji?.url));
        }
        const serverName = this.serverName(server);
        if (kind === "allow") {
          const added = this.addMany(
            list.map((item) => {
              const [id, name] = item;
              return Object.assign(Allowed.custom(id, name, server, serverName), {
                animated: h.contains(this.moving, id),
              });
            }),
          );
          this.toast(`Added ${added} emojis to the list, ${list.length - added} already in the list`);
          this.save();
          return;
        } else if (kind === "remove") {
          const before = this.list.length;
          const ids = h.unique(h.map(h.iter(list), (item) => item[0]));
          h.retain(this.list, (entry) => entry.server !== server && !h.contains(ids, entry.id));
          this.toast(`Removed ${before - this.list.length} emojis from the list`);
          this.save();
          return;
        }
      }
      if (this.page_open) {
        this.drawPage();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  importReply(tag: string, answer: Answer) {
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else if (answer === "unsupported") {
      uiLib.toast("Couldn't import: this Yapfast can't open files for plugins yet");
      this.reading = undefined;
      return;
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      uiLib.toast(`Couldn't import: ${reason}`);
      this.reading = undefined;
      return;
    } else if (h.has(answer, "pending")) return;
    if (tag === "opened") {
      if (h.get(entry, "opened") !== true) return;
      const asU64Result = h.as_u64(h.get(entry, "body"));
      if (asU64Result == null) return;
      const body = asU64Result;
      this.reading = [body, []];
      this.readMore();
      return;
    }
    const takeResult = h.take(this.reading, (v) => (this.reading = undefined));
    if (takeResult == null) return;
    const [body, bytes] = takeResult;
    const piece = h.and_then(h.as_str(h.get(entry, "data_base64")), h.base64_decode) ?? "";
    h.extend_from_slice(bytes, piece);
    if (h.get(entry, "eof") === true || h.is_empty(piece)) {
      post("http.release", {
        body,
      });
      const import_Result = import_(h.from_utf8_lossy(bytes));
      if (!h.failed(import_Result)) {
        const list = import_Result;
        this.list = list;
        this.toast("Successfully imported emojis");
        this.save();
      } else if (h.failed(import_Result)) {
        const why = import_Result.failure;
        uiLib.toast(`Failed to import emojis: ${why}`);
      }
      return;
    }
    this.reading = [body, bytes];
    this.readMore();
  }

  readMore() {
    const reading = this.reading;
    if (reading == null) return;
    const [body, bytes] = reading;
    const payload = {
      body,
      offset: bytes.length,
      length: 512 * 1024,
    };
    this.ask("http.read", payload, "read");
  }

  openPage() {
    this.page_open = true;
    this.ask("servers.list", {}, "servers");
    this.drawPage();
  }

  /** The servers the picker offers under its search, a drop-down's worth, and how many more match. */
  offeredServers() {
    const find = h.map(h.get(this.finding, "server"), (find) => find.trim().toLowerCase()) ?? "";
    const matching = h.collect(
      h.clone(
        h.filter(
          h.iter(this.servers),
          (server) => h.is_empty(find) || h.contains(server.name.toLowerCase(), find),
        ),
      ),
    );
    const more = h.saturating_sub(matching.length, OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more] as const;
  }

  /** A server's emoji under the emoji search, a drop-down's worth, and how many more match. */
  offeredEmojis(server: string) {
    const find =
      h.map(h.get(this.finding, "emoji"), (find) => h.trim_matches(find.trim(), ":").toLowerCase()) ?? "";
    const matching = h.collect(
      h.clone(
        h.filter(h.iter(h.get(this.emojis, server)), (item) => {
          const name = item[1];
          return h.is_empty(find) || h.contains(name.toLowerCase(), find);
        }),
      ),
    );
    const more = h.saturating_sub(matching.length, OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more] as const;
  }

  /** A search field over a picker with more than a drop-down takes, or one already searched. */
  searchRows(key: string, more: number, what: string) {
    const finding = h.clone(h.get(this.finding, key)) ?? "";
    let rows = [];
    if (more > 0 || !h.is_empty(finding)) {
      rows.push(uiLib.row([uiLib.input(`find.${key}`, `Search for ${what}`, finding)]));
    }
    if (more > 0) {
      rows.push(uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
    }
    return rows;
  }

  /** The server the custom picker shows, its emoji asked for once. */
  pickedServer() {
    try {
      const label = h.clone(h.get(this.chosen, "server"));
      const offeredServersResult = this.offeredServers();
      const servers = offeredServersResult[0];
      const server = h.requireValue(
        h.otherwise(
          h.and_then(label, (nextLabel) =>
            h.clone(servers.find((server) => h.equal(server.name, nextLabel))),
          ),
          () => h.clone(h.first(servers)),
        ),
      );
      if (!h.contains_key(this.emojis, server.id)) {
        h.insert(this.emojis, h.clone(server.id), []);
        this.details(server.id, "emojis");
      }
      return server;
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Keeps an `https://` picture for `id`, at most `PICTURES` of them. */
  keepPicture(id: string | undefined, picture: string | undefined) {
    const entry = [id, picture] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const [nextId, nextPicture] = entry;
    if (
      nextPicture.startsWith("https://") &&
      (h.len(this.pictures) < PICTURES || h.contains_key(this.pictures, nextId))
    ) {
      h.insert(this.pictures, nextId, nextPicture);
    }
  }

  picture(id: string) {
    return h.clone(h.get(this.pictures, id)) ?? "";
  }

  /** A group's header as the original's: its name, and a small Remove all at the end. */
  static group_head(name: string, id: string) {
    return uiLib.row([uiLib.heading(name), uiLib.at_end(uiLib.small(uiLib.secondary(id, "Remove all")))]);
  }

  /** One whitelisted emoji as the original's item: its picture (a custom one's) and name, and Remove at the row's end. */
  emojiItem(index: number, entry: Allowed) {
    const result = (() => {
      if (entry.id.length === 0) return ["", entry.text];
      const known = this.picture(entry.id);
      const nextPicture = h.is_empty(known) ? `${h.discord_emoji_url(entry.id, false)}?size=64` : known;
      return [nextPicture, entry.name];
    })();
    const [picture, name] = result;
    return uiLib.list_row(picture, name, "", false, [uiLib.ghost(`rm.${index}`, "Remove")]);
  }

  drawPage() {
    let rows = [uiLib.row([uiLib.settings_form(["unicode", "custom", "disable_toasts"])])];
    let shown = 0;
    const defaults = h.collect(
      h.filter(h.enumerate(h.iter(this.list)), (item) => {
        const entry = item[1];
        return h.is_empty(entry.server);
      }),
    );
    const groups = Object.create(null);
    for (const item of h.items(
      h.filter(h.enumerate(h.iter(this.list)), (nextItem) => {
        const entry = nextItem[1];
        return !h.is_empty(entry.server);
      }),
    )) {
      const [index, entry] = item;
      h.append(h.entry(groups, h.clone(entry.server)).orDefault(), [index, entry]);
    }
    let sections = [];
    if (defaults.length !== 0) {
      sections.push(["Default emojis", "rmgroup.default", defaults]);
    }
    for (const item of h.items(h.enumerate(h.iter(groups)))) {
      const group = item[0];
      const server = item[1][0];
      const entries = item[1][1];
      const name = h.otherwise(
        h.map(
          h.find(h.iter(entries), (nextItem) => {
            const entry = nextItem[1];
            return !h.is_empty(entry.server_name);
          }),
          (nextItem) => {
            const entry = nextItem[1];
            return h.clone(entry.server_name);
          },
        ),
        () => this.serverName(server),
      );
      sections.push([`${name} emojis`, `rmgroup.${group}`, entries]);
    }
    for (const item of h.items(sections)) {
      const name = item[0];
      const removeAll = item[1];
      const entries = item[2];
      const room = h.saturating_sub(SHOWN, shown);
      const cells = h.collect(
        h.map(h.iter(entries).take(room), (nextItem) => {
          const [index, entry] = nextItem;
          return this.emojiItem(index, entry);
        }),
      );
      shown += cells.length;
      rows.push(Whitelist.group_head(name, removeAll));
      rows = h.extended(
        rows,
        h.map(h.iter(cells), (cell) => uiLib.row([cell])),
      );
      if (h.len(entries) > room) {
        rows.push(uiLib.row([uiLib.muted(`${h.len(entries) - room} more`)]));
      }
    }
    if (this.list.length === 0) {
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
    let custom: Row[] = [];
    const offeredServersResult = this.offeredServers();
    const [servers, moreServers] = offeredServersResult;
    custom = h.extended(custom, this.searchRows("server", moreServers, "a server"));
    const pickedServerResult = this.pickedServer();
    if (pickedServerResult == null && this.servers.length === 0) {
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
      const server = pickedServerResult;
      const options = servers.map((nextServer) => [h.clone(nextServer.name), this.picture(nextServer.id)]);
      custom.push(
        uiLib.row([
          uiLib.setting("Server", "", uiLib.picker_with_icons("pick.server", "", options, server.name)),
        ]),
      );
      const offeredEmojisResult = this.offeredEmojis(server.id);
      const [emojis, moreEmoji] = offeredEmojisResult;
      custom = h.extended(custom, this.searchRows("emoji", moreEmoji, "an emoji"));
      if (emojis.length === 0) {
        const searched = h.is_some_and(h.get(this.finding, "emoji"), (find) => !h.is_empty(find.trim()));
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
          const mark = this.list.some((entry) => entry.id === id) ? ALLOWED_MARK : "";
          return [`:${name}:${mark}`, this.picture(id)];
        });
        const chosen = h.otherwise(
          h.clone(
            h.filter(h.get(this.chosen, "emoji"), (label) =>
              nextOptions.some((item) => {
                const name = item[0];
                return h.equal(name, label);
              }),
            ),
          ),
          () => h.clone(nextOptions[0][0]),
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
    rows = h.extended(rows, uiLib.group("Add custom emojis", custom));
    const picks = h.collect(
      h.map(
        h.filter(h.enumerate(h.iter(COMMON)), (item) => {
          const text = item[1];
          return !this.list.some((entry) => entry.id.length === 0 && base(entry.text) === base(text));
        }),
        (item) => {
          const [index, text] = item;
          return uiLib.tip(uiLib.small(uiLib.ghost(`common.${index}`, text)), "Add to Whitelist");
        },
      ),
    );
    let unicodeRows = [];
    if (picks.length !== 0) {
      unicodeRows.push(uiLib.row([uiLib.grid(8, picks)]));
    }
    unicodeRows.push(
      uiLib.row([
        uiLib.input("typed", "Type or paste emoji", this.typed),
        uiLib.small(uiLib.secondary("add.typed", "Add these")),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Add Unicode emojis", unicodeRows));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** The original's "Are you sure?" alert before Import and Reset. */
  confirm(body: string, yes: [string, string]) {
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Are you sure?")]),
        uiLib.row([uiLib.text(body)]),
        uiLib.dialog_buttons(["confirm.cancel", "Cancel"], yes, "danger"),
      ]),
    );
  }

  pageInput(id: string, value: string) {
    if (id === "#opened") return this.openPage();
    if (id === "find.server" || id === "find.emoji") {
      h.insert(this.finding, h.trim_start_matches(id, "find."), value);
    } else if (id === "pick.server") {
      h.insert(this.chosen, "server", value);
      h.remove(this.chosen, "emoji");
    } else if (id === "pick.emoji") {
      h.insert(this.chosen, "emoji", value);
      return;
    } else if (id === "typed") {
      this.typed = value;
      return;
    } else if (id === "add.emoji") {
      const pickedServerResult = this.pickedServer();
      if (pickedServerResult == null) return;
      const server = pickedServerResult;
      const offeredEmojisResult = this.offeredEmojis(server.id);
      const emojis = offeredEmojisResult[0];
      const chosen = h.map(h.get(this.chosen, "emoji"), (label) =>
        h.trim_matches(h.trim_end_matches(label, ALLOWED_MARK), ":"),
      );
      const found = h.otherwise(
        h.and_then(chosen, (name) =>
          h.clone(
            emojis.find((item) => {
              const n = item[1];
              return h.equal(n, name);
            }),
          ),
        ),
        () => h.clone(h.first(emojis)),
      );
      if (found == null) return;
      const [emoji, name] = found;
      if (
        this.addMany([
          Object.assign(Allowed.custom(emoji, name, server.id, server.name), {
            animated: h.contains(this.moving, emoji),
          }),
        ]) > 0
      ) {
        this.toast(`Added \":${name}:\" to the list`);
      } else {
        this.toast(`\":${name}:\" is already in the list`);
      }
      return this.save();
    } else if (id === "add.server" || id === "remove.server") {
      const pickedServerResult = this.pickedServer();
      if (pickedServerResult == null) return;
      const server = pickedServerResult;
      const kind = id === "add.server" ? "allow" : "remove";
      return this.details(server.id, kind);
    } else if (id === "add.typed") {
      const found = unicodeIn(this.typed);
      if (found.length === 0) {
        uiLib.toast("Couldn't allow them: there's no emoji in what you typed");
        return;
      }
      const added = this.addMany(found.map((text) => Allowed.unicode(text)));
      this.toast(`Added ${added} emojis to the list, ${found.length - added} already in the list`);
      this.typed = h.clear(this.typed);
      return this.save();
    } else if (id === "export") {
      const text = export_(this.list);
      const answer = this.host.ask(
        "files.save",
        {
          name: "whitelisted-emojis.json",
          text,
        },
        "saved",
      );
      if (answer != null) {
        this.handleReply("saved", answer);
      }
      return;
    } else if (id === "import") {
      return this.confirm("This will overwrite your current whitelist.", ["import.yes", "Import"]);
    } else if (id === "reset") {
      return this.confirm("This will remove all emojis from your whitelist.", ["reset.yes", "Reset"]);
    } else if (id === "confirm.cancel") {
      return uiLib.clear_slot("dialog");
    } else if (id === "import.yes") {
      uiLib.clear_slot("dialog");
      this.ask(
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
      this.list = h.clear(this.list);
      this.toast("Reset emojis");
      return this.save();
    } else {
      const andThenResult = h.and_then(h.strip_prefix(id, "rm."), (n) => h.ok(h.parse(n)));
      if (andThenResult != null) {
        const index = andThenResult;
        if (index < this.list.length) {
          const gone = h.remove(this.list, index);
          this.toast(`Removed \"${h.is_empty(gone.id) ? gone.text : `:${gone.name}:`}\" from the list`);
        }
        return this.save();
      }
      const group = h.strip_prefix(id, "rmgroup.");
      if (group != null) {
        const before = this.list.length;
        if (group === "default") {
          h.retain(this.list, (entry) => entry.server.length !== 0);
        } else {
          const nextGroup = h.parse(group);
          if (nextGroup != null) {
            const servers = h.collect(
              h.map(
                h.filter(h.iter(this.list), (entry) => entry.server.length !== 0),
                (entry) => entry.server,
              ),
            );
            servers.sort();
            h.dedup(servers);
            {
              const server = h.clone(h.get(servers, nextGroup));
              if (server != null) {
                h.retain(this.list, (entry) => entry.server !== server);
              }
            }
          }
        }
        this.toast(`Removed ${before - this.list.length} emojis from the list`);
        return this.save();
      }
      const nextAndThenResult = h.and_then(h.strip_prefix(id, "common."), (n) => h.ok(h.parse(n)));
      if (nextAndThenResult != null) {
        const index = nextAndThenResult;
        const getResult = h.get(COMMON, index);
        if (getResult == null) return;
        const text = getResult;
        const entry = Allowed.unicode(text);
        const at = h.position(h.iter(this.list), (known) => known.same(entry));
        if (at != null) {
          h.remove(this.list, at);
        } else {
          this.list = h.append(this.list, entry);
        }
        return this.save();
      }
      return;
    }
    this.drawPage();
  }

  menu(action: string, target: string) {
    if (action === "emoji") {
      const reactionResult = reaction(target);
      if (reactionResult == null) {
        uiLib.toast("Couldn't read that emoji");
        return;
      }
      reactionResult.animated ||= h.contains(this.moving, reactionResult.id);
      const label = h.is_empty(reactionResult.id) ? h.clone(reactionResult.text) : `:${reactionResult.name}:`;
      const at = h.position(h.iter(this.list), (known) => known.same(reactionResult));
      if (at != null) {
        h.remove(this.list, at);
        this.toast(`Removed \"${label}\" from the list`);
      } else {
        this.list = h.append(this.list, reactionResult);
        this.toast(`Added \"${label}\" to the list`);
      }
      this.save();
    } else if (action === "allow-server") {
      const server = discord_id(target) ?? target;
      this.details(server, "allow");
    } else if (action === "remove-server") {
      const server = discord_id(target) ?? target;
      this.details(server, "remove");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.list = (getStored(this.host, "list") ?? []).map((item: Json) => h.hydrate(new Allowed(), item));
    this.migrateToasts();
    this.apply();
    this.ask("servers.list", {}, "servers");
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.apply();
      if (this.page_open) {
        this.drawPage();
      }
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.menu(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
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
      this.pageInput(id, value);
    }
  }
}

const plugin = new Whitelist();
register({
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
