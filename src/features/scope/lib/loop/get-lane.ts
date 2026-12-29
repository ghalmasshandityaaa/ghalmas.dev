/**
 * How far a lane runs outside the thread, in lobe radii, from the outermost lane inwards.
 * The 13 lanes on each side of the thread open up as they move away from it.
 */
export function getLane(index: number): number {
  const step = index < 13 ? 12 - index : index - 13;
  return (index < 13 ? 1 : -1) * (0.055 + 0.021 * step + 0.0011 * step ** 2);
}
