import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const VIDEO = ["mp4", "webm", "mov", "mkv", "avi", "m4v", "ogv", "wmv", "flv", "3gp", "mpeg", "mpg"];
export function link_in(body, path) {
  try {
    let body1 = body.trim();
    if (h.is_empty(path.trim())) {
      return h.starts_with(body1, "http") ? (() => (h.lines(body1).next() ?? body1).trim())() : undefined;
    }

    let value = h.requireValue(h.ok(h.json(body1)));
    return h.and_then(lookup(value, path), (value2) => h.map(h.as_str(value2), h.to_owned));
  } catch (error) {
    return h.propagate(error);
  }
}
export function lookup(value, path) {
  try {
    let path3 = h.replace(h.replace(path, "[", "."), "]", "");
    let at = value;
    for (const item4 of h.items(h.filter(h.split(path3, "."), (part) => !h.is_empty(part)))) {
      let part = item4;
      at = (() => {
        const value5 = h.parse(part);
        if (
          !h.failed(value5) &&
          (() => {
            let index = value5;
            return h.is_array(at);
          })()
        ) {
          let index = value5;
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
export function extension(name) {
  return (
    h.map(h.rsplit_once(name, "."), (arg6) => {
      let ext = arg6[1];
      return ext.toLowerCase();
    }) ?? ""
  );
}
export function allowed(list, name) {
  let wanted = h.collect(
    h.filter(
      h.map(
        h.split(list, (c) => h.equal(c, ",") || h.equal(c, ";") || h.is_whitespace(c)),
        (ext) => h.trim_start_matches(ext.trim(), ".").toLowerCase(),
      ),
      (ext) => !h.is_empty(ext),
    ),
  );
  return h.is_empty(wanted) || h.contains(wanted, extension(name));
}
export function sharex_template(template, text, value) {
  let out = "";
  let rest = template.trim();
  while (!h.is_empty(rest)) {
    let next = h.min(
      h.flatten(
        h.iter([
          h.find(rest, "$response$"),
          h.find(rest, "{response}"),
          h.find(rest, "$json:"),
          h.find(rest, "{json:"),
        ]),
      ),
    );
    let value7 = next;
    if (!(value7 != null)) {
      out += rest;
      break;
    }
    let at = value7;
    out += rest.slice(0, at);
    rest = rest.slice(at, undefined);
    if (h.starts_with(rest, "$response$") || h.starts_with(rest, "{response}")) {
      out += text;
      rest = rest.slice(10, undefined);
      continue;
    }

    let close8;
    if (h.starts_with(rest, "$")) {
      close8 = "$";
    } else {
      close8 = "}";
    }

    let value9 = h.map(h.find(rest.slice(1, undefined), close8), (end) => end + 1);
    if (!(value9 != null)) {
      out += rest;
      break;
    }
    let end = value9;
    let path = rest.slice(6, end);
    {
      const value10 = lookup(value, path);
      if (value10 != null && typeof value10 === "string") {
        let found = value10;
        out += found;
      } else if ((value10 != null && value10 === null) || value10 == null) {
      } else if (value10 != null) {
        let found = value10;
        out += h.to_string(found);
      }
    }
    rest = rest.slice(end + 1, undefined);
  }

  return out;
}
export function sharex_config(text) {
  try {
    let value = h.requireValue(
      h.map_err(h.json(h.trim_start_matches(text, "\u{feff}").trim()), (arg11) => "Invalid ShareX JSON"),
    );
    if (!h.is_object(value)) {
      return h.error("ShareX config must be a JSON object");
    }

    if (h.is_none_or(h.as_str(value?.["RequestURL"]), (url) => h.is_empty(url.trim()))) {
      return h.error("ShareX RequestURL is required");
    }

    let kinds = h.collect(
      h.filter(
        h.map(h.split(h.as_str(value?.["DestinationType"]) ?? "", ","), h.trim),
        (kind) => !h.is_empty(kind),
      ),
    );
    if (
      !h.is_empty(kinds) &&
      !h.any(h.iter(kinds), (kind) => h.equal(kind, "FileUploader") || h.equal(kind, "ImageUploader"))
    ) {
      return h.error("ShareX DestinationType must include FileUploader or ImageUploader");
    }

    return value;
  } catch (error) {
    return h.propagate(error);
  }
}
export function answer_link(held_service, status, body, path, sharex) {
  try {
    let value = h.json(body.trim()) ?? null;
    let text = body.trim();
    if (!h.contains(h.range(200, 300), status)) {
      if (h.equal(held_service, "sharex")) {
        let said = sharex_template(h.as_str(sharex?.["ErrorMessage"]) ?? "", text, value);
        if (!h.is_empty(said.trim())) {
          return h.error(said);
        }
      }

      {
        let value12;
        let message;
        if (
          h.equal(held_service, "pixeldrain") &&
          ((value12 = h.as_str(value?.["message"])), value12 != null) &&
          ((message = value12), true)
        ) {
          return h.error(message);
        }
      }
      return h.error(`the host answered ${status}`);
    }

    let none = () => "No URL returned from upload";
    let string = (path13) =>
      h.filter(h.map(h.and_then(lookup(value, path13), h.as_str), h.to_owned), (s) => !h.is_empty(s));
    {
      const value14 = held_service;
      if (value14 === "zipline") {
        return h.ok_or_else(string("files.0.url"), none);
      } else if (value14 === "nest") {
        return h.ok_or_else(string("fileURL"), none);
      } else if (value14 === "ezhost") {
        if (!h.equal(h.as_bool(value?.["success"]), true)) {
          return h.error(h.otherwise(string("error"), () => "Upload failed"));
        }

        return h.ok_or_else(
          h.otherwise(string("imageUrl"), () => string("rawUrl")),
          none,
        );
      } else if (value14 === "gofile") {
        if (!h.equal(h.as_str(value?.["status"]), "ok")) {
          return h.error(h.otherwise(string("error"), () => "Upload failed"));
        }

        return h.ok_or_else(
          h.otherwise(string("data.downloadPage"), () =>
            h.map(string("data.code"), (code) => `https://gofile.io/d/${code}`),
          ),
          none,
        );
      } else if (value14 === "tmpfiles") {
        let url = h.requireValue(
          h.ok_or_else(
            h.filter(string("data.url"), (arg15) => h.equal(h.as_str(value?.["status"]), "success")),
            none,
          ),
        );
        return (() => {
          if (h.contains(url, "tmpfiles.org/") && !h.contains(url, "/dl/")) {
            return h.replacen(url, "tmpfiles.org/", "tmpfiles.org/dl/", 1);
          } else {
            return url;
          }
        })();
      } else if (value14 === "buzzheavier") {
        const value16 = [h.as_u64(value?.["code"]), string("data.id")];
        if (value16[0] != null && value16[0] === 201 && value16[1] != null) {
          let id = value16[1];
          return `https://buzzheavier.com/${id}`;
        } else if (true && (() => !h.is_empty(text))()) {
          return text;
        } else {
          return h.error(none());
        }
      } else if (value14 === "pixelvault") {
        return h.ok_or_else(
          h.otherwise(
            h.otherwise(string("resource"), () => string("url")),
            () => (!h.is_empty(text) ? (() => text)() : undefined),
          ),
          none,
        );
      } else if (value14 === "pixeldrain") {
        return h.ok_or_else(
          h.map(string("id"), (id) => `https://pixeldrain.com/u/${id}`),
          () => h.otherwise(string("message"), none),
        );
      } else if (value14 === "sharex") {
        let configured = sharex_template(h.as_str(sharex?.["URL"]) ?? "", text, value);
        let fallback17;
        {
          const value18 = value;
          if (
            h.object(value18) &&
            (() => {
              let map = value18;
              return h.contains_key(map, "url");
            })()
          ) {
            let map = value18;
            fallback17 = h.as_str(value?.["url"]) ?? "";
          } else {
            fallback17 = text;
          }
        }
        let url19;
        if (h.is_empty(configured.trim())) {
          url19 = fallback17;
        } else {
          url19 = configured.trim();
        }

        if (h.is_empty(url19)) {
          return h.error("No URL returned from ShareX uploader");
        } else {
          return url19;
        }
      } else if (value14 === "custom") {
        return h.ok_or_else(link_in(body, path), none);
      } else {
        return h.ok_or_else(
          !h.is_empty(text) ? (() => (h.lines(text).next() ?? text).trim())() : undefined,
          none,
        );
      }
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export function dress(link, strip_query, embed_proxy) {
  let link20 = link.trim();
  {
    let value21;
    let base;
    if (
      strip_query &&
      ((value21 = h.split_once(link20, "?")), value21 != null) &&
      ((base = value21[0]), true)
    ) {
      link20 = base;
    }
  }
  let path = h.split(link20, ["?", "#"]).next() ?? link20;
  let video = h.contains(VIDEO, h.as_str(extension(h.rsplit(path, "/").next() ?? path)));
  if (embed_proxy && video) {
    link20 = `https://discord.nfp.is/?v=${textLib.url_encode(link20)}`;
  }

  return link20;
}
export function basic(user, password) {
  return `Basic ${h.base64_encode(h.as_bytes(`${user}:${password}`))}`;
}
export function bin_name(now, upload, name) {
  let hash = 0xcbf2_9ce4_8422_2325;
  for (const item22 of h.items(
    h.chain(h.chain(h.iter(h.to_le_bytes(now)), h.iter(h.to_le_bytes(upload))), h.as_bytes(name)),
  )) {
    let byte = item22;
    hash ^= Number(byte);
    hash = h.wrapping_mul(hash, 0x0100_0000_01b3);
  }
  return `${h.format(hash & 0xffff_ffff_ffff, "012x")}`;
}
export class Held {
  name = "";
  sent_as = "";
  service = "";
  known = "";
  webdav_path = "";
}
export class FileUpload {
  host = new hostLib.Host();
  held = Object.create(null);
  $s(key) {
    return this.host.string(key).trim();
  }
  $request(upload, held) {
    try {
      let configure = () => "Please configure FileUpload settings first";
      let name = h.clone(held.sent_as);
      let form = (field, fields) => ({
        field: field,
        filename: h.clone(name),
        content_type: undefined,
        fields: fields,
      });
      let raw = (method, url) => {
        let request = h.http_HttpRequest_post(url).$with_upload(upload, undefined);
        request.method = method;
        return request;
      };
      let encoded = textLib.url_encode(name);
      return (() => {
        const value23 = h.as_str(this.host.string("service"));
        if (value23 === "zipline") {
          let value24 = [this.$s("zipline_url"), this.$s("zipline_token")];
          let url = value24[0];
          let token = value24[1];
          if (!h.starts_with(url, "https://") || h.is_empty(token)) {
            return h.error(configure());
          }

          let request = h
            .http_HttpRequest_post(`${h.trim_end_matches(url, "/")}/api/upload`)
            .$with_upload(upload, form("file", []))
            .$with_header("Authorization", token);
          let folder = this.$s("zipline_folder");
          if (!h.is_empty(folder)) {
            request = request.$with_header("x-zipline-folder", folder);
          }

          if (this.host.boolean("zipline_strip_extension")) {
            request = request.$with_header("x-zipline-extensionless", "true");
          }

          if (this.host.boolean("zipline_original_name")) {
            request = request.$with_header("x-zipline-original-name", "true");
          }

          return request;
        } else if (value23 === "ezhost") {
          let key = this.$s("ezhost_key");
          if (h.is_empty(key)) {
            return h.error(configure());
          }

          return h
            .http_HttpRequest_post("https://api.e-z.host/files")
            .$with_upload(upload, form("file", []))
            .$with_header("key", key);
        } else if (value23 === "nest") {
          let token = this.$s("nest_token");
          if (h.is_empty(token)) {
            return h.error(configure());
          }

          return h
            .http_HttpRequest_post("https://nest.rip/api/files/upload")
            .$with_upload(upload, form("file", []))
            .$with_header("Authorization", token);
        } else if (value23 === "litterbox") {
          return h
            .http_HttpRequest_post("https://litterbox.catbox.moe/resources/internals/api.php")
            .$with_upload(
              upload,
              form("fileToUpload", [
                ["reqtype", "fileupload"],
                ["time", this.host.string("expiry")],
              ]),
            );
        } else if (value23 === "0x0") {
          return h.http_HttpRequest_post("https://0x0.st").$with_upload(upload, form("file", []));
        } else if (value23 === "gofile") {
          let token = this.$s("gofile_token");
          let fields25;
          if (h.is_empty(token)) {
            fields25 = [];
          } else {
            fields25 = [["token", token]];
          }

          return h
            .http_HttpRequest_post("https://upload.gofile.io/uploadfile")
            .$with_upload(upload, form("file", fields25));
        } else if (value23 === "tmpfiles") {
          return h
            .http_HttpRequest_post("https://tmpfiles.org/api/v1/upload")
            .$with_upload(upload, form("file", []));
        } else if (value23 === "buzzheavier") {
          return raw("PUT", `https://w.buzzheavier.com/${encoded}`);
        } else if (value23 === "tempsh") {
          return h.http_HttpRequest_post("https://temp.sh/upload").$with_upload(upload, form("file", []));
        } else if (value23 === "filebin") {
          let bin = bin_name(hostLib.now_ms(), upload, name);
          let url = `https://filebin.net/${bin}/${encoded}`;
          held.known = h.clone(url);
          return h.http_HttpRequest_post(url).$with_upload(upload, form("file", []));
        } else if (value23 === "pixelvault") {
          let key = this.$s("pixelvault_key");
          if (h.is_empty(key)) {
            return h.error(configure());
          }

          return h
            .http_HttpRequest_post("https://pixelvault.co/")
            .$with_upload(upload, form("file", []))
            .$with_header("Authorization", key);
        } else if (value23 === "pixeldrain") {
          let request = raw("PUT", `https://pixeldrain.com/api/file/${encoded}`);
          let key = this.$s("pixeldrain_key");
          if (!h.is_empty(key)) {
            request = request.$with_header("Authorization", basic("", key));
          }

          return request;
        } else if (value23 === "sharex") {
          let config = h.requireValue(sharex_config(this.host.string("sharex_config")));
          let url = (h.as_str(config?.["RequestURL"]) ?? "").trim();
          let fill = (value) => {
            let text26;
            {
              const value27 = value;
              if (typeof value27 === "string") {
                let text = value27;
                text26 = h.clone(text);
              } else {
                let other = value27;
                text26 = h.to_string(other);
              }
            }
            return h.replace(h.replace(text26, "$filename$", name), "{filename}", name);
          };
          let pairs = (key) =>
            h.map(h.as_object(config[key]), (map) =>
              h.collect(
                h.map(h.iter(map), (arg28) => {
                  let k = arg28[0];
                  let v = arg28[1];
                  return [h.clone(k), fill(v)];
                }),
              ),
            ) ?? [];
          let method = (h.as_str(config?.["RequestMethod"]) ?? "POST").toUpperCase();
          let headers = pairs("Headers");
          let request29;
          {
            const value30 = h.as_str((h.as_str(config?.["Body"]) ?? "MultipartFormData").toLowerCase());
            if (value30 === "multipartformdata" || value30 === "formdata") {
              let field = h.as_str(config?.["FileFormName"]) ?? "file";
              request29 = h.http_HttpRequest_post(url).$with_upload(upload, form(field, pairs("Arguments")));
            } else if (value30 === "binary") {
              request29 = h.http_HttpRequest_post(url).$with_upload(upload, undefined);
            } else if (value30 === "json") {
              let body = h.dictionary(
                h.map(h.iter(pairs("Arguments")), (arg31) => {
                  let k = arg31[0];
                  let v = arg31[1];
                  return [k, v];
                }),
              );
              let request = h.http_HttpRequest_post(url).$with_body(h.to_string(body));
              if (
                !h.any(h.iter(headers), (arg32) => {
                  let k = arg32[0];
                  return h.eq_ignore_ascii_case(k, "content-type");
                })
              ) {
                request = request.$with_header("content-type", "application/json");
              }

              request29 = request;
            } else {
              let other = value30;
              return h.error(`Unsupported ShareX Body type: ${other}`);
            }
          }
          request29.method = method;
          for (const item33 of h.items(headers)) {
            let key = item33[0];
            let value = item33[1];
            if (!(
              h.eq_ignore_ascii_case(key, "content-type") &&
              h.is_some_and(request29.body_upload, (body) => body.form != null)
            )) {
              request29 = request29.$with_header(key, value);
            }
          }
          return request29;
        } else if (value23 === "webdav") {
          let base = this.$s("webdav_url");
          if (!h.starts_with(base, "https://")) {
            return h.error(configure());
          }

          let dir = h.trim_matches(this.$s("webdav_directory"), "/");
          held.webdav_path = (() => {
            if (h.is_empty(dir)) {
              return h.clone(name);
            } else {
              return `${dir}/${name}`;
            }
          })();
          let encoded_dir34;
          if (h.is_empty(dir)) {
            encoded_dir34 = "";
          } else {
            encoded_dir34 = h.collect(h.map(h.split(dir, "/"), textLib.url_encode)).join("/") + "/";
          }

          let url = `${h.trim_end_matches(base, "/")}/${encoded_dir34}${encoded}`;
          held.known = h.clone(url);
          let request = raw("PUT", url).$with_header("Content-Type", "application/octet-stream");
          let value35 = [this.$s("webdav_username"), this.$s("webdav_password")];
          let user = value35[0];
          let password = value35[1];
          if (!h.is_empty(user) && !h.is_empty(password)) {
            request = request.$with_header("Authorization", basic(user, password));
          }

          return request;
        } else if (value23 === "custom") {
          let url = this.host.string("url");
          if (!h.starts_with(url, "https://")) {
            return h.error(configure());
          }

          let request = h
            .http_HttpRequest_post(url)
            .$with_upload(upload, form(this.host.string("field"), []));
          let header = this.host.string("header");
          if (!h.is_empty(header.trim())) {
            request = request.$with_header(header.trim(), this.host.string("token"));
          }

          return request;
        } else {
          let fields = [["reqtype", "fileupload"]];
          let hash = this.$s("catbox_userhash");
          if (!h.is_empty(hash)) {
            fields = h.append(fields, ["userhash", hash]);
          }

          return h
            .http_HttpRequest_post("https://catbox.moe/user/api.php")
            .$with_upload(upload, form("fileToUpload", fields));
        }
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $webdav_share(upload, held) {
    let base = this.$s("webdav_url");
    let origin = h.collect(h.splitn(base, 4, "/").take(3)).join("/");
    let version36;
    if (h.equal(this.host.string("webdav_server"), "owncloud")) {
      version36 = "v1";
    } else {
      version36 = "v2";
    }

    let body = `path=${textLib.url_encode(`/${held.webdav_path}`)}&shareType=3&permissions=1`;
    let request = h
      .http_HttpRequest_post(`${origin}/ocs/${version36}.php/apps/files_sharing/api/v1/shares?format=json`)
      .$with_body(body)
      .$with_header("OCS-APIRequest", "true")
      .$with_header("Content-Type", "application/x-www-form-urlencoded");
    let value37 = [this.$s("webdav_username"), this.$s("webdav_password")];
    let user = value37[0];
    let password = value37[1];
    if (!h.is_empty(user) && !h.is_empty(password)) {
      request = request.$with_header("Authorization", basic(user, password));
    }

    h.insert(this.held, upload, h.clone(held));
    {
      let answer = this.host.ask("http.fetch", request, `share:${upload}`);
      if (answer != null) {
        this.$shared(upload, answer);
      }
    }
    return true;
  }
  $shared(upload, answer) {
    let held = h.remove(this.held, upload) ?? "";
    let base = this.$s("webdav_url");
    let origin = h.collect(h.splitn(base, 4, "/").take(3)).join("/");
    let link39;
    {
      const value40 = hostLib.body_text(answer);
      if (
        !h.failed(value40) &&
        (() => {
          let status = value40[0];
          let body = value40[1];
          return h.contains(h.range(200, 300), status);
        })()
      ) {
        let status = value40[0];
        let body = value40[1];
        {
          let value = h.json(body) ?? null;
          {
            const value41 = h.filter(
              h.as_str(value?.["ocs"]?.["data"]?.["token"]),
              (token) => !h.is_empty(token),
            );
            if (value41 != null) {
              let token = value41;
              {
                let page = h.otherwise(
                  h.map(h.as_str(value?.["ocs"]?.["data"]?.["url"]), h.to_owned),
                  () => `${origin}/s/${token}`,
                );
                let direct42;
                if (h.equal(this.host.string("webdav_server"), "owncloud")) {
                  direct42 = `${origin}/remote.php/dav/public-files/${token}`;
                } else {
                  direct42 = `${origin}/public.php/dav/files/${token}`;
                }

                link39 = (() => {
                  const value43 = h.as_str(this.host.string("webdav_share"));
                  if (value43 === "direct-download") {
                    return direct42;
                  } else if (value43 === "markdown") {
                    return `[${held.sent_as}](${direct42})`;
                  } else {
                    return page;
                  }
                })();
              }
            } else if (value41 == null) {
              link39 = h.error("Failed to create public share: no token in response");
            }
          }
        }
      } else if (!h.failed(value40)) {
        let status = value40[0];
        link39 = h.error(`Failed to create public share: ${status}`);
      } else if (h.failed(value40)) {
        let why = value40.failure;
        link39 = h.error(`Failed to create public share: ${why}`);
      }
    }
    this.$finish(upload, held, link39);
  }
  $uploaded(upload, answer) {
    let held = h.remove(this.held, upload) ?? "";
    let result44;
    {
      const value45 = hostLib.body_text(answer);
      if (!h.failed(value45)) {
        let status = value45[0];
        let body = value45[1];

        if (h.equal(held.service, "webdav") && h.contains(h.range(200, 300), status)) {
          if (!h.equal(this.host.string("webdav_server"), "generic") && this.$webdav_share(upload, held)) {
            return;
          }

          result44 = h.clone(held.known);
        } else {
          if (h.equal(held.service, "filebin") && h.contains(h.range(200, 300), status)) {
            result44 = h.clone(held.known);
          } else {
            let sharex = sharex_config(this.host.string("sharex_config")) ?? null;
            result44 = answer_link(held.service, status, body, this.host.string("path"), sharex);
          }
        }
      } else if (h.failed(value45)) {
        let why = value45.failure;
        result44 = h.error(why);
      }
    }
    this.$finish(upload, held, result44);
  }
  $finish(upload, held, result) {
    const value46 = result;
    if (!h.failed(value46)) {
      let link = value46;
      {
        let link47 = dress(link, this.host.boolean("strip_query"), this.host.boolean("embed_proxy"));
        let copy = this.host.boolean("auto_copy");
        if (copy) {
          hostLib.post("clipboard.write", { text: link47 });
        }

        if (this.host.boolean("insert")) {
          let shown48;
          if (this.host.boolean("angle") && !h.starts_with(link47, "[")) {
            shown48 = `<${link47}>`;
          } else {
            shown48 = link47;
          }

          let insert49;
          if (this.host.boolean("spoiler")) {
            insert49 = `||${shown48}|| `;
          } else {
            insert49 = `${shown48} `;
          }

          hostLib.post("uploads.finish", { upload: upload, send: "nothing", insert: insert49 });
          if (copy) {
            uiLib.toast("Upload successful, URL copied to clipboard");
          }
        } else {
          hostLib.post("uploads.finish", { upload: upload, send: "nothing" });
          uiLib.toast(
            (() => {
              if (copy) {
                return "Upload successful, URL copied to clipboard";
              } else {
                return "Upload successful";
              }
            })(),
          );
        }
      }
    } else if (h.failed(value46)) {
      let why = value46.failure;

      uiLib.toast(`Upload failed: ${why}; ${held.name} goes to Discord as usual`);
      hostLib.post("uploads.finish", { upload: upload, send: "original" });
    }
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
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
    if (h.equal(this.host.string("service"), "sharex")) {
      rows = h.append(
        rows,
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
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item50 of h.items(answers.replies)) {
      let tag = item50[0];
      let answer = item50[1];
      {
        let value51;
        let upload;
        if (
          ((value51 = h.and_then(h.strip_prefix(tag, "upload:"), (id) => h.ok(h.parse(id)))),
          value51 != null) &&
          ((upload = value51), true)
        ) {
          this.$uploaded(upload, answer);
        } else {
          let value52;
          let upload;
          if (
            ((value52 = h.and_then(h.strip_prefix(tag, "share:"), (id) => h.ok(h.parse(id)))),
            value52 != null) &&
            ((upload = value52), true)
          ) {
            this.$shared(upload, answer);
          }
        }
      }
    }
    if (touched) {
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value53 = input;
    if (!(value53?.kind === "widget")) {
      return;
    }
    let slot = value53.slot;
    let id = value53.id;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    {
      const value54 = h.as_str(id);
      if (value54 === "#opened") {
        this.$page();
      } else if (value54 === "sharex.check") {
        const value55 = sharex_config(this.host.string("sharex_config"));
        if (!h.failed(value55)) {
          uiLib.toast("ShareX config is valid");
        } else if (h.failed(value55)) {
          let why = value55.failure;
          uiLib.toast(why);
        }
      } else {
      }
    }
  }
  $hook(_ctx, hook) {
    let value56 = hook.subject.attachment;
    if (!(value56 != null)) {
      return "unchanged";
    }
    let file = value56;
    if (h.equal(file.upload, 0)) {
      return "unchanged";
    }

    let over = h.integer(Math.max(hostLib.number(this.host, "over_mb"), 0.0) * 1024.0 * 1024.0);
    if (h.equal(this.host.string("when"), "over") && file.bytes <= over) {
      return "unchanged";
    }

    if (!allowed(this.host.string("allowed_types"), file.name)) {
      uiLib.toast("File type not allowed by current filter");
      return "unchanged";
    }

    let sent_as57;
    if (this.host.boolean("original_name") || h.is_empty(file.name)) {
      sent_as57 = h.clone(file.name);
    } else {
      const value58 = extension(file.name);
      if (
        true &&
        (() => {
          let ext = value58;
          return h.is_empty(ext);
        })()
      ) {
        let ext = value58;
        sent_as57 = "upload";
      } else {
        let ext = value58;
        sent_as57 = `upload.${ext}`;
      }
    }

    let held = Object.assign(new Held(), {
      name: h.clone(file.name),
      sent_as: sent_as57,
      service: this.host.string("service"),
    });
    let request59;
    {
      const value60 = this.$request(file.upload, held);
      if (!h.failed(value60)) {
        let request = value60;
        request59 = request;
      } else if (h.failed(value60)) {
        let why = value60.failure;

        uiLib.toast(why);
        return "unchanged";
      }
    }
    h.insert(this.held, file.upload, held);
    {
      let answer = this.host.ask("http.fetch", request59, `upload:${file.upload}`);
      if (answer != null) {
        h.remove(this.held, file.upload);
        {
          let value62;
          let reason;
          if (
            ((value62 = answer), h.has(value62, "denied") || h.has(value62, "error")) &&
            ((reason = value62.error?.message ?? value62.denied?.reason), true)
          ) {
            uiLib.toast(`Upload failed: ${reason}`);
          }
        }
        return "unchanged";
      }
    }
    return { changed: { attachment: { ...file, hold: true } } };
  }
}
const plugin = new FileUpload();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
