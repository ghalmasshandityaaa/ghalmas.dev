/** A zero-length round cap keeps nodes circular even in a stretched viewBox. */
export function nodeAt(point: string): string {
  return `M${point}h0`;
}
