import { register, type Answer, type Batch, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, numericSetting, post } from "../../kit/host";
import { url_encode } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const VIDEO = ["mp4", "webm", "mov", "mkv", "avi", "m4v", "ogv", "wmv", "flv", "3gp", "mpeg", "mpg"];

/** The link in a host's answer: the text itself, or a dotted path into JSON. */
export function linkIn(body: string, path: string) {
  try {
    const nextBody = body.trim();
    if (path.trim().length === 0)
      return nextBody.startsWith("http") ? (h.lines(nextBody).next() ?? nextBody).trim() : undefined;
    const value = h.requireValue(h.ok(h.json(nextBody)));
    return h.and_then(lookup(value, path), (entry) => h.as_str(entry));
  } catch (error) {
    return h.propagate(error);
  }
}

/** A dotted path (`files.0.url`, or ShareX's `files[0].url`) into JSON. */
export function lookup(value: Json, path: string) {
  try {
    const nextPath = h.replace(h.replace(path, "[", "."), "]", "");
    let at = value;
    for (const item of h.items(h.filter(h.split(nextPath, "."), (part) => !h.is_empty(part)))) {
      const part = item;
      at = (() => {
        const index = h.parse(part);
        if (!h.failed(index) && h.is_array(at)) {
          return h.requireValue(h.get(at, index));
        } else {
          return h.requireValue(h.get(at, part));
        }
      })();
    }
    return at;
  } catch (error) {
    return h.propagate(error);
  }
}

/** The text after a name's last dot, lowercase. */
export function extension(name: string) {
  return (
    h.map(h.rsplit_once(name, "."), (item) => {
      const ext = item[1];
      return ext.toLowerCase();
    }) ?? ""
  );
}

/** Equicord's `uploadAllowedFileTypes`: empty allows every file. */
export function allowed(list: string, name: string) {
  const wanted = h.collect(
    h.filter(
      h.map(
        h.split(list, (c: string) => c === "," || c === ";" || h.is_whitespace(c)),
        (ext) => h.trim_start_matches(ext.trim(), ".").toLowerCase(),
      ),
      (ext) => !h.is_empty(ext),
    ),
  );
  return wanted.length === 0 || h.contains(wanted, extension(name));
}

export function sharexTemplate(template: string, text: string, value: Json) {
  let out = "";
  let rest = template.trim();
  while (rest.length !== 0) {
    const next = h.min(
      h.flatten(
        h.iter([
          h.find(rest, "$response$"),
          h.find(rest, "{response}"),
          h.find(rest, "$json:"),
          h.find(rest, "{json:"),
        ]),
      ),
    );
    if (next == null) {
      out += rest;
      break;
    }
    out += rest.slice(0, next);
    rest = rest.slice(next);
    if (rest.startsWith("$response$") || rest.startsWith("{response}")) {
      out += text;
      rest = rest.slice(10);
      continue;
    }
    const close = rest.startsWith("$") ? "$" : "}";
    const mapResult = h.map(h.find(rest.slice(1), close), (end) => end + 1);
    if (mapResult == null) {
      out += rest;
      break;
    }
    const end = mapResult;
    const path = rest.slice(6, end);
    const lookupResult = lookup(value, path);
    if (lookupResult != null && typeof lookupResult === "string") {
      const found = lookupResult;
      out += found;
    } else if (
      !((lookupResult != null && lookupResult === null) || lookupResult == null) &&
      lookupResult != null
    ) {
      const found = lookupResult;
      out += h.to_string(found);
    }
    rest = rest.slice(end + 1);
  }
  return out;
}

/** A ShareX custom uploader config, checked as `parseShareXConfig`. */
export function sharexConfig(text: string) {
  try {
    const value = h.requireValue(
      h.map_err(
        h.json(h.trim_start_matches(text, "\u{feff}").trim()),
        (item: unknown) => "Invalid ShareX JSON",
      ),
    );
    if (!h.is_object(value)) return h.error("ShareX config must be a JSON object");
    if (h.is_none_or(h.as_str(value?.RequestURL), (url) => h.is_empty(url.trim())))
      return h.error("ShareX RequestURL is required");
    const kinds = h.collect(
      h.filter(
        h.map(h.split(h.as_str(value?.DestinationType) ?? "", ","), h.trim),
        (kind) => !h.is_empty(kind),
      ),
    );
    if (kinds.length !== 0 && !kinds.some((kind) => kind === "FileUploader" || kind === "ImageUploader"))
      return h.error("ShareX DestinationType must include FileUploader or ImageUploader");
    return value;
  } catch (error) {
    return h.propagate(error);
  }
}

