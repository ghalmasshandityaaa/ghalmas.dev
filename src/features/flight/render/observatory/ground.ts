import { grain, noise, scatter } from '../planet/texture';
import type { Grove } from './grove';
import { ignition, type Sample } from './stage';

// Distance to the nearest joint between two flagstones, and the tone of the nearer stone.
function slab(x: number, z: number): [number, number] {
  let first = 9;
  let second = 9;
  let nearest = 0;
  for (let k = 0; k < 9; k++) {
    const i = Math.floor(x) + (k % 3) - 1;
    const j = Math.floor(z) + Math.floor(k / 3) - 1;
    const dx = i + 0.5 + 0.42 * grain(i, j) - x;
    const dz = j + 0.5 + 0.42 * grain(i + 57, j + 31) - z;
    const distance = dx * dx + dz * dz;
    if (distance < first) {
      second = first;
      first = distance;
      nearest = grain(i + 19, j + 83);
    } else if (distance < second) second = distance;
  }
  return [Math.sqrt(second) - Math.sqrt(first), nearest];
}

function paving(point: Sample, distance: number): number {
  const { x, z, next } = point;
  const warp = 0.3 * noise(x * 5, z * 5);
  const [joint, tone] = slab(x * 5.2 + warp, z * 5.2 + warp);
  const speck = 0.3 + 0.16 * tone + 0.4 * next();
  const crack = joint < 0.11 ? 0 : joint < 0.2 ? 0.9 : speck;
  // Joints finer than a pixel dissolve into an even tone.
  const blur = Math.min(1, Math.max(0, distance * 0.5 - 0.6));
  return crack + (0.2 * next() - crack) * blur;
}

/** The floor keeps the screen positions of the planet's rock, so landing only redraws its light. */
export function ground(point: Sample, index: number, { stage, hidden }: Grove): void {
  const [u, v] = scatter(index);
  const x = 1.15 * u;
  const y = 0.012 + 0.72 * v * v;
  const distance = stage.floor / y;
  point.x = (x * distance) / stage.zoom;
  point.z = 1 - distance;
  // Far paving sinks into the dark between the trees.
  point.light = paving(point, distance) * Math.min(1, 0.3 + 6 * y);
  point.accent = 0.06;
  const reach = Math.hypot(point.x, point.z) / stage.radius;
  if (reach < 1.03) point.birth = -(ignition + 0.11 * reach);
  else point.birth = -hidden(0.5 + x, stage.horizon + y, distance);
}
