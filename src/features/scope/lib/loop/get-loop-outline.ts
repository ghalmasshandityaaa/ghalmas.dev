import type { LoopLayout } from '../../interfaces/loop-layout.interface';
import type { Outline } from '../../interfaces/outline.interface';
import { Route } from '../route';
import { traceLobe } from './trace-lobe';

/** The centre lane. */
export function getLoopOutline(layout: LoopLayout, height: number): Outline {
  const { middle, radius, distance } = layout;
  const edge = 500 - distance - radius;
  const bottom = middle + radius;
  return {
    left: traceLobe(layout, 0, -1),
    right: traceLobe(layout, 0, 1),
    entry: new Route([60, 0]).curve([60, middle * 0.5], [edge, middle * 0.4], [edge, middle])
      .strand,
    // The lowest point of the left lobe.
    leave: 2.6565,
    landing: bottom + (height - bottom) * 0.85,
  };
}
