import { smoothStep } from '@shared/math/smooth-step';

/** The eased share of the stretch from `start` to `end` that `t` has covered. */
export function getPhase(t: number, start: number, end: number): number {
  return smoothStep((t - start) / (end - start));
}
