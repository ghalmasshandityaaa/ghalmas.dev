import type { Plot } from '@shared/particles/brush';
import type { Dot } from './cloud';
import { coinRows } from './payments';

interface Camera {
  yaw: number;
  pitch: number;
  scale: number;
  time: number;
  wheel: boolean;
}

function move(dots: Dot[], { time, wheel }: Camera, blend: number) {
  const cos = Math.cos(time);
  const sin = Math.sin(time);
  const rate = blend || 1;
  for (const dot of dots) {
    const spin = wheel && dot.row >= coinRows;
    const [x, y, z] = dot.goal;
    dot.x += ((spin ? x * cos - y * sin : x) - dot.x) * rate;
    dot.y += ((spin ? x * sin + y * cos : y) - dot.y) * rate;
    dot.z += (z - dot.z) * rate;
  }
}

function pulse(dot: Dot, camera: Camera) {
  if (camera.wheel) return dot.row >= 72;
  const progress = (dot.u + dot.row * 0.39 + 1 - (camera.time % 1)) % 1;
  return dot.row % 13 === 3 && progress < 0.072;
}

export function paint(
  ctx: CanvasRenderingContext2D,
  dots: Dot[],
  camera: Camera,
  { blend, plot }: { blend: number; plot: Plot },
): void {
  if (blend || camera.wheel) move(dots, camera, blend);
  const cy = Math.cos(camera.yaw);
  const sy = Math.sin(camera.yaw);
  const cx = Math.cos(camera.pitch);
  const sx = Math.sin(camera.pitch);
  const { width, height } = ctx.canvas;
  const unit = Math.min(width * 0.405, height * 0.47) * camera.scale;
  const grain = Math.max(1.15, unit / 170);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#f3f2ef';
  for (const dot of dots) {
    const x = dot.x + dot.dx;
    const y = dot.y + dot.dy;
    const z = dot.z * cy - x * sy;
    const depth = z * cx + y * sx;
    const lens = unit / (1 - depth * 0.18);
    const px = width / 2 + (x * cy + dot.z * sy) * lens;
    const py = height / 2 + (y * cx - z * sx) * lens;
    const signal = pulse(dot, camera);
    const light = Math.max(0.05, Math.min(1, (0.22 + dot.weight * 0.66) * (0.88 + depth * 0.68)));
    const size = grain * (signal ? 1.6 : 0.56 + dot.weight * 0.66);
    if (signal) ctx.fillStyle = '#b3ff38';
    plot(px, py, size, signal ? 1 : light);
    if (signal) ctx.fillStyle = '#f3f2ef';
  }
}
