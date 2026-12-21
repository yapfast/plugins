import { call, decodeUtf8, register, setting, type AttachmentView } from "@yapfast/sdk";
import { inflateSync } from "fflate";
import { base64_decode as decodeBase64, reason as answerReason } from "../../kit/helpers";
import { replies, value } from "../../kit/replies";
import * as uiLib from "../../kit/ui";

const extensions = new Set([
  "zip",
  "jar",
  "apk",
  "cbz",
  "epub",
  "docx",
  "xlsx",
  "pptx",
  "odt",
  "ods",
  "odp",
  "mcpack",
  "mrpack",
  "xpi",
  "aab",
  "war",
  "ipa",
]);
const previewLimit = 64 * 1024;
type Entry = {
  name: string;
  size: number;
  packed: number;
  method: number;
  encrypted: boolean;
  offset: number;
};
type Archive = { name: string; bytes: Uint8Array; entries: Entry[]; path: string };

const { receive, event: dispatch } = replies();
let room = "";
let attachments: AttachmentView[] = [];
let archive: Archive | undefined;

function directory(bytes: Uint8Array): Entry[] | string {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // Only a ZIP comment (at most 65535 bytes) can follow the end record.
  const earliest = Math.max(0, bytes.length - 22 - 65535);
  let end = bytes.length - 22;
  while (end >= earliest) {
    if (
      view.getUint32(end, true) === 0x06054b50 &&
      end + 22 + view.getUint16(end + 20, true) === bytes.length
    )
      break;
    end--;
  }
  if (end < earliest) return "that isn't a ZIP file";
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  if (at === 0xffffffff || count === 0xffff) return "this is a ZIP64 file, which this plugin can't list";

  const entries: Entry[] = [];
  for (let i = 0; i < count; i++) {
    if (at + 46 > end || view.getUint32(at, true) !== 0x02014b50) return "the directory is damaged";
    const nameEnd = at + 46 + view.getUint16(at + 28, true);
    const next = nameEnd + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    if (next > end) return "the directory is damaged";
    entries.push({
      name: decodeUtf8(bytes.subarray(at + 46, nameEnd), true) ?? "",
      encrypted: !!(view.getUint16(at + 8, true) & 1),
      method: view.getUint16(at + 10, true),
      packed: view.getUint32(at + 20, true),
      size: view.getUint32(at + 24, true),
      offset: view.getUint32(at + 42, true),
    });
    at = next;
  }
  return entries;
}

function readText(bytes: Uint8Array, entry: Entry): { text: string } | { error: string } {
  if (entry.encrypted) return { error: "this file is encrypted" };
  if (entry.size > previewLimit) return { error: "this file is too large to preview" };
  const at = entry.offset;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const damaged = { error: "the file is damaged" };
  if (at + 30 > bytes.length || view.getUint32(at, true) !== 0x04034b50) return damaged;
  const start = at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true);
  if (start + entry.packed > bytes.length) return { error: "the file is cut short" };
  let data = bytes.subarray(start, start + entry.packed);
  if (entry.method === 8) {
    // Limit output even if the directory understates the uncompressed size.
    try {
      data = inflateSync(data, { out: new Uint8Array(previewLimit + 1) });
    } catch {
      return damaged;
    }
  } else if (entry.method !== 0) {
    return { error: "this file is packed in a way this plugin can't read" };
  }
  if (data.length !== entry.size) return damaged;
  const text = decodeUtf8(data);
  return text === undefined ? { error: "this file isn't text, so it can't be previewed" } : { text };
}

function sized(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function visible({ entries, path }: Archive) {
  const prefix = path ? path + "/" : "";
  const folders = new Set<string>();
  const files: number[] = [];
  for (const [index, entry] of entries.entries()) {
    if (!entry.name.startsWith(prefix)) continue;
    const rest = entry.name.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash >= 0) folders.add(rest.slice(0, slash));
    else if (rest) files.push(index);
  }
  return { folders: [...folders].sort(), files };
}

function stateLine(why: string) {
  return why.charAt(0).toUpperCase() + why.slice(1).replace(/\.+$/, "") + ".";
}

function choose(message: string) {
  receive(call("messages.get", { room, message }), (reply) => {
    const source = value(reply);
    if (!source) return;
    attachments = (source.attachments ?? []).filter(
      ({ name, media, content_type }) =>
        typeof name === "string" &&
        typeof media === "string" &&
        (content_type === "application/zip" ||
          extensions.has(name.slice(name.lastIndexOf(".") + 1).toLowerCase())),
    );
    if (!attachments.length) return uiLib.toast("No ZIP in that message");
    if (attachments.length === 1) return openArchive(attachments[0]);
    const rows = [
      uiLib.row([uiLib.title("Which ZIP?")]),
      uiLib.row([uiLib.muted("The message has several. Pick the one to look inside.")]),
    ];
    for (const [i, { name }] of attachments.entries()) {
      rows.push(uiLib.row([uiLib.list_choice("zip" + i, "", name, "", false, false)]));
    }
    uiLib.dialog(uiLib.tree(rows));
  });
}

