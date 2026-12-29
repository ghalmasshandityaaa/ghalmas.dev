import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import type { OutlinedFigure } from '../../interfaces/outlined-figure.interface';
import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';
import { blendPoints } from '../blend-points';
import { blendStrands } from '../blend-strands';
import { gatherEnds } from '../strand/gather-ends';

/** Share of the change at which the two braces touch. */
const TOUCH = 0.55;

/** The braces keep their pointed ends until these meet, and only then fan out. */
export function closeStrokes(
  braces: readonly Strand[],
  { contours, outline: { left } }: OutlinedFigure,
  t: number,
): readonly Strand[] {
  const brace = at(braces, 0);
  const last = left.length - 2;
  const joint = (i: number): Point => [at(left, i), lerp(at(brace, i + 1), at(left, i + 1), TOUCH)];
  const [top, bottom] = [joint(0), joint(last)];
  const ring = braces.map((stroke, i) =>
    gatherEnds(blendPoints(stroke, contours[i], TOUCH), top, bottom),
  );
  return t < TOUCH
    ? blendStrands(braces, ring, t / TOUCH)
    : blendStrands(ring, contours, (t - TOUCH) / (1 - TOUCH));
}
