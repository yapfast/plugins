import { register, type Answer, type Batch, type Person } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import {
  Host,
  appNowMs,
  getStored,
  integerSetting,
  putStored,
  settingField,
  settingRows,
} from "../../kit/host";
import { refresh_identity } from "../../kit/index";
import * as peopleLib from "../../kit/people";
import { migrate } from "../../kit/settings";
import { discord_id, is_snowflake } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const DATABASE = "https://userpfp.github.io/UserPFP/source/data.json";
export const IMAGES = "https://raw.githubusercontent.com/UserPFP/img/main/Avatars/";
export const SERVER = "https://discord.gg/userpfp-1129784704267210844";
export const SUPPORT = "https://ko-fi.com/coolesding";

/** An address as kept: just the extension for the database's usual shape. */
export function pack(id: string, url: string) {
  try {
    const usual = h.and_then(
      h.and_then(h.strip_prefix(url, IMAGES), (rest) => h.split_once(rest, "/")),
      (item) => {
        try {
          const [first, rest] = item;
          const name = h.requireValue(h.strip_prefix(h.requireValue(h.strip_prefix(rest, id)), "."));
          return h.starts_with(id, first) &&
            !h.is_empty(name) &&
            !h.contains(name, "/") &&
            !h.contains(name, "?")
            ? name
            : undefined;
        } catch (error) {
          return h.propagate(error);
        }
      },
    );
    return h.otherwise(usual, () => url);
  } catch (error) {
    return h.propagate(error);
  }
}

/** The address a packed entry stands for. */
export function unpack(id: string, packed: string) {
  if (packed.startsWith("https://")) return packed;
  return `${IMAGES}${id.slice(0, 1)}/${id}.${packed}`;
}

