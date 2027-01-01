import { random } from '@features/flight/random';
import { lerp } from '@features/flight/render/project';
import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import type { Grain, Next } from './solid';

interface Node {
  x: number;
  y: number;
  z: number;
  radius: number;
}

interface Link {
  from: Node;
  to: Node;
  near: boolean;
}

function people(): Node[] {
  const next = random(97);
  const around = Array.from({ length: 84 }, (_, k) => {
    // Golden-angle spacing keeps people apart; three shells give the web depth.
    const y = 1 - (2 * (k + 0.5)) / 84;
    const ring = Math.sqrt(1 - y * y);
    const shell = at([0.52, 0.8, 1.08], k % 3) * (0.9 + 0.2 * next());
    const angle = k * 2.39996;
    return {
      x: 1.35 * shell * ring * Math.cos(angle),
      y: 0.86 * shell * y,
      z: shell * ring * Math.sin(angle),
      radius: 0.03 + 0.06 * next() ** 2,
    };
  });
  return [{ x: 0, y: 0, z: 0, radius: 0.17 }, ...around];
}

function connect(nodes: Node[]): Link[] {
  const hub = at(nodes, 0);
  return nodes.slice(1).flatMap((from, k) => {
    const gap = (to: Node) => Math.hypot(from.x - to.x, from.y - to.y, from.z - to.z);
    const close = nodes
      .slice(1)
      .filter((to) => to !== from)
      .sort((a, b) => gap(a) - gap(b))
      .slice(0, 3)
      .map((to) => ({ from, to, near: false }));
    return k % 3 === 0 ? [...close, { from, to: hub, near: true }] : close;
  });
}

function sphere(grain: Grain, next: Next, node: Node): void {
  const y = next() * 2 - 1;
  const angle = next() * Math.PI * 2;
  const ring = Math.sqrt(1 - y * y);
  const radius = node.radius * (next() < 0.16 ? 1.3 + next() * 0.5 : 1);
  grain.x = node.x + radius * ring * Math.cos(angle);
  grain.y = node.y + radius * y;
  grain.z = node.z + radius * ring * Math.sin(angle);
  // Lit from the upper left, so every sphere reads as solid.
  grain.light = 0.24 + 1.1 * clamp(-0.6 * y - 0.5 * ring * Math.cos(angle) + 0.35, 0, 1);
}

/** A sphere for each person and the lines between them, with one hub in the middle. */
export function web(): (grain: Grain, next: Next) => void {
  const nodes = people();
  const links = connect(nodes);
  return (grain, next) => {
    const kind = next();
    if (kind < 0.5) {
      const mine = kind < 0.09;
      sphere(grain, next, at(nodes, mine ? 0 : 1 + Math.floor(next() * (nodes.length - 1))));
      grain.accent = mine ? 1 : 0;
      return;
    }
    const index = Math.floor(next() * links.length);
    const { from, to, near } = at(links, index);
    // Lines to the hub stop at its surface.
    const t = next() * (near ? 1 - to.radius / Math.hypot(from.x, from.y, from.z) : 1);
    grain.x = lerp(from.x, to.x, t) + (next() - 0.5) * 0.008;
    grain.y = lerp(from.y, to.y, t) + (next() - 0.5) * 0.008;
    grain.z = lerp(from.z, to.z, t);
    grain.part = 1;
    grain.u = t + ((index * 0.618) % 1);
    grain.light = near ? 0.75 : 0.5;
    grain.accent = near ? 1 : 0;
  };
}
