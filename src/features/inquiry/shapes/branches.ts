import { pulse, type Path } from '@features/flight/render/project';
import type { View } from '@features/flight/render/star';
import { clamp } from '@shared/math/clamp';
import { period, place } from './history';
import { stacked } from './layout';
import { orient, solid } from './solid';

export function branches(count: number): (view: View, top: number) => Path {
  const read = solid(count, 877, place);
  return (view, top) => {
    const { width, height, time } = view;
    const phone = stacked(view);
    const turn = orient({
      x: width * (phone ? 0.5 : 0.52),
      y: top + height * (phone ? 0.34 : 0.5),
      size: phone ? height * 0.17 : Math.min(width * 0.32, height * 0.46),
      yaw: -0.46 + 0.1 * Math.sin(time * 0.2),
      pitch: -0.3 + 0.06 * Math.sin(time * 0.27),
      roll: phone ? -0.62 : -0.2,
    });
    const scroll = time * 0.11;
    return (dot, i) => {
      const { x, y, z, light, accent, u } = read(i);
      const along = ((((x - scroll) % period) + period) % period) - period / 2;
      const depth = turn(dot, along, y, z);
      const flash = pulse(u, time * 0.16);
      const fade = clamp((period / 2 - Math.abs(along)) * 2.5, 0, 1);
      dot.accent = Math.max(accent, flash);
      dot.light = (light + 1.3 * flash) * fade * clamp(0.85 + 0.35 * depth, 0.4, 1.3);
    };
  };
}
