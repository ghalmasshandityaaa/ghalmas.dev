/** Rolls the sheet's outer edges through the plane as they open. */
export function knotRoll(knot: number, turn: number, spread: number, width: number): number {
  return knot === 1 || knot === 5 ? width * 0.5 * (spread - 0.5) * turn * (1 - turn) : 0;
}
