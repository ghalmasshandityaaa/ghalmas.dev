import { smoothStep } from '@shared/math/smooth-step';
import type { Cloud } from '../types';
import { anchor, lerp, pulse, signal, type Path } from './project';
import { rebuild } from './rebuild';
import type { Star, View } from './star';

// Both exposures use the center and magnification of the viewer-left lens.
function glass(from: Cloud, { width, height }: View, p: number) {
  const lens = from.lens;
  if (!lens) throw new Error('Unmeasured portrait');
  const push = smoothStep((p - 0.025) / 0.375);
  const y = lens.y + from.box.y;
  const cx = lerp(lens.x, width * 0.5, push);
  const cy = lerp(y, height * 0.48, push);
  const reach = Math.max(width, height) * 0.68;
  const scale = lerp(lens.width / reach, 1, push * push * push);
  const radius = scale * reach;
  return { x: lens.x, y, cx, cy, radius, zoom: radius / lens.width, scale };
}

export function reveal(from: Cloud, view: View, p: number, disk: Path): Path {
  const { cx, cy, scale } = glass(from, view, p);
  const gain = scale * smoothStep((p - 0.08) / 0.32);
  return (dot, i) => {
    disk(dot, i);
    dot.x = cx + (dot.x - view.width * 0.5) * scale;
    dot.y = cy + (dot.y - view.height * 0.48) * scale;
    dot.light *= gain;
  };
}

// Flatten the brow of the round lens and catch light along the upper edge.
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

export function reflection(from: Cloud, view: View, p: number): Path {
  const { x, y, cx, cy, radius, zoom } = glass(from, view, p);
  // The portrait loosens before the lens enlarges it, so its grains stream past the camera.
  const print = rebuild(anchor(from), view, 1 - smoothStep((p - 0.01) / 0.25));
  const polish = smoothStep((p - 0.035) / 0.13);
  const fade = 1 - smoothStep((p - 0.2) / 0.22);
  const span = radius * (1 + 0.1 * Math.sin(view.time * 2)) * fade;
  return (dot, i) => {
    if (signal(i)) {
      const u = dot.depth - 0.5;
      dot.x = span * u;
      dot.y = span * u * (0.3 * u - 0.2) + dot.spread * (0.55 + polish * 2);
      dot.light = (0.03 + 0.23 * pulse(dot.depth, view.time * 0.35)) * zoom;
      dot.accent = 1;
    } else {
      print(dot, i);
      dot.x = (dot.x - x) * zoom;
      dot.y = (dot.y - y) * zoom;
      dot.light *= 1 + 1.8 * polish;
      if (polish && i % 16 === 0) {
        const dx = Math.abs(cx + dot.x - view.width / 2) - view.width / 2;
        const dy = Math.abs(cy + dot.y - view.height / 2) - view.height / 2;
        const spill = Math.max(dx, dy);
        if (spill > 0) rim(dot, radius, polish * smoothStep(spill / radius));
      }
    }
    dot.x += cx;
    dot.y += cy;
    dot.light *= fade;
  };
}
