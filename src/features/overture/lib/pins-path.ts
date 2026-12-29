import { formatPoint } from '@shared/svg/format-point';
import { nodeAt } from '@shared/svg/node-at';
import type { PinPlacement } from '../interfaces/pin-placement.interface';
import type { Rail } from '../types/rail.type';
import { cubicAt } from './cubic-at';

/** The pins that sit on this wire, as zero-length strokes with round caps. */
export function pinsPath(rail: Rail, wire: number, placements: readonly PinPlacement[]): string {
  let path = '';
  for (const placement of placements) {
    if (placement.wire !== wire) continue;
    const index = placement.segment * 6;
    // Sample the drawn cubic, not its control polygon, to keep the pins attached.
    const x = cubicAt(rail, index, placement.t);
    const y = cubicAt(rail, index + 1, placement.t);
    path += nodeAt(formatPoint(x, y));
  }
  return path;
}
