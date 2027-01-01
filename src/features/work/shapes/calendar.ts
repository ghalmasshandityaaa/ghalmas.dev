import { crate, put } from './primitives';
import type { Model } from './solid';

const days = 30;

/** A month of daily payments, filled in one day at a time. */
export const calendar: Model = (time) => {
  const today = (time * 1.4) % (days + 4);
  return (dot, pick) => {
    const slot = pick * days;
    const day = Math.floor(slot);
    const paid = today - day;
    const z = crate(dot, slot % 1);
    const column = day % 6;
    const row = Math.floor(day / 6);
    // Each payment jumps up, then settles above the days still to come.
    const rise = paid > 0 ? 0.14 + 0.34 * Math.exp(-paid * 1.3) : 0;
    const height = 0.05 + rise;
    dot.y = (dot.y - 0.5) * height * 3.2;
    put(dot, (column - 2.5) * 0.4, 0.2, 0.34);
    dot.accent = paid > 0 ? 1 : 0;
    dot.light *= paid > 0 ? 1 + 0.5 * Math.exp(-paid) : 0.8;
    return (row - 2) * 0.4 + z * 0.34;
  };
};
