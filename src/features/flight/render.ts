import { expose } from './render/expose';
import { path } from './render/path';
import { breeze, Star, stardust } from './render/star';
import type { Pointer, Resize, Shot } from './types';

interface Renderer {
  resize: Resize;
  draw: (shot: Shot, pointer: Pointer, time: number) => void;
}

export function renderer(canvas: HTMLCanvasElement, count: number): Renderer {
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) throw new Error('Canvas 2D unavailable');
  const stars = Array.from({ length: count + Math.ceil(count / 155) }, (_, i) => new Star(i));
  const view = { width: 0, height: 0, time: 0 };
  let frame: ImageData;
  let paint: (dot: Star) => void;
  const resize = () => {
    const width = (view.width = canvas.clientWidth || window.innerWidth);
    const height = (view.height = canvas.clientHeight || window.innerHeight);
    const budget = Math.max(1, Math.sqrt(2500000 / (width * height)));
    const scale = Math.min(window.devicePixelRatio, 1.5, budget);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    frame = context.createImageData(canvas.width, canvas.height);
    paint = expose(frame, scale);
  };
  const draw = (shot: Shot, pointer: Pointer, time: number) => {
    const elapsed = time - view.time;
    view.time = time;
    const place = path(shot, view);
    const push = breeze(pointer, view, elapsed);
    frame.data.fill(0);
    let index = 0;
    for (const dot of stars) {
      if (index < count) place(dot, index * 4);
      else stardust(dot, view);
      const shimmer = Math.sin(time * 1.85 + dot.phase);
      dot.x += shimmer * dot.spread * 0.12;
      dot.y += shimmer * dot.depth * 0.12;
      dot.light *= 0.95 + 0.1 * shimmer;
      push(dot);
      paint(dot);
      index++;
    }
    context.putImageData(frame, 0, 0);
  };
  return { resize, draw };
}
