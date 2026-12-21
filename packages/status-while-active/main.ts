import { call, post, register, setting } from "@yapfast/sdk";

function updateStatus(inCall: boolean) {
  const stored = call("storage.get", {
    key: "saved",
  });
  const saved = stored !== "unsupported" && "ok" in stored ? stored.ok : undefined;
  const wanted = setting("status", "dnd");
  if (!inCall) {
    if (saved == null) return;
    post("storage.delete", {
      key: "saved",
    });
    if (typeof saved === "string" && saved !== wanted)
      post("discord.set_status", {
        status: saved,
      });
    return;
  }

  // Voice updates also arrive when someone else joins or leaves.
  if (saved != null) return;
  const account = call("account.me");
  const current = account !== "unsupported" && "ok" in account ? (account.ok?.status ?? "online") : "online";
  if (current === wanted) return;
  post("storage.set", {
    key: "saved",
    value: current,
  });
  post("discord.set_status", {
    status: wanted,
  });
}

register({
  event({ events }) {
    for (const { kind, payload } of events) {
      if (kind === "voice_state") updateStatus("room" in payload && typeof payload.room === "string");
    }
  },
});
