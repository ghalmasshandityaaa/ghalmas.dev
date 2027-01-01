import { smoothStep } from '@shared/math/smooth-step';
import { leaf, letters, shelf } from './leaf';
import { lens } from './lens';
import { play, type Moving } from './play';
import { solid, type Shape } from './solid';

const turning = 2;
const student = 3;
const dust = 4;

// The page bends at its free edge and lies flat at both ends of its swing.
function swing(grain: Moving, open: number): void {
  const { x, y } = grain;
  const angle = open + Math.sin(open) * 0.75 * (0.5 - x);
  grain.x = x * Math.cos(angle);
  grain.y = y * Math.abs(Math.cos(open)) + x * Math.sin(angle) * Math.sqrt(Math.sin(open));
}

function rise(grain: Moving, time: number, spread: number): void {
  const { x, y, z } = grain;
  const up = (grain.extra + time * 0.045) % 1;
  const angle = x * 6.2832 + time * 0.25 + up * 3;
  const reach = (0.12 + 0.95 * up) * spread;
  grain.x = Math.cos(angle) * reach + z;
  grain.y = y + 0.1 + up * 1.25;
  grain.z = Math.sin(angle) * reach * 0.6;
  grain.light *= Math.min(1, up * 7) * Math.min(1, (1 - up) * 4);
}

/** An open book with a turning page, and one light above it for each student. */
export function book(): Shape {
  const points = solid([
    ...leaf(-1, 0),
    ...leaf(1, 0),
    ...leaf(1, turning),
    ...shelf(),
    ...letters(student, dust),
  ]);
  return (box, { time }) => {
    const put = lens({
      box,
      size: [2.5, 2.3],
      shift: [0, 0.17],
      yaw: -0.22 + Math.sin(time * 0.3) * 0.12,
      pitch: 0.72 + Math.sin(time * 0.23) * 0.04,
      far: 5,
    });
    const open = smoothStep(((time * 0.17) % 1) * 1.5) * Math.PI;
    return play(points, put, (grain, dot) => {
      if (grain.tag === turning) swing(grain, open);
      else if (grain.tag === student) rise(grain, time, 1);
      else if (grain.tag === dust) rise(grain, time, 0.2 + dot.grain);
    });
  };
}
