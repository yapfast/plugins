import { ensureOwn } from "../../kit/collections";
import { register, type Answer, type Batch, type Person } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  readJson,
  asObject,
  asString,
  clone,
  contains,
  isFailure,
  getField,
  hasField,
  httpGet,
  httpBody,
  isEmpty,
  logWarn,
  parseInteger,
  filterInPlace,
  splitOnce,
  startsWith,
  setField,
} from "../../kit/helpers";
import {
  Host,
  appNowMs,
  getStored,
  integerSetting,
  putStored,
  settingField,
  settingRows,
} from "../../kit/host";
import { refreshIdentity } from "../../kit/index";
import * as peopleLib from "../../kit/people";
import { migrate } from "../../kit/settings";
import { discordId, isSnowflake } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const DATABASE = "https://userpfp.github.io/UserPFP/source/data.json";
export const IMAGES = "https://raw.githubusercontent.com/UserPFP/img/main/Avatars/";
export const SERVER = "https://discord.gg/userpfp-1129784704267210844";
export const SUPPORT = "https://ko-fi.com/coolesding";

/** An address as kept: just the extension for the database's usual shape. */
export function pack(id: string, url: string) {
  if (!url.startsWith(IMAGES)) return url;
  const parts = splitOnce(url.slice(IMAGES.length), "/");
  if (!parts) return url;
  const [first, rest] = parts;
  const prefix = id + ".";
  if (!id.startsWith(first) || !rest.startsWith(prefix)) return url;
  const extension = rest.slice(prefix.length);
  return extension && !/[/?]/.test(extension) ? extension : url;
}

/** The address a packed entry stands for. */
export function unpack(id: string, packed: string) {
  if (packed.startsWith("https://")) return packed;
  return `${IMAGES}${id.slice(0, 1)}/${id}.${packed}`;
}

/** The database's JSON, packed. */
export function readDatabase(body: number[] | Uint8Array) {
  const value = readJson(body);
  if (value == null) return;
  const avatars = asObject(value?.avatars);
  if (avatars == null) return;
  return Object.fromEntries(
    Object.entries(avatars)
      .filter((item) => {
        const [id, url] = item;
        return isSnowflake(id) && asString(url)?.startsWith("https://");
      })
      .map((item) => {
        const [id, url] = item;
        return [id, pack(id, asString(url) ?? "")];
      }),
  );
}

/** Discord's default avatar for an ID, as its clients draw a person without one. */
export function defaultAvatar(person: string) {
  const id = parseInteger(person) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}
