import { smoothStep } from '@shared/math/smooth-step';

/** Smoothstep from 0 to 1 that starts once the crests have begun to open. */
export function gatherAt(phase: number): number {
  return smoothStep((phase - 0.17) / 0.83);
}
