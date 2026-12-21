import { register, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as rolesLib from "../../kit/roles";
import * as scopeLib from "../../kit/scope";
import { ids_in, migrate } from "../../kit/settings";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["General", ["first", "style"]],
  ["Advanced", ["delay"]],
];
class Demo {
  host = new Host();
  ignored = peopleLib.Picker.named("ignored")
    .withLabels(Object.assign(peopleLib.Labels.defaults(), { list: "Ignored users" }))
    .withFixed(false);
  notify = peopleLib.Picker.named("notify").onlyAtFirst();
  roles = rolesLib.Picker.defaults();
  always = scopeLib.Picker.named("always")
    .withLabels(
      Object.assign(scopeLib.Labels.defaults(), {
        servers: "Always in these servers",
        channels: "Always in these channels",
      }),
    )
    .withFixed(true);
  pickers = [this.ignored, this.notify, this.roles, this.always];

  page() {
    const divider = () => uiLib.row([uiLib.divider()]);
    const rows = [
      uiLib.row([uiLib.muted("Every settings piece of the kit, on one page.")]),
      ...formSections(SECTIONS),
      ...uiLib.group("Look", [
        uiLib.row([
          uiLib.color_setting(
            "Name colour",
            "The colour names are drawn in.",
            "tint",
            this.host.string("tint"),
          ),
        ]),
      ]),
      divider(),
      ...this.ignored.rows("Their messages are hidden."),
      divider(),
      ...this.notify.rows("Whose messages notify you."),
      divider(),
      ...this.roles.rows("Which roles count."),
      divider(),
      ...this.always.rows(""),
    ];
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refresh() {
    for (const picker of this.pickers) picker.refresh(this.host);
    this.page();
  }

  activate() {
    this.host.load(manifest);
    migrate(this.host, "old_tint", "tint", (old: Json) =>
      typeof old === "string" ? uiLib.hex_colour(old) : undefined,
    );
    migrate(this.host, "ignored_ids", "ignored", (old: Json) => {
      if (typeof old !== "string") return;
      const people = ids_in(old).map((id: string) => ({ id, name: "User " + id }));
      return { allow: false, people };
    });
    for (const picker of this.pickers) picker.load(this.host);
    this.refresh();
  }

  handleResults(batch: Batch) {
    const answers = this.host.absorb(batch);
    let redraw = answers.touched();
    for (const [tag, answer] of answers.replies) {
      for (const picker of this.pickers) if (picker.handleResults(tag, answer)) redraw = true;
    }
    if (redraw) this.page();
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "ignore") {
      if (this.ignored.addFromMenu(this.host, input.target, "")) this.page();
      return;
    }
    if (input.kind !== "widget" || input.slot !== "settings.page") return;
    const { id, value } = input;
    if (id === "#opened") return this.refresh();
    if (id === "tint") {
      const colour = uiLib.hex_colour(value);
      if (colour != null) {
        this.host.set("tint", colour);
        this.page();
      }
      return;
    }
    let redraw = this.pickers.some((picker) => picker.handleInput(this.host, id, value));
    // Drain every flag, even when another picker already requested a redraw.
    for (const picker of this.pickers) if (picker.takeRedraw()) redraw = true;
    if (redraw) this.page();
  }
}

const demo = new Demo();
register({
  activate() {
    demo.activate();
  },
  input(input: Input) {
    demo.handleInput(input);
  },
  event(batch) {
    if (batch.results.length) demo.handleResults(batch);
    for (const event of batch.events) {
      const author = h.message(event)?.author;
      if (!author) continue;
      const name = author.display_name ?? author.name;
      demo.ignored.seen(author.id, name, author.avatar ?? "");
      demo.notify.seen(author.id, name, author.avatar ?? "");
    }
  },
});
