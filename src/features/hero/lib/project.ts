import { breezeRadius } from '@features/flight/render/star';
import { clamp } from '@shared/math/clamp';
import { release, repulsion, type Particle } from './cloud';

export interface View {
  x: number;
  y: number;
  strength: number;
  radius: number;
  scroll: number;
  time: number;
}

export function gaze(view: View, canvas: HTMLCanvasElement, target?: PointerEvent): void {
  const box = canvas.getBoundingClientRect();
  const scale = canvas.width / box.width;
  view.radius = breezeRadius(innerWidth, innerHeight) * scale;
  if (target) {
    view.x = (target.clientX - box.left - box.width / 2) * scale;
    view.y = (target.clientY - box.top - box.height / 2) * scale;
  }
  view.strength += ((target ? 1 : 0) - view.strength) * 0.16;
}

function addLight(data: Uint8ClampedArray, index: number, light: number): void {
  data[index] = (data[index] ?? 0) + light;
}

// Subpixel light deposition avoids flicker when a point moves less than a pixel.
function expose(frame: ImageData, x: number, y: number, light: number): void {
  const { width, data } = frame;
  const left = Math.floor(x);
  const top = Math.floor(y);
  if (left < 0 || top < 0 || left >= width - 1 || top >= frame.height - 1) return;
  const i = (left + top * width) * 4 + 3;
  const j = i + width * 4;
  const right = light * (x - left);
  const down = y - top;
  addLight(data, i, (light - right) * (1 - down));
  addLight(data, i + 4, right * (1 - down));
  addLight(data, j, (light - right) * down);
  addLight(data, j + 4, right * down);
}

function stir(dot: Particle, dx: number, dy: number, view: View): void {
  const push = view.strength * repulsion(dx, dy, view.radius);
  if (!push && !dot.fade) return;
  const gain = push > dot.fade ? 0.48 : 0.17;
  const scatter = view.radius * 0.00085;
  dot.windX += (push * (dx + dot.dx * scatter) - dot.windX) * gain;
  dot.windY += (push * (dy + dot.dy * scatter) - dot.windY) * gain;
  dot.fade += (push - dot.fade) * gain;
  if (dot.fade < 0.0001) dot.windX = dot.windY = dot.fade = 0;
}

export function project(frame: ImageData, dots: Particle[], view: View): void {
  const { time, strength, scroll } = view;
  const pan = 6 * Math.sin(time / 2) + clamp(view.x / 20, -20, 20) * strength;
  const tilt = 4 * Math.sin(time * 0.71) + clamp(view.y / 25, -14, 14) * strength;
  const sway = Math.sin(time) * 0.002;
  const drift = Math.cos(time) * 0.002;
  const size = 1 + Math.sin(time * 0.65) * 0.006 + 0.24 * scroll;
  for (const dot of dots) {
    const dissolve = scroll > dot.delay ? release(scroll, dot.delay) : 0;
    const x = dot.x * size + dot.depth * pan + (sway + dissolve) * dot.dx;
    const y = dot.y * size + dot.depth * tilt + (drift + dissolve) * dot.dy;
    if (strength || dot.fade) stir(dot, x - view.x, y - view.y, view);
    expose(
      frame,
      frame.width / 2 + x + dot.windX,
      frame.height / 2 + y + dot.windY,
      dot.light * (1.25 - dissolve) * (1 - 0.96 * dot.fade),
    );
  }
}
