import { lerp, pulse, type Path } from '@features/flight/render/project';
import type { Star, View } from '@features/flight/render/star';
import { clamp } from '@shared/math/clamp';
import { beam, ground, jakarta, limb, link, place } from './earth';
import { stacked } from './layout';
import { orient, solid, type Grain } from './solid';

interface Place {
  x: number;
  y: number;
  size: number;
}

const tilt = (jakarta[1] * Math.PI) / 180;

/** Moves the grain onto a ring spreading over the sphere from Jakarta, or up the beam above it. */
function signal(grain: Grain, time: number): void {
  const { x: angle, y: spread, u } = grain;
  const beaming = grain.part === beam;
  const wave = (Math.floor(u * 3) / 3 + time * 0.13) % 1;
  const reach = beaming ? 0.012 * spread : wave * 0.62 + spread * 0.02;
  const height = beaming ? 1 + 0.72 * u : 1.004;
  const y = Math.sin(reach) * Math.sin(angle);
  const z = Math.cos(reach);
  grain.x = height * Math.sin(reach) * Math.cos(angle);
  grain.y = height * (y * Math.cos(tilt) - z * Math.sin(tilt));
  grain.z = height * (y * Math.sin(tilt) + z * Math.cos(tilt));
  grain.light = beaming ? 1.4 * (1 - u) ** 1.5 : 0.75 * (1 - wave);
}

function halo(dot: Star, { x, y, size }: Place, { x: angle, y: spread }: Grain): void {
  const radius = size * (1.026 + 0.22 * Math.abs(spread) + 0.02 * spread);
  dot.x = x + radius * Math.cos(angle);
  dot.y = y + radius * Math.sin(angle);
  dot.light = 0.5 + 0.6 * Math.max(0, -Math.sin(angle + 0.5));
}

function stand({ width, height }: View, top: number, phone: boolean): Place {
  return {
    x: width * (phone ? 0.5 : 0.7),
    y: top + height * (phone ? 0.36 : 0.54),
    size: phone ? Math.min(width * 0.52, height * 0.27) : Math.min(width * 0.36, height * 0.56),
  };
}

export function globe(count: number): (view: View, top: number) => Path {
  const read = solid(count, 733, place);
  return (view, top) => {
    const { time } = view;
    const centre = stand(view, top, stacked(view));
    const yaw = 0.34 * Math.sin(time * 0.16);
    const turn = orient({ ...centre, yaw, pitch: 0.16, roll: -0.14 });
    return (dot, i) => {
      const grain = read(i);
      const { part } = grain;
      dot.accent = grain.accent;
      if (part === limb) {
        halo(dot, centre, grain);
        return;
      }
      if (part === link) grain.light += 2.4 * pulse(grain.u, time * 0.22);
      else if (part !== ground) signal(grain, time);
      const depth = turn(dot, grain.x, grain.y, grain.z);
      const far = part === ground ? 0.05 : 0.14;
      dot.light = grain.light * lerp(far, 1, clamp(depth * 3.4 - 0.45, 0, 1));
    };
  };
}
