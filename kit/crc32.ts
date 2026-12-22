// IEEE CRC-32 for ZIP entries and PNG chunks. Pass the previous result to
// continue across parts without joining or converting their buffers.
const table = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) {
    value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  }
  return value;
});
export function crc32(bytes: Iterable<number>, previous = 0) {
  let crc = ~previous;
  for (const byte of bytes) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
  return ~crc >>> 0;
}
