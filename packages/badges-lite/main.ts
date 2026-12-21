import { call, register, type Answer, type Cell, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { equal, reason as answerReason } from "../../kit/helpers";
import { Host } from "../../kit/host";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

type Badge = {
  description: string;
  icon: string;
  link?: string;
};

type Profile = {
  person: string;
  name: string;
  own: boolean;
  badges?: Badge[];
  error?: string;
  links: string[];
  drawn?: Json;
};

const host = new Host();
let profile: Profile;

function badgesOf(value: Json) {
  const badges: Badge[] = [];
  if (!Array.isArray(value)) return badges;
  for (const badge of value) {
    if (!badge || typeof badge !== "object" || Array.isArray(badge)) continue;
    const { description, icon, link } = badge;
    if (typeof description !== "string" || !description.trim()) continue;
    badges.push({
      description: description.trim(),
      icon: typeof icon === "string" ? icon : "",
      link: typeof link === "string" && link.startsWith("https://") ? link : undefined,
    });
  }
  return badges;
}

function receive(tag: string, answer: Answer) {
  if (answer === "unsupported") return;
  // Ignore late replies for a different person's dialog.
  if (tag === `who:${profile.person}` && "ok" in answer) {
    const user = answer.ok;
    if (!user || typeof user !== "object" || Array.isArray(user)) return;
    profile.name =
      typeof user.display_name === "string"
        ? user.display_name
        : typeof user.name === "string"
          ? user.name
          : "";
    profile.own = user.own === true;
  } else if (tag === `badges:${profile.person}`) {
    if ("ok" in answer) profile.badges = badgesOf(answer.ok);
    else if ("denied" in answer || "error" in answer)
      profile.error = answerReason(answer) || "Couldn't read their badges.";
  }
}

function draw() {
  const { name, own, badges, error } = profile;
  const title = own ? "Your Badges" : name ? `${name}'s Badges` : "Badges";
  const rows = [ui.row([ui.title(title)])];
  profile.links = [];
  if (error || !badges?.length) {
    rows.push(ui.row([ui.muted(error ?? (badges ? "No badges." : "Loading the badges..."))]));
  } else
    for (const { link, icon, description } of badges) {
      const actions: Cell[] = [];
      if (link) {
        const index = profile.links.push(link) - 1;
        actions.push(ui.small(ui.secondary(`open.${index}`, "Open")));
      }
      rows.push(ui.row([ui.list_row(icon, description, "", false, actions)]));
    }
  const tree = ui.tree(rows);
  if (equal(profile.drawn, tree)) return;
  profile.drawn = tree;
  ui.dialog(tree);
}

register({
  activate() {
    host.load(manifest);
  },
  event(batch) {
    const { replies } = host.absorb(batch);
    for (const [tag, answer] of replies) receive(tag, answer);
    if (replies.length) draw();
  },
  input({ kind, action, target, slot, id }) {
    if (kind === "menu" && action === "badges" && target) {
      const person = discordId(target) ?? target;
      profile = {
        person,
        name: "",
        own: false,
        links: [],
      };
      for (const [method, key] of [
        ["people.get", "who"],
        ["people.badges", "badges"],
      ]) {
        const tag = `${key}:${person}`;
        const answer = host.ask(
          method,
          {
            person,
          },
          tag,
        );
        if (answer) receive(tag, answer);
      }
      draw();
    } else if (kind === "widget" && slot === "dialog" && id?.startsWith("open.")) {
      const index = id.slice(5);
      if (!/^[+-]?\d+$/.test(index)) return;
      const url = profile?.links[Number(index)];
      if (!url) return;
      const error = answerReason(
        call("open.url", {
          url,
        }),
      );
      if (error) ui.toast(`Couldn't open the link: ${error}`);
    }
  },
});
