// xxHash64, with the original zero seed. Keep all intermediate words at 64 bits.
const P1 = 0x9e3779b185ebca87n,
  P2 = 0xc2b2ae3d27d4eb4fn,
  P3 = 0x165667b19e3779f9n,
  P4 = 0x85ebca77c2b2ae63n,
  P5 = 0x27d4eb2f165667c5n;
const word = (x: bigint) => BigInt.asUintN(64, x);
const rot = (x: bigint, n: bigint) => word((word(x) << n) | (word(x) >> (64n - n)));
const round = (acc: bigint, lane: bigint) => word(rot(acc + lane * P2, 31n) * P1);

export function xxh64(input: Uint8Array | number[]) {
  const bytes = input instanceof Uint8Array ? input : Uint8Array.from(input),
    data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let x = P5,
    i = 0;
  if (bytes.length >= 32) {
    const v = [P1 + P2, P2, 0n, -P1];
    while (i + 32 <= bytes.length)
      for (let k = 0; k < 4; k++, i += 8) v[k] = round(v[k], data.getBigUint64(i, true));
    x = word(rot(v[0], 1n) + rot(v[1], 7n) + rot(v[2], 12n) + rot(v[3], 18n));
    for (const lane of v) x = word((x ^ round(0n, lane)) * P1 + P4);
  }
  x = word(x + BigInt(bytes.length));
  while (i + 8 <= bytes.length) {
    x = word(rot(x ^ round(0n, data.getBigUint64(i, true)), 27n) * P1 + P4);
    i += 8;
  }
  if (i + 4 <= bytes.length) {
    x = word(rot(x ^ (BigInt(data.getUint32(i, true)) * P1), 23n) * P2 + P3);
    i += 4;
  }
  while (i < bytes.length) x = word(rot(x ^ (BigInt(bytes[i++]) * P5), 11n) * P1);
  x = word((x ^ (x >> 33n)) * P2);
  x = word((x ^ (x >> 29n)) * P3);
  return x ^ (x >> 32n);
}
