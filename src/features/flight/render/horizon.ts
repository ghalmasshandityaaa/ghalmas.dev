import { at } from '@shared/lib/at';
import { smoothStep } from '@shared/math/smooth-step';
import type { Cloud, Shot } from '../types';
import { cities, earth } from './earth';
import { work } from './journey';
import { stations } from './ports';
import { anchor, lerp, morph, signal, type Path } from './project';
import type { View } from './star';

function sky(world: Path, title: Cloud, travel: number): Path {
  if (travel <= -0.39) return world;
  const type = anchor(title);
  return morph(world, type, (_, i) => {
    if (signal(i) || i % 20 < 8) return 0;
    const x = title.points[i] ?? 0;
    return smoothStep((travel + 0.39 - x * 0.2) / 0.16);
  });
}

export function horizon(view: View, { from, to, mix }: Shot): Path {
  if (mix <= 0.35) return work(5, from, view, mix);
  const crest = lerp(0.74, 0.51, smoothStep((1 - mix) / 0.39));
  const world = sky(earth(view, crest, mix - 1), to, mix - 1);
  if (mix >= 0.61) return world;
  return morph(work(5, from, view, mix), world, smoothStep((mix - 0.35) / 0.26));
}

// Match each geographic endpoint to the corresponding group of glyph particles.
function service(points: Float32Array, i: number, portrait: boolean): number {
  const x = points[i] ?? 0;
  const y = points[i + 1] ?? 0;
  const axis = portrait ? y : x;
  if (axis > 0.28 && axis < 0.65) return 2;
  const branch = portrait ? x > 0.5 : y > 0.42;
  return (axis < 0.28 ? 0 : 3) + Number(branch);
}

export function unfold(view: View, { from, to, mix }: Shot): Path {
  const diagram = anchor(to);
  if (mix >= 0.84) return diagram;
  const { box } = to;
  const nodes = cities(view, 0.74);
  const portrait = box.height > box.width;
  const centers = stations(box, 0);
  // Bind both ends of each arc to the moving SVG before its labels enter the frame.
  const spread = smoothStep(mix / 0.36);
  nodes.forEach((node, group) => {
    const origin = at(centers, group);
    node.x = lerp(node.x, box.x + origin.x * box.width, spread);
    node.y = lerp(node.y, box.y + origin.y * box.height, spread);
  });
  const gather: Path = (dot, i) => {
    const group = service(to.points, i, portrait);
    const city = at(nodes, group);
    const origin = at(centers, group);
    diagram(dot, i);
    dot.x = city.x + (dot.x - box.x - origin.x * box.width) * 0.7;
    dot.y = city.y + (dot.y - box.y - origin.y * box.height) * 0.7;
    dot.accent = 1;
  };
  if (mix < 0.5) {
    const crest = lerp(0.74, box.y / view.height, spread);
    const globe = sky(earth(view, crest, mix, nodes), from, mix);
    return morph(globe, gather, (dot) => smoothStep((mix - 0.1 - dot.grain * 0.23) / 0.17));
  }
  return morph(gather, diagram, smoothStep((mix - 0.5) / 0.34));
}
