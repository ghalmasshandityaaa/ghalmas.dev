import { hash, type Grain, type Part } from './solid';

const lines = 23;
const fields = 7;

/** Rows of a table. One in five is marked for a fix. */
export function rows(): Part {
  return {
    weight: 1.5,
    place: (u, v, w): Grain => {
      const row = Math.floor(v * lines);
      const cell = Math.floor(u * fields);
      const width = 0.35 + 0.5 * hash(row * 9 + cell);
      const x = (cell + (u * fields - cell) * width) / fields;
      const wrong = hash(row * 31 + cell * 7) > 0.86;
      const y = (row + 0.5) / lines - 0.5 + (w - 0.5) * 0.011;
      return [x, y * 0.86, 0, wrong ? 0.95 : 0.5, wrong ? 1 : 0, 1];
    },
  };
}

const days = 26;

// The last candle closes where the first one opens, so the chart can loop.
function price(day: number): number {
  const turn = (day / days) * 2 * Math.PI;
  return 0.16 * Math.sin(turn) + 0.09 * Math.sin(turn * 3 + 1) + 0.05 * Math.sin(turn * 7);
}

/** A candle chart. Green closes higher than it opened. */
export function candles(): Part {
  return {
    weight: 1.5,
    place: (u, v, w): Grain => {
      const day = Math.floor(u * days);
      const inner = u * days - day;
      const open = price(day);
      const close = price(day + 1);
      const wick = inner > 0.72;
      const top = Math.max(open, close) + (wick ? 0.03 + 0.05 * hash(day) : 0.008);
      const low = Math.min(open, close) - (wick ? 0.03 + 0.05 * hash(day + 50) : 0.008);
      const x = wick ? 0.5 + (w - 0.5) * 0.05 : 0.2 + (inner / 0.72) * 0.6;
      return [(day + x) / days, -(low + (top - low) * v), 0, 0.72, close > open ? 1 : 0, 2];
    },
  };
}
