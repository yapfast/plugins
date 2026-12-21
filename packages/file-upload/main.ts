import { post, register, type Answer, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asBoolean,
  utf8Bytes as asBytes,
  asObject,
  asString,
  asUnsigned,
  encodeBase64 as base64Encode,
  failure,
  isFailure,
  getField,
  hasField,
  httpPost,
  parseJson as json,
  lines,
  isObject as object,
  parseInteger,
  answerReason,
  stripPrefix,
  toLittleEndian as toLeBytes,
  stringify as toString,
  trimEndMatches,
  trimMatches,
  setField,
  removeField,
} from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, numericSetting } from "../../kit/host";
import { urlEncode } from "../../kit/text";
import * as ui from "../../kit/ui";
export const VIDEO = ["mp4", "webm", "mov", "mkv", "avi", "m4v", "ogv", "wmv", "flv", "3gp", "mpeg", "mpg"];

/** The link in a host's answer: the text itself, or a dotted path into JSON. */
export function linkIn(body: string, path: string) {
  const text = body.trim();
  if (!path.trim()) return text.startsWith("http") ? text.split("\n", 1)[0].trim() : undefined;
  const found = lookup(json(text), path);
  if (typeof found === "string") return found;
}
export function lookup(value: Json, path: string) {
  let current = value;
  for (const part of path.split(/[.\[\]]/).filter(Boolean)) {
    if (!current || typeof current !== "object") return;
    if (Array.isArray(current)) {
      if (!/^[+\-]?\d+$/.test(part)) return;
      current = current[Number(part)];
    } else {
      if (!Object.hasOwn(current, part)) return;
      current = current[part];
    }
  }
  return current;
}
export function extension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}
export function allowed(list: string, name: string) {
  const wanted = list
    .toLowerCase()
    .split(/[,;\s]+/)
    .map((ext) => ext.replace(/^\.+/, ""))
    .filter(Boolean);
  return !wanted.length || wanted.includes(extension(name));
}
export function sharexTemplate(template: string, text: string, value: Json) {
  return template
    .trim()
    .replace(/\$response\$|\{response\}|\$json:([^$]*)\$|\{json:([^}]*)\}/g, (_, dollar, braces) => {
      const path = dollar ?? braces;
      if (path == null) return text;
      const found = lookup(value, path);
      if (found == null) return "";
      return typeof found === "string" ? found : JSON.stringify(found);
    });
}
export function sharexConfig(text: string) {
  const config = json(text.trim());
  if (isFailure(config)) return failure("Invalid ShareX JSON");
  if (!object(config)) return failure("ShareX config must be a JSON object");
  if (typeof config.RequestURL !== "string" || !config.RequestURL.trim())
    return failure("ShareX RequestURL is required");
  const kinds =
    typeof config.DestinationType === "string"
      ? config.DestinationType.split(",")
          .map((kind: string) => kind.trim())
          .filter(Boolean)
      : [];
  if (kinds.length && !kinds.includes("FileUploader") && !kinds.includes("ImageUploader"))
    return failure("ShareX DestinationType must include FileUploader or ImageUploader");
  return config;
}
/** What a host's answer gives: the link, or why there is none. */
export function answerLink(heldService: string, status: number, body: string, path: string, sharex: Json) {
  const value = json(body.trim()) ?? null;
  const text = body.trim();
  if (!(status >= 200 && status < 300)) {
    if (heldService === "sharex") {
      const said = sharexTemplate(asString(getField(sharex, "ErrorMessage")) ?? "", text, value);
      if (said.trim().length !== 0) return failure(said);
    }
    if (heldService === "pixeldrain") {
      const entry = asString(value?.message);
      if (entry != null) {
        const message = entry;
        return failure(message);
      }
    }
    return failure(`the host answered ${status}`);
  }
  const none = () => "No URL returned from upload";
  const string = (nextPath: string) => asString(lookup(value, nextPath)) || undefined;
  if (heldService === "zipline")
    return (
      string("files.0.url") ?? {
        failure: none(),
      }
    );
  if (heldService === "nest")
    return (
      string("fileURL") ?? {
        failure: none(),
      }
    );
  if (heldService === "ezhost") {
    if (asBoolean(value?.success) !== true) return failure(string("error") ?? "Upload failed");
    return (
      string("imageUrl") ??
      string("rawUrl") ?? {
        failure: none(),
      }
    );
  } else if (heldService === "gofile") {
    if (asString(value?.status) !== "ok") return failure(string("error") ?? "Upload failed");
    const code = string("data.code");
    return string("data.downloadPage") ?? (code == null ? failure(none()) : `https://gofile.io/d/${code}`);
  } else if (heldService === "tmpfiles") {
    const url = string("data.url");
    if (value?.status !== "success" || !url) return failure(none());
    return url.includes("/dl/") ? url : url.replace("tmpfiles.org/", "tmpfiles.org/dl/");
  } else if (heldService === "buzzheavier") {
    const entry = [asUnsigned(value?.code), string("data.id")] as const;
    if (entry[0] != null && entry[0] === 201 && entry[1] != null) {
      const id = entry[1];
      return `https://buzzheavier.com/${id}`;
    } else if (text.length !== 0) {
      return text;
    } else {
      return failure(none());
    }
  } else if (heldService === "pixelvault") {
    return (
      string("resource") ??
      string("url") ??
      (text.length !== 0 ? text : undefined) ?? {
        failure: none(),
      }
    );
  } else if (heldService === "pixeldrain") {
    const matchedId = string("id");
    return (
      (matchedId == null ? undefined : `https://pixeldrain.com/u/${matchedId}`) ?? {
        failure: string("message") ?? none(),
      }
    );
  } else if (heldService === "sharex") {
    const configured = sharexTemplate(asString(getField(sharex, "URL")) ?? "", text, value);
    let fallback;
    if (object(value) && Object.hasOwn(value, "url")) {
      fallback = asString(value?.url) ?? "";
    } else {
      fallback = text;
    }
    const url = configured.trim().length === 0 ? fallback : configured.trim();
    if (url.length === 0) return failure("No URL returned from ShareX uploader");
    return url;
  } else if (heldService === "custom") {
    return (
      linkIn(body, path) ?? {
        failure: none(),
      }
    );
  } else {
    return (
      (text.length !== 0 ? (lines(text)[0] ?? text).trim() : undefined) ?? {
        failure: none(),
      }
    );
  }
}

