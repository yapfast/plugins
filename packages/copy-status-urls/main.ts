import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_str as asString,
  chain,
  chars as characters,
  equal,
  filter as filterValue,
  find_map as findMap,
  get as getField,
  has as hasField,
  iter as sequence,
  joinText,
  map as mapValue,
  parse as parseInteger,
  reason as answerReason,
  replace as replaceText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

/** The web links written in a text: `https://`, `http://` and `www.` words, without the punctuation a sentence puts after them. */
export function linksIn(text: string) {
  const links = new Set<string>();
  for (const word of text.split(/[\s<>"`|]+/u)) {
    const start = word.search(/https?:\/\/|www\./);
    if (start < 0) continue;
    let link = word.slice(start),
      previous;
    do {
      previous = link;
      link = link.replace(/[.,;:!?*_~']+$/, "");
      for (const [open, close] of [
        ["(", ")"],
        ["[", "]"],
        ["{", "}"],
      ]) {
        if (link.endsWith(close) && link.split(close).length > link.split(open).length)
          link = link.slice(0, -1);
      }
    } while (previous !== link);
    const host = link.replace(/^https?:\/\//, "");
    if (host.length >= 3 && host.includes(".")) links.add(link.startsWith("www.") ? "https://" + link : link);
  }
  return [...links];
}

/** The links of a person: their activities' (from the profile), their custom status' (from the member list), their connections' and their bio's. */
export function gather(profile: Json, status: string | undefined, sources: Sources) {
  const out: Link[] = [];
  const add = (url: string, from: string) => {
    if (!out.some((link) => link.url === url)) {
      out.push({
        url,
        from,
      });
    }
  };
  if (sources.status && status) for (const url of linksIn(status)) add(url, "Custom status");
  for (const activity of asArray(getField(profile, "activities")) ?? []) {
    const name = asString(activity?.name) ?? "Activity";
    const url = asString(activity?.url);
    if (sources.streams && url && /^https?:\/\//.test(url)) add(url, `${name} stream`);
    if (sources.status) {
      for (const key of ["details", "state"]) {
        for (const url of linksIn(asString(activity[key]) ?? "")) {
          add(url, name);
        }
      }
    }
  }
  if (sources.connections) {
    for (const connection of asArray(getField(profile, "connections")) ?? []) {
      const match = filterValue(
        asString(connection?.url),
        (url) => url.startsWith("https://") || url.startsWith("http://"),
      );
      if (match != null) {
        add(match, service(asString(connection?.kind) ?? ""));
      }
    }
  }
  if (sources.bio) {
    for (const url of linksIn(asString(getField(profile, "bio")) ?? "")) {
      add(url, "Bio link");
    }
  }
  return out;
}

/** A connection's service as Discord writes it ("GitHub"), for a row's sub-line. */
export function service(kind: string) {
  const text = kind.toLowerCase();
  if (text === "") return "Connected account";
  if (text === "github") return "GitHub";
  if (text === "youtube") return "YouTube";
  if (text === "twitch") return "Twitch";
  if (text === "tiktok") return "TikTok";
  if (text === "xbox") return "Xbox";
  if (text === "playstation" || text === "playstation-stg") return "PlayStation";
  if (text === "leagueoflegends") return "League of Legends";
  const letters = characters(text);
  return mapValue(letters.next(), (first) => joinText(chain(characters(first.toUpperCase()), letters))) ?? "";
}

export type Link = {
  url: string;
  from: string;
};

export type Sources = {
  streams: boolean;
  status: boolean;
  connections: boolean;
  bio: boolean;
};

const currentHost = new Host();
/** The person asked about, and their custom status from the member list. */
let currentPerson = "";

let currentStatus: string | undefined;
let offered: Link[] = [];
/** The page: the manifest's settings in groups. */
function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("What to copy", [form(["streams", "status_text", "connections", "bio"])]);
  rows.push(...ui.group("Copying", [form(["one_copy", "toast"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function onSources(): Sources {
  return {
    streams: currentHost.boolean("streams"),
    status: currentHost.boolean("status_text"),
    connections: currentHost.boolean("connections"),
    bio: currentHost.boolean("bio"),
  };
}

function onStart(person: string) {
  currentPerson = person;
  currentStatus = undefined;
  {
    const answer = currentHost.ask("people.members", {}, "members");
    if (answer != null) {
      handleReply("members", answer);
    }
  }
  {
    const answer = currentHost.ask(
      "people.profile",
      {
        person,
      },
      "profile",
    );
    if (answer != null) {
      handleReply("profile", answer);
    }
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "members") {
    const wanted = discordId(currentPerson) ?? currentPerson;
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const members = answer.ok;
      currentStatus = findMap(sequence(members), (member) => {
        const id = asString(getField(member, "id")) ?? asString(getField(member, "person"));
        if (id == null) return;
        const value = equal(discordId(id) ?? id, wanted) ? asString(getField(member, "activity")) : undefined;
        if (value == null) return;
        return value;
      });
    }
  } else if (tag === "profile") {
    let nextProfile;
    if (answer !== "unsupported" && "ok" in answer) {
      const profile = answer.ok;
      nextProfile = profile;
    } else {
      nextProfile = null;
    }
    const name = (asString(getField(nextProfile, "name")) || undefined) ?? "They";
    const links = gather(nextProfile, currentStatus, onSources());
    withFound(name, links);
  } else if (tag === "copy") {
    if ((answer !== "unsupported" && "denied" in answer) || (answer !== "unsupported" && "error" in answer)) {
      const reason = answerReason(answer);
      ui.toast(`Error copying URL: ${reason}`);
    }
  }
}

function withFound(name: string, links: Link[]) {
  const count = links.length;
  if (count === 0) {
    ui.toast(`${name} has no links in their status`);
  } else if (count === 1 && currentHost.boolean("one_copy")) {
    const link = links[0];
    if (!copy(link.url, link.from)) {
      offer(name, links);
    }
  } else {
    offer(name, links);
  }
}
/** Copies; false when the copy was refused, as it is once the click is a few seconds old. */
function copy(text: string, what: string) {
  const reply = currentHost.ask(
    "clipboard.write",
    {
      text,
    },
    "copy",
  );
  if (reply != null && hasField(reply, "denied")) return false;
  if (reply != null && hasField(reply, "error")) {
    const message = answerReason(reply);
    ui.toast(`Error copying URL: ${message}`);
    return true;
  } else {
    if (currentHost.boolean("toast")) {
      ui.toast(what.endsWith(" links") ? `Copied ${replaceText(what, " links", " URLs")}` : "Copied URL");
    }
    return true;
  }
}

function offer(name: string, links: Link[]) {
  const rows = [ui.row([ui.title(`${name}'s links`)])];
  for (const [index, link] of links.entries()) {
    rows.push(
      ui.row([
        ui.list_row("", ui.clip(link.url, 200), ui.clip(link.from, 64), false, [
          ui.ghost(`copy.${index}`, "Copy"),
        ]),
      ]),
    );
  }
  if (links.length > 1) {
    rows.push(ui.end_buttons([ui.primary("copy.all", "Copy all")]));
  }
  offered = links;
  ui.dialog(ui.tree(rows));
}

function handleResults(batch: Batch) {
  for (const [tag, answer] of currentHost.absorb(batch).replies) {
    handleReply(tag, answer);
  }
}

register({
  activate() {
    currentHost.load(manifest);
    page();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        page();
      }
    } else if (input.kind === "menu" && input.action === "copy") {
      const target = input.target;
      onStart(target);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "copy.all") {
        const all = offered.map((link) => link.url);
        const count = all.length;
        copy(all.join("\n"), `${count} links`);
      } else {
        const link = mapValue(parseInteger(stripPrefix(id, "copy.")), (n) => offered[n]);
        if (link != null) {
          copy(link.url, link.from);
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
