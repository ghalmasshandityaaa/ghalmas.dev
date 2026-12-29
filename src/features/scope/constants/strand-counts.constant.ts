/**
 * Every figure uses the same strands: nested contours for its left half, as many for its
 * right half, and links that grow out of points on or between them.
 */
export const STRAND_COUNTS = { half: 18, links: 16 } as const;
