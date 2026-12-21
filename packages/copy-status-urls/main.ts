import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** The web links written in a text: `https://`, `http://` and `www.` words, without the punctuation a sentence puts after them. */
export function linksIn(text: string) {
  let out: Link[] = [];
  for (const word of h.items(
    h.split(
      text,
      (c: string) => h.is_whitespace(c) || !!(c === "<" || c === ">" || c === '"' || c === "`" || c === "|"),
    ),
  )) {
    const start = h.min(h.filter_map(h.iter(["https://", "http://", "www."]), (p) => h.find(word, p)));
    if (start == null) continue;
    let link = word.slice(start);
    while (true) {
      const before = link;
      link = h.trim_end_matches(link, [".", ",", ";", ":", "!", "?", "*", "_", "~", "'"]);
      for (const nextItem of h.items([
        ["(", ")"],
        ["[", "]"],
        ["{", "}"],
      ])) {
        const [open, close] = nextItem;
        if (h.ends_with(link, close) && h.matches(link, close).count() > h.matches(link, open).count()) {
          link = link.slice(0, h.len(link) - 1);
        }
      }
      if (h.equal(link, before)) break;
    }
    const host = h.trim_start_matches(h.trim_start_matches(link, "https://"), "http://");
    if (h.len(host) < 3 || !h.contains(host, ".")) continue;
    const url = h.starts_with(link, "www.") ? `https://${link}` : link;
    if (!h.contains(out, url)) {
      out.push(url);
    }
  }
  return out;
}

/** The links of a person: their activities' (from the profile), their custom status' (from the member list), their connections' and their bio's. */
export function gather(profile: Json, status: string | undefined, sources: Sources) {
  let out: Link[] = [];
  const add = (url: string, from: string) => {
    if (!out.some((link) => link.url === url)) {
      out = h.append(
        out,
        Object.assign(new Link(), {
          url,
          from,
        }),
      );
    }
  };
  let entry;
  let nextStatus;
  if (sources.status && ((entry = status), entry != null) && ((nextStatus = entry), true)) {
    for (const item of h.items(linksIn(nextStatus))) {
      const url = item;
      add(url, "Custom status");
    }
  }
  for (const activity of h.items(h.iter(h.as_array(h.get(profile, "activities"))))) {
    const name = h.as_str(activity?.name) ?? "Activity";
    {
      let nextEntry;
      let url;
      if (
        sources.streams &&
        ((nextEntry = h.filter(
          h.as_str(activity?.url),
          (url) => h.starts_with(url, "https://") || h.starts_with(url, "http://"),
        )),
        nextEntry != null) &&
        ((url = nextEntry), true)
      ) {
        add(url, `${name} stream`);
      }
    }
    if (sources.status) {
      for (const key of h.items(["details", "state"])) {
        for (const item13 of h.items(linksIn(h.as_str(activity[key]) ?? ""))) {
          const url = item13;
          add(url, h.clone(name));
        }
      }
    }
  }
  if (sources.connections) {
    for (const connection of h.items(h.iter(h.as_array(h.get(profile, "connections"))))) {
      const filterResult = h.filter(
        h.as_str(connection?.url),
        (url) => h.starts_with(url, "https://") || h.starts_with(url, "http://"),
      );
      if (filterResult != null) {
        const url = filterResult;
        add(url, service(h.as_str(connection?.kind) ?? ""));
      }
    }
  }
  if (sources.bio) {
    for (const item of h.items(linksIn(h.as_str(h.get(profile, "bio")) ?? ""))) {
      const url = item;
      add(url, "Bio link");
    }
  }
  return out;
}

