import { at } from '@shared/lib/at';
import { smoothStep } from '@shared/math/smooth-step';
import { lerp, pulse, signal, type Path } from './project';
import type { Star, View } from './star';

// The two callers, backend and two providers of the first service diagram.
const ports = [
  [0.09, 0.074],
  [0.27, 0.17],
  [0.49, 0.096],
  [0.71, 0.18],
  [0.9, 0.067],
] as const;

interface City {
  x: number;
  y: number;
}

export function cities({ width, height }: View, crest: number): City[] {
  return ports.map(([u, depth]) => ({
    x: width * u,
    y: height * (crest + 0.66 * (u - 0.5) ** 2 + depth),
  }));
}

function links(view: View, nodes: City[], travel: number): (dot: Star) => void {
  const arch = view.height * (1 - smoothStep(travel / 0.26));
  const hub = at(nodes, 2);
  const beat = view.time / 5 + travel;
  const size = Math.min(1, view.width / 700);
  return (dot) => {
    const index = Math.floor(dot.phase * (2 / Math.PI));
    const sending = index < 2;
    const port = at(nodes, index + Number(!sending));
    const node = dot.grain < 0.23;
    const u = node ? Math.round(dot.depth) : dot.depth;
    const t = sending ? u : 1 - u;
    const rise = index % 3 === 0 ? 0.215 : 0.113;
    const flash = pulse((u + Number(!sending)) * 0.5, beat);
    const radius = size * (node ? 7 * Math.sqrt(dot.grain / 0.23) : 0.85 + flash * 5);
    dot.x = lerp(port.x, hub.x, t) + radius * Math.cos(dot.spread * Math.PI);
    dot.y = lerp(port.y, hub.y, t) - arch * rise * 4 * t * (1 - t);
    dot.y += radius * Math.sin(dot.spread * Math.PI);
    dot.accent = 1;
    dot.light = node ? 1.3 : 0.62 + flash * 4;
  };
}

export function earth(
  view: View,
  crest: number,
  travel: number,
  nodes = cities(view, crest),
): Path {
  const connect = links(view, nodes, travel);
  const { width, height, time } = view;
  const turn = 0.015 * Math.sin(time * 0.25);
  const size = Math.min(1, width / 900);
  return (dot, i) => {
    if (signal(i)) {
      connect(dot);
      return;
    }
    const rim = dot.grain < 0.26;
    const meridian = dot.grain > 0.62;
    const v = (dot.spread + 1) / 2;
    const lat = meridian ? v : Math.round(v * 13) / 13;
    const depth = rim ? 0 : 0.47 * lat * lat;
    const longitude = Math.round((dot.depth - 0.5) * 34) / 34 + turn;
    const x = meridian ? longitude * (1 + depth * 1.84) : dot.depth - 0.5;
    const haze = rim ? 16 * (dot.grain / 0.26) ** 4 : 0.8;
    dot.x = (0.5 + x) * width + Math.cos(dot.phase) * haze;
    dot.y = (crest + 0.66 * x * x + depth) * height + Math.sin(dot.phase) * haze;
    dot.accent = rim ? 1 : 0.28 + 0.52 * dot.grain;
    dot.light = size * (rim ? 0.42 : 0.11 + 0.38 * lat) * (1 + 0.7 * Math.sin(dot.phase));
  };
}
