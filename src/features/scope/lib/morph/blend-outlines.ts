import { lerp } from '@shared/math/lerp';
import type { Outline } from '../../interfaces/outline.interface';
import { blendPoints } from '../blend-points';
import { smoothHalf } from './smooth-half';

/** The second outline must have no corners where its halves' cubics meet. */
export function blendOutlines(from: Outline, to: Outline, t: number): Outline {
  return {
    left: smoothHalf(blendPoints(from.left, to.left, t), t),
    right: smoothHalf(blendPoints(from.right, to.right, t), t),
    entry: blendPoints(from.entry, to.entry, t),
    leave: lerp(from.leave, to.leave, t),
    landing: lerp(from.landing, to.landing, t),
  };
}
