import { is_ascii_whitespace as isAsciiWhitespace } from "../../kit/helpers";

export class Splitter {
  root: number | undefined = undefined;
  depth = 0;
  inString = false;
  escaped = false;
  capturing = false;
  record: number[] = [];
  depthOfRecords() {
    if (this.root === "{".charCodeAt(0)) return 3;
    return 2;
  }

  /** The records completed by `bytes`, each as its own JSON text. */
  feed(bytes: number[] | Uint8Array) {
    const done = [];
    for (const byte of bytes) {
      if (this.root == null) {
        if (isAsciiWhitespace(byte) || byte === 0xef || byte === 0xbb || byte === 0xbf) continue;
        this.root = byte;
      }
      if (this.capturing) {
        this.record.push(byte);
      }
      if (this.inString) {
        if (this.escaped) {
          this.escaped = false;
        } else if (byte === "\\".charCodeAt(0)) {
          this.escaped = true;
        } else if (byte === '"'.charCodeAt(0)) {
          this.inString = false;
        }
        continue;
      }
      if (byte === '"'.charCodeAt(0)) {
        this.inString = true;
      } else if (byte === "{".charCodeAt(0) || byte === "[".charCodeAt(0)) {
        this.depth += 1;
        if (!this.capturing && byte === "{".charCodeAt(0) && this.depth === this.depthOfRecords()) {
          this.capturing = true;
          this.record = [];
          this.record.push(byte);
        }
      } else if (byte === "}".charCodeAt(0) || byte === "]".charCodeAt(0)) {
        if (this.capturing && byte === "}".charCodeAt(0) && this.depth === this.depthOfRecords()) {
          this.capturing = false;
          done.push(this.record);
          this.record = [];
        }
        this.depth = Math.max(0, this.depth - 1);
      }
    }
    return done;
  }
}
