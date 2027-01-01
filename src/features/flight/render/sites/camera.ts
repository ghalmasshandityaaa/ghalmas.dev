import { at } from '@shared/lib/at';
import { smoothStep } from '@shared/math/smooth-step';
import type { Box } from '../../types';
import { lerp } from '../project';
import type { Star, View } from '../star';
import { relief } from './relief';

// Fly past the quote, currency, warehouse core, call screen and clock face in turn.
const subjects = [
  [380, 207, 1],
  [380, 280, 1.04],
  [538, 169, 1],
  [380, 252, 0.98],
  [307, 269, 1.06],
] as const;

function frame({ width, height }: View, box: Box) {
  if (height < 640) {
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, size: box.width };
  }
  if (width <= 800) {
    const center = box.y + box.height / 2;
    return {
      x: width / 2,
      y: Math.min(height * 0.35, center + Math.max(0, height - 700) * 0.28),
      size: Math.min(width * 0.97, box.width * 1.1),
    };
  }
  return { x: width * 0.68, y: height * 0.48, size: Math.min(width * 0.6, height * 1.08) };
}

export function camera(stage: number, box: Box, view: View, travel: number): (dot: Star) => void {
  const { width, height, time } = view;
  const home = frame(view, box);
  const depth = relief(stage, time);
  const [focusX, focusY, fill] = at(subjects, stage - 1);
  const move = smoothStep((Math.abs(travel) - 0.04) / 0.63);
  const pass = travel > 0 ? move * move : 0;
  const arrive = travel < 0 ? move : 0;
  const zoom = 1 + 3.1 * pass - 0.64 * arrive;
  const scale = (home.size * fill * zoom) / 760;
  const orbit = stage * 1.8 + time * 0.34;
  const bank = Math.cos(orbit) * 0.035 + travel * move * 0.85;
  const c = Math.cos(bank) * scale;
  const s = Math.sin(bank) * scale;
  const pan = Math.sin(orbit) * 17 + travel * move * 85;
  const rise = Math.cos(orbit * 1.2) * 10;
  const x = lerp(home.x, width / 2, arrive + pass);
  const y = lerp(home.y, height * 0.47, arrive + pass);
  const cx = lerp(380, focusX, pass);
  const cy = lerp(280, focusY, pass);
  const gain = 1.54 - 0.76 * pass - 0.34 * arrive;
  return (dot) => {
    const z = depth(dot);
    const perspective = 1 + z * (0.075 + pass * 0.16);
    const u = (dot.x - cx) * perspective + z * pan;
    const v = (dot.y - cy) * perspective + z * rise;
    dot.x = x + u * c - v * s;
    dot.y = y + u * s + v * c;
    dot.light *= gain * (1 + z * 0.31);
  };
}
