import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import type { Strand } from '../../types/strand.type';

/** Cuts a strand `run` cubics from its start. The cubics after the cut shrink into its end. */
export function trimStrand(strand: Strand, run: number): Strand {
  const cubic = Math.min(Math.floor(run), (strand.length - 2) / 6 - 1);
  const first = cubic * 6;
  // De Casteljau: each step moves every point towards the next one.
  const step = (points: Strand): number[] =>
    points.slice(0, -2).map((value, i) => lerp(value, at(points, i + 2), run - cubic));
  const handles = step(strand.slice(first, first + 8));
  const inner = step(handles);
  const end = step(inner);
  const cut = [...strand.slice(0, first + 2), ...handles.slice(0, 2), ...inner.slice(0, 2)];
  while (cut.length < strand.length) cut.push(...end);
  return cut;
}
