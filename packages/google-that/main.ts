import { post, register, setting } from "@yapfast/sdk";
import { url_encode as urlEncode } from "../../kit/text";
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
  const url = (custom.trim() || engineAddress(engine)) + urlEncode(query);
  const link = embed ? url : "<" + url + ">";
  return hyperlink ? "[" + query + "](" + link + ")" : link;
}

register({
  command({ room, options }) {
    if (!room)
      return {
        failed: {
          message: "Open a conversation first.",
        },
      };
    const query = typeof options.input === "string" ? options.input.trim() : "";
    const body = message(
      query,
      setting("engine", "Google"),
      setting("custom", ""),
      setting("hyperlink", false),
      setting("embed", true),
    );
    post("messages.send", {
      room,
      body,
    });
    return "none";
  },
});
