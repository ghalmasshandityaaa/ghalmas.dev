import { random } from '@features/flight/random';
import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';

export interface Grain {
  x: number;
  y: number;
  z: number;
  light: number;
  accent: number;
  /** Which moving piece of the shape this grain belongs to. */
  part: number;
  /** How far along its line, sheet or stream the grain sits. */
  u: number;
}

export interface Pose {
  x: number;
  y: number;
  size: number;
  yaw: number;
  pitch: number;
  roll: number;
}

export type Next = () => number;
type Vertex = readonly [number, number, number];

const stride = 7;

/**
 * Places every grain independently, so any leading share of them still draws the whole shape.
 * The returned reader takes a path offset and refills one shared grain, which callers may change.
 */
export function solid(
  count: number,
  seed: number,
  place: (grain: Grain, next: Next) => void,
): (offset: number) => Grain {
  const points = new Float32Array(count * stride);
  const next = random(seed);
  const blank = { x: 0, y: 0, z: 0, light: 0.5, accent: 0, part: 0, u: 0 };
  for (let i = 0; i < points.length; i += stride) {
    const grain = { ...blank };
    place(grain, next);
    const { x, y, z, light, accent, part, u } = grain;
    points.set([x, y, z, light, accent, part, u], i);
  }
  const grain: Grain = { ...blank };
  return (offset) => {
    const i = (offset / 4) * stride;
    grain.x = points[i] ?? 0;
    grain.y = points[i + 1] ?? 0;
    grain.z = points[i + 2] ?? 0;
    grain.light = points[i + 3] ?? 0;
    grain.accent = points[i + 4] ?? 0;
    grain.part = points[i + 5] ?? 0;
    grain.u = points[i + 6] ?? 0;
    return grain;
  };
}

/** Scatters a grain evenly over a triangle, or along its first edge. */
export function face(grain: Grain, next: Next, corners: readonly Vertex[], seam = false): void {
  const [a = [0, 0, 0], b = a, c = b] = corners;
  const t = seam ? 1 : Math.sqrt(next());
  const u = next();
  const mix = (axis: 0 | 1 | 2) => lerp(c[axis], lerp(a[axis], b[axis], u), t);
  grain.x = mix(0);
  grain.y = mix(1);
  grain.z = mix(2);
}

/** Rotates, projects and places a point. Returns its rotated depth, positive towards the viewer. */
export type Turn = (dot: Star, x: number, y: number, z: number) => number;

export function orient({ x: cx, y: cy, size, yaw, pitch, roll }: Pose): Turn {
  const sy = Math.sin(yaw);
  const ky = Math.cos(yaw);
  const sp = Math.sin(pitch);
  const kp = Math.cos(pitch);
  const sr = Math.sin(roll);
  const kr = Math.cos(roll);
  return (dot, x, y, z) => {
    const across = x * ky + z * sy;
    const away = z * ky - x * sy;
    const down = y * kp - away * sp;
    const depth = y * sp + away * kp;
    const scale = size / Math.max(0.2, 1 - depth * 0.22);
    dot.x = cx + (across * kr - down * sr) * scale;
    dot.y = cy + (across * sr + down * kr) * scale;
    return depth;
  };
}
