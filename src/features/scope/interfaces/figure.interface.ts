import type { Point } from '../types/point.type';
import type { Strand } from '../types/strand.type';

/** One picture. All figures have the same counts and order, from the outside in. */
export interface Figure {
  /** The left halves of the nested lines, then the right halves. */
  readonly contours: readonly Strand[];
  /** Arrows, drops or inner lanes; they grow out of a point and shrink back into it. */
  readonly links: readonly Strand[];
  readonly thread: Strand;
  /** The left half's from the far side to the middle, then the right half's back out. */
  readonly nodes: readonly Point[];
  /** How far the dot sits towards the mirrored spot on the thread's right half, 0..1. */
  readonly mirror?: number;
}
