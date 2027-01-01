import { smoothStep } from '@shared/math/smooth-step';
import type { Star } from '../star';

type Dust = (dot: Star, side: number, surface: number) => void;

/** Grains that pass below the surface burst out along the waterline, then fall back and settle. */
export function debris(width: number, height: number, sink: number): Dust {
  const settle = 1 - smoothStep((sink - 0.72) / 0.28);
  const swell = Math.min(1, sink * 5) * settle;
  return (dot, side, surface) => {
    const age = Math.min(1, (dot.y - surface) / (height * 0.8));
    const speed = dot.grain * dot.grain;
    const hop = 4 * age * (1 - age) * speed + 0.1 * dot.depth * age;
    dot.x += width * (Math.sign(side) * 0.3 + 0.5 * dot.spread) * Math.sqrt(age);
    dot.y = surface + height * (0.03 * dot.depth - 0.6 * hop);
    dot.light = (0.4 + 0.9 * dot.depth) * (1 - age) * swell;
    dot.accent *= 0.5;
  };
}
