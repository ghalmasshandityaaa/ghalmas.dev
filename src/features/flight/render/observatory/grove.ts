import { at } from '@shared/lib/at';
import { random } from '../../random';
import { tree, type Joint } from './limb';
import { sprouting, type Stage } from './stage';

export interface Trunk {
  x: number;
  distance: number;
  size: number;
  limbs: Joint[][];
}

export interface Bone {
  trunk: Trunk;
  limb: Joint[];
  /** 0 for the trunk, 1 for a root, 2 for a branch. */
  order: number;
  /** Running total of the light this limb needs, for weighted sampling. */
  until: number;
}

export interface Grove {
  stage: Stage;
  bones: Bone[];
  /** When a nearer trunk grows over this point of the screen, or zero if none does. */
  hidden: (x: number, y: number, distance: number) => number;
}

const rootCount = 9;
// The trunks carry most of the grains: they have to read as solid wood.
const share = [2.1, 0.8, 0.62];

export function flare(height: number): number {
  return 1 + 0.75 * Math.exp(-height * 13);
}

function weigh(trunks: Trunk[]): Bone[] {
  let until = 0;
  return trunks.flatMap((trunk) =>
    trunk.limbs.map((limb, i) => {
      const order = i === 0 ? 0 : i <= rootCount ? 1 : 2;
      const start = at(limb, 0);
      const end = at(limb, limb.length - 1);
      const area = (end.age - start.age) * (start.r + end.r + 0.005) * at(share, order);
      until += (area * trunk.size ** 2) / trunk.distance ** 2;
      return { trunk, limb, order, until };
    }),
  );
}

function cover({ limbs }: Trunk, x: number, y: number): number {
  const stem = at(limbs, 0);
  const i = stem.findIndex((joint) => joint.y > y);
  if (i < 1) return 0;
  const [a, b] = [at(stem, i - 1), at(stem, i)];
  const t = (y - a.y) / (b.y - a.y);
  const radius = (a.r + (b.r - a.r) * t) * flare(y);
  if (Math.abs(a.x + (b.x - a.x) * t - x) > radius) return 0;
  return sprouting + 0.03 + 0.22 * (a.age + (b.age - a.age) * t);
}

export function grove(stage: Stage): Grove {
  const next = random(2718);
  const trunks = stage.trees.map<Trunk>(([place, distance, size]) => ({
    x: ((place - 0.5) * distance) / stage.zoom,
    distance,
    size,
    limbs: tree(next, rootCount),
  }));
  const hidden = (x: number, y: number, distance: number) => {
    for (const trunk of trunks) {
      if (trunk.distance > distance - 0.05) continue;
      const across = ((x - 0.5) * trunk.distance) / stage.zoom - trunk.x;
      const height = stage.floor - (y - stage.horizon) * trunk.distance;
      const birth = cover(trunk, across / stage.stretch / trunk.size, height / trunk.size);
      if (birth) return birth;
    }
    return 0;
  };
  return { stage, bones: weigh(trunks), hidden };
}
