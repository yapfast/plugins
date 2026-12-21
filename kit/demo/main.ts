import { register, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { message } from "../helpers";
import { formSections } from "../form";
import { Host } from "../host";
import * as peopleLib from "../people";
import * as rolesLib from "../roles";
import * as scopeLib from "../scope";
import { ids_in, migrate } from "../settings";
import * as uiLib from "../ui";

export const SECTIONS = [
  ["General", ["first", "style"]],
  ["Advanced", ["delay"]],
];

const host = new Host();
const ignored = peopleLib.Picker.named("ignored")
  .withLabels(Object.assign(peopleLib.Labels.defaults(), { list: "Ignored users" }))
  .withFixed(false);
const notify = peopleLib.Picker.named("notify").onlyAtFirst();
const roles = rolesLib.Picker.defaults();
const always = scopeLib.Picker.named("always")
  .withLabels(
    Object.assign(scopeLib.Labels.defaults(), {
      servers: "Always in these servers",
      channels: "Always in these channels",
    }),
  )
  .withFixed(true);
const pickers = [ignored, notify, roles, always];

function page() {
  const divider = () => uiLib.row([uiLib.divider()]);
  const rows = [
    uiLib.row([uiLib.muted("Every settings piece of the kit, on one page.")]),
    ...formSections(SECTIONS),
    ...uiLib.group("Look", [
      uiLib.row([
        uiLib.color_setting("Name colour", "The colour names are drawn in.", "tint", host.string("tint")),
      ]),
    ]),
    divider(),
    ...ignored.rows("Their messages are hidden."),
    divider(),
    ...notify.rows("Whose messages notify you."),
    divider(),
    ...roles.rows("Which roles count."),
    divider(),
    ...always.rows(""),
  ];
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function refresh() {
  for (const picker of pickers) picker.refresh(host);
  page();
}

function activate(): undefined {
  host.load(manifest);
  migrate(host, "old_tint", "tint", (old: Json) =>
    typeof old === "string" ? uiLib.hex_colour(old) : undefined,
  );
  migrate(host, "ignored_ids", "ignored", (old: Json) => {
    if (typeof old !== "string") return;
    const people = ids_in(old).map((id: string) => ({ id, name: "User " + id }));
    return { allow: false, people };
  });
  for (const picker of pickers) picker.load(host);
  refresh();
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    for (const picker of pickers) if (picker.handleResults(tag, answer)) redraw = true;
  }
  if (redraw) page();
}

function handleInput(input: Input): undefined {
  if (input.kind === "menu" && input.action === "ignore") {
    if (ignored.addFromMenu(host, input.target, "")) page();
    return;
  }
  if (input.kind !== "widget" || input.slot !== "settings.page") return;
  const { id, value } = input;
  if (id === "#opened") {
    refresh();
    return;
  }
  if (id === "tint") {
    const colour = uiLib.hex_colour(value);
    if (colour != null) {
      host.set("tint", colour);
      page();
    }
    return;
  }
  let redraw = pickers.some((picker) => picker.handleInput(host, id, value));
  // Drain every flag, even when another picker already requested a redraw.
  for (const picker of pickers) if (picker.takeRedraw()) redraw = true;
  if (redraw) page();
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) {
      const author = message(event)?.author;
      if (!author) continue;
      const name = author.display_name ?? author.name;
      ignored.seen(author.id, name, author.avatar ?? "");
      notify.seen(author.id, name, author.avatar ?? "");
    }
  },
});
