/** Rises from 0 to 1 at the midpoint and falls back to 0. */
export function swing(t: number): number {
  return 4 * t * (1 - t);
}
