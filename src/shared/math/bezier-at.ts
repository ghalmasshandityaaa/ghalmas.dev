/** One coordinate of a cubic Bézier at `t`, from that coordinate of its four knots. */
export function bezierAt(
  [start, a, b, end]: readonly [number, number, number, number],
  t: number,
): number {
  const u = 1 - t;
  return u ** 3 * start + 3 * u * u * t * a + 3 * u * t * t * b + t ** 3 * end;
}
