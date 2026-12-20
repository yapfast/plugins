import * as h from "../../kit/helpers";
export class Splitter {
  root = undefined;
  depth = 0;
  in_string = false;
  escaped = false;
  capturing = false;
  record = [];
  $depth_of_records() {
    if (h.equal(this.root, "{".charCodeAt(0))) {
      return 3;
    } else {
      return 2;
    }
  }
  $feed(bytes) {
    let done = [];
    for (const item1 of h.items(bytes)) {
      let byte = item1;
      if (this.root == null) {
        if (
          h.is_ascii_whitespace(byte) ||
          h.equal(byte, 0xef) ||
          h.equal(byte, 0xbb) ||
          h.equal(byte, 0xbf)
        ) {
          continue;
        }

        this.root = byte;
      }

      if (this.capturing) {
        this.record = h.append(this.record, byte);
      }

      if (this.in_string) {
        if (this.escaped) {
          this.escaped = false;
        } else {
          if (h.equal(byte, "\\".charCodeAt(0))) {
            this.escaped = true;
          } else {
            if (h.equal(byte, '"'.charCodeAt(0))) {
              this.in_string = false;
            }
          }
        }

        continue;
      }

      {
        const value2 = byte;
        if (value2 === '"'.charCodeAt(0)) {
          this.in_string = true;
        } else if (value2 === "{".charCodeAt(0) || value2 === "[".charCodeAt(0)) {
          this.depth += 1;
          if (
            !this.capturing &&
            h.equal(byte, "{".charCodeAt(0)) &&
            h.equal(this.depth, this.$depth_of_records())
          ) {
            this.capturing = true;
            this.record = h.clear(this.record);
            this.record = h.append(this.record, byte);
          }
        } else if (value2 === "}".charCodeAt(0) || value2 === "]".charCodeAt(0)) {
          if (
            this.capturing &&
            h.equal(byte, "}".charCodeAt(0)) &&
            h.equal(this.depth, this.$depth_of_records())
          ) {
            this.capturing = false;
            done = h.append(
              done,
              h.take(this.record, (next) => (this.record = next)),
            );
          }

          this.depth = h.saturating_sub(this.depth, 1);
        } else {
        }
      }
    }
    return done;
  }
}
