import { orbit } from '@features/journey/lib/call';
import { candle, period } from '@features/journey/lib/candle';
import { feeds } from '@features/journey/lib/feeds';
import { cosine, orbits, sine, squash } from '@features/journey/lib/orbits';
import { at } from '@shared/lib/at';
import { lerp } from './project';
import type { Star } from './star';

type Trace = (dot: Star, u: number, lane: number) => void;
const closes = Array.from({ length: period }, (_, i) => candle(i).close);

function market(time: number): Trace {
  const shift = ((time / 52) % 1) * period;
  return (dot, u, lane) => {
    dot.x = 25 + 710 * u;
    const quote = dot.x / 24 - 0.5 + shift;
    const i = Math.floor(quote);
    const price = lerp(at(closes, i % period), at(closes, (i + 1) % period), quote - i);
    dot.y = price + lane * (8 + (300 - price) * 0.045);
  };
}

function payments(dot: Star, u: number): void {
  const { radius } = at(orbits, Math.floor(dot.grain * orbits.length));
  const angle = 2 * Math.PI * u;
  const a = radius * Math.cos(angle);
  const b = radius * Math.sin(angle) * squash;
  dot.x = 380 + a * cosine - b * sine;
  dot.y = 280 + a * sine + b * cosine;
}

function warehouse(dot: Star, u: number): void {
  const { x, y, bend, end } = at(feeds, Math.floor(dot.grain * feeds.length));
  const t = u * (0.8 - x / 820);
  const a = 1 - t;
  const b = 3 * a * a * t;
  const c = 3 * a * t * t;
  dot.x = a ** 3 * (x + 26) + b * (x + 145) + c * 316 + t ** 3 * 506;
  dot.y = a ** 3 * (y - 3) + b * (y - 41) + c * bend + t ** 3 * end;
}

// Circle the shared screen along the orbit the fans ride.
function call(dot: Star, u: number, lane: number): void {
  const angle = 2 * Math.PI * u;
  const radius = orbit.radius + lane * 3;
  dot.x = orbit.x + radius * Math.cos(angle);
  dot.y = orbit.y + radius * orbit.squash * Math.sin(angle);
}

function clock(dot: Star, u: number, lane: number): void {
  const angle = Math.PI + 2 * Math.PI * u;
  const radius = 238 + Math.abs(lane) * 5;
  dot.x = 307 + radius * Math.cos(angle);
  dot.y = 269 + radius * Math.sin(angle);
}

export function trace(stage: number, time: number): Trace {
  if (stage === 1) return market(time);
  if (stage === 2) return payments;
  if (stage === 3) return warehouse;
  return stage === 4 ? call : clock;
}
