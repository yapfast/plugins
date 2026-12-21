import { clamp, discord_person_id, discord_server_id } from "./helpers";
import { Request } from "./request";
import { clip } from "./ui";
export function timeout(server: string, person: string, minutes: number) {
  const action = new Moderate(server, person, "timeout");
  action.minutes = clamp(minutes, 1, 40320);
  return action;
}
export function end_timeout(server: string, person: string) {
  return new Moderate(server, person, "end_timeout");
}
export function kick(server: string, person: string) {
  return new Moderate(server, person, "kick");
}
export function ban(server: string, person: string) {
  return new Moderate(server, person, "ban");
}
export function role(server: string, person: string, role: string, add: boolean) {
  const action = new Moderate(server, person, add ? "add_role" : "remove_role");
  action.role = role.trim();
  return action;
}
export class Moderate {
  server: string;
  person: string;
  minutes?: number;
  delete_seconds?: number;
  role?: string;
  reason?: string;
  constructor(
    server: string,
    person: string,
    public action: string,
  ) {
    this.server = discord_server_id(server);
    this.person = discord_person_id(person);
  }
  withReason(reason: string) {
    this.reason = clip(reason.trim(), 512) || undefined;
    return this;
  }
  deleteSeconds(seconds: number) {
    if (this.action === "ban") this.delete_seconds = Math.min(seconds, 604800);
    return this;
  }
  request() {
    return Request.create("discord.moderate", this);
  }
}
