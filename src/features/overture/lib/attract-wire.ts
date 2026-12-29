import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import { PULL_GAIN } from '../constants/pull-gain.constant';
import type { Pull } from '../interfaces/pull.interface';
import { cubicMidpoint } from './cubic-midpoint';
import { pullForce } from './pull-force';
import { shiftKnot } from './shift-knot';

/** Bends `rail` towards the pointer. Long spans are sampled as well as knots. */
export function attractWire(rail: number[], pull: Readonly<Pull>, height: number): void {
  let previousX = 0;
  let previousY = 0;
  for (let i = 0; i < rail.length; i += 6) {
    let nextX = 0;
    let nextY = 0;
    if (i + 6 < rail.length) {
      const spanX = pull.x - cubicMidpoint(rail, i);
      const spanY = pull.y - cubicMidpoint(rail, i + 1);
      const spanForce = pullForce(spanX, spanY, pull) * PULL_GAIN.span;
      nextX = spanX * spanForce;
      nextY = spanY * spanForce;
    }
    const y = at(rail, i + 1);
    const dx = pull.x - at(rail, i);
    const dy = pull.y - y;
    const force = pullForce(dx, dy, pull) * PULL_GAIN.knot;
    // A tug on a long span mustn't pull its neighbouring crest out of frame.
    const maxRise = 0.6 * Math.max(0, y);
    const maxDrop = 0.6 * Math.max(0, height - y);
    const shiftY = clamp(dy * force + previousY + nextY, -maxRise, maxDrop);
    shiftKnot(rail, i, dx * force + previousX + nextX, shiftY);
    previousX = nextX;
    previousY = nextY;
  }
}
