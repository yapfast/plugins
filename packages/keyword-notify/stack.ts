import { post, type Json } from "@yapfast/sdk";
import * as ui from "../../kit/ui";
import { room_parts, server_id } from "../../kit/text";

type Toast = {
  avatar?: string;
  title: string;
  line: string;
};

type Entry = {
  n: number;
  at: number;
  shown: Toast;
  room: string;
  message: string;
};

export class Stack {
  private entries: Entry[] = [];
  private next = 0;
  private names = new Map<string, string>();
  private servers = new Map<string, [string, string]>();
  serversAsked = false;
  serversAnswered = false;
  roomName(room: string) {
    return this.names.get(room);
  }
  rememberServers(answer: Json) {
    if (!Array.isArray(answer)) return;
    for (const server of answer) {
      if (!server || typeof server !== "object" || Array.isArray(server)) continue;
      const { id, name, icon } = server;
      if (typeof id === "string" && typeof name === "string")
        this.servers.set(server_id(id), [
          name,
          typeof icon === "string" && icon.startsWith("https://") ? icon : "",
        ]);
    }
  }
  serverOf(room: string) {
    const parts = room_parts(room);
    if (parts) return this.servers.get(parts[0]);
  }
  rememberRoom(room: string, name: string) {
    if (this.names.size > 400) this.names.clear();
    this.names.set(room, name);
  }
  push(at: number, shown: Toast, room: string, message: string, most: number) {
    this.entries.push({
      n: ++this.next,
      at,
      shown,
      room,
      message,
    });
    this.entries.splice(0, Math.max(0, this.entries.length - Math.max(1, most)));
  }
  clear() {
    this.entries = [];
  }
  draw(now: number, keepMs: number) {
    this.entries = this.entries.filter((entry) => now - entry.at < keepMs);
    if (!this.entries.length) {
      ui.clear_slot("toast");
      return;
    }
    const rows = [];
    for (const {
      n,
      shown: { avatar, title, line },
    } of this.entries) {
      if (rows.length) rows.push(ui.row([ui.divider()]));
      const image = avatar?.startsWith("https://") ? avatar : "";
      const toast = ui.list_choice("open." + n, image, title, line, true, false);
      toast.width = 40;
      rows.push(ui.row([toast]));
    }
    ui.set_slot("toast", ui.tree(rows));
  }
  open(id: string) {
    if (!/^open\.\d+$/.test(id)) return false;
    const number = Number(id.slice(5));
    const entry = this.entries.find(({ n }) => n === number);
    if (entry?.room)
      post("messages.jump_to", {
        room: entry.room,
        message: entry.message,
      });
    return true;
  }
}
