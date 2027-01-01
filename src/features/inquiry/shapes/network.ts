import { pulse, type Path } from '@features/flight/render/project';
import type { View } from '@features/flight/render/star';
import { clamp } from '@shared/math/clamp';
import { stacked } from './layout';
import { orient, solid } from './solid';
import { web } from './web';

export function network(count: number): (view: View, top: number) => Path {
  const read = solid(count, 587, web());
  return (view, top) => {
    const { width, height, time } = view;
    const phone = stacked(view);
    const turn = orient({
      x: width * (phone ? 0.5 : 0.36),
      y: top + height * (phone ? 0.36 : 0.52),
      size: phone ? Math.min(width * 0.5, height * 0.32) : Math.min(width * 0.36, height * 0.58),
      yaw: time * 0.09,
      pitch: 0.2 * Math.sin(time * 0.21) - 0.16,
      roll: 0.06 * Math.sin(time * 0.17),
    });
    return (dot, i) => {
      const { x, y, z, light, accent, part, u } = read(i);
      const depth = turn(dot, x, y, z);
      const flash = part ? pulse(u, time * 0.24) : 0;
      dot.accent = Math.max(accent, flash);
      dot.light = (light + 1.5 * flash) * clamp(0.78 + 0.5 * depth, 0.25, 1.3);
    };
  };
}
