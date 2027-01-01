import { smoothStep } from '@shared/math/smooth-step';
import type { Shot } from '../types';
import { galaxy } from './galaxy';
import { enter, journey, leave } from './journey';
import { observatory } from './observatory';
import { dial, floor, landed } from './observatory/scene';
import { planet } from './planet';
import { morph, type Path } from './project';
import type { View } from './star';
import { reflection, reveal } from './tunnel';
import { tide } from './wave';

function fade(place: Path, light: number): Path {
  if (light === 1) return place;
  return (dot, i) => {
    place(dot, i);
    dot.light *= light;
  };
}

function foreground(view: View, shot: Shot, p: number): Path | undefined {
  if (p < 0.42) return reflection(shot.from, view, p);
  if (p > enter && p < leave) return journey(view, shot);
  return p > 7.2 ? tide(shot.to, view, shot.mix) : undefined;
}

// Feather the galaxy behind the type and keep its outer arms visible around each print.
function exposure(disk: Path, view: View, shot: Shot, p: number): Path {
  if (p < 0.4) return reveal(shot.from, view, p, disk);
  if (p > 5.55) return fade(disk, smoothStep((5.98 - p) / 0.43));
  const distance = Math.abs(p - Math.max(1, Math.min(5, Math.round(p))));
  const copy = smoothStep((0.48 - distance) / 0.15) * smoothStep((p - 0.65) / 0.15);
  if (!copy) return disk;
  const focus = smoothStep((0.36 - distance) / 0.23);
  const mobile = view.width <= 800;
  const scale = 5 / (mobile ? view.height : view.width);
  const shade = 0.97 * copy;
  const contrast = shade - 0.4 * focus;
  return (dot, i) => {
    disk(dot, i);
    const art = smoothStep(mobile ? 3.4 - dot.y * scale : dot.x * scale - 1.6);
    dot.light *= 1 - shade + contrast * art;
  };
}

type Field = (view: View, p: number) => Path;

function field(count: number, build: (n: number) => Field): Field {
  let project: Field | undefined;
  return (view, p) => (project ??= build(count))(view, p);
}

function land(count: number): (view: View, p: number) => Path {
  const globe = field(count, planet);
  const grove = field(count, observatory);
  const [rock, haze] = [count * 4 * floor, count * 4 * dial];
  return (view, p) => {
    if (p < 5.98) return fade(globe(view, p), smoothStep((p - 5.32) / 0.25));
    // The first call builds the grove: here the stones rest, so it cannot stall the descent.
    const after = grove(view, p);
    if (p >= landed) return fade(after, smoothStep((7.7 - p) / 0.35));
    const before = globe(view, p);
    // The rock stays in place and turns to flagstones. Sunken stones and spent haze change
    // places with the trees and the dial while both are dark, so nothing flies across.
    const surface = morph(before, after, smoothStep((p - 6.3) / 0.22));
    const buried = p < 6.5 ? before : after;
    const spent = p < 6.4 ? before : after;
    return (dot, i) => {
      (i < rock ? buried : i < haze ? surface : spent)(dot, i);
    };
  };
}

interface Layers {
  sky: Path | undefined;
  land: Path | undefined;
  subject: Path | undefined;
}

export function paths(count: number): (view: View, shot: Shot) => Layers {
  const disk = field(count, galaxy);
  const ground = land(count);
  return (view, shot) => {
    const p = shot.leg + shot.mix;
    const sky = p > 0.08 && p < 5.98 ? exposure(disk(view, p), view, shot, p) : undefined;
    const surface = p > 5.32 && p < 7.7 ? ground(view, p) : undefined;
    return { sky, land: surface, subject: foreground(view, shot, p) };
  };
}