/** What a host's answer gives: the link, or why there is none. */
export function answerLink(heldService: string, status: number, body: string, path: string, sharex: Json) {
  try {
    const value = h.json(body.trim()) ?? null;
    const text = body.trim();
    if (!h.contains(h.range(200, 300), status)) {
      if (heldService === "sharex") {
        const said = sharexTemplate(h.as_str(h.get(sharex, "ErrorMessage")) ?? "", text, value);
        if (said.trim().length !== 0) return h.error(said);
      }
      let entry;
      let message;
      if (
        heldService === "pixeldrain" &&
        ((entry = h.as_str(value?.message)), entry != null) &&
        ((message = entry), true)
      )
        return h.error(message);
      return h.error(`the host answered ${status}`);
    }
    const none = () => "No URL returned from upload";
    const string = (nextPath: string) =>
      h.filter(h.and_then(lookup(value, nextPath), h.as_str), (s) => !h.is_empty(s));
    if (heldService === "zipline") return h.ok_or_else(string("files.0.url"), none);
    if (heldService === "nest") return h.ok_or_else(string("fileURL"), none);
    if (heldService === "ezhost") {
      if (h.as_bool(value?.success) !== true)
        return h.error(h.otherwise(string("error"), () => "Upload failed"));
      return h.ok_or_else(
        h.otherwise(string("imageUrl"), () => string("rawUrl")),
        none,
      );
    } else if (heldService === "gofile") {
      if (h.as_str(value?.status) !== "ok")
        return h.error(h.otherwise(string("error"), () => "Upload failed"));
      return h.ok_or_else(
        h.otherwise(string("data.downloadPage"), () =>
          h.map(string("data.code"), (code) => `https://gofile.io/d/${code}`),
        ),
        none,
      );
    } else if (heldService === "tmpfiles") {
      const url = h.requireValue(
        h.ok_or_else(
          h.filter(string("data.url"), (item) => h.as_str(value?.status) === "success"),
          none,
        ),
      );
      return h.contains(url, "tmpfiles.org/") && !h.contains(url, "/dl/")
        ? h.replacen(url, "tmpfiles.org/", "tmpfiles.org/dl/", 1)
        : url;
    } else if (heldService === "buzzheavier") {
      const entry = [h.as_u64(value?.code), string("data.id")] as const;
      if (entry[0] != null && entry[0] === 201 && entry[1] != null) {
        const id = entry[1];
        return `https://buzzheavier.com/${id}`;
      } else if (text.length !== 0) {
        return text;
      } else {
        return h.error(none());
      }
    } else if (heldService === "pixelvault") {
      return h.ok_or_else(
        h.otherwise(
          h.otherwise(string("resource"), () => string("url")),
          () => (text.length !== 0 ? text : undefined),
        ),
        none,
      );
    } else if (heldService === "pixeldrain") {
      return h.ok_or_else(
        h.map(string("id"), (id) => `https://pixeldrain.com/u/${id}`),
        () => h.otherwise(string("message"), none),
      );
    } else if (heldService === "sharex") {
      const configured = sharexTemplate(h.as_str(h.get(sharex, "URL")) ?? "", text, value);
      let fallback;
      if (h.object(value) && h.contains_key(value, "url")) {
        fallback = h.as_str(value?.url) ?? "";
      } else {
        fallback = text;
      }
      const url = configured.trim().length === 0 ? fallback : configured.trim();
      if (h.is_empty(url)) return h.error("No URL returned from ShareX uploader");
      return url;
    } else if (heldService === "custom") {
      return h.ok_or_else(linkIn(body, path), none);
    } else {
      return h.ok_or_else(text.length !== 0 ? (h.lines(text).next() ?? text).trim() : undefined, none);
    }
  } catch (error) {
    return h.propagate(error);
  }
}

/** The link as it goes out: Equicord's query stripping and embed proxy. */
export function dress(link: string, stripQuery: boolean, embedProxy: boolean) {
  let nextLink = link.trim();
  let entry;
  let base;
  if (stripQuery && ((entry = h.split_once(nextLink, "?")), entry != null) && ((base = entry[0]), true)) {
    nextLink = base;
  }
  const path = h.split(nextLink, ["?", "#"]).next() ?? nextLink;
  const video = h.contains(VIDEO, h.as_str(extension(h.rsplit(path, "/").next() ?? path)));
  if (embedProxy && video) {
    nextLink = `https://discord.nfp.is/?v=${url_encode(nextLink)}`;
  }
  return nextLink;
}

