import { candle, period } from '@features/journey/lib/candle';
import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { at } from '@shared/lib/at';
import { crate } from './primitives';
import type { Model } from './solid';

const shown = 22;
const level = (y: number) => (y - 207) / 200 - 0.2;
const candles = Array.from({ length: period }, (_, i) => {
  const { open, close, high, low } = candle(i);
  return {
    high: level(high),
    low: level(low),
    middle: level((open + close) / 2),
    height: Math.max(0.03, Math.abs(open - close) / 200),
    up: close < open ? 1 : 0,
  };
});

function terrain(dot: Star, time: number): number {
  // Lines run both ways across the surface, like a price plotted over time.
  const across = dot.phase < Math.PI;
  const u = across ? dot.spread : Math.round(dot.spread * 34) / 34;
  const v = across ? Math.round(dot.depth * 30) / 30 : dot.depth;
  const rise = 0.16 + 0.42 * (1 - v);
  const x = u * 1.9;
  const swell =
    Math.sin(x * 2.6 + time * 0.45 + v * 4) * 0.6 + Math.sin(x * 6.1 - time * 0.6 + v * 9) * 0.3;
  dot.x = x;
  dot.y = 0.78 - rise * (0.6 + swell);
  dot.light = 0.4 + 0.7 * Math.max(0, swell);
  return v * 2.6 - 1.7;
}

/** Candlesticks marching over a moving price surface. */
export const market: Model = (time) => {
  const shift = time * 0.45;
  const first = Math.floor(shift);
  return (dot, pick) => {
    if (pick > 0.56) return terrain(dot, time);
    const slot = (pick / 0.56) * shown;
    const column = Math.floor(slot);
    const { high, low, middle, height, up } = at(candles, (column + first) % period);
    const place = (column - shift + first) / (shown - 2) - 0.5;
    const part = slot % 1;
    let z = 0;
    if (part < 0.16) {
      dot.x = dot.spread * 0.007;
      dot.y = lerp(high, low, dot.depth);
      dot.light = 0.75;
    } else {
      z = crate(dot, (part - 0.16) / 0.84) * 0.11;
      dot.x *= 0.11;
      dot.y = middle + dot.y * height;
    }
    dot.x += place * 3.4;
    dot.accent = up;
    dot.light *= Math.min(1, (0.52 - Math.abs(place)) * 12) * (up ? 1.25 : 1);
    return z;
  };
};
