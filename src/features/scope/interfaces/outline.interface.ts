import type { Strand } from '../types/strand.type';

/** The closed line the thread and the nodes follow, and how the thread joins and leaves it. */
export interface Outline {
  /** Each half runs from the top middle around its side to the bottom middle, in four cubics. */
  readonly left: Strand;
  readonly right: Strand;
  /** From the top of the drawing to the far left of the left half. */
  readonly entry: Strand;
  /** Where the thread leaves the left half, in cubics from its start. */
  readonly leave: number;
  /** Height at which the thread is back in the middle, heading straight down. */
  readonly landing: number;
}
