import { at } from '@shared/lib/at';
import { crate, put } from './primitives';
import type { Model } from './solid';

const loose = Array.from({ length: 20 }, (_, i) => {
  const angle = i * 2.39996;
  const x = ((i % 5) - 2) * 0.62 + 0.11 * Math.sin(angle * 3);
  const y = (Math.floor(i / 5) - 1.5) * 0.54 + 0.1 * Math.cos(angle * 5);
  return { x, y, angle };
});

/** The same twenty before they shared a place: adrift, each at its own angle. */
export const scattered: Model = (time) => {
  const poses = loose.map(({ x, y, angle }, i) => {
    const yaw = 0.35 + 0.35 * Math.sin(angle + time * 0.5);
    return {
      x: x + 0.05 * Math.cos(time * 0.4 + angle),
      y: y + 0.06 * Math.sin(time * 0.6 + angle * 2),
      z: Math.sin(angle * 3),
      c: Math.cos(yaw),
      s: Math.sin(yaw),
      size: 0.26 + 0.1 * (((i * 7) % 20) / 20),
    };
  });
  return (dot, pick) => {
    const slot = pick * 20;
    const pose = at(poses, Math.floor(slot));
    const deep = crate(dot, slot % 1);
    const x = dot.x;
    dot.x = x * pose.c - deep * pose.s;
    put(dot, pose.x, pose.y, pose.size);
    return pose.z * 0.4 + (deep * pose.c + x * pose.s) * pose.size;
  };
};