/** A connection's service as Discord writes it ("GitHub"), for a row's sub-line. */
export function service(kind: string) {
  const asStrResult = kind.toLowerCase();
  if (asStrResult === "") return "Connected account";
  if (asStrResult === "github") return "GitHub";
  if (asStrResult === "youtube") return "YouTube";
  if (asStrResult === "twitch") return "Twitch";
  if (asStrResult === "tiktok") return "TikTok";
  if (asStrResult === "xbox") return "Xbox";
  if (asStrResult === "playstation" || asStrResult === "playstation-stg") return "PlayStation";
  if (asStrResult === "leagueoflegends") return "League of Legends";
  const other = asStrResult;
  const letters = h.chars(other);
  return h.map(letters.next(), (first) => h.joinText(h.chain(h.chars(first.toUpperCase()), letters))) ?? "";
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
  host = new Host();

  /** The person asked about, and their custom status from the member list. */
  person = "";
  status: string | undefined = undefined;
  offered: Link[] = [];

  /** The page: the manifest's settings in groups. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("What to copy", [form(["streams", "status_text", "connections", "bio"])]);
    rows = h.extended(rows, uiLib.group("Copying", [form(["one_copy", "toast"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  sources() {
    return Object.assign(new Sources(), {
      streams: this.host.boolean("streams"),
      status: this.host.boolean("status_text"),
      connections: this.host.boolean("connections"),
      bio: this.host.boolean("bio"),
    });
  }

  start(person: string) {
    this.person = person;
    this.status = undefined;
    {
      const answer = this.host.ask("people.members", {}, "members");
      if (answer != null) {
        this.handleReply("members", answer);
      }
    }
    {
      const answer = this.host.ask(
        "people.profile",
        {
          person,
        },
        "profile",
      );
      if (answer != null) {
        this.handleReply("profile", answer);
      }
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag === "members") {
        const wanted = discord_id(this.person) ?? this.person;
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const members = answer.ok;
          this.status = h.find_map(h.iter(members), (member) => {
            try {
              const id = h.requireValue(
                h.otherwise(h.as_str(h.get(member, "id")), () => h.as_str(h.get(member, "person"))),
              );
              return h.requireValue(
                h.equal(discord_id(id) ?? id, wanted) ? h.as_str(h.get(member, "activity")) : undefined,
              );
            } catch (error) {
              return h.propagate(error);
            }
          });
        }
      } else if (tag === "profile") {
        let nextProfile;
        if (h.has(answer, "ok")) {
          const profile = answer.ok;
          nextProfile = profile;
        } else {
          nextProfile = null;
        }
        const name = h.filter(h.as_str(h.get(nextProfile, "name")), (n) => !h.is_empty(n)) ?? "They";
        const links = gather(nextProfile, this.status, this.sources());
        this.withFound(name, links);
      } else if (tag === "copy") {
        if (h.has(answer, "denied") || h.has(answer, "error")) {
          const reason = h.reason(answer);
          uiLib.toast(`Error copying URL: ${reason}`);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  withFound(name: string, links: Link[]) {
    const lenResult = links.length;
    if (lenResult === 0) {
      uiLib.toast(`${name} has no links in their status`);
    } else if (lenResult === 1 && this.host.boolean("one_copy")) {
      const link = h.clone(links[0]);
      if (!this.copy(link.url, link.from)) {
        this.offer(name, links);
      }
    } else {
      this.offer(name, links);
    }
  }

  /** Copies; false when the copy was refused, as it is once the click is a few seconds old. */
  copy(text: string, what: string) {
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    if (askResult != null && h.has(askResult, "denied")) return false;
    if (askResult != null && h.has(askResult, "error")) {
      const message = h.reason(askResult);
      uiLib.toast(`Error copying URL: ${message}`);
      return true;
    } else {
      if (this.host.boolean("toast")) {
        uiLib.toast(what.endsWith(" links") ? `Copied ${h.replace(what, " links", " URLs")}` : "Copied URL");
      }
      return true;
    }
  }

  offer(name: string, links: Link[]) {
    let rows = [uiLib.row([uiLib.title(`${name}'s links`)])];
    for (const item of h.items(h.enumerate(h.iter(links)))) {
      const [index, link] = item;
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", uiLib.clip(link.url, 200), uiLib.clip(link.from, 64), false, [
            uiLib.ghost(`copy.${index}`, "Copy"),
          ]),
        ]),
      );
    }
    if (links.length > 1) {
      rows = h.append(rows, uiLib.end_buttons([uiLib.primary("copy.all", "Copy all")]));
    }
    this.offered = links;
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    for (const item of h.items(this.host.absorb(ctx).replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      }
    } else if (input.kind === "menu" && input.action === "copy") {
      const target = input.target;
      this.start(target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "copy.all") {
        const all = this.offered.map((link) => link.url);
        const count = all.length;
        this.copy(all.join("\n"), `${count} links`);
      } else {
        const andThenResult = h.and_then(
          h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n))),
          (n) => h.clone(h.get(this.offered, n)),
        );
        if (andThenResult != null) {
          const link = andThenResult;
          this.copy(link.url, link.from);
        }
      }
    }
  }
}

const plugin = new CopyLinks();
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
