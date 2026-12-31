import { smoothStep } from '@shared/math/smooth-step';
import type { Cloud } from '../types';
import { anchor, morph, pulse, signal, type Path } from './project';
import type { View } from './star';

export function tide(cloud: Cloud, view: View, mix: number): Path {
  const { box, points } = cloud;
  const sea = anchor(cloud);
  // Follow the animated green ridge in each column rather than duplicating the wave equation.
  const count = points.length / 4;
  const rows = Math.ceil(Math.sqrt((count * box.height) / box.width));
  const row = Math.floor(rows * 0.72);
  const ridge: Path = (dot, i) => {
    const start = i / 4 - ((i / 4) % rows);
    const column = Math.min(start + row, count - 1);
    sea(dot, column * 4);
    const light = pulse(column / count, view.time * 0.13 + mix);
    dot.x += dot.spread * (2 + light * 4);
    dot.y += (dot.grain - 0.5) * (2 + light * 9);
    dot.light = signal(i) ? 0.36 + light * 2 : 0.07 + light * 0.32;
    dot.accent = 1;
  };
  return morph(ridge, sea, (_, i) => {
    if (signal(i)) return 0;
    return smoothStep((mix - 0.52 - (i / points.length) * 0.17) / 0.28);
  });
}
