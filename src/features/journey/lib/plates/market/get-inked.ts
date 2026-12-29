import { smoothStep } from '@shared/math/smooth-step';
import { FRONT_SOFTNESS } from '../../../constants/front-softness.constant';

/** 0 ahead of the processing front, 1 once it has passed. */
export function getInked(front: number, x: number): number {
  return smoothStep((front - x) / FRONT_SOFTNESS);
}
