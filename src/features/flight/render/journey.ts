import { at } from '@shared/lib/at';
import { smoothStep } from '@shared/math/smooth-step';
import type { Cloud, Shot } from '../types';
import { anchor, lerp, morph, pulse, signal, type Path } from './project';
import type { Star, View } from './star';
import { trace } from './traces';

// Focus the camera on the active feature, not necessarily the center of the print.
const focus = [
  [380, 207, 1.15],
  [380, 280, 1.4],
  [390, 188, 1.22],
  [381, 316, 3],
  [307, 122, 1.7],
] as const;

function illuminate(dot: Star, lead: boolean, head: number, size: number): void {
  const glow = pulse(dot.depth, head);
  const spark = glow ** 5;
  const width = lead ? 0.55 + glow * 3 + spark * 5 : 0.35 + dot.grain * 0.9;
  dot.x += width * dot.spread * size;
  dot.y += width * (dot.grain * 2 - 1) * size;
  dot.accent = lead ? 1 : 0.12 + 0.88 * glow;
  dot.light = lead ? 0.38 + 2.6 * glow : (0.13 + glow * 0.56) * size;
}

export function conductor(stage: number, cloud: Cloud, view: View, travel: number): Path {
  const { box } = cloud;
  const { width, height, time } = view;
  const [x, y, zoom] = at(focus, stage - 1);
  const close = smoothStep(Math.abs(travel) / 0.43);
  const size = Math.min(width / 760, height / 685);
  const scale = lerp(box.width / 760, size * zoom, close);
  const cx = lerp(box.x, width / 2 - x * scale, close);
  const cy = lerp(box.y, height / 2 - y * scale, close);
  const shape = trace(stage, time);
  const head = 5 / 12 + time / 30 + travel;
  return (dot, i) => {
    const row = signal(i) ? 0 : Math.round(dot.spread * 11);
    shape(dot, dot.depth, row * (stage === 4 ? 2.3 : 6));
    dot.x = cx + dot.x * scale;
    dot.y = cy + dot.y * scale;
    illuminate(dot, row === 0, head, size);
    if (row === 0) dot.light *= 1 + 1.8 * close;
  };
}

export function work(stage: number, cloud: Cloud, view: View, travel: number): Path {
  const print = anchor(cloud);
  const wire = conductor(stage, cloud, view, travel);
  const distance = Math.abs(travel);
  if (distance >= 0.35) return wire;
  if (distance <= 0.035) {
    return (dot, i) => {
      (signal(i) ? wire : print)(dot, i);
    };
  }
  const sign = Math.sign(travel);
  // Peel each print from one edge. Only the narrow travelling front is in transit.
  return morph(print, wire, (_, i) => {
    if (signal(i)) return 1;
    const x = (cloud.points[i] ?? 0) - 0.5;
    return smoothStep((distance - 0.14 - sign * x * 0.21) / 0.105);
  });
}

export function journey(view: View, { leg, mix, from, to }: Shot): Path {
  if (mix <= 0.35) return work(leg, from, view, mix);
  if (mix >= 0.65) return work(leg + 1, to, view, mix - 1);
  const outgoing = conductor(leg, from, view, mix);
  const incoming = conductor(leg + 1, to, view, mix - 1);
  return morph(outgoing, incoming, smoothStep((mix - 0.35) / 0.3));
}
