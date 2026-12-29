import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import { roundTenth } from '@shared/math/round-tenth';
import { EXIT_KNOT } from '../constants/exit-knot.constant';
import { EXIT_RATIO } from '../constants/exit-ratio.constant';
import type { Composition } from '../interfaces/composition.interface';
import type { Point } from '../interfaces/point.interface';
import type { Rail } from '../types/rail.type';

/** Branches off the lead strand, runs through the node and exits downwards. */
export function exitThreadPath(
  lead: Rail,
  node: Point,
  gather: number,
  { width, height }: Composition,
): string {
  const startX = at(lead, EXIT_KNOT * 6);
  const startY = at(lead, EXIT_KNOT * 6 + 1);
  const exitX = roundTenth(width * EXIT_RATIO);
  const reach = Math.max((node.x - startX) * 0.59, width * 0.06 * (1 - gather));
  const handleX = roundTenth(startX + reach);
  const aboveNode = roundTenth(node.y - 71);
  const belowNode = roundTenth(lerp(node.y, height, 0.37));
  const aboveExit = roundTenth(lerp(node.y, height, 0.44));
  return (
    `M${startX} ${startY}C${handleX} ${startY} ${node.x} ${aboveNode} ${node.x} ${node.y}` +
    `C${node.x} ${belowNode} ${exitX} ${aboveExit} ${exitX} ${height}`
  );
}
