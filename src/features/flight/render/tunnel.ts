import { smoothStep } from '@shared/math/smooth-step';
import type { Cloud, Shot } from '../types';
import { work } from './journey';
import { anchor, lerp, morph, pulse, signal, type Path } from './project';
import type { Star, View } from './star';

// The glasses are about 2.5 highlights across, with a slightly flattened brow.
function rim(dot: Star, radius: number, light: number): void {
  const x = Math.cos(dot.phase);
  const y = Math.sin(dot.phase);
  const edge = 1 - 0.14 * dot.spread ** 4;
  dot.x = radius * (0.14 + 1.24 * x * (1 + 0.13 * y * y) * edge);
  dot.y = radius * (0.06 + y * (1 + 0.2 * x * x) * edge - 0.05 * x);
  const gleam = (0.5 - 0.4 * y - 0.3 * x) ** 4;
  dot.light = light * (0.12 + 0.54 * gleam);
  dot.accent = 0.22 + 0.78 * gleam;
}

function reflection(from: Cloud, { width, height, time }: View, mix: number): Path {
  const lens = from.lens;
  if (!lens) throw new Error('Unmeasured portrait');
  const print = anchor(from);
  const push = smoothStep(mix / 0.31);
  const zoom = 1 + push * (1.65 + 8 * push * push);
  const y = lens.y + from.box.y;
  const cx = lerp(lens.x, width * 0.5, push);
  const cy = lerp(y, height * 0.48, push);
  const radius = lens.width * zoom;
  const span = radius * (1 + 0.1 * Math.sin(time * 2));
  const polish = smoothStep((mix - 0.035) / 0.13);
  return (dot, i) => {
    if (signal(i)) {
      const u = dot.depth - 0.5;
      dot.x = span * u;
      dot.y = span * u * (0.3 * u - 0.2) + dot.spread * (0.55 + push * 2);
      dot.light = (0.03 + 0.23 * pulse(dot.depth, time * 0.35)) * zoom;
      dot.accent = 1;
    } else {
      print(dot, i);
      dot.x = (dot.x - lens.x) * zoom;
      dot.y = (dot.y - y) * zoom;
      dot.light *= 1 + 1.8 * push;
      // Refract only samples that have left the viewport, fading in from its edge.
      if (polish && i % 16 === 0) {
        const dx = Math.abs(cx + dot.x - width / 2) - width / 2;
        const dy = Math.abs(cy + dot.y - height / 2) - height / 2;
        const spill = Math.max(dx, dy);
        if (spill > 0) rim(dot, radius, polish * smoothStep(spill / radius));
      }
    }
    dot.x += cx;
    dot.y += cy;
  };
}

function rails({ width, height, time }: View, mix: number): Path {
  const rush = time * 0.52 + mix * 7;
  const track = smoothStep((mix - 0.22) / 0.34);
  return (dot, i) => {
    const lead = signal(i);
    const row = lead ? 0 : Math.round(dot.spread * 16);
    const u = dot.depth;
    const reach = 1 - u * (0.97 - 0.3 * track);
    const packet = pulse(u * 2.4 + row * 0.38, rush);
    const lane = row * 0.058 + (dot.grain - 0.5) * (lead ? 0.0016 : 0.0028);
    dot.x = width * (-0.08 + u * (0.94 + 0.23 * track));
    dot.y = height * (0.35 + (0.45 - 0.23 * track + lane) * reach);
    dot.accent = lead || row % 4 === 0 ? 1 : 0.08 + 0.92 * packet;
    dot.light = (lead ? 1.6 : 0.1 + 0.32 * reach) * (0.9 + 4 * packet);
  };
}

export function tunnel(view: View, { from, to, mix }: Shot): Path {
  if (mix >= 0.65) return work(1, to, view, mix - 1);
  if (mix <= 0.1) return reflection(from, view, mix);
  const lanes = rails(view, mix);
  if (mix >= 0.38) return morph(lanes, work(1, to, view, mix - 1), smoothStep((mix - 0.4) / 0.25));
  const portrait = reflection(from, view, mix);
  const glint = morph(portrait, lanes, smoothStep((mix - 0.1) / 0.22));
  const glass = morph(portrait, lanes, (dot) =>
    smoothStep((mix - 0.18 - 0.145 * dot.grain) / 0.055),
  );
  return (dot, i) => {
    (signal(i) ? glint : glass)(dot, i);
  };
}