export function basic(user: string, password: string) {
  return `Basic ${h.base64_encode(h.as_bytes(`${user}:${password}`))}`;
}

/** A bin name for filebin.net from the clock and the upload's number: there is no random source in a plugin, so it is a hash, not Equicord's random hex. */
export function binName(now: number, upload: number, name: string) {
  let hash = 0xcbf2_9ce4_8422_2325;
  for (const byte of h.items(
    h.chain(h.chain(h.iter(h.to_le_bytes(now)), h.iter(h.to_le_bytes(upload))), h.as_bytes(name)),
  )) {
    hash ^= Number(byte);
    hash = h.wrapping_mul(hash, 0x0100_0000_01b3);
  }
  return `${h.format(hash & 0xffff_ffff_ffff, "012x")}`;
}

export class Held {
  name = "";
  sent_as = "";
  service = "";

  /** A link known before the answer (filebin's, a plain WebDAV file's). */
  known = "";

  /** A WebDAV file's path under the account, for its share. */
  webdav_path = "";
}

export class FileUpload {
  host = new Host();

  /** Files held, by upload number. */
  held: Record<string, Held> = Object.create(null);

  s(key: string) {
    return this.host.string(key).trim();
  }

  /** The request for a held file, or what is missing from the settings. */
  request(upload: number, held: Held) {
    try {
      const configure = () => "Please configure FileUpload settings first";
      const name = held.sent_as;
      const form = (field: string, fields: string[][]) => ({
        field,
        filename: h.clone(name),
        content_type: undefined,
        fields,
      });
      const raw = (method: string, url: string) => {
        const request = h.http_HttpRequest_post(url).withUpload(upload, undefined);
        request.method = method;
        return request;
      };
      const encoded = url_encode(name);
      return (() => {
        const asStrResult = this.host.string("service");
        if (asStrResult === "zipline") {
          const entry = [this.s("zipline_url"), this.s("zipline_token")] as const;
          const [url, token] = entry;
          if (!url.startsWith("https://") || token.length === 0) return h.error(configure());
          let request = h
            .http_HttpRequest_post(`${h.trim_end_matches(url, "/")}/api/upload`)
            .withUpload(upload, form("file", []))
            .withHeader("Authorization", token);
          const folder = this.s("zipline_folder");
          if (folder.length !== 0) {
            request = request.withHeader("x-zipline-folder", folder);
          }
          if (this.host.boolean("zipline_strip_extension")) {
            request = request.withHeader("x-zipline-extensionless", "true");
          }
          if (this.host.boolean("zipline_original_name")) {
            request = request.withHeader("x-zipline-original-name", "true");
          }
          return request;
        } else if (asStrResult === "ezhost") {
          const key = this.s("ezhost_key");
          if (key.length === 0) return h.error(configure());
          return h
            .http_HttpRequest_post("https://api.e-z.host/files")
            .withUpload(upload, form("file", []))
            .withHeader("key", key);
        } else if (asStrResult === "nest") {
          const token = this.s("nest_token");
          if (token.length === 0) return h.error(configure());
          return h
            .http_HttpRequest_post("https://nest.rip/api/files/upload")
            .withUpload(upload, form("file", []))
            .withHeader("Authorization", token);
        } else if (asStrResult === "litterbox") {
          return h
            .http_HttpRequest_post("https://litterbox.catbox.moe/resources/internals/api.php")
            .withUpload(
              upload,
              form("fileToUpload", [
                ["reqtype", "fileupload"],
                ["time", this.host.string("expiry")],
              ]),
            );
        } else if (asStrResult === "0x0") {
          return h.http_HttpRequest_post("https://0x0.st").withUpload(upload, form("file", []));
        } else if (asStrResult === "gofile") {
          const token = this.s("gofile_token");
          const fields = token.length === 0 ? [] : [["token", token]];
          return h
            .http_HttpRequest_post("https://upload.gofile.io/uploadfile")
            .withUpload(upload, form("file", fields));
        } else if (asStrResult === "tmpfiles") {
          return h
            .http_HttpRequest_post("https://tmpfiles.org/api/v1/upload")
            .withUpload(upload, form("file", []));
        } else if (asStrResult === "buzzheavier") {
          return raw("PUT", `https://w.buzzheavier.com/${encoded}`);
        } else if (asStrResult === "tempsh") {
          return h.http_HttpRequest_post("https://temp.sh/upload").withUpload(upload, form("file", []));
        } else if (asStrResult === "filebin") {
          const bin = binName(appNowMs(), upload, name);
          const url = `https://filebin.net/${bin}/${encoded}`;
          held.known = url;
          return h.http_HttpRequest_post(url).withUpload(upload, form("file", []));
        } else if (asStrResult === "pixelvault") {
          const key = this.s("pixelvault_key");
          if (key.length === 0) return h.error(configure());
          return h
            .http_HttpRequest_post("https://pixelvault.co/")
            .withUpload(upload, form("file", []))
            .withHeader("Authorization", key);
        } else if (asStrResult === "pixeldrain") {
          let request = raw("PUT", `https://pixeldrain.com/api/file/${encoded}`);
          const key = this.s("pixeldrain_key");
          if (key.length !== 0) {
            request = request.withHeader("Authorization", basic("", key));
          }
          return request;
        } else if (asStrResult === "sharex") {
          const config = h.requireValue(sharexConfig(this.host.string("sharex_config")));
          const url = (h.as_str(config?.RequestURL) ?? "").trim();
          const fill = (value: string) => {
            let nextText;
            if (typeof value === "string") {
              const text = value;
              nextText = text;
            } else {
              const other = value;
              nextText = h.to_string(other);
            }
            return h.replace(h.replace(nextText, "$filename$", name), "{filename}", name);
          };
          const pairs = (key: string) =>
            h.map(h.as_object(config[key]), (map) =>
              h.collect(
                h.map(h.iter(map), (item) => {
                  const [k, v] = item;
                  return [h.clone(k), fill(v)];
                }),
              ),
            ) ?? [];
          const method = (h.as_str(config?.RequestMethod) ?? "POST").toUpperCase();
          const headers = pairs("Headers");
          let nextRequest;
          const nextAsStrResult = h.as_str((h.as_str(config?.Body) ?? "MultipartFormData").toLowerCase());
          if (nextAsStrResult === "multipartformdata" || nextAsStrResult === "formdata") {
            const field = h.as_str(config?.FileFormName) ?? "file";
            nextRequest = h.http_HttpRequest_post(url).withUpload(upload, form(field, pairs("Arguments")));
          } else if (nextAsStrResult === "binary") {
            nextRequest = h.http_HttpRequest_post(url).withUpload(upload, undefined);
          } else if (nextAsStrResult === "json") {
            const body = h.dictionary(
              h.map(h.iter(pairs("Arguments")), (item) => {
                const [k, v] = item;
                return [k, v];
              }),
            );
            let request = h.http_HttpRequest_post(url).withBody(h.to_string(body));
            if (
              !h.any(h.iter(headers), (item) => {
                const k = h.get(item, 0);
                return h.eq_ignore_ascii_case(k, "content-type");
              })
            ) {
              request = request.withHeader("content-type", "application/json");
            }
            nextRequest = request;
          } else {
            const other = nextAsStrResult;
            return h.error(`Unsupported ShareX Body type: ${other}`);
          }
          nextRequest.method = method;
          for (const item of h.items(headers)) {
            const [key, value] = item;
            if (
              !(
                h.eq_ignore_ascii_case(key, "content-type") &&
                h.is_some_and(nextRequest.body_upload, (body) => body.form != null)
              )
            ) {
              nextRequest = nextRequest.withHeader(key, value);
            }
          }
          return nextRequest;
        } else if (asStrResult === "webdav") {
          const base = this.s("webdav_url");
          if (!base.startsWith("https://")) return h.error(configure());
          const dir = h.trim_matches(this.s("webdav_directory"), "/");
          held.webdav_path = h.is_empty(dir) ? h.clone(name) : `${dir}/${name}`;
          const encodedDir = h.is_empty(dir)
            ? ""
            : h.collect(h.map(h.split(dir, "/"), url_encode)).join("/") + "/";
          const url = `${h.trim_end_matches(base, "/")}/${encodedDir}${encoded}`;
          held.known = url;
          let request = raw("PUT", url).withHeader("Content-Type", "application/octet-stream");
          const entry = [this.s("webdav_username"), this.s("webdav_password")] as const;
          const [user, password] = entry;
          if (user.length !== 0 && password.length !== 0) {
            request = request.withHeader("Authorization", basic(user, password));
          }
          return request;
        } else if (asStrResult === "custom") {
          const url = this.host.string("url");
          if (!url.startsWith("https://")) return h.error(configure());
          let request = h.http_HttpRequest_post(url).withUpload(upload, form(this.host.string("field"), []));
          const header = this.host.string("header");
          if (header.trim().length !== 0) {
            request = request.withHeader(header.trim(), this.host.string("token"));
          }
          return request;
        } else {
          let fields = [["reqtype", "fileupload"]];
          const hash = this.s("catbox_userhash");
          if (hash.length !== 0) {
            fields.push(["userhash", hash]);
          }
          return h
            .http_HttpRequest_post("https://catbox.moe/user/api.php")
            .withUpload(upload, form("fileToUpload", fields));
        }
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Nextcloud's or ownCloud's public link for a file just put there. */
  webdavShare(upload: number, held: Held) {
    const base = this.s("webdav_url");
    const origin = h.collect(h.splitn(base, 4, "/").take(3)).join("/");
    const version = this.host.string("webdav_server") === "owncloud" ? "v1" : "v2";
    const body = `path=${url_encode(`/${held.webdav_path}`)}&shareType=3&permissions=1`;
    let request = h
      .http_HttpRequest_post(`${origin}/ocs/${version}.php/apps/files_sharing/api/v1/shares?format=json`)
      .withBody(body)
      .withHeader("OCS-APIRequest", "true")
      .withHeader("Content-Type", "application/x-www-form-urlencoded");
    const entry = [this.s("webdav_username"), this.s("webdav_password")] as const;
    const [user, password] = entry;
    if (user.length !== 0 && password.length !== 0) {
      request = request.withHeader("Authorization", basic(user, password));
    }
    h.insert(this.held, upload, h.clone(held));
    const answer = this.host.ask("http.fetch", request, `share:${upload}`);
    if (answer != null) {
      this.shared(upload, answer);
    }
    return true;
  }

  shared(upload: number, answer: Answer) {
    const held = h.remove(this.held, upload) ?? "";
    const base = this.s("webdav_url");
    const origin = h.collect(h.splitn(base, 4, "/").take(3)).join("/");
    let link;
    const bodyTextResult = httpBodyText(answer);
    if (
      !h.failed(bodyTextResult) &&
      (() => {
        const [status] = bodyTextResult;
        return h.contains(h.range(200, 300), status);
      })()
    ) {
      const [, body] = bodyTextResult;
      const value = h.json(body) ?? null;
      const filterResult = h.filter(h.as_str(value?.ocs?.data?.token), (token) => !h.is_empty(token));
      if (filterResult != null) {
        const token = filterResult;
        const page = h.otherwise(h.as_str(value?.ocs?.data?.url), () => `${origin}/s/${token}`);
        const direct =
          this.host.string("webdav_server") === "owncloud"
            ? `${origin}/remote.php/dav/public-files/${token}`
            : `${origin}/public.php/dav/files/${token}`;
        link = (() => {
          const asStrResult = this.host.string("webdav_share");
          if (asStrResult === "direct-download") return direct;
          if (asStrResult === "markdown") return `[${held.sent_as}](${direct})`;
          return page;
        })();
      } else {
        link = h.error("Failed to create public share: no token in response");
      }
    } else if (!h.failed(bodyTextResult)) {
      const status = bodyTextResult[0];
      link = h.error(`Failed to create public share: ${status}`);
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      link = h.error(`Failed to create public share: ${why}`);
    }
    this.finish(upload, held, link);
  }

  uploaded(upload: number, answer: Answer) {
    const held = h.remove(this.held, upload) ?? "";
    let result;
    const bodyTextResult = httpBodyText(answer);
    if (!h.failed(bodyTextResult)) {
      const [status, body] = bodyTextResult;
      if (held.service === "webdav" && h.contains(h.range(200, 300), status)) {
        if (this.host.string("webdav_server") !== "generic" && this.webdavShare(upload, held)) return;
        result = h.clone(held.known);
      } else if (held.service === "filebin" && h.contains(h.range(200, 300), status)) {
        result = h.clone(held.known);
      } else {
        const sharex = sharexConfig(this.host.string("sharex_config")) ?? null;
        result = answerLink(held.service, status, body, this.host.string("path"), sharex);
      }
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      result = h.error(why);
    }
    this.finish(upload, held, result);
  }

  /** The link into the message (or the clipboard), or the file to Discord. */
  finish(upload: number, held: Held, result: any) {
    if (!h.failed(result)) {
      const nextLink = dress(result, this.host.boolean("strip_query"), this.host.boolean("embed_proxy"));
      const copy = this.host.boolean("auto_copy");
      if (copy) {
        post("clipboard.write", {
          text: nextLink,
        });
      }
      if (this.host.boolean("insert")) {
        const shown = this.host.boolean("angle") && !nextLink.startsWith("[") ? `<${nextLink}>` : nextLink;
        const insert = this.host.boolean("spoiler") ? `||${shown}|| ` : `${shown} `;
        post("uploads.finish", {
          upload,
          send: "nothing",
          insert,
        });
        if (copy) {
          uiLib.toast("Upload successful, URL copied to clipboard");
        }
      } else {
        post("uploads.finish", {
          upload,
          send: "nothing",
        });
        uiLib.toast(copy ? "Upload successful, URL copied to clipboard" : "Upload successful");
      }
    } else if (h.failed(result)) {
      const why = result.failure;
      uiLib.toast(`Upload failed: ${why}; ${held.name} goes to Discord as usual`);
      post("uploads.finish", {
        upload,
        send: "original",
      });
    }
  }

  /** The page: Equicord's groups (Upload Service with the chosen host's own settings, Upload Behavior, Discord Integration). */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Upload service", [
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
    if (this.host.string("service") === "sharex") {
      rows.push(
        uiLib.row([
          uiLib.setting(
            "ShareX Config Actions",
            "Validate the pasted config",
            uiLib.small(uiLib.secondary("sharex.check", "Validate")),
          ),
        ]),
      );
    }
    rows = h.extended(
      rows,
      uiLib.group("Upload behavior", [
        form(["strip_query", "embed_proxy", "original_name", "auto_copy", "insert", "angle", "spoiler"]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Discord integration", [form(["when", "over_mb", "allowed_types"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const andThenResult = h.and_then(h.strip_prefix(tag, "upload:"), (id) => h.ok(h.parse(id)));
      if (andThenResult != null) {
        const upload = andThenResult;
        this.uploaded(upload, answer);
      } else {
        const nextAndThenResult = h.and_then(h.strip_prefix(tag, "share:"), (id) => h.ok(h.parse(id)));
        if (nextAndThenResult != null) {
          const upload = nextAndThenResult;
          this.shared(upload, answer);
        }
      }
    }
    if (touched) {
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      this.page();
    } else if (id === "sharex.check") {
      const sharexConfigResult = sharexConfig(this.host.string("sharex_config"));
      if (!h.failed(sharexConfigResult)) {
        uiLib.toast("ShareX config is valid");
      } else if (h.failed(sharexConfigResult)) {
        const why = sharexConfigResult.failure;
        uiLib.toast(why);
      }
    }
  }

  handleHook(hook: Hook) {
    const attachment = "attachment" in hook.subject ? hook.subject.attachment : undefined;
    if (attachment == null) return "unchanged";
    if (!attachment.upload) return "unchanged";
    const over = Math.trunc(Math.max(numericSetting(this.host, "over_mb"), 0.0) * 1024.0 * 1024.0);
    if (this.host.string("when") === "over" && attachment.bytes <= over) return "unchanged";
    if (!allowed(this.host.string("allowed_types"), attachment.name)) {
      uiLib.toast("File type not allowed by current filter");
      return "unchanged";
    }
    let sentAs;
    if (this.host.boolean("original_name") || attachment.name.length === 0) {
      sentAs = attachment.name;
    } else {
      const ext = extension(attachment.name);
      if (h.is_empty(ext)) {
        sentAs = "upload";
      } else {
        sentAs = `upload.${ext}`;
      }
    }
    const held = Object.assign(new Held(), {
      name: attachment.name,
      sent_as: sentAs,
      service: this.host.string("service"),
    });
    let nextRequest;
    const requestResult = this.request(attachment.upload, held);
    if (!h.failed(requestResult)) {
      const request = requestResult;
      nextRequest = request;
    } else if (h.failed(requestResult)) {
      const why = requestResult.failure;
      uiLib.toast(why);
      return "unchanged";
    }
    h.insert(this.held, attachment.upload, held);
    const answer = this.host.ask("http.fetch", nextRequest, `upload:${attachment.upload}`);
    if (answer != null) {
      h.remove(this.held, attachment.upload);
      if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        uiLib.toast(`Upload failed: ${reason}`);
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
  }
}

const plugin = new FileUpload();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