/** The link as it goes out: Equicord's query stripping and embed proxy. */
export function dress(link: string, stripQuery: boolean, embedProxy: boolean) {
  const url = stripQuery ? link.trim().split("?", 1)[0] : link.trim();
  const file = url.split(/[?#]/, 1)[0].split("/").at(-1) ?? "";
  return embedProxy && VIDEO.includes(extension(file)) ? "https://discord.nfp.is/?v=" + urlEncode(url) : url;
}
export function basic(user: string, password: string) {
  return `Basic ${base64Encode(asBytes(`${user}:${password}`))}`;
}

/** A bin name for filebin.net from the clock and the upload's number: there is no random source in a plugin, so it is a hash, not Equicord's random hex. */
export function binName(now: number, upload: number, name: string) {
  let hash = 0xcbf2_9ce4_8422_2325;
  for (const bytes of [toLeBytes(now), toLeBytes(upload), asBytes(name)])
    for (const byte of bytes) {
      hash ^= Number(byte);
      hash = Math.imul(hash, 0x0100_0000_01b3) >>> 0;
    }
  return `${Number(hash & 0xffff_ffff_ffff)
    .toString(16)
    .padStart(12, "0")}`;
}
export type Held = {
  name: string;
  sent_as: string;
  service: string;
  /** A link known before the answer (filebin's, a plain WebDAV file's). */
  known: string;
  /** A WebDAV file's path under the account, for its share. */
  webdav_path: string;
};
const host = new Host();
/** Files held, by upload number. */
const currentHeld: Record<string, Held> = Object.create(null);
function settingText(key: string) {
  return host.string(key).trim();
}
/** The request for a held file, or what is missing from the settings. */
function uploadRequest(upload: number, held: Held) {
  const configure = () => "Please configure FileUpload settings first";
  const name = held.sent_as;
  const form = (field: string, fields: string[][]) => ({
    field,
    filename: name,
    content_type: undefined,
    fields,
  });
  const raw = (method: string, url: string) => {
    const request = httpPost(url).withUpload(upload, undefined);
    request.method = method;
    return request;
  };
  const encoded = urlEncode(name);
  const service = host.string("service");
  if (service === "zipline") {
    const [url, token] = [settingText("zipline_url"), settingText("zipline_token")];
    if (!url.startsWith("https://") || token.length === 0) return failure(configure());
    let request = httpPost(`${trimEndMatches(url, "/")}/api/upload`)
      .withUpload(upload, form("file", []))
      .withHeader("Authorization", token);
    const folder = settingText("zipline_folder");
    if (folder.length !== 0) {
      request = request.withHeader("x-zipline-folder", folder);
    }
    if (host.boolean("zipline_strip_extension")) {
      request = request.withHeader("x-zipline-extensionless", "true");
    }
    if (host.boolean("zipline_original_name")) {
      request = request.withHeader("x-zipline-original-name", "true");
    }
    return request;
  } else if (service === "ezhost") {
    const key = settingText("ezhost_key");
    if (key.length === 0) return failure(configure());
    return httpPost("https://api.e-z.host/files").withUpload(upload, form("file", [])).withHeader("key", key);
  } else if (service === "nest") {
    const token = settingText("nest_token");
    if (token.length === 0) return failure(configure());
    return httpPost("https://nest.rip/api/files/upload")
      .withUpload(upload, form("file", []))
      .withHeader("Authorization", token);
  } else if (service === "litterbox") {
    return httpPost("https://litterbox.catbox.moe/resources/internals/api.php").withUpload(
      upload,
      form("fileToUpload", [
        ["reqtype", "fileupload"],
        ["time", host.string("expiry")],
      ]),
    );
  } else if (service === "0x0") {
    return httpPost("https://0x0.st").withUpload(upload, form("file", []));
  } else if (service === "gofile") {
    const token = settingText("gofile_token");
    const fields = token.length === 0 ? [] : [["token", token]];
    return httpPost("https://upload.gofile.io/uploadfile").withUpload(upload, form("file", fields));
  } else if (service === "tmpfiles") {
    return httpPost("https://tmpfiles.org/api/v1/upload").withUpload(upload, form("file", []));
  } else if (service === "buzzheavier") {
    return raw("PUT", `https://w.buzzheavier.com/${encoded}`);
  } else if (service === "tempsh") {
    return httpPost("https://temp.sh/upload").withUpload(upload, form("file", []));
  } else if (service === "filebin") {
    const bin = binName(appNowMs(), upload, name);
    const url = `https://filebin.net/${bin}/${encoded}`;
    held.known = url;
    return httpPost(url).withUpload(upload, form("file", []));
  } else if (service === "pixelvault") {
    const key = settingText("pixelvault_key");
    if (key.length === 0) return failure(configure());
    return httpPost("https://pixelvault.co/")
      .withUpload(upload, form("file", []))
      .withHeader("Authorization", key);
  } else if (service === "pixeldrain") {
    let request = raw("PUT", `https://pixeldrain.com/api/file/${encoded}`);
    const key = settingText("pixeldrain_key");
    if (key.length !== 0) {
      request = request.withHeader("Authorization", basic("", key));
    }
    return request;
  } else if (service === "sharex") {
    const config = sharexConfig(host.string("sharex_config"));
    if (isFailure(config)) return config;
    const url = config.RequestURL.trim();
    const fill = (value: unknown) =>
      toString(value).replaceAll("$filename$", name).replaceAll("{filename}", name);
    const pairs = (key: string): [string, string][] =>
      Object.entries(asObject(config[key]) ?? {}).map(([field, value]) => [field, fill(value)]);
    const method = (asString(config?.RequestMethod) ?? "POST").toUpperCase();
    const headers = pairs("Headers");
    let nextRequest;
    const bodyFormat = (asString(config?.Body) ?? "MultipartFormData").toLowerCase();
    if (bodyFormat === "multipartformdata" || bodyFormat === "formdata") {
      const field = asString(config?.FileFormName) ?? "file";
      nextRequest = httpPost(url).withUpload(upload, form(field, pairs("Arguments")));
    } else if (bodyFormat === "binary") {
      nextRequest = httpPost(url).withUpload(upload, undefined);
    } else if (bodyFormat === "json") {
      const body = Object.fromEntries(pairs("Arguments"));
      let request = httpPost(url).withBody(toString(body));
      if (!headers.some(([key]) => key.toLowerCase() === "content-type")) {
        request = request.withHeader("content-type", "application/json");
      }
      nextRequest = request;
    } else {
      const other = bodyFormat;
      return failure(`Unsupported ShareX Body type: ${other}`);
    }
    nextRequest.method = method;
    for (const [key, value] of headers) {
      if (
        !(
          key.toLowerCase() === "content-type".toLowerCase() &&
          nextRequest.body_upload != null &&
          nextRequest.body_upload.form != null
        )
      ) {
        nextRequest = nextRequest.withHeader(key, value);
      }
    }
    return nextRequest;
  } else if (service === "webdav") {
    const base = settingText("webdav_url");
    if (!base.startsWith("https://")) return failure(configure());
    const dir = trimMatches(settingText("webdav_directory"), "/");
    held.webdav_path = dir.length === 0 ? name : `${dir}/${name}`;
    const encodedDir = dir.length === 0 ? "" : dir.split("/").map(urlEncode).join("/") + "/";
    const url = `${trimEndMatches(base, "/")}/${encodedDir}${encoded}`;
    held.known = url;
    let request = raw("PUT", url).withHeader("Content-Type", "application/octet-stream");
    const [user, password] = [settingText("webdav_username"), settingText("webdav_password")];
    if (user.length !== 0 && password.length !== 0) {
      request = request.withHeader("Authorization", basic(user, password));
    }
    return request;
  } else if (service === "custom") {
    const url = host.string("url");
    if (!url.startsWith("https://")) return failure(configure());
    let request = httpPost(url).withUpload(upload, form(host.string("field"), []));
    const header = host.string("header");
    if (header.trim().length !== 0) {
      request = request.withHeader(header.trim(), host.string("token"));
    }
    return request;
  } else {
    const fields = [["reqtype", "fileupload"]];
    const hash = settingText("catbox_userhash");
    if (hash.length !== 0) {
      fields.push(["userhash", hash]);
    }
    return httpPost("https://catbox.moe/user/api.php").withUpload(upload, form("fileToUpload", fields));
  }
}
/** Nextcloud's or ownCloud's public link for a file just put there. */
function webdavShare(upload: number, held: Held) {
  const base = settingText("webdav_url");
  const origin = base.split("/", 3).join("/");
  const version = host.string("webdav_server") === "owncloud" ? "v1" : "v2";
  const body = `path=${urlEncode(`/${held.webdav_path}`)}&shareType=3&permissions=1`;
  let request = httpPost(`${origin}/ocs/${version}.php/apps/files_sharing/api/v1/shares?format=json`)
    .withBody(body)
    .withHeader("OCS-APIRequest", "true")
    .withHeader("Content-Type", "application/x-www-form-urlencoded");
  const [user, password] = [settingText("webdav_username"), settingText("webdav_password")];
  if (user.length !== 0 && password.length !== 0) {
    request = request.withHeader("Authorization", basic(user, password));
  }
  setField(currentHeld, upload, held);
  const answer = host.ask("http.fetch", request, `share:${upload}`);
  if (answer != null) {
    shared(upload, answer);
  }
  return true;
}
function shared(upload: number, answer: Answer) {
  const held = removeField(currentHeld, upload) ?? "";
  const base = settingText("webdav_url");
  const origin = base.split("/", 3).join("/");
  let link;
  const response = httpBodyText(answer);
  if (!isFailure(response) && response[0] >= 200 && response[0] < 300) {
    const [, body] = response;
    const value = json(body) ?? null;
    const candidate = asString(value?.ocs?.data?.token) || undefined;
    if (candidate != null) {
      const token = candidate;
      const page = asString(value?.ocs?.data?.url) ?? `${origin}/s/${token}`;
      const direct =
        host.string("webdav_server") === "owncloud"
          ? `${origin}/remote.php/dav/public-files/${token}`
          : `${origin}/public.php/dav/files/${token}`;
      const mode = host.string("webdav_share");
      link =
        mode === "direct-download"
          ? direct
          : mode === "markdown"
            ? "[" + held.sent_as + "](" + direct + ")"
            : page;
    } else {
      link = failure("Failed to create public share: no token in response");
    }
  } else if (!isFailure(response)) {
    const status = response[0];
    link = failure(`Failed to create public share: ${status}`);
  } else if (isFailure(response)) {
    const why = response.failure;
    link = failure(`Failed to create public share: ${why}`);
  }
  finish(upload, held, link ?? failure("Failed to create public share"));
}
function uploaded(upload: number, answer: Answer) {
  const held = removeField(currentHeld, upload) ?? "";
  let result;
  const response = httpBodyText(answer);
  if (!isFailure(response)) {
    const [status, body] = response;
    if (held.service === "webdav" && status >= 200 && status < 300) {
      if (host.string("webdav_server") !== "generic" && webdavShare(upload, held)) return;
      result = held.known;
    } else if (held.service === "filebin" && status >= 200 && status < 300) {
      result = held.known;
    } else {
      const sharex = sharexConfig(host.string("sharex_config")) ?? null;
      result = answerLink(held.service, status, body, host.string("path"), sharex);
    }
  } else if (isFailure(response)) {
    const why = response.failure;
    result = failure(why);
  }
  finish(upload, held, result);
}
/** The link into the message (or the clipboard), or the file to Discord. */
function finish(
  upload: number,
  held: Held,
  result:
    | string
    | {
        failure: string;
      },
) {
  if (!isFailure(result)) {
    const nextLink = dress(result, host.boolean("strip_query"), host.boolean("embed_proxy"));
    const copy = host.boolean("auto_copy");
    if (copy) {
      post("clipboard.write", {
        text: nextLink,
      });
    }
    if (host.boolean("insert")) {
      const shown = host.boolean("angle") && !nextLink.startsWith("[") ? `<${nextLink}>` : nextLink;
      const insert = host.boolean("spoiler") ? `||${shown}|| ` : `${shown} `;
      post("uploads.finish", {
        upload,
        send: "nothing",
        insert,
      });
      if (copy) {
        ui.toast("Upload successful, URL copied to clipboard");
      }
    } else {
      post("uploads.finish", {
        upload,
        send: "nothing",
      });
      ui.toast(copy ? "Upload successful, URL copied to clipboard" : "Upload successful");
    }
  } else if (isFailure(result)) {
    const why = result.failure;
    ui.toast(`Upload failed: ${why}; ${held.name} goes to Discord as usual`);
    post("uploads.finish", {
      upload,
      send: "original",
    });
  }
}
/** The page: Equicord's groups (Upload Service with the chosen host's own settings, Upload Behavior, Discord Integration). */
function onPage() {
  const form = (keys: string[]) => ui.row([ui.settingsForm(keys)]);
  const rows = ui.group("Upload service", [
    form([
      "service",
      "zipline_url",
      "zipline_token",
      "zipline_folder",
      "zipline_strip_extension",
      "zipline_original_name",
      "ezhost_key",
      "nest_token",
      "catbox_userhash",
      "expiry",
      "gofile_token",
      "pixelvault_key",
      "pixeldrain_key",
      "sharex_config",
      "webdav_url",
      "webdav_username",
      "webdav_password",
      "webdav_directory",
      "webdav_server",
      "webdav_share",
      "url",
      "field",
      "header",
      "token",
      "path",
    ]),
  ]);
  if (host.string("service") === "sharex") {
    rows.push(
      ui.row([
        ui.setting(
          "ShareX Config Actions",
          "Validate the pasted config",
          ui.small(ui.secondary("sharex.check", "Validate")),
        ),
      ]),
    );
  }
  rows.push(
    ...ui.group("Upload behavior", [
      form(["strip_query", "embed_proxy", "original_name", "auto_copy", "insert", "angle", "spoiler"]),
    ]),
  );
  rows.push(...ui.group("Discord integration", [form(["when", "over_mb", "allowed_types"])]));
  ui.setSlot("settings.page", ui.tree(rows));
}
register({
  activate() {
    host.load(manifest);
    onPage();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      onPage();
    } else if (id === "sharex.check") {
      const sharexConfigResult = sharexConfig(host.string("sharex_config"));
      if (!isFailure(sharexConfigResult)) {
        ui.toast("ShareX config is valid");
      } else if (isFailure(sharexConfigResult)) {
        const why = sharexConfigResult.failure;
        ui.toast(why);
      }
    }
  },
  hook(hook: Hook) {
    const attachment = "attachment" in hook.subject ? hook.subject.attachment : undefined;
    if (attachment == null) return "unchanged";
    if (!attachment.upload) return "unchanged";
    const over = Math.trunc(Math.max(numericSetting(host, "over_mb"), 0.0) * 1024.0 * 1024.0);
    if (host.string("when") === "over" && attachment.bytes <= over) return "unchanged";
    if (!allowed(host.string("allowed_types"), attachment.name)) {
      ui.toast("File type not allowed by current filter");
      return "unchanged";
    }
    let sentAs;
    if (host.boolean("original_name") || attachment.name.length === 0) {
      sentAs = attachment.name;
    } else {
      const ext = extension(attachment.name);
      if (ext.length === 0) {
        sentAs = "upload";
      } else {
        sentAs = `upload.${ext}`;
      }
    }
    const held: Held = {
      known: "",
      webdav_path: "",
      name: attachment.name,
      sent_as: sentAs,
      service: host.string("service"),
    };
    const nextRequest = uploadRequest(attachment.upload, held);
    if (isFailure(nextRequest)) {
      ui.toast(nextRequest.failure);
      return "unchanged";
    }
    setField(currentHeld, attachment.upload, held);
    const answer = host.ask("http.fetch", nextRequest, `upload:${attachment.upload}`);
    if (answer != null) {
      delete currentHeld[attachment.upload];
      if (hasField(answer, "denied") || hasField(answer, "error")) {
        const reason = answerReason(answer);
        ui.toast(`Upload failed: ${reason}`);
      }
      return "unchanged";
    }
    return {
      changed: {
        attachment: {
          ...attachment,
          hold: true,
        },
      },
    };
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    const touched = answers.touched();
    for (const [tag, answer] of answers.replies) {
      const match = parseInteger(stripPrefix(tag, "upload:"));
      if (match != null) {
        const upload = match;
        uploaded(upload, answer);
      } else {
        const selection = parseInteger(stripPrefix(tag, "share:"));
        if (selection != null) {
          const upload = selection;
          shared(upload, answer);
        }
      }
    }
    if (touched) {
      onPage();
    }
  },
});
