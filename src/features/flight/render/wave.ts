import { smoothStep } from '@shared/math/smooth-step';
import type { Cloud } from '../types';
import { anchor, lerp, pulse, signal, type Path } from './project';
import type { View } from './star';

export function tide(cloud: Cloud, view: View, mix: number): Path {
  const { box, points } = cloud;
  const sea = anchor(cloud);
  const count = points.length / 4;
  const rows = Math.ceil(Math.sqrt((count * box.height) / box.width));
  const row = Math.floor(rows * 0.72);
  const light = smoothStep((mix - 0.2) / 0.42);
  const open = smoothStep((mix - 0.2) / 0.78);
  const cy = view.height * 0.5;
  return (dot, i) => {
    if (signal(i)) {
      // Follow the same animated green ridge in each column, including the short last one.
      const column = Math.min(i / 4 - ((i / 4) % rows) + row, count - 1);
      sea(dot, column * 4);
      const flash = pulse(column / count, view.time * 0.13 + mix);
      dot.x += dot.spread * (2 + flash * 4);
      dot.y += (dot.grain - 0.5) * (2 + flash * 9);
      dot.light = 0.36 + flash * 2;
      dot.accent = 1;
    } else sea(dot, i);
    // Only the swell grows: a narrower wave would show two cut ends mid-screen.
    dot.y = lerp(cy, dot.y, open);
    dot.light *= light * open;
  };
}
