import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import { random } from '../random';
import { lerp, type Path } from './project';
import type { View } from './star';

// Star seeds fall on a lattice that shows once the grains spread out, so loose grains rest on
// random points of a disc instead.
const places = new Float32Array(2 * 65536);
const next = random(67);
for (let i = 0; i < places.length; i += 2) {
  const angle = 2 * Math.PI * next();
  const radius = 0.62 * Math.sqrt(next());
  places[i] = radius * Math.cos(angle);
  places[i + 1] = radius * Math.sin(angle);
}
// Neighbours drift at different speeds. Sharing four turns saves two sines per grain.
const speeds = [0.03, 0.045, 0.06, 0.075];

/**
 * Puts a picture together out of loose grains, from left to right. At 1 it is whole. At 0 nothing
 * of it is left, not even its light, so one picture can hand its grains to another unseen.
 */
export function rebuild(form: Path, view: View, built: number): Path {
  if (built >= 1) return form;
  const { width, height, time } = view;
  const cos = speeds.map((speed) => Math.cos(time * speed));
  const sin = speeds.map((speed) => Math.sin(time * speed));
  return (dot, i) => {
    form(dot, i);
    const order = 0.9 * dot.grain + 0.7 * clamp(dot.x / width, 0, 1);
    const t = clamp(built * 2.6 - order, 0, 1);
    if (t === 1) return;
    const away = 1 - t * t * (3 - 2 * t);
    const slot = (i >> 1) % places.length;
    const x = places[slot] ?? 0;
    const y = places[slot + 1] ?? 0;
    const c = at(cos, (i >> 2) & 3);
    const s = at(sin, (i >> 2) & 3);
    const dx = width * (0.5 + x * c - y * s) - dot.x;
    const dy = height * (0.5 + x * s + y * c) - dot.y;
    // Swing each grain along an arc, so the cloud swirls into the picture.
    const arc = 1.1 * away * (1 - away);
    dot.x += dx * away - dy * arc;
    dot.y += dy * away + dx * arc;
    const glint = dot.depth * dot.depth;
    dot.light = lerp(dot.light, 0.14 + 0.5 * glint * glint, away);
    dot.accent = lerp(dot.accent, dot.spread > 0.8 ? 1 : 0, away);
  };
}

// Loose grains stream in from beyond the frame, and out past its edges again.
export function sweep(loose: Path, view: View, away: number): Path {
  if (!away) return loose;
  const spread = 1 + 7 * away * away;
  const light = 1 - away ** 3;
  return (dot, i) => {
    loose(dot, i);
    dot.x = view.width * 0.5 + (dot.x - view.width * 0.5) * spread;
    dot.y = view.height * 0.5 + (dot.y - view.height * 0.5) * spread;
    dot.light *= light;
  };
}
