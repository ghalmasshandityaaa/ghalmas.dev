import { at } from '@shared/lib/at';
import { smoothStep } from '@shared/math/smooth-step';
import { ring } from './observatory/circle';
import { dial, landed, load, motes, scene } from './observatory/scene';
import { ignition, type Stage } from './observatory/stage';
import { landing, stage as place } from './planet/landing';
import type { Path } from './project';
import type { Star, View } from './star';

// Neighbouring bands turn against each other, and unwind faster while they ignite.
const spins = [0.075, -0.1, 0.135];

function rise(dot: Star, time: number, glow: number): void {
  const life = dot.phase / (2 * Math.PI) + time * (0.045 + 0.05 * dot.grain);
  const age = life - Math.floor(life);
  dot.x += 0.03 * age * Math.sin(dot.phase + time * 0.6);
  dot.y = 0.24 * (0.3 + 0.7 * dot.depth) * age;
  dot.light *= Math.min(1, 6 * age) * (1 - age) * glow;
}

// Light trees and letters as the clock passes them, and put out the paving they cover.
function kindle(dot: Star, birth: number, clock: number): void {
  if (birth === 0) return;
  const lit = Math.min(1, Math.max(0, (clock - Math.abs(birth)) * 20));
  if (birth < 0) dot.light *= 1 - lit;
  else if (lit < 1) {
    // A growing edge flares green before it settles.
    const flash = 4 * lit * (1 - lit);
    dot.light *= lit + flash;
    dot.accent = Math.max(dot.accent, flash);
  }
}

function camera(view: View, stage: Stage, p: number): (dot: Star, z: number) => void {
  const { width, height, time } = view;
  const { crest, arc, zoom: scale } = landing(view, p);
  const distance = 1.15 - 0.15 * smoothStep((p - 6.28) / 0.4);
  const swell = 0.03 * smoothStep((p - 7.25) / 0.35);
  const pan = 0.012 * Math.sin(time * 0.24);
  return (dot, z) => {
    if (swell && dot.y < 0.02) dot.y += swell * Math.sin(dot.x * 3 + z * 2.4 - time * 1.4);
    const zoom = 1 / Math.max(0.05, distance - z);
    const x = stage.zoom * (dot.x + pan * z) * zoom;
    dot.x = width * (0.5 + x);
    dot.y = height * (crest + (stage.floor - dot.y) * zoom);
    if (arc) dot.y += height * arc * (x / scale) ** 2;
  };
}

export function observatory(count: number): (view: View, p: number) => Path {
  const fields = new Map<Stage, Float32Array>();
  const dialStart = count * 4 * dial;
  const moteStart = count * 4 * motes;
  return (view, p) => {
    const stage = place(view);
    const field = fields.get(stage) ?? scene(count, stage);
    fields.set(stage, field);
    const project = camera(view, stage, p);
    // After the hold everything withdraws in the order it came, and the bare floor swells.
    const clock = Math.min(p, 7) - Math.max(0, p - 7.2) * 2.5;
    const glow = smoothStep((clock - ignition) / 0.1);
    const turns = spins.map((spin) => spin * (view.time + (7 - clock) * 14));
    const sin = turns.map(Math.sin);
    const cos = turns.map(Math.cos);
    return (dot, offset) => {
      const start = offset * 1.5;
      const z = load(field, dot, start);
      const birth = field[start + 5] ?? 0;
      if (offset >= moteStart) rise(dot, view.time, glow);
      else kindle(dot, birth, clock);
      // While landing, even dark paving needs a position to blend with the planet's rock.
      if (!dot.light && p >= landed) return;
      if (offset < dialStart) {
        project(dot, z);
        return;
      }
      const band = ring(birth);
      const x = dot.x;
      dot.x = x * at(cos, band) + z * at(sin, band);
      const front = z * at(cos, band) - x * at(sin, band);
      dot.light *= Math.min(1.25, 0.4 + 0.6 / Math.max(0.05, 1 - front));
      project(dot, front);
    };
  };
}
