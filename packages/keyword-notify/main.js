import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as editorLib from "./editor";
import * as hostLib from "../../kit/host";
import * as settingsLib from "../../kit/settings";
import * as stackLib from "./stack";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEEP_MS = 5500;
export function readable(text, names) {
  let out = "";
  let rest = text;
  {
    let value1;
    let open;
    while (((value1 = h.find(rest, "<")), value1 != null) && ((open = value1), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value2 = h.filter(h.find(after, ">"), (close) => close <= 64);
      if (!(value2 != null)) {
        out = h.append(out, "<");
        rest = after;
        continue;
      }
      let close = value2;
      let inside = after.slice(0, close);
      let digits = (s) => !h.is_empty(s) && /^[0-9]*$/.test(s);
      let replaced3;
      if (h.is_some_and(h.strip_prefix(inside, "@&"), digits)) {
        replaced3 = "@role";
      } else {
        let value4;
        let id;
        if (
          ((value4 = h.filter(
            h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
            (id) => digits(id),
          )),
          value4 != null) &&
          ((id = value4), true)
        ) {
          replaced3 = h.map_or_else(
            h.get(names, id),
            () => "@user",
            (name) => `@${name}`,
          );
        } else {
          if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
            replaced3 = "#channel";
          } else {
            let value5;
            let emoji;
            if (
              ((value5 = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"))),
              value5 != null) &&
              ((emoji = value5), true)
            ) {
              replaced3 = h.map(
                h.filter(h.split_once(emoji, ":"), (arg7) => {
                  let name = arg7[0];
                  let id = arg7[1];
                  return !h.is_empty(name) && digits(id);
                }),
                (arg6) => {
                  let name = arg6[0];
                  return `:${name}:`;
                },
              );
            } else {
              let stamp = h.strip_prefix(inside, "t:");
              if (stamp != null) {
                replaced3 = h.map(
                  h.filter(h.split(stamp, ":").next(), (unix) => digits(unix)),
                  (arg9) => "a time",
                );
              } else {
                replaced3 = undefined;
              }
            }
          }
        }
      }

      {
        const value10 = replaced3;
        if (value10 != null) {
          let words = value10;
          out += words;
        } else if (value10 == null) {
          out = h.append(out, "<");
          out += inside;
          out = h.append(out, ">");
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export class Keywords {
  host = new hostLib.Host();
  stack = new stackLib.Stack();
  open = "";
  waiting = [];
  compiled = undefined;
  editor = new editorLib.Editor();
  names = Object.create(null);
  $open_room() {
    return h.clone(this.open);
  }
  $keywords() {
    let ids = (list) => h.collect(h.map(h.iter(list), (named) => editorLib.plain(named.id)));
    return h.collect(
      h.map(h.iter(this.editor.entries), (entry) =>
        Object.assign(new Keyword(), {
          find: h.clone(entry.find),
          ignore_case: entry.ignore_case,
          ignore_bots: entry.ignore_bots,
          whitelist: ids(entry.whitelist),
          blacklist: ids(entry.blacklist),
          whitelist_first: entry.whitelist_first,
        }),
      ),
    );
  }
  $page() {
    let rows = [uiLib.row([uiLib.settings_form(["log_size"])])];
    rows = h.extended(rows, this.editor.$rows());
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["skip_open", "also_system"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $arrived(message) {
    let name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
    this.editor.$seen(message.author.id, name, message.author.avatar ?? "");
    {
      let value11;
      let id;
      if (((value11 = textLib.discord_id(message.author.id)), value11 != null) && ((id = value11), true)) {
        if (h.len(this.names) < 2000) {
          h.insert(this.names, id, h.clone(name));
        }
      }
    }
    if (message.author.own) {
      return;
    }

    if (this.host.boolean("skip_open") && h.equal(message.room, this.$open_room())) {
      return;
    }

    if (this.compiled == null) {
      let compiled = h.collect(
        h.filter_map(h.iter(this.$keywords()), (k) => h.map(k.$pattern(), (p) => [k, p])),
      );
      if (h.is_empty(compiled)) {
        return;
      }

      this.compiled = compiled;
    }

    let value14 = h.map(
      h.find(
        h.filter(h.iter(this.compiled), (v) => v != null),
        (arg13) => {
          let keyword = arg13[0];
          let pattern = arg13[1];
          return keyword.$matches_with(
            pattern,
            message.body,
            message.room,
            message.author.id,
            message.author.bot,
          );
        },
      ),
      (arg12) => {
        let keyword = arg12[0];
        return h.clone(keyword);
      },
    );
    if (!(value14 != null)) {
      return;
    }
    let hit = value14;
    if (textLib.is_dm(message.room) || this.stack.$room_name(message.room) != null) {
      this.$show(message, hit.find);
      return;
    }

    let room = h.clone(message.room);
    this.waiting = h.append(this.waiting, [message, hit.find]);
    {
      let answer = this.host.ask("rooms.get", { room: room }, `room:${room}`);
      if (answer != null) {
        this.$reply(`room:${room}`, answer);
      }
    }
  }
  $show(message, keyword) {
    let who = message.author.display_name ?? message.author.name;
    let room_name = h.clone(this.stack.$room_name(message.room));
    let place16;
    if (textLib.is_dm(message.room)) {
      place16 = "a DM";
    } else {
      place16 = h.map_or(room_name, "a channel", (name) => `#${name}`);
    }

    let said = readable(message.body, this.names);
    let body = uiLib.clip(h.replace(said, "\n", " "), 140);
    let text = `**${who}** in ${place16} said \`${keyword}\`: ${body}`;
    let title17;
    {
      const value18 = h.filter(room_name, (arg19) => !textLib.is_dm(message.room));
      if (value18 != null) {
        let name = value18;
        title17 = `${who} (#${name})`;
      } else if (value18 == null) {
        title17 = who;
      }
    }
    let shown = stackLib.Shown.new_(message.author.avatar, title17, body);
    if (this.host.boolean("also_system")) {
      hostLib.post("notify.send", { text: uiLib.clip(h.replace(text, ["*", "`"], ""), 300) });
    }

    let size = h.integer(Math.max(hostLib.integer(this.host, "log_size"), 0));
    if (size > 0) {
      let log = hostLib.get(this.host, "log") ?? [];
      log = h.append(log, h.clone(text));
      let over = h.saturating_sub(h.len(log), size);
      h.drain(log, h.range(0, over));
      hostLib.put(this.host, "log", log);
    }

    let now = hostLib.now_ms();
    this.stack.$push(now, shown, message.room, message.id, 3);
    this.stack.$draw(now, KEEP_MS);
  }
  $reply(tag, answer) {
    let value20 = h.strip_prefix(tag, "room:");
    if (!(value20 != null)) {
      return;
    }
    let room = value20;
    {
      let value21;
      let value;
      if (((value21 = answer), h.has(value21, "ok")) && ((value = value21.ok), true)) {
        let value22;
        let name;
        if (((value22 = h.as_str(value?.["name"])), value22 != null) && ((name = value22), true)) {
          this.stack.$remember_room(room, name);
        }
      }
    }
    let value24 = h.partition(h.iter(h.take(this.waiting, (next) => (this.waiting = next))), (arg23) => {
      let m = arg23[0];
      return h.equal(m.room, room);
    });
    let ready = value24[0];
    let rest = value24[1];
    this.waiting = rest;
    for (const item25 of h.items(ready)) {
      let message = item25[0];
      let keyword = item25[1];
      this.$show(message, keyword);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    settingsLib.migrate(this.host, "keywords", "entries", (old) =>
      h.and_then(editorLib.from_rows(old), (entries) => h.ok(entries)),
    );
    this.editor.$load(this.host);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item26 of h.items(answers.replies)) {
      let tag = item26[0];
      let answer = item26[1];
      if (this.editor.$answered(tag, answer)) {
        redraw = true;
      } else {
        this.$reply(tag, answer);
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      const value27 = event;
      if (value27?.kind === "room_selected") {
        this.open = event.room ?? "";
      } else if (value27?.kind === "message_create") {
        let value28;
        let message;
        if (((value28 = h.message(event)), value28 != null) && ((message = value28), true)) {
          this.$arrived(message);
        }
      } else {
      }
    }
    return undefined;
  }
  $command(_ctx, _command) {
    let log = hostLib.get(this.host, "log") ?? [];
    if (h.is_empty(log)) {
      return { notice: { text: "Nothing has matched your keywords yet." } };
    }

    let text = "";
    for (const item29 of h.items(h.rev(h.iter(log)))) {
      let line = item29;
      let line30 = `- ${line}\n`;
      if (h.len(text) + h.len(line30) > 1900) {
        break;
      }

      text += line30;
    }
    return { notice: { text: text.trimEnd() } };
  }
  $input(_ctx, input) {
    const value31 = input;
    if (
      value31?.kind === "widget" &&
      (() => {
        let slot = value31.slot;
        let id = value31.id;
        let value = value31.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value31.slot;
      let id = value31.id;
      let value = value31.value;

      if (h.equal(id, "#opened")) {
        this.editor.$refresh(this.host);
        return this.$page();
      }

      {
        const value32 = this.editor.$input(id, value);
        if (value32 === "None") {
        } else if (value32 === "Redraw") {
          this.$page();
        } else if (value32 === "Typed") {
          this.editor.$save(this.host);
          this.compiled = undefined;
        } else if (value32 === "Changed") {
          this.editor.$save(this.host);
          this.compiled = undefined;
          this.$page();
        }
      }
    } else if (value31?.kind === "widget") {
      let id = value31.id;

      this.stack.$open(id);
    } else if (value31?.kind === "dismissed") {
      this.stack.$clear();
    } else {
    }
  }
}
export class Keyword {
  find = "";
  ignore_case = false;
  ignore_bots = false;
  whitelist = [];
  blacklist = [];
  whitelist_first = false;
  $matches(body, room, author, bot) {
    return h.is_some_and(this.$pattern(), (pattern) => this.$matches_with(pattern, body, room, author, bot));
  }
  $pattern() {
    return h.ok(new h.Pattern(this.find).$case_insensitive(this.ignore_case).$build());
  }
  $matches_with(pattern, body, room, author, bot) {
    if (h.is_empty(this.find)) {
      return false;
    }

    let parts = h.skip(h.split(room, ":"), 1);
    let value33 = [parts.next() ?? "", parts.next() ?? ""];
    let server = value33[0];
    let channel = value33[1];
    let author34 = editorLib.plain(author);
    let on = (ids) =>
      h.any(
        h.iter(ids),
        (id) =>
          h.equal(id, channel) || h.equal(id, author34) || (h.equal(id, server) && !h.equal(server, "@me")),
      );
    let value35 = [on(this.whitelist), on(this.blacklist)];
    let white = value35[0];
    let black = value35[1];
    if (white && black) {
      if (!this.whitelist_first) {
        return false;
      }
    } else {
      if ((!h.is_empty(this.whitelist) && !white) || black) {
        return false;
      }
    }

    if (
      bot &&
      this.ignore_bots &&
      (h.is_empty(this.whitelist) || !h.any(h.iter(this.whitelist), (id) => h.equal(id, author34)))
    ) {
      return false;
    }

    return pattern.$is_match(body);
  }
}
const plugin = new Keywords();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
