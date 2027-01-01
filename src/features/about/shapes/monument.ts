import { lens } from './lens';
import { bowl, shaft, steps } from './masonry';
import { flame, plaza } from './plaza';
import { play, type Moving } from './play';
import { solid, type Shape } from './solid';

const wall = 1;
const fire = 2;
const fountain = 3;

function burn(grain: Moving, time: number): void {
  const lick = (grain.extra + time * 0.5) % 1;
  const thin = Math.sin(Math.PI * Math.min(1, lick * 0.84 + 0.16) ** 1.3) ** 0.8;
  grain.x = grain.x * thin + Math.sin(time * 2.1 - lick * 4) * 0.035 * lick;
  grain.y = 3.02 + lick * 0.42;
  grain.z *= thin;
  grain.light *= 1.15 - lick * 0.6;
}

function spray(grain: Moving, time: number): void {
  const fall = (grain.extra + time * 0.35) % 1;
  grain.y = (1.5 - Math.abs(grain.z)) * fall * (1 - fall);
  grain.x += grain.z * fall * 0.24;
  grain.z = 0;
}

/** Monas, the National Monument in Jakarta, with its flame burning. */
export function monument(): Shape {
  const points = solid([...shaft(), ...bowl(), ...steps(), flame(fire), ...plaza(fountain)]);
  return (box, { time }) => {
    const put = lens({
      box,
      size: [2.3, 3.95],
      shift: [0, 0.41],
      yaw: Math.sin(time * 0.16) * 0.1,
      pitch: 0.13,
      far: 9,
    });
    // The tower turns under its own light; walls that face away are dark.
    const spin = 0.55 + time * 0.07;
    const [c, s] = [Math.cos(spin), Math.sin(spin)];
    return play(points, put, (grain) => {
      const { x, z, tag } = grain;
      if (tag === fire) burn(grain, time);
      else if (tag === fountain) spray(grain, time);
      else {
        grain.x = x * c + z * s;
        grain.z = z * c - x * s;
        if (tag !== wall) return;
        const facing = Math.cos(spin + grain.extra * 1.5708);
        grain.light *= facing < -0.02 ? 0 : 0.3 + 0.75 * facing;
      }
    });
  };
}
