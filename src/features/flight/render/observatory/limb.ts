import { at } from '@shared/lib/at';

/** A joint of a trunk, branch or root, in tree heights. `age` is the path length from the base. */
export interface Joint {
  x: number;
  y: number;
  z: number;
  r: number;
  age: number;
}

interface Growth {
  length: number;
  /** Radius at the tip as a share of the radius at the start. */
  taper: number;
  gnarl: number;
  /** Steady pull upwards for branches, downwards for roots. */
  pull: number;
}

const joints = 9;
// Limbs on each parent, the joint they start from, their spacing, length and relative girth.
const boughs = [7, 3, 0.85, 0.6, 0.52] as const;
const twigs = [4, 2, 1.75, 0.34, 0.62] as const;

function walk(from: Joint, heading: number[], growth: Growth, next: () => number): Joint[] {
  const limb = [from];
  const step = growth.length / (joints - 1);
  let [x, y, z] = [at(heading, 0), at(heading, 1), at(heading, 2)];
  for (let i = 1; i < joints; i++) {
    const last = at(limb, i - 1);
    x += growth.gnarl * (next() - next());
    y += growth.gnarl * (next() - next()) + growth.pull;
    z += growth.gnarl * (next() - next()) * 0.5;
    const scale = step / Math.hypot(x, y, z);
    // Roots creep along the floor instead of going under it.
    const height = Math.max(0, last.y + y * scale);
    if (height === 0) y = 0;
    limb.push({
      x: last.x + x * scale,
      y: height,
      z: last.z + z * scale,
      r: from.r * (1 - (1 - growth.taper) * (i / (joints - 1)) ** 1.4),
      age: last.age + step,
    });
  }
  return limb;
}

function branch(limbs: Joint[][], parent: Joint[], order: number, next: () => number): void {
  const [count, first, spacing, length, girth] = order === 1 ? boughs : twigs;
  for (let i = 0; i < count; i++) {
    const start = Math.min(joints - 1, first + Math.floor(i * spacing));
    const joint = at(parent, start);
    const before = at(parent, start - 1);
    const [dx, dy] = [joint.x - before.x, joint.y - before.y];
    const lean = (0.7 + 0.5 * next()) * (i % 2 ? 1 : -1);
    const scale = 1 / Math.hypot(dx, dy);
    const heading = [(dx - dy * lean) * scale, (dy + dx * lean) * scale, next() - 0.5];
    const growth = { length, taper: 0.2, gnarl: 0.7, pull: 0.05 };
    const limb = walk({ ...joint, r: joint.r * girth }, heading, growth, next);
    limbs.push(limb);
    if (order === 1) branch(limbs, limb, 2, next);
  }
}

/** The trunk comes first, then its roots, then every branch. */
export function tree(next: () => number, roots: number): Joint[][] {
  const base = { x: 0, y: 0, z: 0, r: 0.072, age: 0 };
  const lean = 0.24 * (next() - 0.5);
  const trunk = walk(
    base,
    [lean, 1, 0],
    { length: 1.15, taper: 0.16, gnarl: 0.2, pull: 0.12 },
    next,
  );
  const limbs = [trunk];
  for (let i = 0; i < roots; i++) {
    const angle = ((i + 0.6 * next()) / roots) * 2 * Math.PI;
    const from = { x: 0.03 * Math.cos(angle), y: 0.1, z: 0.03 * Math.sin(angle), r: 0.036, age: 0 };
    const heading = [Math.cos(angle), -0.75, Math.sin(angle)];
    const growth = { length: 0.3 + 0.16 * next(), taper: 0.12, gnarl: 0.5, pull: -0.12 };
    limbs.push(walk(from, heading, growth, next));
  }
  branch(limbs, trunk, 1, next);
  return limbs;
}
