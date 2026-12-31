export interface Layer {
  dots: Float32Array;
  slots: Uint32Array;
  coverage: number;
}

function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Interleave foreground and background, so neither flies as a separate sheet.
export function order(count: number, seed: number): Uint32Array {
  const next = random(seed);
  const slots = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const j = Math.floor(next() * (i + 1));
    slots[i] = slots[j] ?? 0;
    slots[j] = i * 4;
  }
  return slots;
}

export function sample(frame: ImageData, slots: Uint32Array): Layer {
  const { width, height, data } = frame;
  // Both ivory and the highlighter have full green coverage before masking.
  const weight = (i: number) => (data[i + 1] ?? 0) * (data[i + 3] ?? 0);
  let mass = 0;
  for (let i = 0; i < data.length; i += 4) mass += weight(i);
  if (!mass) throw new Error('Empty particle source');
  const dots = new Float32Array(slots.length * 4);
  const next = random(137);
  const stride = mass / slots.length;
  let sum = 0;
  let pixel = -4;
  // One random sample per equal-ink interval preserves fine strokes even at low counts.
  for (let j = 0; j < dots.length; j += 4) {
    const target = (j / 4 + next()) * stride;
    while (sum <= target) {
      pixel += 4;
      sum += weight(pixel);
    }
    const green = data[pixel + 1] ?? 0;
    const blue = data[pixel + 2] ?? 0;
    dots[j] = (((pixel / 4) % width) + next()) / width;
    dots[j + 1] = (Math.floor(pixel / 4 / width) + next()) / height;
    dots[j + 2] = 0.78 + 0.22 * next();
    dots[j + 3] = Math.min(1, Math.max(0, (green - blue) / (green * (199 / 255))));
  }
  return { slots, dots, coverage: stride / (255 * 255 * width * height) };
}
