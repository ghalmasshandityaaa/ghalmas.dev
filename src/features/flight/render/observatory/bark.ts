import { at } from '@shared/lib/at';
import { noise } from '../planet/texture';
import { flare, type Bone, type Grove, type Trunk } from './grove';
import { sprouting, type Sample, type Stage } from './stage';

function pick(bones: Bone[], share: number): Bone {
  const goal = share * at(bones, bones.length - 1).until;
  let low = 0;
  let high = bones.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (at(bones, middle).until < goal) low = middle + 1;
    else high = middle;
  }
  return at(bones, low);
}

// Ridges follow the limb and twist around it. Most grains collect on their crests.
function ridges(age: number, seed: number): (across: number) => number {
  const sway = noise(age * 9, seed) + 0.5 * noise(age * 23, seed + 7);
  const lane = 0.6 * sway + seed;
  return (across) => Math.max(0, 1 - 3.4 * Math.abs(noise(across + lane, age * 11)));
}

function settle(next: () => number, scale: number, ridge: (across: number) => number) {
  let turn = 0;
  let crest = 0;
  for (let attempt = 0; attempt < 9 && crest <= next(); attempt++) {
    turn = (next() - 0.5) * Math.PI;
    crest = ridge(turn * scale);
  }
  return [turn, crest] as const;
}

// Whether a point `height` up a tree, and `across` from its foot, lands on the screen.
function framed(trunk: Trunk, stage: Stage, across: number, height: number): boolean {
  const x = (stage.zoom * (trunk.x + across * trunk.size * stage.stretch)) / trunk.distance;
  const y = stage.horizon + (stage.floor - height * trunk.size) / trunk.distance;
  return Math.abs(x) < 0.53 && y > -0.03;
}

// Place one grain on the visible half of a limb, unless that part is out of the frame.
function grain(point: Sample, bone: Bone, stage: Stage): boolean {
  const { next } = point;
  const { trunk, limb, order } = bone;
  const along = next() * (limb.length - 1);
  const i = Math.floor(along);
  const [a, b] = [at(limb, i), at(limb, i + 1)];
  const mix = (from: number, to: number) => from + (to - from) * (along - i);
  const [age, height, center] = [mix(a.age, b.age), mix(a.y, b.y), mix(a.x, b.x)];
  if (!framed(trunk, stage, center, height)) return false;
  const outlined = next() < (order === 2 ? 0.45 : 0.24);
  const [turn, crest] = outlined
    ? [(next() < 0.5 ? -1 : 1) * Math.PI * (0.5 - 0.06 * next()), 0.8]
    : settle(next, stage.ridges, ridges(age, trunk.distance * 40));
  const radius = mix(a.r, b.r) * (order === 0 ? flare(height) : 1) * (1 + 0.1 * crest);
  const across = Math.sin(turn);
  const offset = (radius * across) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
  const scale = trunk.size * stage.stretch;
  point.x = trunk.x + (center + offset * (b.y - a.y)) * scale;
  point.y = Math.max(0, height - offset * (b.x - a.x)) * trunk.size;
  point.z = 1 - trunk.distance + (mix(a.z, b.z) + radius * Math.cos(turn)) * scale;
  // The last twigs open just before the hold.
  point.birth = Math.min(6.95, sprouting + (order === 1 ? 0.3 * age : 0.03 + 0.22 * age));
  shade(point, bone, across, crest);
  return true;
}

// The dial lights the inner side of every trunk. A thin rim keeps the outer edge readable.
function shade(point: Sample, { trunk, order }: Bone, across: number, crest: number): void {
  const inner = Math.max(0, -Math.sign(trunk.x) * across);
  const bark = (0.42 + 0.6 * inner + 0.55 * across ** 8) * (0.15 + 1.4 * crest);
  const bright = order === 2 ? 0.62 + 0.3 * inner : bark;
  point.light = (bright * (0.7 + 0.6 * point.next())) / (0.72 + 0.28 * trunk.distance);
  point.accent = 0.42 * inner * Math.exp((-4 * point.y) / trunk.size);
}

/** Redraw grains that fall outside the frame, on the dial or behind a nearer trunk. */
export function bark(point: Sample, { stage, bones, hidden }: Grove): void {
  for (let attempt = 0; attempt < 16; attempt++) {
    const bone = pick(bones, point.next());
    if (!grain(point, bone, stage)) continue;
    // Roots stop at the rim of the dial.
    if (Math.hypot(point.x, point.z) < stage.radius * 1.05) continue;
    const distance = 1 - point.z;
    const x = 0.5 + (stage.zoom * point.x) / distance;
    const y = stage.horizon + (stage.floor - point.y) / distance;
    if (!hidden(x, y, bone.trunk.distance)) return;
  }
  point.light = 0;
}
