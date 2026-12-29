import type { Strand } from '../../types/strand.type';
import { weldJoint } from '../strand/weld-joint';

/** Rounds a contour where the lobe meets the crown and the base. */
export function smoothHalf(half: Strand, amount: number): Strand {
  return weldJoint(weldJoint(half, 1, amount), 3, amount);
}
