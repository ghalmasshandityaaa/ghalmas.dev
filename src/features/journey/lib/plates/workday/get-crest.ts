/** The ticks rise where the hand points. */
export function getCrest(angle: number, sweep: number): number {
  return 38 * Math.exp(-13 * (angle - sweep) ** 2);
}