const host = new Host();
let currentDb: Record<string, string> | undefined = undefined;
let fetching = false;
/** The person the Custom Avatar window edits, and the address typed. */
let currentEditing: [string, string] | undefined = undefined;
/** Their avatar as Discord has it, for the window's Original. */
let currentOriginal = "";
/** Their name, for the preview's initials. */
let currentUser = "";
/** The people with an avatar of your own, by name with their picture (the addresses are in storage `local`). */
const currentAvatars = new peopleLib.Picker({
  name: "avatars",
  labels: {
    list: "Avatars of your own",
    add: "Set an avatar for",
    empty_except: "Nobody yet. Pick someone below, or choose Set avatar in a person's menu.",
  },
  fixed: false,
});
function withDb() {
  if (currentDb == null) {
    currentDb = getStored(host, "db") ?? Object.create(null);
  }
  return currentDb;
}
function mine(id: string) {
  const local = getStored(host, "local") ?? Object.create(null);
  const matchedUrl = getField(local, id);
  const url = matchedUrl != null && startsWith(matchedUrl, "https://") ? matchedUrl : undefined;
  if (url != null) {
    return clone(url);
  }
  const matchedRow = settingRows(host, "mine").find((row) => discordId(settingField(row, "person")) === id);
  const matchedUrl2 = matchedRow == null ? undefined : settingField(matchedRow, "url");
  return matchedUrl2 != null && matchedUrl2.startsWith("https://") ? matchedUrl2 : undefined;
}
function maybeFetch() {
  if (fetching || !host.boolean("database")) return;
  const at = getStored(host, "db_at") ?? 0;
  const now = appNowMs();
  const every = Math.trunc(Math.max(integerSetting(host, "hours"), 1)) * 3_600_000;
  if (now === 0 || (at !== 0 && Math.max(0, now - at) < every)) return;
  fetching = true;
  const chosen = host.string("database_url");
  const url = chosen.trim().startsWith("https://") ? chosen.trim() : DATABASE;
  const request = httpGet(url);
  const answer = host.ask("http.fetch", request, "db");
  if (answer != null) {
    arrived(answer);
  }
}
function arrived(answer: Answer) {
  fetching = false;
  if (!hasField(answer, "ok")) return;
  const value = answer.ok;
  if (isFailure(value)) return;
  if (getField(value, "status") !== 200) {
    logWarn(`UserPFP: the database answered ${getField(value, "status")}`);
    return;
  }
  const nextBody = httpBody(value);
  if (!Array.isArray(nextBody) && !(nextBody instanceof Uint8Array)) {
    logWarn("UserPFP: failed to read the database");
    return;
  }
  const database = readDatabase(nextBody);
  if (database == null) {
    logWarn("UserPFP: the database made no sense");
    return;
  }
  putStored(host, "db", database);
  putStored(host, "db_at", appNowMs());
  currentDb = database;
  refreshIdentity(undefined);
}
/** The original's Custom Avatar window: Original → Local, the address under "Enter PNG/GIF URL", and Delete (when one is set) and Save. */
function drawDialog() {
  const editing = currentEditing;
  if (editing == null) return;
  const [id, url] = editing;
  const set = hasField(getStored(host, "local") ?? Object.create(null), id);
  const cdn = (src: string) =>
    ["https://cdn.discordapp.com/", "https://media.discordapp.net/"].some((cdn) => src.startsWith(cdn));
  const local = mine(id) ?? "";
  let nextLocal;
  if (cdn(local)) {
    nextLocal = local;
  } else if (isEmpty(local)) {
    nextLocal = currentOriginal;
  } else {
    nextLocal = "";
  }
  const original = currentOriginal.length === 0 ? defaultAvatar(id) : currentOriginal;
  const local16 = isEmpty(nextLocal) && mine(id) == null ? original : nextLocal;
  const who = currentUser.length === 0 ? id : currentUser;
  const preview = (src: string, ringed: boolean) => ({
    kind: "tile" as const,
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
  const rows = [uiLib.row([uiLib.title("Custom Avatar")]), pair, labels];
  rows.push(uiLib.row([uiLib.caption("Enter PNG/GIF URL")]));
  rows.push(uiLib.row([uiLib.input("url", "https://example.com/image.png", url)]));
  const buttons = [];
  if (set) {
    buttons.push(uiLib.danger("delete", "Delete"));
  }
  buttons.push(uiLib.primary("save", "Save"));
  rows.push(uiLib.endButtons(buttons));
  uiLib.dialog(uiLib.tree(rows));
}
function personAnswered(answer: Answer) {
  if (hasField(answer, "ok")) {
    const person = answer.ok;
    currentUser = asString(getField(person, "display_name")) ?? asString(getField(person, "name")) ?? "";
    const matchedAvatar = asString(getField(person, "avatar"));
    currentOriginal =
      (matchedAvatar != null && matchedAvatar.startsWith("https://") ? matchedAvatar : undefined) ?? "";
  }
}
/** The plugin's page: the original's about notice and buttons, the settings, then the people with avatars of your own. */
function drawPage() {
  const rows = [
    uiLib.row([uiLib.muted("Using the set avatar feature is local only meaning only you see it change.")]),
    uiLib.endButtons([
      uiLib.linkButton("join", "Join UserPFP server"),
      uiLib.secondary("support", "Support UserPFP here"),
    ]),
  ];
  rows.push(...uiLib.group("Database", [uiLib.row([uiLib.settingsForm(["database", "hours", "own"])])]));
  rows.push(
    ...currentAvatars.rows(
      "Used before the database. Pick a person to give them an avatar; Remove takes it away.",
    ),
  );
  uiLib.setSlot("settings.page", uiLib.tree(rows));
}
/** Once: the old typed-ID list's rows join your avatars; then the picker lists exactly the people who have one. */
function settleAvatars() {
  migrate(host, "mine", "mine_rows");
  const local = getStored(host, "local") ?? Object.create(null);
  let changed = false;
  const rows = getStored(host, "mine_rows");
  if (rows != null && Array.isArray(rows)) {
    for (const row of rows) {
      const person = asString(row?.person) ?? "";
      const url = (asString(row?.url) ?? "").trim();
      const id = discordId(person.trim());
      if (id != null) {
        if (url.startsWith("https://")) {
          ensureOwn(local, id, () => url);
        }
      }
    }
    putStored(host, "local", local);
    putStored(host, "mine_rows", null);
    changed = true;
  }
  const before = currentAvatars.people.people.length;
  filterInPlace(currentAvatars.people.people, (person) => hasField(local, person.id));
  for (const id of Object.keys(local)) {
    if (!currentAvatars.listed(id)) {
      currentAvatars.people.people.push(
        Object.assign(new peopleLib.Person(), {
          id,
          name: `User ${id}`,
        }),
      );
      changed = true;
    }
  }
  if (changed || before !== currentAvatars.people.people.length) {
    const list = clone(currentAvatars.people);
    putStored(host, "avatars", list);
  }
}
/** The Custom Avatar window for `id`. */
function edit(id: string) {
  currentOriginal = "";
  currentUser = "";
  const answer = host.ask(
    "people.get",
    {
      person: id,
    },
    "person",
  );
  if (answer != null) {
    personAnswered(answer);
  }
  const local = getStored(host, "local") ?? Object.create(null);
  const url = clone(getField(local, id)) ?? "";
  currentEditing = [id, url];
  drawDialog();
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    refreshIdentity(undefined);
  }
  for (const [tag, answer] of answers.replies) {
    if (tag === "db") {
      arrived(answer);
    } else if (currentAvatars.handleResults(tag, answer)) {
      drawPage();
    } else if (tag === "person" && currentEditing != null) {
      personAnswered(answer);
      drawDialog();
    }
  }
}
register({
  identity(request: Person) {
    const id = discordId(request.person);
    if (id == null) return;
    const url = mine(id);
    if (url != null)
      return {
        avatar: url,
      };
    if (!host.boolean("database") || (request.own && !host.boolean("own"))) return;
    maybeFetch();
    const entry = getField(withDb(), id);
    if (entry == null) return;
    const packed = clone(entry);
    return {
      avatar: unpack(id, packed),
    };
  },
  activate() {
    host.load(manifest);
    host.readAll();
    withDb();
    currentAvatars.load(host);
    settleAvatars();
    drawPage();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "set") {
      const target = input.target;
      const id = discordId(target) ?? target;
      edit(id);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        currentAvatars.refresh(host);
        drawPage();
      } else if (id === "join" || id === "support") {
        const url = id === "join" ? SERVER : SUPPORT;
        host.ask(
          "open.url",
          {
            url,
          },
          "open",
        );
      } else {
        const before = currentAvatars.people.people.map((person) => person.id);
        if (currentAvatars.handleInput(host, id, value)) {
          const now = currentAvatars.people.people.map((person) => person.id);
          const added = now.find((nextId) => !before.includes(nextId));
          if (added != null) {
            currentAvatars.remove(host, added);
            edit(added);
          } else {
            const local = getStored(host, "local") ?? Object.create(null);
            filterInPlace(local, (person, item) => contains(now, person));
            putStored(host, "local", local);
            refreshIdentity(undefined);
          }
          drawPage();
        } else if (currentAvatars.takeRedraw()) {
          drawPage();
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = currentEditing;
      if (editing == null) return;
      const [person, url] = editing;
      if (id === "url") {
        editing[1] = value.trim();
      } else if (id === "save" || id === "delete") {
        const local = getStored(host, "local") ?? Object.create(null);
        if (id === "save" && url.length !== 0) {
          if (!url.startsWith("https://")) {
            uiLib.toast("Couldn't save: the address must start with https://");
            return;
          }
          setField(local, person, url);
          currentAvatars.addFromMenu(host, person, "");
        } else {
          delete local[person];
          currentAvatars.remove(host, person);
        }
        putStored(host, "local", local);
        currentEditing = undefined;
        uiLib.clearSlot("dialog");
        refreshIdentity(undefined);
        drawPage();
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentEditing = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
