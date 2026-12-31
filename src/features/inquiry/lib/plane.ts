import type { Plot } from '@shared/particles/brush';

type Vertex = [number, number, number];
interface Dot {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
}

const tip: Vertex = [648, 48, 0];
const wing: Vertex = [126, 157, 34];
const ridge: Vertex = [314, 218, -22];
const keel: Vertex = [345, 340, -58];
const fold: Vertex = [392, 245, 12];
const edge: Vertex = [526, 338, 70];

export function paperPlane(): Dot[] {
  const dots: Dot[] = [];
  function face(a: Vertex, b: Vertex, count: number, light: number): void {
    for (let i = 0; i < count; i++) {
      // Area-uniform grain inside each fold, plus denser seams along the edges.
      const t = i % 9 === 0 ? 1 : Math.sqrt(Math.random());
      const u = i % 8 === 0 ? 0 : Math.random();
      const v = t * (1 - u);
      const w = t * u;
      const scatter = Math.random() ** 12 * 28;
      dots.push({
        x: a[0] * v + b[0] * w + tip[0] * (1 - t) + scatter * (Math.random() - 0.5),
        y: a[1] * v + b[1] * w + tip[1] * (1 - t) + scatter * (Math.random() - 0.5),
        z: a[2] * v + b[2] * w + scatter,
        alpha: u === 0 || t === 1 ? 0.86 : (0.25 + Math.random() * 0.75) * light,
        size: 0.7 + Math.random() ** 2 * 1.7,
      });
    }
  }
  face(wing, ridge, 1960, 0.87);
  face(ridge, keel, 940, 0.27);
  face(keel, fold, 430, 0.58);
  face(fold, edge, 1690, 0.76);
  return dots;
}

export function drawPlane(
  dots: Dot[],
  plot: Plot,
  pose: { x: number; y: number; yaw: number; pitch: number },
): void {
  const x = Math.sin(pose.yaw);
  const y = Math.sin(pose.pitch);
  const width = Math.cos(pose.yaw);
  const height = Math.cos(pose.pitch);
  for (const dot of dots) {
    const dx = dot.x - 390;
    const dy = dot.y - 210;
    plot(
      pose.x + dx * width + dot.z * x,
      pose.y + dy * height + (dot.z - dx * x) * y,
      dot.size,
      dot.alpha,
    );
  }
}
