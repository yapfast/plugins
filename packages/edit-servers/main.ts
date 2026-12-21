import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { own_colour } from "../../kit/look";
import * as railLib from "../../kit/rail";
import { server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SERVERS = "servers";
export const SECTIONS = [["Server list", ["guild_list", "add_original_tooltip"]]];
export const CDN = ["cdn.discordapp.com", "media.discordapp.net"];

/** Whether `icon` is a picture on Discord's CDN, the only kind the rail loads. */
export function cdnPicture(icon: string) {
  const nextIcon = icon.trim();
  return (
    nextIcon.length <= 512 &&
    h.is_some_and(
      h.and_then(h.strip_prefix(nextIcon, "https://"), (rest) => h.split(rest, ["/", "?", "#"]).next()),
      (host) => CDN.some((cdn) => h.eq_ignore_ascii_case(host, cdn)),
    )
  );
}

/** A menu target's server: a bare guild, or `discord:<guild>`. */
export function serverOf(target: string) {
  return server_id(target.trim());
}

export function serversOf(answer: Answer) {
  try {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const list = answer.ok;
    return h.collect(
      h.filter_map(h.iter(list), (s) => {
        try {
          return Object.assign(new Server(), {
            id: h.requireValue(h.as_str(h.get(s, "id"))),
            name: h.as_str(h.get(s, "name")) ?? "",
            icon: h.as_str(h.get(s, "icon")) ?? "",
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** Yapfast's tabs cell (the kit has no builder for it). */
export function tabs(id: string, pages: any) {
  const nextPages = h.collect(
    h.map(h.iter(pages), (item) => {
      const [label, rows] = item;
      return {
        label,
        rows,
      };
    }),
  );
  return {
    kind: "tabs",
    id,
    tabs: nextPages,
  };
}

export class Edit {
  name = "";
  icon = "";
  colour = "";

  withName() {
    const name = this.name.trim();
    return name.length !== 0 ? uiLib.clip(name, railLib.PlaceMark.NAME_CHARS) : undefined;
  }

  withIcon() {
    return cdnPicture(this.icon) ? this.icon.trim() : undefined;
  }

  withColour() {
    return own_colour(this.colour);
  }

  /** Whether it changes anything the rail can show. */
  isEmpty() {
    return this.withName() == null && this.withIcon() == null && this.withColour() == null;
  }

  /** The mark for `id`, with the original name as a tooltip line when asked. */
  mark(id: string, original: string | undefined, tooltip: boolean) {
    let mark = railLib.PlaceMark.server(id);
    const name = this.withName();
    if (name != null) {
      let entry;
      let nextOriginal;
      if (
        tooltip &&
        ((entry = h.filter(original, (original7) => original7.length !== 0 && original7 !== name)),
        entry != null) &&
        ((nextOriginal = entry), true)
      ) {
        mark = mark.withTooltip(`Originally ${nextOriginal}`);
      }
      mark = mark.withName(name);
    }
    const icon = this.withIcon();
    if (icon != null) {
      mark = mark.withIcon(icon);
    }
    const colour = this.withColour();
    if (colour != null) {
      mark = mark.withColour(colour);
    }
    return mark;
  }

  /** What the edit changes, for its row on the page. */
  summary() {
    let parts = [];
    const name = this.withName();
    if (name != null) {
      parts.push(`Name ${uiLib.clip(name, 32)}`);
    }
    if (this.withIcon() != null) {
      parts.push("icon");
    }
    const colour = this.withColour();
    if (colour != null) {
      parts.push(colour);
    }
    return parts.join(" \u{b7} ");
  }
}

export class Server {
  id = "";
  name = "";
  icon = "";
}

export class EditServers {
  host = new Host();
  servers: Server[] = [];

  /** Whom the open dialog edits, and what it holds so far. */
  editing: [string, Edit] | undefined = undefined;

  /** Whether the dialog asks to reset every server. */
  confirming = false;

  /** The tiles marked now, to take back the ones no longer changed. */
  marked: string[] = [];

  /** The server picked on the page, to edit. */
  picked = "";
  page_open = false;

  edits() {
    return h.records(getStored(this.host, "edits"), Edit);
  }

  save(edits: Record<string, Edit>) {
    putStored(this.host, "edits", edits);
  }

  server(id: string) {
    return this.servers.find((server) => server.id === id);
  }

  nameOf(id: string) {
    return h.otherwise(
      h.filter(
        h.map(this.server(id), (server) => h.clone(server.name)),
        (name) => !h.is_empty(name),
      ),
      () => "The server",
    );
  }

  askServers() {
    const answer = this.host.ask("servers.list", {}, SERVERS);
    if (answer != null) {
      this.listed(answer);
    }
  }

  listed(answer: Answer) {
    const list = serversOf(answer);
    if (list != null) {
      this.servers = list;
      this.apply();
      this.redraw();
    }
  }

  /** Puts the marks on the rail: one per changed server; takes back the ones that are no longer changed (or all, with the Server list switch off). */
  apply() {
    const edits = this.host.boolean("guild_list") ? this.edits() : Object.create(null);
    const tooltip = this.host.boolean("add_original_tooltip");
    const wanted = h.collect(
      h.map(
        h.filter(h.iter(edits), (item) => {
          const edit = item[1];
          return !h.is_empty(edit);
        }),
        (item) => {
          const id = item[0];
          return h.clone(id);
        },
      ),
    );
    for (const item of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      const id = item;
      if (!h.contains(wanted, id)) {
        railLib.clear("Server", id).done();
      }
    }
    for (const item of wanted) {
      const id = item;
      const original = h.map(this.server(id), (server) => h.clone(server.name));
      edits[id].mark(id, original, tooltip).send();
    }
    this.marked = wanted;
  }

  labelOf(server: Server) {
    if (h.filter(h.iter(this.servers), (other) => other.name === server.name).count() > 1)
      return `${server.name} · ${server.id}`;
    return server.name;
  }

  pickerOptions() {
    return this.servers.map((server) => [this.labelOf(server), server.icon]);
  }

  /** The plugin's page: the settings, Changed Servers with Edit and Remove on each, a server to edit by name, and Reset all. */
  page() {
    const edits = this.edits();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes are on this computer only. The new name, icon and tint show on the server's tile on the rail.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    const changed = h.collect(
      h.filter(h.iter(edits), (item) => {
        const edit = item[1];
        return !h.is_empty(edit);
      }),
    );
    const caption = changed.length === 0 ? "Changed Servers" : `Changed Servers · ${changed.length}`;
    rows.push(uiLib.row([uiLib.caption(caption)]));
    if (changed.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "pencil",
            "No server changed yet",
            "Pick one below, or right-click a server and choose Local server settings.",
          ),
        ]),
      );
    }
    for (const item of changed) {
      const [id, edit] = item;
      const picture =
        h.otherwise(edit.withIcon(), () => h.map(this.server(id), (server) => h.clone(server.icon))) ?? "";
      const name = h.otherwise(
        h.filter(
          h.map(this.server(id), (server) => h.clone(server.name)),
          (name) => !h.is_empty(name),
        ),
        () => `Server ${id}`,
      );
      rows.push(
        uiLib.row([
          uiLib.list_row(picture, name, edit.summary(), false, [
            uiLib.ghost(`open.${id}`, "Edit"),
            uiLib.ghost(`remove.${id}`, "Remove"),
          ]),
        ]),
      );
    }
    if (this.servers.length !== 0) {
      const options = this.pickerOptions();
      const value = h.map(this.server(this.picked), (server) => this.labelOf(server)) ?? "";
      rows.push(uiLib.row([uiLib.caption("Edit a server")]));
      rows.push(
        uiLib.row([
          uiLib.picker_with_icons("pick", "Server", options, value),
          uiLib.primary("edit_picked", "Edit"),
        ]),
      );
    }
    if (changed.length !== 0) {
      rows.push(
        uiLib.row([
          uiLib.setting(
            "Reset all",
            "Every changed server goes back to how Discord shows it.",
            uiLib.small(uiLib.danger("reset_all", "Reset")),
          ),
        ]),
      );
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** EditServers' "Change Server Settings" window: the server's name under the header, a Server tab (name, icon) and a Colour tab, and Save. */
  dialog() {
    const editing = this.editing;
    if (editing == null) return;
    const [id, edit] = editing;
    const original = this.nameOf(id);
    const picture = h.map(this.server(id), (server) => h.clone(server.icon)) ?? "";
    let server = uiLib.group("Server Name", [
      uiLib.row([uiLib.input("name", uiLib.clip(original, 64), edit.name)]),
    ]);
    server = h.extended(
      server,
      uiLib.group("Server Icon", [
        uiLib.row([uiLib.input("icon", uiLib.clip(picture, 64), edit.icon)]),
        uiLib.row([
          uiLib.muted(
            "A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.",
          ),
        ]),
      ]),
    );
    const colour = uiLib.group("Server Colour", [
      uiLib.row([uiLib.color("colour", edit.colour)]),
      uiLib.row([uiLib.muted("Tints the server's tile while it sits in an open folder.")]),
    ]);
    const rows = [
      uiLib.row([uiLib.title("Local server settings")]),
      uiLib.row([uiLib.muted(original)]),
      uiLib.row([
        tabs("tab", [
          ["Server", server],
          ["Colour", colour],
        ]),
      ]),
      uiLib.end_buttons([uiLib.danger("reset", "Reset server"), uiLib.primary("save", "Save")]),
    ];
    uiLib.dialog(uiLib.tree(rows));
  }

  open(id: string) {
    if (id.length === 0) return;
    this.confirming = false;
    const edit = h.clone(h.get(this.edits(), id)) ?? new Edit();
    this.editing = [id, edit];
    if (this.server(id) == null) {
      this.askServers();
    }
    this.dialog();
  }

  remove(id: string) {
    const edits = this.edits();
    const had = h.remove(edits, id) != null;
    if (had) {
      this.save(edits);
      this.apply();
    }
    return had;
  }

  redraw() {
    if (this.page_open) {
      this.page();
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.apply();
    this.page();
    this.askServers();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.equal(tag, SERVERS)) {
        this.listed(answer);
      }
    }
    if (answers.touched()) {
      this.apply();
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "server_join" || event.kind === "server_remove") {
      this.askServers();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      const id = serverOf(target);
      if (action === "edit") {
        this.open(id);
      } else if (action === "reset") {
        if (this.remove(id)) {
          this.redraw();
          uiLib.toast(`Reset ${this.nameOf(id)}`);
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.page_open = true;
        this.askServers();
        this.page();
      } else if (id === "pick") {
        this.picked =
          h.map(
            this.servers.find((server) => h.equal(this.labelOf(server), value)),
            (server) => h.clone(server.id),
          ) ?? "";
      } else if (id === "edit_picked") {
        const picked = this.picked;
        this.open(picked);
      } else if (id === "reset_all") {
        this.editing = undefined;
        this.confirming = true;
        uiLib.dialog(
          uiLib.tree([
            uiLib.row([uiLib.title("Reset all")]),
            uiLib.row([uiLib.text("Are you sure you want to reset all Servers?")]),
            uiLib.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
          ]),
        );
      } else {
        const server = h.strip_prefix(id, "open.");
        if (server != null) {
          this.open(server);
        } else {
          const server = h.strip_prefix(id, "remove.");
          if (server != null) {
            this.remove(server);
            this.page();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && this.confirming) {
      const id = input.id;
      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (id === "reset_all_yes") {
        this.save(Object.create(null));
        this.apply();
        this.page();
        uiLib.toast("Reset every changed server");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = this.editing;
      if (editing == null) return;
      const [server, edit] = editing;
      if (id === "name") {
        edit.name = value;
      } else if (id === "icon") {
        edit.icon = value;
      } else if (id === "colour") {
        const colour = uiLib.hex_colour(value);
        if (colour != null) {
          edit.colour = colour;
        } else if (value.trim().length === 0) {
          edit.colour = h.clear(edit.colour);
        }
      } else if (id === "save" || id === "reset") {
        const nextEdit = h.clone(edit);
        const edits = this.edits();
        const saved = id === "save" && !h.is_empty(nextEdit);
        const droppedIcon = id === "save" && !h.is_empty(nextEdit.icon.trim()) && nextEdit.withIcon() == null;
        if (saved) {
          h.insert(edits, h.clone(server), nextEdit);
        } else {
          h.remove(edits, server);
        }
        this.save(edits);
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        this.apply();
        this.page();
        const name = this.nameOf(server);
        uiLib.toast(
          (() => {
            if (droppedIcon)
              return `Saved ${name}, but the icon is not a Discord CDN picture, so the rail keeps the old one`;
            if (saved) return `Saved ${name}'s Local server settings`;
            return `Reset ${name}`;
          })(),
        );
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.editing = undefined;
      this.confirming = false;
    }
  }
}

const plugin = new EditServers();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
