import type { RailEntry } from "@yapfast/sdk";
import { ownColour } from "./look";
import { Request } from "./request";
import { clip } from "./ui";
import { clone, getField } from "./helpers";
import { answer } from "./request";
import type { Answer } from "@yapfast/sdk";
export function read(reply: Answer) {
  const entries = answer(reply);
  if (Array.isArray(entries)) return entries as RailEntry[];
}
export const NAME_CHARS = 100;
export function folders() {
  return Request.create("servers.folders", {});
}
export function changed(payload: unknown): RailEntry[] | undefined {
  const entries = getField(payload, "entries");
  if (Array.isArray(entries)) return clone(entries);
}
export function arrange(entries: RailEntry[]) {
  return Request.create("servers.arrange", { entries: entries.map(clean) });
}
export function clean(entry: RailEntry) {
  const { folder } = entry;
  if (!folder) return entry;
  const name = clip(folder.name?.split("\n", 1)[0].trim() ?? "", NAME_CHARS);
  return {
    ...entry,
    folder: {
      ...folder,
      name: name || undefined,
      colour: folder.colour == null ? undefined : ownColour(folder.colour),
    },
  };
}
export function servers(list: RailEntry[]) {
  return list.flatMap((entry) => entry.servers);
}
export function find(list: RailEntry[], id: string) {
  return list.find((entry) => entry.folder?.id === id);
}
export function folderOfTarget(target: string) {
  const prefix = "discord-folder:";
  const text = target.trim();
  if (text.startsWith(prefix)) return text.slice(prefix.length) || undefined;
}
