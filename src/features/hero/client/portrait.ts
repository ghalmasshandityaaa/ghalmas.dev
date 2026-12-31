import { FrameLoop } from '@shared/dom/frame-loop';
import { reducedMotion } from '@shared/dom/reduced-motion';
import { smoothStep } from '@shared/math/smooth-step';
import { brush } from '@shared/particles/brush';
import { cloud } from '../lib/cloud';
import { gaze, project, type View } from '../lib/project';
import { embers } from './embers';

function watch(root: HTMLElement, canvas: HTMLCanvasElement, paint: (view: View) => void): void {
  const reduced = reducedMotion();
  const view = { x: 0, y: 0, radius: 0, strength: 0, scroll: 0, time: 0 };
  let visible = false;
  let target: PointerEvent | undefined;
  let last = -Infinity;
  function release(): void {
    target = undefined;
  }
  const loop = new FrameLoop((now) => {
    if (!visible || reduced.matches) return false;
    if (now - last < 1000 / 32) return true;
    last = now;
    const box = root.getBoundingClientRect();
    if (!box.width || !box.height) return true;
    gaze(view, canvas, target);
    view.scroll = smoothStep(-box.top / box.height);
    view.time = now / 1000;
    paint(view);
    return true;
  });
  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    if (visible) loop.request();
  }).observe(root);
  reduced.addEventListener('change', loop.request);
  function move(event: PointerEvent) {
    if (visible && event.isPrimary) target = event;
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerdown', move);
  window.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') release();
  });
  document.addEventListener('pointerleave', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
}

function prepare(image: HTMLImageElement, context: CanvasRenderingContext2D): (view: View) => void {
  const canvas = context.canvas;
  const begin = brush(context);
  context.drawImage(image, 0, 0);
  const dots = cloud(context.getImageData(0, 0, image.naturalWidth, image.naturalHeight));
  const frame = context.createImageData(canvas.width, canvas.height);
  const pixels = new Uint32Array(frame.data.buffer);
  frame.data.set([243, 242, 239, 0]);
  const clear = pixels[0] ?? 0;
  return (view) => {
    pixels.fill(clear);
    project(frame, dots, view);
    context.putImageData(frame, 0, 0);
    embers(context, view, begin(view.time * 1000, true));
    canvas.style.translate = `0 ${view.scroll * 30}%`;
    canvas.style.opacity = String(1 - view.scroll * view.scroll);
  };
}

function mount(root: HTMLElement): void {
  const image = root.querySelector('img');
  const context = root.querySelector('canvas')?.getContext('2d');
  if (!image || !context) return;
  let draw: ((view: View) => void) | undefined;
  const start = (): void => {
    watch(root, context.canvas, (view) => {
      draw ??= prepare(image, context);
      draw(view);
      root.toggleAttribute('data-painted', true);
    });
  };
  if (image.complete && image.naturalWidth) start();
  else image.addEventListener('load', start, { once: true });
}

document.querySelectorAll<HTMLElement>('[data-portrait]').forEach(mount);
