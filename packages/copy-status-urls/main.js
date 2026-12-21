import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function links_in(text) {
  let out = [];
  for (const item2 of h.items(
    h.split(
      text,
      (c) =>
        h.is_whitespace(c) ||
        (() => {
          const value1 = c;
          if (value1 === "<" || value1 === ">" || value1 === '"' || value1 === "`" || value1 === "|") {
            return true;
          } else {
            return false;
          }
        })(),
    ),
  )) {
    let word = item2;
    let start = h.min(h.filter_map(h.iter(["https://", "http://", "www."]), (p) => h.find(word, p)));
    let value3 = start;
    if (!(value3 != null)) {
      continue;
    }
    let start4 = value3;
    let link = word.slice(start4, undefined);
    while (true) {
      let before = link;
      link = h.trim_end_matches(link, [".", ",", ";", ":", "!", "?", "*", "_", "~", "'"]);
      for (const item5 of h.items([
        ["(", ")"],
        ["[", "]"],
        ["{", "}"],
      ])) {
        let open = item5[0];
        let close = item5[1];
        if (h.ends_with(link, close) && h.matches(link, close).count() > h.matches(link, open).count()) {
          link = link.slice(0, h.len(link) - 1);
        }
      }
      if (h.equal(link, before)) {
        break;
      }
    }

    let host = h.trim_start_matches(h.trim_start_matches(link, "https://"), "http://");
    if (h.len(host) < 3 || !h.contains(host, ".")) {
      continue;
    }

    let url6;
    if (h.starts_with(link, "www.")) {
      url6 = `https://${link}`;
    } else {
      url6 = link;
    }

    if (!h.contains(out, url6)) {
      out = h.append(out, url6);
    }
  }
  return out;
}
export function gather(profile, status, sources) {
  let out = [];
  let add = (url, from) => {
    if (!h.any(h.iter(out), (link) => h.equal(link.url, url))) {
      out = h.append(out, Object.assign(new Link(), { url: url, from: from }));
    }
  };
  {
    let value7;
    let status8;
    if (sources.status && ((value7 = status), value7 != null) && ((status8 = value7), true)) {
      for (const item9 of h.items(links_in(status8))) {
        let url = item9;
        add(url, "Custom status");
      }
    }
  }
  for (const item10 of h.items(h.iter(h.as_array(profile?.["activities"])))) {
    let activity = item10;
    let name = h.as_str(activity?.["name"]) ?? "Activity";
    {
      let value11;
      let url;
      if (
        sources.streams &&
        ((value11 = h.filter(
          h.as_str(activity?.["url"]),
          (url) => h.starts_with(url, "https://") || h.starts_with(url, "http://"),
        )),
        value11 != null) &&
        ((url = value11), true)
      ) {
        add(url, `${name} stream`);
      }
    }
    if (sources.status) {
      for (const item12 of h.items(["details", "state"])) {
        let key = item12;
        for (const item13 of h.items(links_in(h.as_str(activity[key]) ?? ""))) {
          let url = item13;
          add(url, h.clone(name));
        }
      }
    }
  }
  if (sources.connections) {
    for (const item14 of h.items(h.iter(h.as_array(profile?.["connections"])))) {
      let connection = item14;
      {
        let value15;
        let url;
        if (
          ((value15 = h.filter(
            h.as_str(connection?.["url"]),
            (url) => h.starts_with(url, "https://") || h.starts_with(url, "http://"),
          )),
          value15 != null) &&
          ((url = value15), true)
        ) {
          add(url, service(h.as_str(connection?.["kind"]) ?? ""));
        }
      }
    }
  }

  if (sources.bio) {
    for (const item16 of h.items(links_in(h.as_str(profile?.["bio"]) ?? ""))) {
      let url = item16;
      add(url, "Bio link");
    }
  }

  return out;
}
export function service(kind) {
  const value17 = h.as_str(kind.toLowerCase());
  if (value17 === "") {
    return "Connected account";
  } else if (value17 === "github") {
    return "GitHub";
  } else if (value17 === "youtube") {
    return "YouTube";
  } else if (value17 === "twitch") {
    return "Twitch";
  } else if (value17 === "tiktok") {
    return "TikTok";
  } else if (value17 === "xbox") {
    return "Xbox";
  } else if (value17 === "playstation" || value17 === "playstation-stg") {
    return "PlayStation";
  } else if (value17 === "leagueoflegends") {
    return "League of Legends";
  } else {
    let other = value17;
    {
      let letters = h.chars(other);
      return (
        h.map(letters.next(), (first) => h.joinText(h.chain(h.chars(first.toUpperCase()), letters))) ?? ""
      );
    }
  }
}
export class Link {
  url = "";
  from = "";
}
export class Sources {
  streams = false;
  status = false;
  connections = false;
  bio = false;
}
export class CopyLinks {
  host = new hostLib.Host();
  person = "";
  status = undefined;
  offered = [];
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("What to copy", [form(["streams", "status_text", "connections", "bio"])]);
    rows = h.extended(rows, uiLib.group("Copying", [form(["one_copy", "toast"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $sources() {
    return Object.assign(new Sources(), {
      streams: this.host.boolean("streams"),
      status: this.host.boolean("status_text"),
      connections: this.host.boolean("connections"),
      bio: this.host.boolean("bio"),
    });
  }
  $start(person) {
    this.person = person;
    this.status = undefined;
    {
      let answer = this.host.ask("people.members", {}, "members");
      if (answer != null) {
        this.$reply("members", answer);
      }
    }
    {
      let answer = this.host.ask("people.profile", { person: person }, "profile");
      if (answer != null) {
        this.$reply("profile", answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      const value20 = tag;
      if (value20 === "members") {
        let wanted = textLib.discord_id(this.person) ?? this.person;
        {
          let value21;
          let members;
          if (
            ((value21 = answer), h.has(value21, "ok") && Array.isArray(value21.ok)) &&
            ((members = value21.ok), true)
          ) {
            this.status = h.find_map(h.iter(members), (member) => {
              try {
                let id = h.requireValue(
                  h.otherwise(h.as_str(member?.["id"]), () => h.as_str(member?.["person"])),
                );
                return h.requireValue(
                  h.equal(textLib.discord_id(id) ?? id, wanted)
                    ? (() => h.map(h.as_str(member?.["activity"]), h.to_owned))()
                    : undefined,
                );
              } catch (error) {
                return h.propagate(error);
              }
            });
          }
        }
      } else if (value20 === "profile") {
        let profile22;
        {
          const value23 = answer;
          if (h.has(value23, "ok")) {
            let profile = value23.ok;
            profile22 = profile;
          } else {
            profile22 = null;
          }
        }
        let name = h.filter(h.as_str(profile22?.["name"]), (n) => !h.is_empty(n)) ?? "They";
        let links = gather(profile22, this.status, this.$sources());
        this.$found(name, links);
      } else if (value20 === "copy") {
        let value24;
        let reason;
        if (
          ((value24 = answer), h.has(value24, "denied") || h.has(value24, "error")) &&
          ((reason = value24.error?.message ?? value24.denied?.reason), true)
        ) {
          uiLib.toast(`Error copying URL: ${reason}`);
        }
      } else {
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $found(name, links) {
    const value25 = h.len(links);
    if (value25 === 0) {
      uiLib.toast(`${name} has no links in their status`);
    } else if (value25 === 1 && (() => this.host.boolean("one_copy"))()) {
      let link = h.clone(links[0]);
      if (!this.$copy(link.url, link.from)) {
        this.$offer(name, links);
      }
    } else {
      this.$offer(name, links);
    }
  }
  $copy(text, what) {
    const value26 = this.host.ask("clipboard.write", { text: text }, "copy");
    if (value26 != null && h.has(value26, "denied")) {
      return false;
    } else if (value26 != null && h.has(value26, "error")) {
      let message = value26.error?.message ?? value26.denied?.reason;

      uiLib.toast(`Error copying URL: ${message}`);
      return true;
    } else {
      if (this.host.boolean("toast")) {
        uiLib.toast(
          (() => {
            if (h.ends_with(what, " links")) {
              return `Copied ${h.replace(what, " links", " URLs")}`;
            } else {
              return "Copied URL";
            }
          })(),
        );
      }

      return true;
    }
  }
  $offer(name, links) {
    let rows = [uiLib.row([uiLib.title(`${name}'s links`)])];
    for (const item27 of h.items(h.enumerate(h.iter(links)))) {
      let index = item27[0];
      let link = item27[1];
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", uiLib.clip(link.url, 200), uiLib.clip(link.from, 64), false, [
            uiLib.ghost(`copy.${index}`, "Copy"),
          ]),
        ]),
      );
    }
    if (h.len(links) > 1) {
      rows = h.append(rows, uiLib.end_buttons([uiLib.primary("copy.all", "Copy all")]));
    }

    this.offered = links;
    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    for (const item28 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item28[0];
      let answer = item28[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    const value29 = input;
    if (
      value29?.kind === "widget" &&
      (() => {
        let slot = value29.slot;
        let id = value29.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value29.slot;
      let id = value29.id;

      if (h.equal(id, "#opened")) {
        this.$page();
      }
    } else if (
      value29?.kind === "menu" &&
      (() => {
        let action = value29.action;
        let target = value29.target;
        return h.equal(action, "copy");
      })()
    ) {
      let action = value29.action;
      let target = value29.target;
      this.$start(target);
    } else if (
      value29?.kind === "widget" &&
      (() => {
        let slot = value29.slot;
        let id = value29.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value29.slot;
      let id = value29.id;

      if (h.equal(id, "copy.all")) {
        let all = h.collect(h.map(h.iter(this.offered), (link) => h.clone(link.url)));
        let count = h.len(all);
        this.$copy(all.join("\n"), `${count} links`);
      } else {
        let value30;
        let link;
        if (
          ((value30 = h.and_then(
            h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n))),
            (n) => h.clone(h.get(this.offered, n)),
          )),
          value30 != null) &&
          ((link = value30), true)
        ) {
          this.$copy(link.url, link.from);
        }
      }
    } else {
    }
  }
}
const plugin = new CopyLinks();
register({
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
