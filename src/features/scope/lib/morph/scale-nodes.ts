import { at } from '@shared/lib/at';
import type { Point } from '../../types/point.type';

/** Carries each node along with its seat, at a share of its finished distance from it. */
export function scaleNodes(
  nodes: readonly Point[],
  from: readonly Point[],
  to: readonly Point[],
  scale: number,
): readonly Point[] {
  return nodes.map(([x, y], i) => {
    const [[fromX, fromY], [toX, toY]] = [at(from, i), at(to, i)];
    return [toX + (x - fromX) * scale, toY + (y - fromY) * scale];
  });
}
