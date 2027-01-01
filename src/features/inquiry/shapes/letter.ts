import { lerp, type Path } from '@features/flight/render/project';
import type { View } from '@features/flight/render/star';
import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import { stacked } from './layout';
import { orient, solid, type Grain, type Turn } from './solid';
import { envelope, loose, place, sheets, writing } from './stationery';

// Loose pages tumble up the whole screen behind the envelope.
function storm({ width, height, time }: View, top: number): Turn[] {
  return Array.from({ length: sheets }, (_, k) => {
    const depth = (k * 0.43 + 0.1) % 1;
    const t = (((k * 0.618) % 1) + time * (0.012 + 0.016 * depth)) % 1;
    return orient({
      x: width * ((k * 0.755 + 0.03) % 1) + 24 * Math.sin(time * 0.4 + k),
      y: top + height * lerp(1.14, -0.14, t),
      size: Math.min(width, height) * lerp(0.022, 0.085, depth * depth),
      yaw: time * (0.25 + 0.2 * depth) + k * 2,
      pitch: 0.5 * Math.sin(time * 0.5 + k),
      roll: 0.5 * Math.sin(k * 3) + 0.25 * Math.sin(time * 0.3 + k),
    });
  });
}

function hold(view: View, top: number): Turn {
  const { width, height, time } = view;
  const phone = stacked(view);
  return orient({
    x: width * (phone ? 0.5 : 0.29),
    y: top + height * (phone ? 0.36 : 0.6),
    size: Math.min(width * (phone ? 0.36 : 0.235), height * (phone ? 0.2 : 0.37)),
    yaw: 0.3 * Math.sin(time * 0.32) - 0.12,
    pitch: -0.12 + 0.07 * Math.sin(time * 0.45),
    roll: -0.06 + 0.02 * Math.sin(time * 0.5),
  });
}

// Slides the page up out of the pocket and dims whatever is covered.
function slide(grain: Grain, rise: number): void {
  if (grain.part === envelope) {
    const behind = grain.y < -0.6 && grain.y > -0.74 - rise && Math.abs(grain.x) < 0.8;
    if (behind) grain.light *= 0.12;
    return;
  }
  grain.x *= 0.8;
  grain.y = grain.y * 0.74 - rise;
  if (grain.y > -0.66 + 0.72 * (1 - Math.abs(grain.x))) grain.light *= 0.07;
}

// Ink appears in reading order, green where it is still wet.
function ink(grain: Grain, pen: number): void {
  const age = pen - grain.u;
  if (age < 0) grain.light *= 0.1;
  else grain.accent = Math.max(grain.accent, clamp(1 - age * 9, 0, 1));
}

export function letter(count: number): (view: View, top: number) => Path {
  const read = solid(count, 419, place);
  return (view, top) => {
    const main = hold(view, top);
    const pages = storm(view, top);
    const rise = 0.52 + 0.12 * Math.sin(view.time * 0.6);
    const pen = (view.time * 0.11) % 1.35;
    return (dot, i) => {
      const grain = read(i);
      if (grain.part >= loose) at(pages, grain.part - loose)(dot, grain.x * 0.74, grain.y, 0);
      else {
        slide(grain, rise);
        if (grain.part === writing) ink(grain, pen);
        main(dot, grain.x, grain.y, grain.z);
      }
      dot.light = grain.light;
      dot.accent = grain.accent;
    };
  };
}
