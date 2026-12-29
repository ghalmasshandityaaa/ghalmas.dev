/** Quadratic ease-out that completes when `phase` reaches `duration`. */
export function unfold(phase: number, duration: number): number {
  return 1 - Math.max(0, 1 - phase / duration) ** 2;
}
