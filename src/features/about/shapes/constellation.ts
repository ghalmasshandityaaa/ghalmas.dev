import type { Star } from '@features/flight/render/star';
import { links, skills } from '../data/skills';
import { play, type Moving } from './play';
import { hash, solid, type Part, type Shape } from './solid';
import { burst } from './stars';

const [star, line, haze] = [0, 1, 2];

const wires = links.map(([from, to], i): Part => {
  const a = skills[from] ?? { x: 0, y: 0 };
  const b = skills[to] ?? a;
  return {
    weight: Math.hypot((a.x - b.x) * 2, a.y - b.y) * 0.75,
    place: (u, v) => {
      const t = 0.03 + 0.94 * u;
      return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, (v - 0.5) * 1.6, 0.36, 0, line, u + i];
    },
  };
});

// A milky band behind the map.
const band: Part = {
  weight: 9,
  place: (u, v, w) => {
    const across = (v + w + hash(u * 999) - 1.5) * 0.62;
    const cloud = 0.45 + 0.55 * Math.sin(u * 23 + across * 9) * Math.sin(u * 9 - across * 17);
    return [u * 1.3 - 0.15, 0.86 - 0.78 * u + across, 0, 0.12 + 0.75 * cloud * w, 0, haze, v];
  },
};

function signal(grain: Moving, time: number): void {
  const head = (time * 0.2 + Math.floor(grain.extra) * 0.31) % 1.6;
  const age = head - (grain.extra % 1);
  if (age < 0 || age > 0.14) return;
  grain.light += 1 - age * 7;
  grain.accent = 1;
}

/** The tools as stars; a line joins tools used in the same job. */
export function constellation(): Shape {
  const points = solid([...skills.flatMap(burst), ...wires, band]);
  return (box, { time }) => {
    const scale = Math.min(1.35, 0.6 + Math.min(box.width, box.height) / 900);
    // x and y are shares of the box; z and the free value are offsets in pixels.
    const put = (dot: Star, x: number, y: number, z: number) => {
      dot.x = box.x + x * box.width + z;
      dot.y = box.y + y * box.height;
    };
    return play(points, put, (grain, dot) => {
      if (grain.tag === star) {
        const beat = scale * (1 + 0.09 * Math.sin(time * 1.7 + grain.x * 30 + grain.y * 40));
        grain.z *= beat;
        grain.y += (grain.extra * beat) / box.height;
      } else if (grain.tag === line) {
        signal(grain, time);
        grain.y += grain.z / box.height;
      } else {
        grain.z = Math.sin(time * 0.2 + dot.phase) * 9;
        grain.y += (Math.cos(time * 0.17 + dot.phase) * 7) / box.height;
      }
    });
  };
}
