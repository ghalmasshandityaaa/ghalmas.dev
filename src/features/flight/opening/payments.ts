import { cosine, orbits, sine, squash } from '@features/journey/lib/orbits';
import type { Subject } from './motion';

const inner = ((orbits[0].radius + orbits[1].radius) / 2) ** 2;
const outer = ((orbits[1].radius + orbits[2].radius) / 2) ** 2;

function turn(time: number, period: number) {
  const angle = (time / period) * 2 * Math.PI;
  return { c: Math.cos(angle), s: Math.sin(angle) };
}

export function payments({ cloud, moving }: Subject, time: number): void {
  const { points } = cloud;
  const { dots, slots } = moving;
  const first = turn(time, orbits[0].period);
  const second = turn(time, orbits[1].period);
  const third = turn(time, orbits[2].period);
  let from = 0;
  for (const i of slots) {
    const x = (dots[from] ?? 0) * 760 - 380;
    const y = (dots[from + 1] ?? 0) * 560 - 280;
    // Undo the inclined projection before rotating each installment in its own plane.
    const a = x * cosine + y * sine;
    const b = (y * cosine - x * sine) / squash;
    const r2 = a * a + b * b;
    const { c, s } = r2 < inner ? first : r2 < outer ? second : third;
    const u = a * c - b * s;
    const v = (b * c + a * s) * squash;
    points[i] = (380 + u * cosine - v * sine) / 760;
    points[i + 1] = (280 + u * sine + v * cosine) / 560;
    from += 4;
  }
}
