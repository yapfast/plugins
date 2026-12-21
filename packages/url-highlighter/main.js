import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as matchingLib from "./matching";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function answer(matched, words, tooltip, list, bold) {
  if (h.is_empty(matched) && h.is_empty(words)) {
    return undefined;
  }

  let out = new indexLib.Decoration();
  let says = (pattern) => clean(`Matches “${pattern.$shown()}”`);
  if (tooltip) {
    out.tooltips = h.collect(
      h.map(h.iter(matched), (arg1) => {
        let url = arg1[0];
        let pattern = arg1[1];
        return indexLib.Tooltip.link(h.as_str(url), says(pattern));
      }),
    );
  }

  let style2;
  if (bold) {
    style2 = "bold";
  } else {
    style2 = "colour";
  }

  out.marks = h.collect(
    h.map(
      h.filter(h.chain(h.iter(words), h.iter(matched)), (arg4) => {
        let word = arg4[0];
        return h.contains(h.range(1, indexLib.Mark.MAX_CHARS + 1), h.chars(word).count());
      }),
      (arg3) => {
        let word = arg3[0];
        let pattern = arg3[1];
        return indexLib.Mark.new_(h.as_str(word), style2).$colour(pattern.colour).$tip(says(pattern));
      },
    ),
  );
  let all = h.collect(h.chain(h.iter(matched), h.iter(words)));
  {
    const value5 = list;
    if (value5 === "line") {
      let named = h.collect(
        h.map(h.iter(all), (arg6) => {
          let url = arg6[0];
          let pattern = arg6[1];
          return `${pattern.$shown()}: ${short(url)}`;
        }),
      );
      let text = clean(named.join(" · "));
      out.annotation = indexLib.Decoration.annotation(text, "normal").$annotation_colour(
        all[0][1].colour,
      ).annotation;
    } else if (value5 === "card") {
      let rows = h.collect(
        h.map(h.iter(all).take(20), (arg7) => {
          let url = arg7[0];
          let pattern = arg7[1];
          return uiLib.row([
            { ...uiLib.badge(clean(pattern.$shown()), "normal"), colour: pattern.colour },
            uiLib.tip(uiLib.text(escape(short(url))), url),
          ]);
        }),
      );
      out.tree = uiLib.tree(rows);
    } else {
    }
  }
  return out.$into_answer();
}
export function short(url) {
  let bare = h.otherwise(h.strip_prefix(url, "https://"), () => h.strip_prefix(url, "http://")) ?? url;
  return uiLib.clip(h.trim_end_matches(bare, "/"), 60);
}
export function escape(text) {
  let out = "";
  for (const item8 of h.items(h.chars(text))) {
    let c = item8;
    if (
      (() => {
        const value9 = c;
        if (
          value9 === "\\" ||
          value9 === "*" ||
          value9 === "_" ||
          value9 === "~" ||
          value9 === "`" ||
          value9 === "|" ||
          value9 === "[" ||
          value9 === "]" ||
          value9 === "<" ||
          value9 === ">" ||
          value9 === "#" ||
          value9 === ":"
        ) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      out = h.append(out, "\\");
    }

    out = h.append(out, c);
  }
  return out;
}
export function clean(text) {
  let out = h.joinText(
    h.filter(
      h.map(h.chars(text), (c) => {
        if (
          h.is_control(c) ||
          (() => {
            const value12 = c;
            if (value12 === "\u{2028}" || value12 === "\u{2029}") {
              return true;
            } else {
              return false;
            }
          })()
        ) {
          return " ";
        } else {
          return c;
        }
      }),
      (arg10) => {
        let c = arg10;
        return !(() => {
          const value11 = c;
          if (
            value11 === "\u{00AD}" ||
            value11 === "\u{034F}" ||
            value11 === "\u{061C}" ||
            value11 === "\u{115F}" ||
            value11 === "\u{1160}" ||
            value11 === "\u{17B4}" ||
            value11 === "\u{17B5}" ||
            value11 === "\u{180E}" ||
            (value11 >= "\u{200B}" && value11 <= "\u{200F}") ||
            (value11 >= "\u{202A}" && value11 <= "\u{202E}") ||
            (value11 >= "\u{2060}" && value11 <= "\u{2064}") ||
            (value11 >= "\u{2066}" && value11 <= "\u{206F}") ||
            value11 === "\u{3164}" ||
            value11 === "\u{FEFF}" ||
            value11 === "\u{FFA0}" ||
            (value11 >= "\u{FFF9}" && value11 <= "\u{FFFB}") ||
            (value11 >= "\u{E0000}" && value11 <= "\u{E007F}")
          ) {
            return true;
          } else {
            return false;
          }
        })();
      },
    ),
  );
  return h.collect(h.split_whitespace(out)).join(" ");
}
export function narrow(entries, find) {
  let find14 = h.map(find, (find13) => find13.trim().toLowerCase()) ?? "";
  if (!h.is_empty(find14)) {
    h.retain(entries, (arg15) => {
      let label = arg15[0];
      return h.contains(label.toLowerCase(), find14);
    });
  }
}
export function unique_labels(entries) {
  let seen = Object.create(null);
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
  servers = [];
  channels = [];
  $covers(room, allow, dms) {
    let value17 = textLib.room_parts(room);
    if (!(value17 != null)) {
      return true;
    }
    let server = value17[0];
    if (h.equal(server, "@me")) {
      return dms;
    }

    let listed =
      h.any(h.iter(this.servers), (entry) => h.equal(textLib.server_id(entry.id), server)) ||
      h.any(h.iter(this.channels), (entry) => h.equal(entry.id, room));
    return h.equal(listed, allow);
  }
  $list_mut(list) {
    const value18 = list;
    if (value18 === "servers") {
      return this.servers;
    } else if (value18 === "channels") {
      return this.channels;
    } else {
      return undefined;
    }
  }
}
export class Highlighter {
  host = new hostLib.Host();
  patterns = [];
  refused = [];
  scope = new Scope();
  rooms = [];
  server_names = Object.create(null);
  server_icons = Object.create(null);
  choosing = Object.create(null);
  candidates = Object.create(null);
  finding = Object.create(null);
  found = Object.create(null);
  probe = "";
  $rebuild() {
    let case_ = this.host.boolean("case");
    this.patterns = h.clear(this.patterns);
    this.refused = h.clear(this.refused);
    for (const item19 of h.items(h.enumerate(h.iter(hostLib.rows(this.host, "patterns"))))) {
      let index = item19[0];
      let row = item19[1];
      if (!hostLib.flag(row, "on", true)) {
        continue;
      }

      let pattern = hostLib.field(row, "pattern");
      if (h.is_empty(pattern.trim())) {
        continue;
      }

      {
        const value20 = matchingLib.Pattern.new_(
          hostLib.field(row, "kind"),
          pattern,
          hostLib.field(row, "label"),
          hostLib.field(row, "colour"),
          case_,
        );
        if (!h.failed(value20)) {
          let pattern21 = value20;
          this.patterns = h.append(this.patterns, pattern21);
        } else if (h.failed(value20)) {
          let why = value20.failure;
          this.refused = h.append(this.refused, [index + 1, pattern, why]);
        }
      }
    }
  }
  $first_match(url) {
    let case_ = this.host.boolean("case");
    return h.find(h.iter(this.patterns), (pattern) => pattern.$matches(url, case_));
  }
  $ask(method, payload, tag) {
    let answer23 = this.host.ask(method, payload, tag);
    if (answer23 != null) {
      this.$reply(tag, answer23);
    }
  }
  $reply(tag, answer24) {
    let value25 = answer24;
    if (!h.has(value25, "ok")) {
      return;
    }
    let value = value25.ok;
    {
      const value26 = tag;
      if (value26 === "rooms") {
        this.rooms = h.clone(h.as_array(value)) ?? [];
      } else if (value26 === "servers") {
        for (const item27 of h.items(h.iter(h.as_array(value)))) {
          let server = item27;
          {
            let value28;
            let id;
            let name;
            if (
              ((value28 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
              value28[0] != null && value28[1] != null) &&
              ((id = value28[0]), true) &&
              ((name = value28[1]), true)
            ) {
              h.insert(this.server_names, id, name);
              {
                let value29;
                let icon;
                if (
                  ((value29 = h.filter(h.as_str(server?.["icon"]), (icon) =>
                    h.starts_with(icon, "https://"),
                  )),
                  value29 != null) &&
                  ((icon = value29), true)
                ) {
                  h.insert(this.server_icons, id, icon);
                }
              }
            }
          }
        }
      } else {
      }
    }
  }
  $server_name(server) {
    {
      let name = h.get(this.server_names, server);
      if (name != null) {
        return h.clone(name);
      }
    }
    let channels = h.collect(
      h
        .filter_map(
          h.filter(h.iter(this.rooms), (room) => h.equal(room?.["server"], server)),
          (room) => h.as_str(room?.["name"]),
        )
        .take(2),
    );
    if (h.is_empty(channels)) {
      return `Server ${server}`;
    } else {
      return `Server with #${channels.join(", #")}`;
    }
  }
  $save_scope() {
    let scope = h.clone(this.scope);
    hostLib.put(this.host, "scope", scope);
    indexLib.redecorate();
  }
  $scope_edit(list, entry, add) {
    {
      let items = this.scope.$list_mut(list);
      if (items != null) {
        h.retain(items, (item) => !h.equal(item.id, entry.id));
        if (add) {
          items = h.append(items, entry);
        }
      }
    }
    this.$save_scope();
  }
  $refresh_candidates() {
    try {
      let servers = [];
      for (const item32 of h.items(this.rooms)) {
        let room = item32;
        if (h.equal(room?.["dm"], true)) {
          continue;
        }

        let value33 = h.as_str(room?.["server"]);
        if (!(value33 != null)) {
          continue;
        }
        let server = value33;
        if (
          !h.any(h.iter(servers), (arg34) => {
            let entry = arg34[1];
            return h.equal(entry.id, server);
          })
        ) {
          let name = this.$server_name(server);
          servers = h.append(servers, [
            h.clone(name),
            Object.assign(new Named(), { id: server, name: name }),
          ]);
        }
      }
      for (const item35 of h.items(this.server_names)) {
        let id = item35[0];
        let name = item35[1];
        if (
          !h.any(h.iter(servers), (arg36) => {
            let entry = arg36[1];
            return h.equal(entry.id, id);
          })
        ) {
          servers = h.append(servers, [
            h.clone(name),
            Object.assign(new Named(), { id: h.clone(id), name: h.clone(name) }),
          ]);
        }
      }
      h.sort_by(servers, (a, b) => h.cmp(a[0].toLowerCase(), b[0].toLowerCase()));
      unique_labels(servers);
      narrow(servers, h.get(this.finding, "servers"));
      h.insert(this.found, "servers", h.len(servers));
      h.truncate(servers, 64);
      let chosen_server =
        h.map(
          h.otherwise(
            h.and_then(h.get(this.choosing, "pick.channel_server"), (label) =>
              h.find(h.iter(servers), (arg38) => {
                let l = arg38[0];
                return h.equal(l, label);
              }),
            ),
            () => h.first(servers),
          ),
          (arg37) => {
            let entry = arg37[1];
            return h.clone(entry.id);
          },
        ) ?? "";
      let channels = h.collect(
        h.filter_map(
          h.filter(
            h.iter(this.rooms),
            (room) => h.equal(room?.["server"], h.as_str(chosen_server)) && !h.equal(room?.["dm"], true),
          ),
          (room) => {
            try {
              let id = h.requireValue(h.as_str(room?.["id"]));
              let label = `#${h.as_str(room?.["name"]) ?? "channel"}`;
              let server = this.$server_name(chosen_server);
              return [h.clone(label), Object.assign(new Named(), { id: id, name: `${label} in ${server}` })];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
      unique_labels(channels);
      narrow(channels, h.get(this.finding, "channels"));
      h.insert(this.found, "channels", h.len(channels));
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
  $icon_of(list, id) {
    let server39;
    if (h.equal(list, "servers")) {
      server39 = id;
    } else {
      server39 = h.map(textLib.room_parts(id), (arg40) => {
        let server = arg40[0];
        return server;
      });
    }

    return h.clone(h.and_then(server39, (server41) => h.get(this.server_icons, server41))) ?? "";
  }
  $draw_page() {
    this.$refresh_candidates();
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [
      uiLib.row([
        uiLib.muted(
          "URL Highlighter points out the links in messages that match your patterns. The first pattern a link matches names it, in that pattern's colour. The link itself is recoloured in its pattern's colour (bold with Bold URLs), as the original does, and a line over it on hover says which pattern it matched. Addresses written without http(s):// are coloured the same way. A line or card under the message naming them is there if you want it.",
        ),
      ]),
    ];
    let patterns = [form(["patterns", "case"])];
    for (const item42 of h.items(this.refused)) {
      let row = item42[0];
      let pattern = item42[1];
      let why = item42[2];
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
    let probe_rows = [
      uiLib.row([uiLib.input("probe", "Try an address, such as https://docs.example.com/a", this.probe)]),
    ];
    let probe = this.probe.trim();
    if (!h.is_empty(probe)) {
      let url43;
      if (h.contains(probe, "://")) {
        url43 = h.clone(probe);
      } else {
        url43 = `https://${probe}`;
      }

      {
        const value44 = this.$first_match(url43);
        if (value44 != null) {
          let pattern = value44;
          probe_rows = h.append(
            probe_rows,
            uiLib.row([
              uiLib.muted("It matches"),
              { ...uiLib.badge(clean(pattern.$shown()), "normal"), colour: pattern.colour },
            ]),
          );
        } else if (value44 == null) {
          probe_rows = h.append(probe_rows, uiLib.row([uiLib.muted("No pattern matches it.")]));
        }
      }
    }

    rows = h.extended(rows, uiLib.group("Try a link", probe_rows));
    rows = h.extended(
      rows,
      uiLib.group("How matches show", [form(["tooltip", "list", "masked", "plain", "bold", "own"])]),
    );
    let allow = h.equal(this.host.string("scope"), "allow");
    let modes = [scopeLib.EXCEPT, scopeLib.ONLY];
    rows = h.extended(
      rows,
      uiLib.group("Where it works", [
        uiLib.row([uiLib.setting("Where", "", uiLib.segmented("where", modes, modes[Number(allow)]))]),
        uiLib.row([uiLib.switch_("where.dms", "In DMs and group DMs", "", this.host.boolean("dms"))]),
      ]),
    );
    for (const item45 of h.items([
      ["servers", "Servers", "a server"],
      ["channels", "Channels", "a channel"],
    ])) {
      let list = item45[0];
      let title = item45[1];
      let singular = item45[2];
      let entries46;
      if (h.equal(list, "servers")) {
        entries46 = h.clone(this.scope.servers);
      } else {
        entries46 = h.clone(this.scope.channels);
      }

      let caption47;
      if (h.is_empty(entries46)) {
        caption47 = title;
      } else {
        caption47 = `${title} · ${h.len(entries46)}`;
      }

      rows = h.append(rows, uiLib.row([uiLib.caption(caption47)]));
      if (h.is_empty(entries46)) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.muted(
              (() => {
                if (allow) {
                  return "None yet. Links are pointed out nowhere until you add one.";
                } else {
                  return "None yet, so links are pointed out in all of them.";
                }
              })(),
            ),
          ]),
        );
      }

      for (const item48 of h.items(h.enumerate(h.iter(entries46)))) {
        let index = item48[0];
        let entry = item48[1];
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.tip(
              uiLib.list_row(this.$icon_of(list, entry.id), entry.name, "", false, [
                uiLib.ghost(`remove.${list}.${index}`, "Remove"),
              ]),
              (() => {
                if (h.equal(list, "channels")) {
                  return h.map_or(textLib.room_parts(entry.id), h.as_str(entry.id), (arg49) => {
                    let channel = arg49[1];
                    return channel;
                  });
                } else {
                  return entry.id;
                }
              })(),
            ),
          ]),
        );
      }
      if (h.equal(list, "channels")) {
        let servers =
          h.map(h.get(this.candidates, "channel_server"), (all) =>
            h.collect(
              h.map(h.iter(all), (arg50) => {
                let label = arg50[0];
                let entry = arg50[1];
                return [h.clone(label), this.$icon_of("servers", entry.id)];
              }),
            ),
          ) ?? [];
        if (!h.is_empty(servers)) {
          let chosen = h.otherwise(h.clone(h.get(this.choosing, "pick.channel_server")), () =>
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

      let finding = h.clone(h.get(this.finding, list)) ?? "";
      let found = h.get(this.found, list) ?? 0;
      if (found > 64 || !h.is_empty(finding)) {
        rows = h.append(rows, uiLib.row([uiLib.input(`find.${list}`, `Search for ${singular}`, finding)]));
      }

      if (found > 64) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${found - 64} more: search to find them.`)]));
      }

      let options =
        h.map(h.get(this.candidates, list), (all) =>
          h.collect(
            h.map(h.iter(all), (arg51) => {
              let label = arg51[0];
              let entry = arg51[1];
              return [h.clone(label), this.$icon_of(list, entry.id)];
            }),
          ),
        ) ?? [];
      if (h.is_empty(options) && !h.is_empty(finding)) {
        rows = h.append(rows, uiLib.row([uiLib.muted("Nothing matches the search.")]));
      } else {
        if (h.is_empty(options)) {
          rows = h.append(
            rows,
            uiLib.row([uiLib.muted("Nothing to add yet: the sidebar hasn't listed any.")]),
          );
        } else {
          let key = `pick.${list}`;
          let chosen = h.otherwise(
            h.clone(
              h.filter(h.get(this.choosing, key), (label) =>
                h.any(h.iter(options), (arg52) => {
                  let option = arg52[0];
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
  $page_input(id, value) {
    {
      const value53 = id;
      if (value53 === "#opened") {
      } else if (value53 === "probe") {
        this.probe = value;
      } else if (value53 === "where") {
        this.host.set(
          "scope",
          (() => {
            if (h.equal(value, scopeLib.ONLY)) {
              return "allow";
            } else {
              return "block";
            }
          })(),
        );
      } else if (value53 === "where.dms") {
        this.host.set("dms", h.equal(value, "true"));
      } else if (true && (() => h.starts_with(id, "find."))()) {
        h.insert(this.finding, id.slice(h.len("find."), undefined), value);
      } else if (true && (() => h.starts_with(id, "pick."))()) {
        h.insert(this.choosing, id, value);
        if (!h.equal(id, "pick.channel_server")) {
          return;
        }

        h.remove(this.choosing, "pick.channels");
      } else if (true && (() => h.starts_with(id, "add."))()) {
        let list = id.slice(h.len("add."), undefined);
        let value54 = h.clone(h.get(this.candidates, list));
        if (!(value54 != null)) {
          return;
        }
        let candidates = value54;
        let label = h.clone(h.get(this.choosing, `pick.${list}`));
        let entry = h.map(
          h.otherwise(
            h.find(h.iter(candidates), (arg56) => {
              let l = arg56[0];
              return h.equal(l, label);
            }),
            () => h.first(candidates),
          ),
          (arg55) => {
            let entry = arg55[1];
            return h.clone(entry);
          },
        );
        {
          let entry58 = entry;
          if (entry58 != null) {
            this.$scope_edit(list, entry58, true);
          }
        }
      } else if (true && (() => h.starts_with(id, "remove."))()) {
        let value59 = h.split_once(id.slice(h.len("remove."), undefined), ".");
        if (!(value59 != null)) {
          return;
        }
        let list = value59[0];
        let index = value59[1];
        let value60 = h.parse(index);
        if (!!h.failed(value60)) {
          return;
        }
        let index61 = value60;
        {
          let value62;
          let items;
          if (
            ((value62 = this.scope.$list_mut(list)), value62 != null) &&
            ((items = value62), true) &&
            index61 < h.len(items)
          ) {
            h.remove(items, index61);
            this.$save_scope();
          }
        }
      } else {
        return;
      }
    }
    this.$draw_page();
  }
  $menu(action, target) {
    let value64 = (() => {
      const value63 = action;
      if (value63 === "allow-server") {
        return [true, "servers"];
      } else if (value63 === "block-server") {
        return [false, "servers"];
      } else if (value63 === "allow-channel") {
        return [true, "channels"];
      } else if (value63 === "block-channel") {
        return [false, "channels"];
      } else {
        return;
      }
    })();
    let highlight = value64[0];
    let list = value64[1];
    if (h.is_empty(this.rooms)) {
      this.$ask("rooms.list", { limit: 1000 }, "rooms");
    }

    let target65;
    if (h.equal(list, "servers")) {
      target65 = textLib.server_id(target);
    } else {
      target65 = target;
    }

    let name66;
    if (h.equal(list, "servers")) {
      name66 = this.$server_name(target65);
    } else {
      let room = h.find(h.iter(this.rooms), (room) => h.equal(room?.["id"], target65));
      let channel = h.map_or_else(
        h.and_then(room, (room67) => h.as_str(room67?.["name"])),
        () => "a channel",
        (name) => `#${name}`,
      );
      {
        const value68 = h.and_then(room, (room69) => h.as_str(room69?.["server"]));
        if (value68 != null) {
          let server = value68;
          name66 = `${channel} in ${this.$server_name(server)}`;
        } else if (value68 == null) {
          name66 = channel;
        }
      }
    }

    let allow = h.equal(this.host.string("scope"), "allow");
    this.$scope_edit(
      list,
      Object.assign(new Named(), { id: target65, name: h.clone(name66) }),
      h.equal(highlight, allow),
    );
    uiLib.toast(
      (() => {
        if (highlight) {
          return `Links in ${name66} are pointed out now`;
        } else {
          return `Links in ${name66} are left alone now`;
        }
      })(),
    );
    this.$draw_page();
  }
  $decorate(request) {
    if (h.is_empty(this.patterns) || h.is_empty(request.body)) {
      return undefined;
    }

    if (request.own && !this.host.boolean("own")) {
      return undefined;
    }

    if (
      !this.scope.$covers(request.room, h.equal(this.host.string("scope"), "allow"), this.host.boolean("dms"))
    ) {
      return undefined;
    }

    let masked = this.host.boolean("masked");
    let matched = h.collect(
      h
        .filter_map(
          h.filter(h.iter(matchingLib.links(request.body)), (found) => masked || !found.masked),
          (found) => h.map(this.$first_match(found.url), (pattern) => [found.url, pattern]),
        )
        .take(16),
    );
    let words70;
    if (this.host.boolean("plain")) {
      words70 = h.collect(
        h
          .filter_map(h.iter(matchingLib.plain_addresses(request.body)), (word) =>
            h.map(this.$first_match(`https://${word}`), (pattern) => [word, pattern]),
          )
          .take(16),
      );
    } else {
      words70 = [];
    }

    return answer(
      matched,
      words70,
      this.host.boolean("tooltip"),
      this.host.string("list"),
      this.host.boolean("bold"),
    );
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.scope = hostLib.get(this.host, "scope") ?? new Scope();
    this.$rebuild();
    this.$ask("rooms.list", { limit: 1000 }, "rooms");
    this.$ask("servers.list", {}, "servers");
    this.$draw_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    let redraw = false;
    for (const item71 of h.items(answers.replies)) {
      let tag = item71[0];
      let answer72 = item71[1];
      this.$reply(tag, answer72);
      redraw = true;
    }
    if (touched) {
      this.$rebuild();
      indexLib.redecorate();
      redraw = true;
    }

    if (redraw) {
      this.$draw_page();
    }
  }
  $input(_ctx, input) {
    const value73 = input;
    if (
      value73?.kind === "widget" &&
      (() => {
        let slot = value73.slot;
        let id = value73.id;
        let value = value73.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value73.slot;
      let id = value73.id;
      let value = value73.value;

      if (h.equal(id, "#opened")) {
        this.$ask("rooms.list", { limit: 1000 }, "rooms");
      }

      this.$page_input(id, value);
    } else if (value73?.kind === "menu") {
      let action = value73.action;
      let target = value73.target;
      this.$menu(action, target);
    } else {
    }
  }
}
const plugin = new Highlighter();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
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
