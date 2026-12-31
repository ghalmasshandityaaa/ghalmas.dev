import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import type { Cloud, Shot } from '../types';

// Ease even a full PageDown, but never fly through skipped chapters on a deep link.
export function follow(previous: number, target: number, seconds: number, height: number): number {
  const gap = target - previous;
  if (Math.abs(gap) > height * 1.25 || Math.abs(gap) < 0.5) return target;
  return target - gap * Math.exp(-seconds / 0.085);
}

export function seek(clouds: Cloud[], stops: number[], position: number): Shot {
  let leg = 0;
  while (leg < stops.length - 2 && position >= at(stops, leg + 1)) leg++;
  const start = at(stops, leg);
  const end = at(stops, leg + 1);
  return {
    from: at(clouds, leg),
    to: at(clouds, leg + 1),
    mix: clamp((position - start) / (end - start), 0, 1),
    leg,
  };
}
