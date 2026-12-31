import { at } from '@shared/lib/at';
import type { Cloud } from '../types';

export interface Pin {
  x: number;
  y: number;
  radius: number;
  light: number;
  accent: number;
}

// Divide a pin's light between its core and its satellites, not between overlapping full dots.
export function stipple(cloud: Cloud, pins: Pin[], scene: number): void {
  const { points, box } = cloud;
  const count = points.length / 4;
  let seed = (scene + 1) * 2654435761;
  for (let i = 0; i < count; i++) {
    const index = i % pins.length;
    const pin = at(pins, index);
    const satellites = Math.floor((count - index - 1) / pins.length);
    const core = i < pins.length;
    const area = Math.PI * pin.radius * pin.radius;
    const light = core ? 0.98 : Math.max(0.23, area * 0.83 - 0.98) / satellites;
    const radius = core ? 0 : 0.88 * pin.radius * Math.sqrt((i * 0.75487766) % 1);
    const angle = i * 2.39996323;
    // Inside-out shuffle so nodes split apart on the way to the next plot.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const offset = Math.floor((seed / 4294967296) * (i + 1)) * 4;
    points.copyWithin(i * 4, offset, offset + 4);
    points[offset] = (pin.x + radius * Math.cos(angle)) / box.width;
    points[offset + 1] = (pin.y + radius * Math.sin(angle)) / box.height;
    points[offset + 2] = pin.light * Math.min(light, 1);
    points[offset + 3] = pin.accent;
  }
}
