import { clamp } from '@shared/math/clamp';
import { smoothStep } from '@shared/math/smooth-step';
import type { Cloud, Shot } from '../types';
import { pulse, signal, type Path } from './project';
import { rebuild, sweep } from './rebuild';
import { camera } from './sites/camera';
import type { View } from './star';
import { trace } from './traces';

function packets(stage: number, time: number, travel: number): Path {
  const shape = trace(stage, time);
  const head = time * 0.16 + travel * 1.2;
  const spread = 1 + 26 * travel * travel;
  return (dot, i) => {
    const lead = signal(i);
    const lane = lead ? 0 : Math.round(dot.spread * 4);
    const glow = pulse(dot.depth, head + lane * 0.034);
    const width = (lead ? 0.65 : 1.5) * spread + 4 * glow;
    shape(dot, dot.depth, lane);
    dot.x += dot.spread * width;
    dot.y += (dot.grain * 2 - 1) * width;
    dot.accent = lead ? 1 : 0.3 + glow * 0.7;
    dot.light = lead ? 0.44 + glow * 1.9 : 0.12 + glow * 0.7;
  };
}

export function work(stage: number, { box, points }: Cloud, view: View, travel: number): Path {
  const project = camera(stage, box, view, travel);
  const stream = packets(stage, view.time, travel);
  return (dot, i) => {
    if (i % 32 === 4) {
      stream(dot, i);
    } else {
      dot.x = (points[i] ?? 0) * 760;
      dot.y = (points[i + 1] ?? 0) * 560;
      dot.light = points[i + 2] ?? 0;
      dot.accent = points[i + 3] ?? 0;
    }
    project(dot);
  };
}

// Keep the reading column clear of loose grains and the enlarged surface while the copy shows.
function shield(path: Path, { box }: Cloud, view: View, cover: number): Path {
  if (!cover) return path;
  const stacked = view.width <= 800;
  const floor = box.y + box.height + Math.max(0, view.height - 700) * 0.4;
  return (dot, i) => {
    path(dot, i);
    const room = stacked ? (floor - dot.y) / 60 : (dot.x / view.width - 0.31) / 0.1;
    dot.light *= 1 - cover * 0.96 * (1 - smoothStep(room));
  };
}

// The first print gathers after the galaxy has had the frame, and the last one blows away.
export const enter = 0.58;
export const leave = 5.58;
// Here every grain is loose, and the cloud of one print becomes the cloud of the next.
export const swap = 0.25;

function scatter(view: View, { leg, mix, from }: Shot, end: number): Path {
  return rebuild(work(leg, from, view, mix), view, clamp((end - mix) / (end - 0.07), 0, 1));
}

function gather(view: View, { leg, mix, to }: Shot, built: number): Path {
  return rebuild(work(leg + 1, to, view, mix - 1), view, built);
}

function handoff(view: View, shot: Shot): Path {
  const { leg, mix } = shot;
  const rest = 1 - mix;
  if (!leg)
    return sweep(gather(view, shot, 1 - rest / 0.56), view, clamp((0.7 - mix) / 0.12, 0, 1));
  if (leg === 5) return sweep(scatter(view, shot, 0.4), view, clamp((mix - 0.34) / 0.24, 0, 1));
  if (mix < swap) return scatter(view, shot, swap);
  // The outline shows by the halfway point, and the last grains land as the reader arrives.
  return gather(view, shot, 1 - (rest / (1 - swap)) ** 1.9);
}

export function journey(view: View, shot: Shot): Path {
  const { leg, mix, from, to } = shot;
  const path = handoff(view, shot);
  // The last copy scrolls away with the page instead of fading before the halfway point.
  if (leg === 5) return shield(path, from, view, smoothStep(mix / 0.21));
  const distance = Math.min(mix, 1 - mix);
  const cover = smoothStep(distance / 0.21) * (1 - smoothStep((distance - 0.31) / 0.14));
  return shield(path, mix < 0.5 ? from : to, view, cover);
}
