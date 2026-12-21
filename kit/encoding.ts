// fast-png reads these browser globals when loading its modules in QuickJS.
import { encodeUtf8, decodeUtf8 } from "@yapfast/sdk";
const globals = globalThis as Record<string, unknown>;
globals.TextEncoder ??= class {
  encode(text: string) {
    return encodeUtf8(text);
  }
};
globals.TextDecoder ??= class {
  constructor(private encoding?: string) {}
  decode(bytes: Uint8Array) {
    return this.encoding === "latin1"
      ? Array.from(bytes, (byte) => String.fromCharCode(byte)).join("")
      : decodeUtf8(bytes, true);
  }
};
