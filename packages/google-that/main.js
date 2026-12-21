import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
export function engine_address(name) {
  const value1 = name;
  if (value1 === "Bing") {
    return "https://www.bing.com/search?q=";
  } else if (value1 === "Yahoo") {
    return "https://search.yahoo.com/search?p=";
  } else if (value1 === "DuckDuckGo") {
    return "https://duckduckgo.com/?q=";
  } else if (value1 === "Baidu") {
    return "https://www.baidu.com/s?wd=";
  } else if (value1 === "Yandex") {
    return "https://yandex.com/search/?text=";
  } else if (value1 === "Ecosia") {
    return "https://www.ecosia.org/search?q=";
  } else if (value1 === "Ask") {
    return "https://www.ask.com/web?q=";
  } else if (value1 === "AOL") {
    return "https://search.aol.com/aol/search?q=";
  } else if (value1 === "LetMeGoogleThatForYou") {
    return "https://letmegooglethat.com/?q=";
  } else {
    return "https://www.google.com/search?q=";
  }
}
export function message(query, engine, custom, hyperlink, embed) {
  let base2;
  if (h.is_empty(custom.trim())) {
    base2 = engine_address(engine);
  } else {
    base2 = custom.trim();
  }

  let url = `${base2}${textLib.url_encode(query)}`;
  {
    const value3 = [hyperlink, embed];
    if (value3[0] === true && value3[1] === true) {
      return `[${query}](${url})`;
    } else if (value3[0] === true && value3[1] === false) {
      return `[${query}](<${url}>)`;
    } else if (value3[0] === false && value3[1] === true) {
      return url;
    } else if (value3[0] === false && value3[1] === false) {
      return `<${url}>`;
    }
  }
}
export class GoogleThat {
  host = new hostLib.Host();
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $command(_ctx, command) {
    try {
      let query = h.requireValue(command.options["input"]).trim();
      let value4 = h.clone(command.room);
      if (!(value4 != null)) {
        return { failed: { message: "Open a conversation first." } };
      }
      let room = value4;
      let body = message(
        query,
        this.host.string("engine"),
        this.host.string("custom"),
        this.host.boolean("hyperlink"),
        this.host.boolean("embed"),
      );
      hostLib.post("messages.send", { room: room, body: body });
      return "none";
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new GoogleThat();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
