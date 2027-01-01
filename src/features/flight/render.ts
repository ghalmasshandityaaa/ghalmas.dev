import { smoothStep } from '@shared/math/smooth-step';
import { camera, type Camera } from './render/camera';
import { expose } from './render/expose';
import { paths } from './render/path';
import type { Path } from './render/project';
import { rebuild } from './render/rebuild';
import { type Star, stardust, type View } from './render/star';
import type { Pointer, Resize, Shot } from './types';

interface Renderer {
  resize: Resize;
  draw: (shot: Shot, pointer: Pointer, time: number) => void;
}

function screen(canvas: HTMLCanvasElement, view: View) {
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) throw new Error('Canvas 2D unavailable');
  let frame: ImageData;
  let begin: Camera;
  const resize = () => {
    const width = (view.width = canvas.clientWidth || window.innerWidth);
    const height = (view.height = canvas.clientHeight || window.innerHeight);
    const budget = Math.max(1, Math.sqrt(2500000 / (width * height)));
    const scale = Math.min(window.devicePixelRatio, 1.5, budget);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    frame = context.createImageData(canvas.width, canvas.height);
    begin = camera(view, expose(frame, scale));
  };
  return {
    resize,
    capture: (pointer: Pointer, seconds: number) => {
      frame.data.fill(0);
      return begin(pointer, seconds);
    },
    show: () => {
      context.putImageData(frame, 0, 0);
    },
  };
}

// Take over from the static artwork unseen, shake it loose, then put it back together.
function arrival(age: number): number {
  return age < 0.5 ? 1 - smoothStep(age / 0.5) : Math.min(1, (age - 0.5) / 2.2);
}

export function renderer(canvas: HTMLCanvasElement, count: number): Renderer {
  const size = count < 65000 ? 43000 : 94000;
  const view = { width: 0, height: 0, time: 0 };
  const surface = screen(canvas, view);
  const layers = paths(size);
  const far: Star[] = [];
  const near: Star[] = [];
  const dust: Star[] = [];
  const scatter: Path = (dot) => {
    stardust(dot, view);
  };
  let born: number | undefined;
  const draw = (shot: Shot, pointer: Pointer, time: number) => {
    born ??= time;
    const elapsed = time - view.time;
    view.time = time;
    const p = shot.leg + shot.mix;
    const { sky, land, subject } = layers(view, shot);
    const layer = surface.capture(pointer, elapsed);
    if (sky) {
      const depth = -42 * smoothStep((p - 0.1) / 0.32);
      const interlace = smoothStep((p - 0.65) / 0.2) * smoothStep((5.35 - p) / 0.2);
      layer(far, sky, { count: size, depth, interlace });
    }
    if (land) layer(near, land, { count: size, depth: 6 + 25 * smoothStep((p - 6.2) / 0.7) });
    if (subject) {
      const depth = p < 0.65 ? 0 : 20 * smoothStep((8 - p) / 0.7);
      const print = rebuild(subject, view, arrival(time - born));
      layer(p > 7 ? far : near, print, { count, depth, glimmer: true });
    }
    layer(dust, scatter, { count: Math.ceil(count / 155), depth: -12 });
    surface.show();
  };
  return { resize: surface.resize, draw };
}
