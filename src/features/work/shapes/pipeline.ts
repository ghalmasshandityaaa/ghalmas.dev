import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { smoothStep } from '@shared/math/smooth-step';
import { frame, turn, wave } from './primitives';
import type { Model } from './solid';

// The feed narrows into the engine, passes the monitor and spreads out over the screen.
function station(dot: Star, time: number, pick: number): number {
  const ring = Math.floor(pick * 5);
  const engine = ring < 3;
  const r = engine ? 0.46 - ring * 0.07 : 0.32 + (ring - 3) * 0.05;
  const lean = engine ? time * (0.5 + ring * 0.2) + ring : 0;
  const side = r * Math.cos(dot.phase);
  dot.y = r * Math.sin(dot.phase) + dot.spread * 0.014;
  dot.x = (engine ? -0.62 : 0.3) + side * Math.sin(lean) + (ring === 4 ? 0.1 : 0);
  dot.light = 0.9;
  dot.accent = engine ? 0 : 1;
  return side * Math.cos(lean);
}

function terminal(dot: Star, time: number, pick: number): number {
  if (pick < 0.45) {
    frame(dot, [0.62, 0.5], pick / 0.45);
  } else {
    // The same price line the feed carries.
    const x = dot.depth * 2 - 1;
    const line = 0.14 * Math.sin(x * 4 + time) + 0.07 * Math.sin(x * 11 + time * 1.7) - 0.16 * x;
    const under = pick > 0.72;
    dot.x = x * 0.56;
    dot.y = under ? lerp(line, 0.44, Math.abs(dot.spread)) : line + dot.spread * 0.008;
    dot.light = under ? 0.5 : 1.1;
    dot.accent = 1;
  }
  const x = dot.x;
  dot.x = 1.42 + x * 0.8;
  return -x * 0.6;
}

/** A price on its way from the exchange, through the engine and monitor, to a screen. */
export const pipeline: Model = (time) => (dot, pick) => {
  if (pick > 0.78) return terminal(dot, time, (pick - 0.78) / 0.22);
  if (pick > 0.6) return station(dot, time, (pick - 0.6) / 0.18);
  const u = (dot.depth + time * 0.045 * (1 + pick)) % 1;
  const x = lerp(-2, 1.2, u);
  const mouth = 1 - smoothStep((x + 2) / 1.3);
  const r = (0.07 + 0.85 * mouth ** 1.6) * (0.35 + 0.65 * Math.sqrt(Math.abs(dot.spread)));
  const angle = dot.phase + x * 2.4;
  const beat = wave(u * 5 - time * 0.55 + (mouth * dot.phase) / turn, 0.16);
  dot.x = x;
  dot.y = r * Math.sin(angle);
  dot.accent = beat > 0 ? 1 : 0;
  dot.light = (0.6 + 0.8 * beat) * Math.min(1, u * 12);
  return r * Math.cos(angle);
};
