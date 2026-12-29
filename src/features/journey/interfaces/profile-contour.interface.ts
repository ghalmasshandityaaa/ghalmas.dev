import type { Speaker } from './speaker.interface';

/** One contour line of a speaker's face, at depth `t` behind the outline. */
export interface ProfileContour {
  readonly speaker: Speaker;
  readonly t: number;
  readonly relief: number;
  readonly nod: number;
  readonly breath: number;
}
