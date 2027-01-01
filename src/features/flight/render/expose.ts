import type { Star } from './star';

// ImageData is RGBA in byte order; Uint32Array uses native word order.
const alphaShift = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1 ? 24 : 0;
const rgbMask = ~(255 << alphaShift);
const inks = new Uint32Array(256);
const rgba = new Uint8ClampedArray(inks.buffer);
for (let i = 0; i < inks.length; i++) {
  const accent = i / 255;
  rgba[i * 4] = 243 - 64 * accent;
  rgba[i * 4 + 1] = 242 + 13 * accent;
  rgba[i * 4 + 2] = 239 - 183 * accent;
}

function add(pixels: Uint32Array, i: number, light: number, ink: number): void {
  if (light < 0.5) return;
  const pixel = pixels[i] ?? 0;
  const old = (pixel >>> alphaShift) & 255;
  if (old === 255) return;
  const rgb = light > old ? ink : pixel & rgbMask;
  pixels[i] = rgb | (Math.min(255, old + light + 0.5) << alphaShift);
}

export function expose(frame: ImageData, scale: number): (dot: Star) => void {
  const { width, height, data } = frame;
  const pixels = new Uint32Array(data.buffer);
  const intensity = 357 * scale * scale;
  return (dot) => {
    const x = dot.x * scale;
    const y = dot.y * scale;
    if (x < 0 || y < 0 || x >= width - 1 || y >= height - 1) return;
    const light = intensity * dot.light;
    // None of the four taps could reach the visible threshold, so skip them all.
    if (light < 0.5) return;
    const ink = inks[Math.round(dot.accent * 255)] ?? 0;
    const left = Math.floor(x);
    const top = Math.floor(y);
    const i = left + top * width;
    const j = i + width;
    const right = light * (x - left);
    const down = y - top;
    add(pixels, i, (light - right) * (1 - down), ink);
    add(pixels, i + 1, right * (1 - down), ink);
    add(pixels, j, (light - right) * down, ink);
    add(pixels, j + 1, right * down, ink);
  };
}
