import type { Star } from '@features/flight/render/star';
import type { Box } from '@features/flight/types';

interface Pose {
  box: Box;
  /** Width and height of the shape, in its own units. */
  size: readonly [number, number];
  yaw?: number;
  pitch?: number;
  /** Distance to the reader; smaller exaggerates the depth. */
  far?: number;
  /** Shifts the subject inside the box, in box widths and heights. */
  shift?: readonly [number, number];
}

/** Turns a point of the shape into a spot on screen. */
export function lens(pose: Pose): (dot: Star, x: number, y: number, z: number) => void {
  const { box, size, yaw = 0, pitch = 0, far = 6, shift = [0, 0] } = pose;
  const scale = Math.min(box.width / size[0], box.height / size[1]);
  const left = box.x + box.width * (0.5 + shift[0]);
  const top = box.y + box.height * (0.5 + shift[1]);
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return (dot, x, y, z) => {
    const across = x * cy + z * sy;
    const deep = z * cy - x * sy;
    const near = (scale * far) / (far - (deep * cp + y * sp));
    dot.x = left + across * near;
    dot.y = top - (y * cp - deep * sp) * near;
  };
}
