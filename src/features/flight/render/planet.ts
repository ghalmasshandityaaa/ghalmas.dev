import { at } from '@shared/lib/at';
import { smoothStep } from '@shared/math/smooth-step';
import { random } from '../random';
import { dial, floor } from './observatory/scene';
import { debris } from './planet/debris';
import { landing } from './planet/landing';
import { stone } from './planet/stone';
import { terrain } from './planet/terrain';
import { lerp, type Path } from './project';
import type { View } from './star';

const centers = [0.565, 0.48, 0.42, 0.42, 0.48, 0.565];
const heights = [0.285, 0.3, 0.325, 0.34, 0.305, 0.275];

function stones(points: Float32Array, view: View, p: number): Path[] {
  const { width, height, time } = view;
  const { portrait, zoom, crest, arc } = landing(view, p);
  const columns = portrait ? 3 : 6;
  const lift = smoothStep((p - 5.47) / 0.47);
  return centers.map<Path>((y, id) => {
    const x = ((id % columns) + 0.5) / columns - 0.5;
    const level = portrait ? (id < 3 ? 0.355 : 0.594) : y;
    // In two rows the lower stones go first, clearing the way for the upper ones.
    const sink = smoothStep((p - (portrait && id < 3 ? 6.2 : 6.165)) / 0.29);
    const phase = time * 0.89 + id * 1.73;
    const tilt = 0.035 * Math.cos(phase) + 0.05 * sink * (id % 2 ? 1 : -1);
    const ground = crest + arc * x * x;
    const slope = (Math.min(1, sink * 4) * 2 * arc * x) / zoom;
    const w = width * zoom * (portrait ? 0.27 : 0.132);
    const h = zoom * (portrait ? 0.185 : at(heights, id));
    const rest = lerp(ground + 0.16, level + 0.006 * Math.sin(phase), lift);
    const cx = (0.5 + x * zoom) * width;
    const cy = lerp(rest, ground + 0.72 * h, sink) * height;
    const dust = debris(w, h * height, sink);
    return (dot, i) => {
      const u = points[i] ?? 0;
      const v = points[i + 1] ?? 0;
      const surface =
        ground + (slope * (dot.x = cx + w * (u + tilt * v))) / width - (slope * cx) / width;
      dot.y = cy + h * height * (v - tilt * u);
      dot.accent = points[i + 3] ?? 0;
      dot.light = points[i + 2] ?? 0;
      const above = surface - dot.y / height;
      if (sink && above < 0) dust(dot, u, surface * height);
      else dot.light *= smoothStep(above * (26 + 140 * sink));
    };
  });
}

export function planet(count: number): (view: View, p: number) => Path {
  const points = new Float32Array(count * 4);
  const end = points.length * floor;
  const next = random(541);
  for (let i = 0; i < points.length; i += 4) {
    if (i < end) stone(points, i, next);
    else terrain(points, i, next);
  }
  return (view, p) => {
    const { portrait, crest, arc, zoom } = landing(view, p);
    const columns = portrait ? 3 : 6;
    const blocks = stones(points, view, p);
    const drift = Math.sin(view.time * 0.18) * 0.023 * smoothStep((6.5 - p) / 0.3);
    const lift = smoothStep((p - 5.47) / 0.47) * smoothStep((6.45 - p) / 0.25);
    const glow = smoothStep((6.4 - p) / 0.16);
    return (dot, i) => {
      if (i < end) {
        at(blocks, (i / 4) % 6)(dot, i);
        return;
      }
      const depth = points[i + 1] ?? 0;
      const x = (points[i] ?? 0) + drift * (0.29 + depth);
      const lane = (x + 0.5) * columns;
      const dx = lane - Math.floor(lane) - 0.5 - 0.23 * x;
      const dy = depth - 0.077;
      const shadow = smoothStep(8 * dx * dx + 330 * dy * dy - 0.16);
      dot.x = view.width * (0.5 + zoom * x);
      dot.y = view.height * (crest + arc * x * x + zoom * depth);
      dot.light = (points[i + 2] ?? 0) * lerp(1, 0.1 + 0.9 * shadow, lift);
      if (i >= points.length * dial) dot.light *= glow;
      dot.accent = points[i + 3] ?? 0;
    };
  };
}
