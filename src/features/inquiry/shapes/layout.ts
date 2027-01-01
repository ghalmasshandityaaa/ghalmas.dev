import type { Path } from '@features/flight/render/project';
import type { View } from '@features/flight/render/star';
import { clamp } from '@shared/math/clamp';

export interface Area {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Matches the page's breakpoint: below it, the art sits above the copy instead of beside it. */
export function stacked(view: View): boolean {
  return view.width <= 820;
}

/** Vertical offset of a section's sticky screen while the section scrolls past. */
export function pinned({ top, bottom }: Pick<Area, 'top' | 'bottom'>, height: number): number {
  return top > 0 ? top : Math.min(0, bottom - height);
}

/** Dims the grains behind copy, with a soft edge, so text stays readable. */
export function hush(path: Path, { left, top, right, bottom }: Area, rest = 0.1): Path {
  const edge = 56;
  return (dot, i) => {
    path(dot, i);
    const outside = Math.max(left - dot.x, dot.x - right, top - dot.y, dot.y - bottom);
    if (outside < edge) dot.light *= rest + (1 - rest) * clamp(outside / edge, 0, 1);
  };
}
