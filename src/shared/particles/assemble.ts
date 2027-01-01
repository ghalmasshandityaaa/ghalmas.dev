import { random } from '@features/flight/random';
import { lerp, type Path } from '@features/flight/render/project';
import type { View } from '@features/flight/render/star';
import { clamp } from '@shared/math/clamp';

// Star seeds fall on a lattice that shows once the grains spread out, so loose grains rest on
// random points of the screen instead.
const places = new Float32Array(2 * 65536);
const next = random(41);
for (let i = 0; i < places.length; i++) places[i] = next();

/**
 * Builds a shape out of loose grains. At 0 every grain drifts somewhere on screen, whatever the
 * shape was, so one picture can hand its grains to another. At 1 the shape is whole.
 */
export function assemble(form: Path, view: View, built: number): Path {
  if (built >= 1) return form;
  const { width, height, time } = view;
  return (dot, i) => {
    form(dot, i);
    const t = clamp(built * 1.7 - dot.grain * 0.7, 0, 1);
    if (t === 1) return;
    const away = 1 - t * t * (3 - 2 * t);
    const slot = (i >> 1) % places.length;
    const drift = dot.phase + time * 0.22;
    const dx = width * (places[slot] ?? 0) + 18 * Math.sin(drift) - dot.x;
    const dy = height * (places[slot + 1] ?? 0) + 14 * Math.cos(drift) - dot.y;
    // Swing each grain along an arc, so the cloud swirls into the picture.
    const arc = 0.9 * away * (1 - away);
    dot.x += dx * away - dy * arc;
    dot.y += dy * away + dx * arc;
    const glint = dot.depth * dot.depth;
    dot.light = lerp(dot.light, 0.12 + 0.45 * glint * glint, away);
    dot.accent = lerp(dot.accent, dot.spread > 0.8 ? 1 : 0, away);
  };
}
