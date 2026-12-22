// xxHash64, with the original zero seed. Keep all intermediate words at 64 bits.
const P1 = 0x9e3779b185ebca87n,
  P2 = 0xc2b2ae3d27d4eb4fn,
  P3 = 0x165667b19e3779f9n,
  P4 = 0x85ebca77c2b2ae63n,
  P5 = 0x27d4eb2f165667c5n;
const word = (hash: bigint) => BigInt.asUintN(64, hash);
const rotateLeft = (hash: bigint, bits: bigint) => word((word(hash) << bits) | (word(hash) >> (64n - bits)));
const round = (acc: bigint, lane: bigint) => word(rotateLeft(acc + lane * P2, 31n) * P1);

export function xxh64(input: Uint8Array | number[]) {
  const bytes = input instanceof Uint8Array ? input : Uint8Array.from(input);
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let hash = P5,
    offset = 0;
  if (bytes.length >= 32) {
    const lanes = [P1 + P2, P2, 0n, -P1];
    while (offset + 32 <= bytes.length)
      for (let lane = 0; lane < 4; lane++, offset += 8)
        lanes[lane] = round(lanes[lane], data.getBigUint64(offset, true));
    hash = word(
      rotateLeft(lanes[0], 1n) +
        rotateLeft(lanes[1], 7n) +
        rotateLeft(lanes[2], 12n) +
        rotateLeft(lanes[3], 18n),
    );
    for (const lane of lanes) hash = word((hash ^ round(0n, lane)) * P1 + P4);
  }
  hash = word(hash + BigInt(bytes.length));
  while (offset + 8 <= bytes.length) {
    hash = word(rotateLeft(hash ^ round(0n, data.getBigUint64(offset, true)), 27n) * P1 + P4);
    offset += 8;
  }
  if (offset + 4 <= bytes.length) {
    hash = word(rotateLeft(hash ^ (BigInt(data.getUint32(offset, true)) * P1), 23n) * P2 + P3);
    offset += 4;
  }
  while (offset < bytes.length) hash = word(rotateLeft(hash ^ (BigInt(bytes[offset++]) * P5), 11n) * P1);
  hash = word((hash ^ (hash >> 33n)) * P2);
  hash = word((hash ^ (hash >> 29n)) * P3);
  return hash ^ (hash >> 32n);
}
