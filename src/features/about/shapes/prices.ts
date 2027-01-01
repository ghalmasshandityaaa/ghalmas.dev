import { clamp } from '@shared/math/clamp';
import { lens } from './lens';
import { play } from './play';
import { hash, solid, type Part, type Shape } from './solid';

const columns = 720;
const ridges = 30;
const [wide, deep] = [4.9, 2.5];
const gap = 0.95;
/** The surface on top, the one below and the links between them. */
const [engine, screen, link] = [0, 1, 2];

// Prices for every ridge. Whole waves only, so the loop has no seam.
function terrain(): Float32Array {
  const heights = new Float32Array(columns * ridges);
  for (let i = 0; i < heights.length; i++) {
    const turn = ((i % columns) / columns) * 2 * Math.PI;
    const z = Math.floor(i / columns) / ridges;
    let y = 0;
    for (let wave = 1; wave < 11; wave++) {
      const pace = Math.round(wave ** 1.55);
      y += Math.sin(turn * pace + hash(wave) * 6 + z * (1.4 + wave * 0.35)) / (pace + 1.2);
    }
    heights[i] = y * (0.55 + 0.35 * Math.sin(z * 4)) + 0.014 * Math.sin(turn * 90 + z * 3);
  }
  return heights;
}

function lattice(weight: number, tag: number, light: number): Part {
  return {
    weight,
    place: (u, v, w) => {
      const along = w < 0.86 || tag === link;
      const every = tag === screen ? 3 : 1;
      const ridge = Math.floor((v * ridges) / every) * every;
      const x = along ? u : Math.floor(u * 48) / 48;
      // A link runs from the upper surface at 0 to the lower one at 1.
      const drop = tag === link ? w : tag;
      return [x, drop, along ? ridge : v * (ridges - 1), light, 0, tag];
    },
  };
}

/** Two price surfaces, what the engine sent over what traders saw, compared column by column. */
export function prices(): Shape {
  const heights = terrain();
  const points = solid([
    lattice(5, engine, 0.72),
    lattice(1.6, screen, 0.34),
    lattice(0.45, link, 0.8),
  ]);
  return (box, { time }) => {
    const slim = box.width < box.height * 1.3;
    const put = lens({
      box,
      size: slim ? [2.5, 2.6] : [4.1, 2.05],
      shift: [0, 0.07],
      yaw: -0.3 + Math.sin(time * 0.2) * 0.07,
      pitch: 0.36 + Math.sin(time * 0.27) * 0.03,
      far: 5.4,
    });
    const drift = time * 0.012;
    const gate = 0.5 - 0.44 * Math.cos(time * 0.42);
    return play(points, put, (grain) => {
      const { tag, z: row } = grain;
      const u = tag === link ? gate : grain.x;
      const column = Math.floor(((u + drift) % 1) * columns);
      const high = heights[column + Math.floor(row) * columns] ?? 0;
      const near = clamp(1 - Math.abs(u - gate) * 42, 0, 1);
      const edge = clamp(Math.min(u, 1 - u) * 9, 0, 1);
      const shade = 0.45 + clamp(high + 0.35, 0, 1.2) + (row / ridges) * 0.35;
      grain.x = (u - 0.5) * wide;
      grain.y = 0.42 + high - grain.y * gap;
      grain.z = (row / ridges - 0.5) * deep;
      grain.light *= shade * edge;
      grain.light += near * (tag === link ? 0.1 : 0.7);
      grain.accent = near > 0.05 ? 1 : 0;
    });
  };
}
