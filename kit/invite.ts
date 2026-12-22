import { Request } from "./request";
import { inviteCode } from "./server";
import { answer as value } from "./request";
import type { Answer, InviteView } from "@yapfast/sdk";
export function answer(reply: Answer) {
  const invite = value(reply);
  if (invite && typeof invite === "object" && "code" in invite) return invite as InviteView;
}
export function lookup(link: string) {
  return Request.create("discord.invite", { code: inviteCode(link) });
}
export function open(link: string) {
  return Request.create("ui.open_invite", { code: inviteCode(link) });
}
