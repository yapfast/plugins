import { register, type Batch, type Command } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { url_encode } from "../../kit/text";

/** The address of a search for `query` on a named engine. */
export function engineAddress(name: string) {
  if (name === "Bing") return "https://www.bing.com/search?q=";
  if (name === "Yahoo") return "https://search.yahoo.com/search?p=";
  if (name === "DuckDuckGo") return "https://duckduckgo.com/?q=";
  if (name === "Baidu") return "https://www.baidu.com/s?wd=";
  if (name === "Yandex") return "https://yandex.com/search/?text=";
  if (name === "Ecosia") return "https://www.ecosia.org/search?q=";
  if (name === "Ask") return "https://www.ask.com/web?q=";
  if (name === "AOL") return "https://search.aol.com/aol/search?q=";
  if (name === "LetMeGoogleThatForYou") return "https://letmegooglethat.com/?q=";
  return "https://www.google.com/search?q=";
}

/** The message for a query. */
export function message(query: string, engine: string, custom: string, hyperlink: boolean, embed: boolean) {
  const base = custom.trim().length === 0 ? engineAddress(engine) : custom.trim();
  const url = `${base}${url_encode(query)}`;
  const entry = [hyperlink, embed] as const;
  if (entry[0] === true && entry[1] === true) return `[${query}](${url})`;
  if (entry[0] === true && entry[1] === false) return `[${query}](<${url}>)`;
  if (entry[0] === false && entry[1] === true) return url;
  if (entry[0] === false && entry[1] === false) return `<${url}>`;
}

export class GoogleThat {
  host = new Host();

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleCommand(command: Command) {
    try {
      const query = h.requireValue(command.options.input).trim();
      const cloneResult = h.clone(command.room);
      if (cloneResult == null)
        return {
          failed: {
            message: "Open a conversation first.",
          },
        };
      const room = cloneResult;
      const body = message(
        query,
        this.host.string("engine"),
        this.host.string("custom"),
        this.host.boolean("hyperlink"),
        this.host.boolean("embed"),
      );
      post("messages.send", {
        room,
        body: body ?? "",
      });
      return "none";
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new GoogleThat();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
