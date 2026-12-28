import { call, post } from "@yapfast/sdk";
import { answerReason, decodeBase64, failure, hasField, isHttpResponse } from "./helpers";

type Bytes = number[] | Uint8Array;

/**
 * The body of an `http.fetch` answer. One over about 750 KB is read from the
 * app in pieces. `httpBody` collects those in a number array, which takes
 * sixteen bytes of the plugin's memory for each byte of the body.
 */
export function largeHttpBody(response: unknown):
  | Bytes
  | {
      failure: string;
    } {
  if (!isHttpResponse(response)) return failure("invalid HTTP response");
  if (response.body_base64 != null) return decodeBase64(response.body_base64) ?? failure("invalid base64");
  const body = response.body_id;
  if (body == null) return [];
  const out = new Uint8Array(response.bytes ?? 0);
  let at = 0;
  try {
    while (at <= out.length) {
      const r = call("http.read", {
        body,
        offset: at,
      });
      if (!hasField(r, "ok")) return failure(answerReason(r) ?? "unsupported");
      const bytes = decodeBase64(r.ok.data_base64);
      if (!bytes) return failure("invalid base64");
      if (at + bytes.length > out.length) break;
      out.set(bytes, at);
      at += bytes.length;
      if (!bytes.length || r.ok.eof) return out.subarray(0, at);
    }
    return failure("invalid response size");
  } finally {
    post("http.release", {
      body,
    });
  }
}
