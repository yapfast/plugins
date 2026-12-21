import { log, register, setting } from "@yapfast/sdk";
import { appNowMs, getStored, Host, httpStatus, putStored } from "../../kit/host";
import { refresh_identity as refreshIdentity } from "../../kit/index";
import { discord_id as discordId } from "../../kit/text";

const banners = "https://usrbg.is-hardly.online/usrbg/v2/";
const host = new Host();
let now = 0;
let cache: Record<string, [boolean, number]> | undefined;

function known() {
  return (cache ??= getStored(host, "known") ?? Object.create(null));
}

register({
  identity({ own, person }) {
    if (own && !setting("own", true)) return;
    const id = discordId(person);
    if (!id) return;

    now ||= appNowMs();
    const saved = known()[id];
    const maxAge = Math.max(1, Math.round(setting("hours", 24))) * 3_600_000;
    const url = banners + id;
    if (saved && (!now || now - saved[1] < maxAge)) {
      return saved[0] ? { banner: url } : undefined;
    }

    host.ask("http.fetch", { method: "HEAD", url, headers: [] }, id);
  },
  event(batch) {
    if (batch.results.length) {
      now = appNowMs();
      let changed = false;
      for (const [id, answer] of host.absorb(batch).replies) {
        const status = httpStatus(answer);
        if (status === 200 || status === 404) {
          known()[id] = [status === 200, now];
          changed = true;
          if (status === 200) refreshIdentity(undefined);
        } else {
          log(
            typeof status === "number" ? `USRBG answered ${status} for ${id}` : `USRBG: ${status.failure}`,
            "warn",
          );
        }
      }
      if (changed) putStored(host, "known", known());
    }
    now = batch.events.at(-1)?.at ?? now;
  },
});
