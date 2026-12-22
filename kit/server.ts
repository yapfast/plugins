import type { Answer, OverwriteView } from "@yapfast/sdk";
import * as h from "./helpers";
import { Request, answer as requestAnswer } from "./request";

export function aboutAnswer(reply: Answer) {
  const data = requestAnswer(reply);
  if (data && typeof data === "object" && !Array.isArray(data)) return data;
}
export function newInviteAnswer(reply: Answer) {
  const data = requestAnswer(reply);
  if (data && typeof data === "object" && "code" in data && typeof data.code === "string")
    return { code: data.code, url: typeof data.url === "string" ? data.url : "" };
}
export function overwrites(room: string) {
  return Request.create("rooms.overwrites", { room });
}
export function overwritesAnswer(reply: Answer): RoomAccess | undefined {
  const data = requestAnswer(reply);
  if (!data || typeof data !== "object" || !("overwrites" in data) || !Array.isArray(data.overwrites)) return;
  return Object.assign(new RoomAccess(), data, {
    overwrites: data.overwrites.map((o) => h.hydrate(new Overwrite(), o)),
  });
}
export function createdRoom(reply: Answer) {
  const data = requestAnswer(reply);
  if (data && typeof data === "object" && "room" in data && typeof data.room === "string") return data.room;
}
export function createInvite(room: string, max_age: number, max_uses: number, temporary: boolean) {
  return Request.create("invites.create", { room, max_age, max_uses, temporary });
}
export function inviteCode(text: string) {
  const link = text.trim().replace(/\/+$/, "").split(/[?#]/, 1)[0];
  return link.slice(link.lastIndexOf("/") + 1);
}
export class Overwrite {
  id = "";
  kind = "";
  allow = "";
  deny = "";
  allowBits() {
    return h.parseInteger(this.allow) ?? 0;
  }
  denyBits() {
    return h.parseInteger(this.deny) ?? 0;
  }
  isRole() {
    return h.equal(this.kind, "role");
  }
}
export class RoomAccess {
  overwrites: Overwrite[] = [];
  permissions = "";
  hidden = false;
}

export class NewChannel {
  toJSON() {
    const result: Partial<this> = { ...this };
    if (!this.overwrites.length) delete result.overwrites;
    return result;
  }
  server = "";
  name = "";
  kind = "";
  parent?: string;
  topic?: string;
  overwrites: OverwriteView[] = [];
  static create(server: string, name: string) {
    return Object.assign(new NewChannel(), {
      server,
      name: Array.from(name.trim()).slice(0, 100).join(""),
      kind: h.wireName("Text"),
      parent: undefined,
      topic: undefined,
      overwrites: [],
    });
  }
  withKind(kind: string) {
    this.kind = h.wireName(kind);
    return this;
  }
  withParent(category: string) {
    this.parent = category || undefined;
    return this;
  }
  withTopic(topic: string) {
    this.topic = topic ? Array.from(topic).slice(0, 1024).join("") : undefined;
    return this;
  }
  withOverwrites(overwrites: OverwriteView[]) {
    this.overwrites = overwrites;
    return this;
  }
  request() {
    return Request.create("channels.create", this);
  }
}
