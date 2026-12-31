import { smoothStep } from '@shared/math/smooth-step';

export interface Particle {
  x: number;
  y: number;
  depth: number;
  light: number;
  dx: number;
  dy: number;
  delay: number;
  windX: number;
  windY: number;
  fade: number;
}

// Each lit pixel in the stippled print is one particle, not a texture behind the scene.
export function cloud({ width, height, data }: ImageData): Particle[] {
  const dots: Particle[] = [];
  for (let pixel = 0; pixel < width * height; pixel++) {
    const light = data[pixel * 4 + 3];
    if (!light) continue;
    const x = (pixel % width) - width / 2;
    const y = Math.floor(pixel / width) - height / 2;
    const cheek = Math.exp(-(((x - 34) / 135) ** 2 + ((y + 136) / 170) ** 2));
    const angle = pixel * 2.39996;
    const spread = 52 + ((pixel * 37) % 270);
    dots.push({
      x,
      y,
      light,
      depth: 0.8 * cheek + light / 820 - Math.abs(x) / 1100,
      dx: spread * Math.cos(angle),
      dy: spread * Math.sin(angle),
      delay: 0.32 * (1 - (y / height + 0.5)) + ((pixel * 31) % 107) / 500,
      windX: 0,
      windY: 0,
      fade: 0,
    });
  }
  return dots;
}

export function repulsion(x: number, y: number, radius: number): number {
  const falloff = Math.max(0, 1 - (x * x + y * y) / (radius * radius));
  return falloff * falloff;
}

export function release(scroll: number, delay: number): number {
  return smoothStep((scroll - delay) / (1 - delay));
}
