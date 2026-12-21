import { call, post, register, setting, type Payloads } from "@yapfast/sdk";
import { value } from "../../kit/replies";
import { discord_id as discordId } from "../../kit/text";
import * as uiLib from "../../kit/ui";

type Time = { name: string; ms: number; calls: number };
let totals: Map<string, Time> | undefined;
let companions = new Set<string>();
let since = 0;
let inCall = false;
let dirty = false;

function history() {
  if (totals) return totals;
  totals = new Map();
  const saved = value(call("storage.get", { key: "totals" }));
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    for (const [id, time] of Object.entries(saved)) {
      if (!time || typeof time !== "object" || Array.isArray(time)) continue;
      const { name, ms, calls } = time;
      if (typeof name === "string" && typeof ms === "number" && typeof calls === "number") {
        totals.set(id, { name, ms, calls });
      }
    }
  }
  return totals;
}

function save() {
  if (!dirty || !totals) return;
  post("storage.set", { key: "totals", value: Object.fromEntries(totals) });
  dirty = false;
}

function accrue(now: number) {
  if (since > 0 && now > since) {
    for (const id of companions) {
      const time = history().get(id);
      if (!time) continue;
      time.ms += now - since;
      dirty = true;
    }
  }
  since = now;
}

function voice(now: number, state: Payloads["voice_state"]) {
  // Credit the old participants before replacing them with this snapshot.
  accrue(now);
  const wasInCall = inCall;
  inCall = state.room !== null && state.phase !== "joining";
  const present = new Set<string>();
  const people = state.people ?? [];
  if (inCall && (setting("alone", true) || people.length >= 3)) {
    const times = history();
    for (const { id, name, own } of people) {
      if (own || !id || present.has(id)) continue;
      const time = times.get(id) ?? { name: "", ms: 0, calls: 0 };
      if (name) time.name = name;
      if (!companions.has(id)) {
        time.calls++;
        dirty = true;
      }
      times.set(id, time);
      present.add(id);
    }
  }
  companions = present;
  if (inCall && !wasInCall) post("timers.every", { tag: "tick", interval_ms: 60_000 });
  if (!inCall && wasInCall) post("timers.cancel", { tag: "tick" });
  save();
}

function tick() {
  const now = value(call("app.now"));
  if (now !== undefined) accrue(now);
  save();
}

function spoken(ms: number) {
  const seconds = Math.trunc(ms / 1000);
  const hours = Math.trunc(seconds / 3600);
  const minutes = Math.trunc((seconds % 3600) / 60);
  return (hours ? hours + "h " : "") + (hours || minutes ? minutes + "m " : "") + (seconds % 60) + "s";
}

function profile(person: string) {
  const time = history().get(discordId(person) ?? person);
  if (!time?.ms || !setting("profile", true)) {
    uiLib.clear_slot_for("profile.section", person);
    return;
  }
  const tree = uiLib.tree([uiLib.row([uiLib.icon_text("mic", spoken(time.ms))])]);
  uiLib.set_slot_for("profile.section", person, tree);
}

function together(person: string) {
  const time = history().get(discordId(person) ?? person);
  const rows = [uiLib.row([uiLib.title("Voice Time")])];
  if (time?.ms) {
    const name = time.name.replaceAll("*", "\\*") || "them";
    rows.push(uiLib.row([uiLib.text(spoken(time.ms))]));
    rows.push(
      uiLib.row([
        uiLib.muted(`In calls with ${name}, over ${time.calls} call${time.calls === 1 ? "" : "s"}`),
      ]),
    );
  } else {
    rows.push(
      uiLib.row([
        uiLib.empty_state(
          "clock",
          "No voice time together yet",
          "It adds up while you're in a call with them.",
        ),
      ]),
    );
  }
  uiLib.dialog(uiLib.tree(rows));
}

register({
  activate() {
    uiLib.clear_slot("profile.section");
  },
  deactivate: tick,
  event({ events, timers }) {
    if (timers?.includes("tick")) tick();
    for (const { kind, payload, at } of events) {
      if (kind === "voice_state" && "room" in payload) voice(at, payload);
      if (kind === "profile_open" && "person" in payload) profile(payload.person);
    }
  },
  input({ kind, action, target }) {
    if (kind === "menu" && action === "together" && target) together(target);
  },
  command({ name, options }) {
    if (name === "voicestats-reset") {
      totals = new Map();
      dirty = false;
      post("storage.delete", { key: "totals" });
      return { notice: { text: "Forgot all voice time" } };
    }
    const search = typeof options.search === "string" ? options.search.trim().toLowerCase() : "";
    const top = Math.min(30, Math.max(3, Math.round(setting("top", 10))));
    const lines = [...history()]
      .filter(
        ([id, time]) => time.ms > 0 && (id.includes(search) || time.name.toLowerCase().includes(search)),
      )
      .sort(([, a], [, b]) => b.ms - a.ms)
      .slice(0, top)
      .map(
        ([id, time]) =>
          "**" +
          time.name.replaceAll("*", "\\*") +
          "** `" +
          id +
          "`: " +
          spoken(time.ms) +
          " in " +
          time.calls +
          " calls",
      );
    return { notice: { text: lines.join("\n") || "No voice time yet" } };
  },
});
