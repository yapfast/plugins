import * as h from "../../kit/helpers";

export class Splitter {
  root: number | undefined = undefined;
  depth = 0;
  in_string = false;
  escaped = false;
  capturing = false;
  record: number[] = [];

  depthOfRecords() {
    if (h.equal(this.root, "{".charCodeAt(0))) return 3;
    return 2;
  }

  /** The records completed by `bytes`, each as its own JSON text. */
  feed(bytes: number[]) {
    let done = [];
    for (const byte of bytes) {
      if (this.root == null) {
        if (h.is_ascii_whitespace(byte) || byte === 0xef || byte === 0xbb || byte === 0xbf) continue;
        this.root = byte;
      }
      if (this.capturing) {
        this.record.push(byte);
      }
      if (this.in_string) {
        if (this.escaped) {
          this.escaped = false;
        } else if (h.equal(byte, "\\".charCodeAt(0))) {
          this.escaped = true;
        } else if (h.equal(byte, '"'.charCodeAt(0))) {
          this.in_string = false;
        }
        continue;
      }
      if (byte === '"'.charCodeAt(0)) {
        this.in_string = true;
      } else if (byte === "{".charCodeAt(0) || byte === "[".charCodeAt(0)) {
        this.depth += 1;
        if (!this.capturing && h.equal(byte, "{".charCodeAt(0)) && this.depth === this.depthOfRecords()) {
          this.capturing = true;
          this.record = h.clear(this.record);
          this.record.push(byte);
        }
      } else if (byte === "}".charCodeAt(0) || byte === "]".charCodeAt(0)) {
        if (this.capturing && h.equal(byte, "}".charCodeAt(0)) && this.depth === this.depthOfRecords()) {
          this.capturing = false;
          done.push(h.take(this.record, (next) => (this.record = next)));
        }
        this.depth = h.saturating_sub(this.depth, 1);
      }
    }
    return done;
  }
}
