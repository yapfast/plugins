import type { Picture, Options } from "./pet";

// Blend a bilinear sample in premultiplied RGBA. Sampling transparent
// pixels as opaque black would put a dark line around the hand and avatar.

function over(pixel: number[], image: Picture, u: number, v: number) {
  const { data, width, height } = image;
  const x = Math.min(width - 1, Math.max(0, u * width - 0.5)),
    y = Math.min(height - 1, Math.max(0, v * height - 0.5));
  const col = x | 0,
    row = y | 0,
    fx = x - col,
    fy = y - row;
  const a = 4 * (row * width + col),
    b = col + 1 < width ? a + 4 : a;
  const next = row + 1 < height ? 4 * width : 0,
    c = a + next,
    d = b + next;
  const wa = (1 - fx) * (1 - fy) * data[a + 3],
    wb = fx * (1 - fy) * data[b + 3];
  const wc = (1 - fx) * fy * data[c + 3],
    wd = fx * fy * data[d + 3];
  const alpha = wa + wb + wc + wd;
  if (!alpha) return;
  const below = (1 - alpha / 255) * pixel[3];
  pixel[3] = alpha + below;
  for (let i = 0; i < 3; i++)
    pixel[i] =
      (pixel[i] * below + data[a + i] * wa + data[b + i] * wb + data[c + i] * wc + data[d + i] * wd) /
      pixel[3];
}

export function render(
  src: Picture,
  hand: Picture,
  options: Options,
  frame: number,
  side: number,
  start: number,
  end: number,
  put: (at: number, pixel: number[]) => void,
) {
  const { mirror, shape, background, size, squish } = options;
  const press = Math.min(frame, 10 - frame) * squish;
  const w = size + press * 0.02,
    h = size - press * 0.05;
  const left = (1 - w) * 0.5 + 0.1,
    top = 1 - h - 0.08;
  const r = shape === "circle" ? 0.5 : shape === "rounded" ? 0.2 : 0;
  const pixel = [0, 0, 0, 0];
  for (let y = start; y < end; y++) {
    const py = (y + 0.5) / side,
      v = (py - top) / h;
    const dy = Math.max(0, Math.abs(v - 0.5) - 0.5 + r);
    for (let x = 0; x < side; x++) {
      const px = (x + 0.5) / side,
        u = (px - left) / w;
      pixel[0] = background?.[0] ?? 0;
      pixel[1] = background?.[1] ?? 0;
      pixel[2] = background?.[2] ?? 0;
      pixel[3] = background ? 255 : 0;
      if (v >= 0 && v < 1 && u >= 0 && u < 1) {
        const dx = Math.max(0, Math.abs(u - 0.5) - 0.5 + r);
        if (dx * dx + dy * dy <= r * r) over(pixel, src, u, v);
      }
      over(pixel, hand, mirror ? 1 - px : px, py);
      put(y * side + x, pixel);
    }
  }
}
const bin = ([r, g, b]: number[]) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

type ColorBox = {
  colors: number[][];
  count: number;
  axis: number;
  weight: number;
  rgb: number;
  index?: number;
  low?: ColorBox;
  high?: ColorBox;
  threshold?: number;
};

function box(colors: number[][]): ColorBox {
  const lo = [255, 255, 255],
    hi = [0, 0, 0],
    sum = [0, 0, 0];
  let count = 0;
  for (const color of colors) {
    count += color[3];
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], color[i]);
      hi[i] = Math.max(hi[i], color[i]);
      sum[i] += color[i] * color[3];
    }
  }
  const ranges = hi.map((max, i) => max - lo[i]),
    span = Math.max(...ranges);
  const [r, g, b] = sum.map((n) => Math.round(n / count));
  return {
    colors,
    count,
    axis: ranges.indexOf(span),
    weight: span * count,
    rgb: (r << 16) | (g << 8) | b,
  };
}
// Median cut on the two extreme poses. Cache the path through the cuts
// for each 5-bit RGB bin. Index 255 stays reserved for transparency.

export function quantize(src: Picture, options: Options, hand: (frame: number) => Picture) {
  const samples = new Map();
  for (const frame of [0, 5]) {
    render(src, hand(frame), options, frame, 48, 0, 48, (_, pixel) => {
      if (pixel[3] < 128) return;
      const key = bin(pixel),
        sample = samples.get(key);
      if (sample) sample[3]++;
      else samples.set(key, [pixel[0], pixel[1], pixel[2], 1]);
    });
  }
  const root = box([...samples.values()]),
    leaves = [root];
  while (leaves.length < 255) {
    let at = 0;
    for (let i = 1; i < leaves.length; i++) if (leaves[i].weight > leaves[at].weight) at = i;
    const node = leaves[at];
    if (!node.weight) break;
    const { axis, colors, count } = node;
    colors.sort((a: number[], b: number[]) => a[axis] - b[axis]);
    let split = 0,
      n = 0;
    while (split < colors.length - 1 && n < count / 2) n += colors[split++][3];
    node.threshold = (colors[split - 1][axis] + colors[split][axis]) * 0.5;
    node.low = box(colors.slice(0, split));
    node.high = box(colors.slice(split));
    leaves[at] = node.low;
    leaves.push(node.high);
    node.colors = [];
  }
  const palette = Array(256).fill(0);
  leaves.forEach((leaf, i) => {
    leaf.index = i;
    palette[i] = leaf.rgb;
    leaf.colors = [];
  });
  const cache = new Uint8Array(32768).fill(255);
  return {
    palette,
    index(pixel: number[]) {
      if (pixel[3] < 128) return 255;
      const key = bin(pixel);
      if (cache[key] === 255) {
        let node = root;
        while (node.low) node = pixel[node.axis] <= node.threshold! ? node.low : node.high!;
        cache[key] = node.index!;
      }
      return cache[key];
    },
  };
}