function openArchive({ name, media }: AttachmentView) {
  receive(call("media.get", { url: media }), (reply) => {
    const bytes = decodeBase64(value(reply)?.bytes_base64);
    const entries = bytes && directory(bytes);
    if (!bytes || !entries || typeof entries === "string") {
      archive = undefined;
      const message =
        typeof entries === "string" ? entries : (answerReason(reply) ?? "Failed to preview ZIP.");
      uiLib.dialog(
        uiLib.tree([uiLib.row([uiLib.title(name)]), uiLib.row([uiLib.muted(stateLine(message))])]),
      );
      return;
    }
    archive = { name, bytes, entries, path: "" };
    draw(archive);
  });
}

function draw(current: Archive) {
  const { name, bytes, entries, path } = current;
  const rows = [uiLib.row([uiLib.title(name)]), uiLib.row([uiLib.muted(sized(bytes.length))])];
  if (!entries.some((entry) => !entry.name.endsWith("/"))) {
    rows.push(uiLib.row([uiLib.muted("This ZIP is empty.")]));
    return uiLib.dialog(uiLib.tree(rows));
  }
  if (path) {
    const parts = path.split("/");
    const crumbs = [uiLib.link("crumb.0", "/")];
    for (const [i, part] of parts.entries()) {
      crumbs.push(i === parts.length - 1 ? uiLib.muted(part + "/") : uiLib.link("crumb." + (i + 1), part));
    }
    rows.push(uiLib.row(crumbs));
  }
  const most = Math.min(60, Math.max(5, Math.round(setting("rows", 40))));
  const { folders, files } = visible(current);
  if (folders.length + files.length > most)
    rows.push(uiLib.row([uiLib.muted(`Only showing first ${most} entries.`)]));
  if (!folders.length && !files.length) rows.push(uiLib.row([uiLib.muted("This folder is empty.")]));
  for (const [index, folder] of folders.slice(0, most).entries()) {
    rows.push(uiLib.row([uiLib.glyph("folder", "muted"), uiLib.link("dir." + index, folder + "/")]));
  }
  for (const index of files.slice(0, Math.max(0, most - folders.length))) {
    const { name, size } = entries[index];
    rows.push(
      uiLib.row([
        uiLib.glyph("file", "muted"),
        uiLib.link("file." + index, name.slice(name.lastIndexOf("/") + 1)),
        uiLib.muted("(" + sized(size) + ")"),
      ]),
    );
  }
  uiLib.dialog(uiLib.tree(rows));
}

function showFile(current: Archive, index: number, copy: boolean) {
  const entry = current.entries[index];
  if (!entry) return;
  const result = readText(current.bytes, entry);
  if (copy) {
    if ("text" in result) {
      call("clipboard.write", { text: result.text });
      uiLib.toast("Copied to clipboard");
    }
    return;
  }
  const rows = [uiLib.row([uiLib.title(entry.name.slice(entry.name.lastIndexOf("/") + 1))])];
  const buttons = [uiLib.secondary("back", "Back")];
  if ("text" in result) {
    const shown = uiLib.clip(result.text, 3900);
    rows.push(uiLib.row([uiLib.code(shown)]));
    if (shown.length < result.text.length)
      rows.push(uiLib.row([uiLib.muted("Only the start of the file is shown.")]));
    buttons.push(uiLib.primary("copy." + index, "Copy"));
  } else {
    rows.push(uiLib.row([uiLib.muted(stateLine(result.error))]));
  }
  rows.push(uiLib.end_buttons(buttons));
  uiLib.dialog(uiLib.tree(rows));
}

register({
  event(batch) {
    dispatch(batch);
    for (const event of batch.events) if (event.kind === "room_selected") room = event.room ?? "";
  },
  input({ kind, id, action, target, slot }) {
    if (kind === "menu" && action === "zip" && target) return void choose(target);
    if (kind === "dismissed" && slot === "dialog") {
      archive = undefined;
      attachments = [];
      return;
    }
    if (kind !== "widget" || !id) return;
    if (/^zip\d+$/.test(id)) {
      const file = attachments[Number(id.slice(3))];
      if (file) openArchive(file);
      return;
    }
    if (!archive) return;
    if (id === "back") return void draw(archive);
    const match = /^(file|copy|dir|crumb)\.(\d+)$/.exec(id);
    if (!match) return;
    const index = Number(match[2]);
    switch (match[1]) {
      case "dir": {
        const folder = visible(archive).folders[index];
        if (folder === undefined) return;
        archive.path = archive.path ? archive.path + "/" + folder : folder;
        break;
      }
      case "crumb":
        archive.path = archive.path.split("/").slice(0, index).join("/");
        break;
      default:
        showFile(archive, index, match[1] === "copy");
        return;
    }
    draw(archive);
  },
});
