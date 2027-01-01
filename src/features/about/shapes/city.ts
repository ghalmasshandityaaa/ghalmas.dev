import { clamp } from '@shared/math/clamp';
import { lens } from './lens';
import { block, blocks, kind, seen, tilt, turn } from './blocks';
import { crates, streets } from './streets';
import { play, type Moving } from './play';
import { solid, type Shape } from './solid';

// A few bright heads run along every street.
function drive(grain: Moving, time: number, place: number): void {
  const gap = (time * 0.05 + grain.extra - place + 2) % 1;
  const glow = Math.max(0, 1 - gap * 9);
  grain.light += glow;
  if (glow > 0.1) grain.accent = 1;
}

function land(grain: Moving, time: number): void {
  const fall = clamp(((time * 0.16 + grain.extra) % 1) * 1.6, 0, 1);
  grain.y += 1.5 * (1 - fall) ** 2;
  grain.light *= Math.min(1, fall * 5);
}

/** Blocks of services with lit windows, traffic between them and new crates landing on the roofs. */
export function city(): Shape {
  const grid = solid([...blocks.flatMap(block), ...streets, ...crates], seen);
  return (box, { time }) => {
    const slim = box.width < 700;
    const put = lens({
      box,
      size: [slim ? 7.4 : 11.4, 5.4],
      shift: [0, slim ? 0.1 : 0.24],
      yaw: turn + Math.sin(time * 0.22) * 0.04,
      pitch: tilt + Math.sin(time * 0.17) * 0.012,
      far: 26,
    });
    return play(grid, put, (grain, dot) => {
      if (grain.tag === kind.street) drive(grain, time, dot.grain);
      else if (grain.tag === kind.crate) land(grain, time);
      else if (grain.tag === kind.lit && Math.sin(time * 0.7 + grain.extra * 40) > 0.9) {
        grain.accent = 1;
      }
    });
  };
}