/** The database's JSON, packed. */
export function readDatabase(body: number[] | Uint8Array) {
  try {
    const value = h.requireValue(h.ok(h.json_from_slice(body)));
    const avatars = h.requireValue(h.as_object(value?.avatars));
    return h.dictionary(
      h.map(
        h.filter(h.iter(avatars), (item) => {
          const [id, url] = item;
          return is_snowflake(id) && h.is_some_and(h.as_str(url), (u) => h.starts_with(u, "https://"));
        }),
        (item) => {
          const [id, url] = item;
          return [h.clone(id), pack(id, h.as_str(url) ?? "")];
        },
      ),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** Discord's default avatar for an ID, as its clients draw a person without one. */
export function defaultAvatar(person: string) {
  const id = h.parse(person) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}

export class Pfp {
  host = new Host();
  db: Record<string, string> | undefined = undefined;
  fetching = false;

  /** The person the Custom Avatar window edits, and the address typed. */
  editing: [string, string] | undefined = undefined;

  /** Their avatar as Discord has it, for the window's Original. */
  original = "";

  /** Their name, for the preview's initials. */
  who = "";

  /** The people with an avatar of your own, by name with their picture (the addresses are in storage `local`). */
  avatars = peopleLib.Picker.defaults();

  static defaults() {
    return Object.assign(new Pfp(), {
      host: new Host(),
      db: undefined,
      fetching: false,
      editing: undefined,
      original: "",
      who: "",
      avatars: peopleLib.Picker.named("avatars")
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Avatars of your own",
            add: "Set an avatar for",
            empty_except: "Nobody yet. Pick someone below, or choose Set avatar in a person's menu.",
          }),
        )
        .withFixed(false),
    });
  }

  withDb() {
    if (this.db == null) {
      this.db = getStored(this.host, "db") ?? Object.create(null);
    }
    return this.db;
  }

  mine(id: string) {
    const local = getStored(this.host, "local") ?? Object.create(null);
    const filterResult = h.filter(h.get(local, id), (url) => h.starts_with(url, "https://"));
    if (filterResult != null) {
      const url = filterResult;
      return h.clone(url);
    }
    return h.filter(
      h.map(
        settingRows(this.host, "mine").find((row) => h.equal(discord_id(settingField(row, "person")), id)),
        (row) => settingField(row, "url"),
      ),
      (url) => h.starts_with(url, "https://"),
    );
  }

  maybeFetch() {
    if (this.fetching || !this.host.boolean("database")) return;
    const at = getStored(this.host, "db_at") ?? 0;
    const now = appNowMs();
    const every = Math.trunc(Math.max(integerSetting(this.host, "hours"), 1)) * 3_600_000;
    if (now === 0 || (at !== 0 && h.saturating_sub(now, at) < every)) return;
    this.fetching = true;
    const chosen = this.host.string("database_url");
    const url = chosen.trim().startsWith("https://") ? chosen.trim() : DATABASE;
    const request = h.http_HttpRequest_get(url);
    const answer = this.host.ask("http.fetch", request, "db");
    if (answer != null) {
      this.arrived(answer);
    }
  }

  arrived(answer: Answer) {
    this.fetching = false;
    if (!h.has(answer, "ok")) return;
    const value = answer.ok;
    if (h.failed(value)) return;
    const response = value;
    if (h.get(response, "status") !== 200) {
      h.log_warn(`UserPFP: the database answered ${h.get(response, "status")}`);
      return;
    }
    const nextBody = h.http_body(response);
    if (!Array.isArray(nextBody) && !(nextBody instanceof Uint8Array)) {
      h.log_warn("UserPFP: failed to read the database");
      return;
    }
    const readDatabaseResult = readDatabase(nextBody);
    if (readDatabaseResult == null) {
      h.log_warn("UserPFP: the database made no sense");
      return;
    }
    const db = readDatabaseResult;
    putStored(this.host, "db", db);
    putStored(this.host, "db_at", appNowMs());
    this.db = db;
    refresh_identity(undefined);
  }

  /** The original's Custom Avatar window: Original → Local, the address under "Enter PNG/GIF URL", and Delete (when one is set) and Save. */
  drawDialog() {
    const editing = this.editing;
    if (editing == null) return;
    const [id, url] = editing;
    const set = h.contains_key(getStored(this.host, "local") ?? Object.create(null), id);
    const cdn = (src: string) =>
      ["https://cdn.discordapp.com/", "https://media.discordapp.net/"].some((cdn) => h.starts_with(src, cdn));
    const local = this.mine(id) ?? "";
    let nextLocal;
    if (cdn(local)) {
      nextLocal = local;
    } else if (h.is_empty(local)) {
      nextLocal = this.original;
    } else {
      nextLocal = "";
    }
    const original = this.original.length === 0 ? defaultAvatar(id) : this.original;
    const local16 = h.is_empty(nextLocal) && this.mine(id) == null ? h.clone(original) : nextLocal;
    const who = this.who.length === 0 ? id : this.who;
    const preview = (src: string, ringed: boolean) => ({
      kind: "tile",
      src,
      text: who,
      round: true,
      width: 96,
      height: 80,
      selected: ringed,
    });
    const pair = uiLib.row([preview(original, false), uiLib.heading("→"), preview(local16, true)]);
    pair.center = true;
    const labels = uiLib.row([uiLib.caption("ORIGINAL"), uiLib.caption("→"), uiLib.caption("LOCAL")]);
    labels.center = true;
    let rows = [uiLib.row([uiLib.title("Custom Avatar")]), pair, labels];
    rows.push(uiLib.row([uiLib.caption("Enter PNG/GIF URL")]));
    rows.push(uiLib.row([uiLib.input("url", "https://example.com/image.png", url)]));
    let buttons = [];
    if (set) {
      buttons.push(uiLib.danger("delete", "Delete"));
    }
    buttons.push(uiLib.primary("save", "Save"));
    rows.push(uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }

  personAnswered(answer: Answer) {
    if (h.has(answer, "ok")) {
      const person = answer.ok;
      this.who =
        h.otherwise(h.as_str(h.get(person, "display_name")), () => h.as_str(h.get(person, "name"))) ?? "";
      this.original =
        h.filter(h.as_str(h.get(person, "avatar")), (avatar) => h.starts_with(avatar, "https://")) ?? "";
    }
  }

  /** The plugin's page: the original's about notice and buttons, the settings, then the people with avatars of your own. */
  drawPage() {
    let rows = [
      uiLib.row([uiLib.muted("Using the set avatar feature is local only meaning only you see it change.")]),
      uiLib.end_buttons([
        uiLib.link_button("join", "Join UserPFP server"),
        uiLib.secondary("support", "Support UserPFP here"),
      ]),
    ];
    rows = h.extended(
      rows,
      uiLib.group("Database", [uiLib.row([uiLib.settings_form(["database", "hours", "own"])])]),
    );
    rows = h.extended(
      rows,
      this.avatars.rows(
        "Used before the database. Pick a person to give them an avatar; Remove takes it away.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** Once: the old typed-ID list's rows join your avatars; then the picker lists exactly the people who have one. */
  settleAvatars() {
    migrate(this.host, "mine", "mine_rows", h.to_owned);
    const local = getStored(this.host, "local") ?? Object.create(null);
    let changed = false;
    const rows = getStored(this.host, "mine_rows");
    if (rows != null && Array.isArray(rows)) {
      for (const row of rows) {
        const person = h.as_str(row?.person) ?? "";
        const url = (h.as_str(row?.url) ?? "").trim();
        const discordIdResult = discord_id(person.trim());
        if (discordIdResult != null) {
          const id = discordIdResult;
          if (h.starts_with(url, "https://")) {
            h.entry(local, id).orInsertWith(() => url);
          }
        }
      }
      putStored(this.host, "local", local);
      putStored(this.host, "mine_rows", null);
      changed = true;
    }
    const before = this.avatars.people.people.length;
    h.retain(this.avatars.people.people, (person) => h.contains_key(local, person.id));
    for (const item of h.items(h.keys(local))) {
      const id = item;
      if (!this.avatars.listed(id)) {
        this.avatars.people.people.push(
          Object.assign(new peopleLib.Person(), {
            id: h.clone(id),
            name: `User ${id}`,
          }),
        );
        changed = true;
      }
    }
    if (changed || !h.equal(before, this.avatars.people.people.length)) {
      const list = h.clone(this.avatars.people);
      putStored(this.host, "avatars", list);
    }
  }

  /** The Custom Avatar window for `id`. */
  edit(id: string) {
    this.original = h.clear(this.original);
    this.who = h.clear(this.who);
    const answer = this.host.ask(
      "people.get",
      {
        person: id,
      },
      "person",
    );
    if (answer != null) {
      this.personAnswered(answer);
    }
    const local = getStored(this.host, "local") ?? Object.create(null);
    const url = h.clone(h.get(local, id)) ?? "";
    this.editing = [id, url];
    this.drawDialog();
  }

  identity(request: Person) {
    try {
      const id = h.requireValue(discord_id(request.person));
      const url = this.mine(id);
      if (url != null)
        return {
          avatar: url,
        };
      if (!this.host.boolean("database") || (request.own && !this.host.boolean("own"))) return;
      this.maybeFetch();
      const packed = h.clone(h.requireValue(h.get(this.withDb(), id)));
      return {
        avatar: unpack(id, packed),
      };
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.withDb();
    this.avatars.load(this.host);
    this.settleAvatars();
    this.drawPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      refresh_identity(undefined);
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "db") {
        this.arrived(answer);
      } else if (this.avatars.handleResults(tag, answer)) {
        this.drawPage();
      } else if (tag === "person" && this.editing != null) {
        this.personAnswered(answer);
        this.drawDialog();
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "set") {
      const target = input.target;
      const id = discord_id(target) ?? target;
      this.edit(id);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.avatars.refresh(this.host);
        this.drawPage();
      } else if (id === "join" || id === "support") {
        const url = id === "join" ? SERVER : SUPPORT;
        this.host.ask(
          "open.url",
          {
            url,
          },
          "open",
        );
      } else {
        const before = this.avatars.people.people.map((person) => h.clone(person.id));
        if (this.avatars.handleInput(this.host, id, value)) {
          const now = this.avatars.people.people.map((person) => h.clone(person.id));
          const added = h.clone(now.find((nextId) => !h.contains(before, nextId)));
          if (added != null) {
            this.avatars.remove(this.host, added);
            this.edit(added);
          } else {
            const local = getStored(this.host, "local") ?? Object.create(null);
            h.retain(local, (person, item) => h.contains(now, person));
            putStored(this.host, "local", local);
            refresh_identity(undefined);
          }
          this.drawPage();
        } else if (this.avatars.takeRedraw()) {
          this.drawPage();
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = this.editing;
      if (editing == null) return;
      const [person, url] = editing;
      if (id === "url") {
        editing[1] = value.trim();
      } else if (id === "save" || id === "delete") {
        const local = getStored(this.host, "local") ?? Object.create(null);
        if (id === "save" && !h.is_empty(url)) {
          if (!h.starts_with(url, "https://")) {
            uiLib.toast("Couldn't save: the address must start with https://");
            return;
          }
          h.insert(local, h.clone(person), url);
          this.avatars.addFromMenu(this.host, person, "");
        } else {
          h.remove(local, person);
          this.avatars.remove(this.host, person);
        }
        putStored(this.host, "local", local);
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        refresh_identity(undefined);
        this.drawPage();
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.editing = undefined;
    }
  }
}

const plugin = Pfp.defaults();
register({
  identity(request) {
    return plugin.identity(request);
  },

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
