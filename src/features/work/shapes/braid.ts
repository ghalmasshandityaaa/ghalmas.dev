import { turn, wave } from './primitives';
import type { Model } from './solid';

/** One strand per technology, wound into a single rope. */
export function braid(strands: number): Model {
  return (time) => (dot, pick) => {
    const slot = pick * strands;
    const strand = Math.floor(slot);
    const rung = slot % 1 > 0.82;
    const y = rung ? Math.round(dot.spread * 16) / 16 : dot.spread;
    const waist = 0.52 + 0.14 * Math.sin(y * 4 + time * 0.4);
    const angle = y * 3.6 + (strand / strands) * turn + time * 0.35;
    const beat = wave(y * 0.9 - time * 0.3 + strand / strands, 0.2);
    const tube = rung ? 0 : 0.085 + 0.03 * beat;
    const r = waist * (rung ? dot.depth : 1) + tube * Math.cos(dot.phase);
    dot.x = r * Math.cos(angle);
    dot.y = y * 1.12 + tube * Math.sin(dot.phase);
    dot.accent = strand === 0 || beat > 0.2 ? 1 : 0;
    dot.light = rung ? 0.3 : 0.3 + 0.35 * Math.abs(Math.sin(dot.phase)) ** 3 + 0.6 * beat;
    return r * Math.sin(angle);
  };
}
