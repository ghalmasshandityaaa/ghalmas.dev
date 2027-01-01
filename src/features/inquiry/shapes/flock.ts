import { lerp, type Path } from '@features/flight/render/project';
import type { Star, View } from '@features/flight/render/star';
import { at } from '@shared/lib/at';
import { assemble } from '@shared/particles/assemble';
import { followers, place, streams } from './dart';
import { stacked, type Area } from './layout';
import { orient, solid, type Grain, type Turn } from './solid';

export interface Mood {
  /** Seconds of flight. Typing makes them pass faster. */
  flight: number;
  /** 0 at rest, rising with every keystroke. */
  energy: number;
  /** 1 while the form has focus. */
  focus: number;
  /** Progress of the last signal from the form, past 1 when it has gone. */
  signal: number;
  /** How far the lead plane has flown off after sending. */
  away: number;
  /** 1 when the flock is whole. */
  built: number;
}

function fleet(view: View, spot: Area, mood: Mood): Turn[] {
  const { width, height } = view;
  const reach = Math.min(width, height);
  const { flight, focus, away } = mood;
  const sway = Math.sin(flight * 0.7);
  const size = (spot.right - spot.left) * (stacked(view) ? 0.37 : 0.38);
  const lead = orient({
    x: (spot.left + spot.right) / 2 + away * width * 0.8,
    y: (spot.top + spot.bottom) / 2 + 9 * Math.sin(flight * 1.1) - away * height * 0.6,
    size,
    yaw: 0.34 + 0.1 * sway - 0.2 * focus,
    pitch: -0.82 + 0.1 * Math.cos(flight * 0.5) + 0.14 * focus,
    roll: -0.34 + 0.05 * sway,
  });
  const rest = Array.from({ length: followers }, (_, k) => {
    const seed = (k * 0.618 + 0.2) % 1;
    const t = (seed + flight * (0.012 + 0.01 * ((k * 0.37) % 1))) % 1;
    const lane = ((k * 0.755) % 1) - 0.5;
    return orient({
      x: width * lerp(-0.12, 1.12, t),
      y: height * (0.8 - 0.62 * t + lane * 0.9) + 8 * Math.sin(flight + k),
      size: reach * lerp(0.03, 0.095, (k * 0.43) % 1),
      yaw: 0.3 + 0.3 * Math.sin(flight * 0.6 + k * 2),
      pitch: -0.8 + 0.35 * Math.sin(flight * 0.8 + k),
      roll: -0.42 + 0.14 * Math.cos(flight * 0.5 + k),
    });
  });
  return [lead, ...rest];
}

// Slipstreams cross the whole screen and carry a signal from the form back to the lead plane.
function slipstream({ width, height }: View, mood: Mood) {
  const { flight, energy, signal } = mood;
  return (dot: Star, { part, u, y }: Grain) => {
    const lane = -1 - part;
    const speed = 0.018 + 0.011 * (lane % 4);
    const t = (u + flight * speed) % 1;
    const level = lane / (streams - 1) - 0.5;
    const wave = Math.sin(t * 7 + lane * 0.8 + flight * 0.35) * 0.035;
    dot.x = width * lerp(-0.06, 1.06, t);
    dot.y =
      height *
      (0.9 - 0.62 * t ** 1.35 + level * (0.16 + 0.62 * t) + wave + y * (0.008 + 0.022 * t));
    const near = Math.max(0, 1 - Math.abs(1 - signal - t) * 8);
    dot.light *= 1 + 0.9 * energy + 3.2 * near;
    if (near > 0.3) dot.accent = 1;
  };
}

export function flock(count: number): (view: View, spot: Area, mood: Mood) => Path {
  const read = solid(count, 211, place);
  return (view, spot, mood) => {
    const planes = fleet(view, spot, mood);
    const drift = slipstream(view, mood);
    const path: Path = (dot, i) => {
      const grain = read(i);
      dot.light = grain.light;
      dot.accent = grain.accent;
      if (grain.part < 0) drift(dot, grain);
      else at(planes, grain.part)(dot, grain.x, grain.y, grain.z);
    };
    return assemble(path, view, mood.built);
  };
}
