// QuickJS has no browser encoding API. The PNG reader uses these for text chunks.
import { from_utf8_lossy, bytesArray } from "./helpers";
globalThis.TextEncoder ??= class {
  encode(s) {
    return Uint8Array.from(bytesArray(s));
  }
};
globalThis.TextDecoder ??= class {
  constructor(name) {
    this.latin = name === "latin1";
  }
  decode(bytes) {
    return this.latin ? Array.from(bytes, (b) => String.fromCharCode(b)).join("") : from_utf8_lossy(bytes);
  }
};
