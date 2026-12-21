import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as rolesLib from "../../kit/roles";
import * as scopeLib from "../../kit/scope";
import * as settingsLib from "../../kit/settings";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["General", ["first", "style"]],
  ["Advanced", ["delay"]],
];
export class Demo {
  host = new hostLib.Host();
  ignored = peopleLib.Picker.default_();
  notify = peopleLib.Picker.default_();
  roles = rolesLib.Picker.default_();
  always = scopeLib.Picker.default_();
  static default_() {
    return Object.assign(new Demo(), {
      host: new hostLib.Host(),
      ignored: peopleLib.Picker.named("ignored")
        .$labels(Object.assign(peopleLib.Labels.default_(), { list: "Ignored users" }))
        .$fixed(false),
      notify: peopleLib.Picker.named("notify").$only_at_first(),
      roles: rolesLib.Picker.default_(),
      always: scopeLib.Picker.named("always")
        .$labels(
          Object.assign(scopeLib.Labels.default_(), {
            servers: "Always in these servers",
            channels: "Always in these channels",
          }),
        )
        .$fixed(true),
    });
  }
  $page() {
    let rows = [uiLib.row([uiLib.muted("Every settings piece of the kit, on one page.")])];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    rows = h.extended(
      rows,
      uiLib.group("Look", [
        uiLib.row([
          uiLib.color_setting(
            "Name colour",
            "The colour names are drawn in.",
            "tint",
            this.host.string("tint"),
          ),
        ]),
      ]),
    );
    rows = h.append(rows, uiLib.row([uiLib.divider()]));
    rows = h.extended(rows, this.ignored.$rows("Their messages are hidden."));
    rows = h.append(rows, uiLib.row([uiLib.divider()]));
    rows = h.extended(rows, this.notify.$rows("Whose messages notify you."));
    rows = h.append(rows, uiLib.row([uiLib.divider()]));
    rows = h.extended(rows, this.roles.$rows("Which roles count."));
    rows = h.append(rows, uiLib.row([uiLib.divider()]));
    rows = h.extended(rows, this.always.$rows(""));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh() {
    this.ignored.$refresh(this.host);
    this.notify.$refresh(this.host);
    this.roles.$refresh(this.host);
    this.always.$refresh(this.host);
    this.$page();
  }
  $activate(_ctx, _activation) {
    try {
      this.host.load(manifest);
      settingsLib.migrate(this.host, "old_tint", "tint", (old) =>
        h.map(h.and_then(h.as_str(old), uiLib.hex_colour), String),
      );
      settingsLib.migrate(this.host, "ignored_ids", "ignored", (old) => {
        try {
          let ids = settingsLib.ids_in(h.requireValue(h.as_str(old)));
          let people = h.collect(h.map(h.iter(ids), (id) => ({ id: id, name: `User ${id}` })));
          return { allow: false, people: people };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.ignored.$load(this.host);
      this.notify.$load(this.host);
      this.roles.$load(this.host);
      this.always.$load(this.host);
      this.$refresh();
      return undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item1 of h.items(answers.replies)) {
      let tag = item1[0];
      let answer = item1[1];
      redraw |=
        this.ignored.$answered(tag, answer) |
        this.notify.$answered(tag, answer) |
        this.roles.$answered(tag, answer) |
        this.always.$answered(tag, answer);
    }
    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      let value2;
      let message;
      if (((value2 = h.message(event)), value2 != null) && ((message = value2), true)) {
        let author = message.author;
        let name = h.otherwise(h.clone(author.display_name), () => h.clone(author.name));
        let avatar = h.clone(author.avatar) ?? "";
        this.ignored.$seen(author.id, name, avatar);
        this.notify.$seen(author.id, name, avatar);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value3 = input;
    if (
      value3?.kind === "menu" &&
      (() => {
        let action = value3.action;
        let target = value3.target;
        return h.equal(action, "ignore");
      })()
    ) {
      let action = value3.action;
      let target = value3.target;

      if (this.ignored.$add_from_menu(this.host, target, "")) {
        this.$page();
      }
    } else if (
      value3?.kind === "widget" &&
      (() => {
        let slot = value3.slot;
        let id = value3.id;
        let value = value3.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value3.slot;
      let id = value3.id;
      let value = value3.value;
      {
        if (h.equal(id, "#opened")) {
          this.$refresh();
          return;
        }

        if (h.equal(id, "tint")) {
          {
            let colour = uiLib.hex_colour(value);
            if (colour != null) {
              this.host.set("tint", colour);
              this.$page();
            }
          }
          return;
        }

        let changed =
          this.ignored.$input(this.host, id, value) ||
          this.notify.$input(this.host, id, value) ||
          this.roles.$input(this.host, id, value) ||
          this.always.$input(this.host, id, value);
        let redraw =
          this.ignored.$take_redraw() |
          this.notify.$take_redraw() |
          this.roles.$take_redraw() |
          this.always.$take_redraw();
        if (changed || redraw) {
          this.$page();
        }
      }
    } else {
    }
  }
}
const plugin = Demo.default_();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
