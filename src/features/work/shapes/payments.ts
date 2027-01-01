import type { Star } from '@features/flight/render/star';
import { coin } from './coin';
import { disc, turn, wave } from './primitives';
import type { Model } from './solid';

// The same 8, 10 and 12 day tracks as the payment wheel on the home page.
const tracks = [
  { days: 8, radius: 0.72, lean: 1.12, roll: -0.42, speed: 0.16 },
  { days: 10, radius: 0.93, lean: 1.2, roll: 0.34, speed: -0.12 },
  { days: 12, radius: 1.16, lean: 1.28, roll: -0.08, speed: 0.09 },
].map((track) => ({
  ...track,
  sides: [Math.cos(track.lean), Math.sin(track.lean), Math.cos(track.roll), Math.sin(track.roll)],
}));

function track(dot: Star, time: number, pick: number): number {
  const lane = tracks[Math.floor(pick * 3)];
  if (!lane) return 0;
  const { days, radius, speed, sides } = lane;
  const [cl = 1, sl = 0, cr = 1, sr = 0] = sides;
  const part = (pick * 3) % 1;
  let x = radius + dot.spread * 0.008;
  let y = 0;
  let angle = dot.phase;
  if (part < 0.3) dot.light = 0.55;
  else {
    // One coin per day, paid in turn.
    const day = Math.floor(dot.depth * days);
    disc(dot, 0.085, ((part - 0.3) / 0.7 + dot.depth * days) % 1);
    x = radius + dot.x;
    y = dot.y;
    angle = (day / days) * turn;
    dot.accent = day <= (time * 1.1) % (days + 1) ? 1 : 0;
    dot.light *= 1 + 0.3 * dot.accent;
  }
  angle += time * speed;
  const px = x * Math.cos(angle) - y * Math.sin(angle);
  const py = x * Math.sin(angle) + y * Math.cos(angle);
  dot.x = px * cr - py * cl * sr;
  dot.y = px * sr + py * cl * cr;
  return py * sl;
}

/** A rupiah coin turning inside three rings of daily payments. */
export const payments: Model = (time) => {
  const swing = 0.7 * Math.sin(time * 0.7);
  const [c, s] = [Math.cos(swing), Math.sin(swing)];
  const glint = time * 0.25;
  return (dot, pick) => {
    if (pick > 0.5) return track(dot, time, pick * 2 - 1);
    const z = coin(dot, pick * 2);
    dot.light *= 1 + 0.7 * wave(glint - dot.x * 0.5 - dot.y * 0.3, 0.2);
    const x = dot.x;
    dot.x = x * c - z * s;
    return z * c + x * s;
  };
};
