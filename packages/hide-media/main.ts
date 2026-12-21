import { type Fields, register } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import { redecorate } from "../../kit/index";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

/** A message id as kept: the digits, whatever prefix the surface gave it. */
export function key(id: string) {
  return discordId(id) ?? id;
}

const host = new Host();
let ids: string[] = [];

function save() {
  putStored(host, "ids", ids);
  redecorate();
}

function toggle(message: string) {
  const id = key(message);
  const index = ids.indexOf(id);
  if (index >= 0) ids.splice(index, 1);
  else {
    ids.push(id);
    const limit = Math.max(50, integerSetting(host, "most"));
    if (ids.length > limit) ids.splice(0, ids.length - limit);
  }
  save();
}

function draw() {
  if (host.boolean("button")) {
    ui.set_slot(
      "message.actions",
      ui.tree([
        ui.row([
          ui.tip(ui.icon_button("toggle", "image", "Hide media / show media"), "Hide media / show media"),
        ]),
      ]),
    );
  } else {
    ui.clear_slot("message.actions");
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    ids = getStored(host, "ids") ?? [];
    draw();
  },
  event(batch) {
    if (host.absorb(batch).touched()) {
      draw();
      redecorate();
    }
  },
  decorate({ message }): Fields | void {
    if (!ids.includes(key(message))) return;
    if (!host.boolean("placeholder"))
      return {
        hide_media: true,
      };
    const tree = ui.tree([ui.row([ui.muted("Media Hidden"), ui.link("toggle", "Show Media")])]);
    return {
      hide_media: true,
      tree,
    };
  },
  input(input: Input) {
    if (input.kind === "widget" && input.id === "toggle") toggle(input.subject);
  },
  command() {
    const count = ids.length;
    ids = [];
    save();
    return {
      notice: {
        text: `Showing the media of ${count} messages again`,
      },
    };
  },
});
