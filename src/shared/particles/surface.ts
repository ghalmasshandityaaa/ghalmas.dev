import type { expose } from '@features/flight/render/expose';
import type { Star, View } from '@features/flight/render/star';
import type { Pointer } from '@features/flight/types';

export interface Surface {
  view: View;
  pointer: Pointer;
  context: CanvasRenderingContext2D;
  frame: () => ImageData;
  /** Clears the frame before a new pass. */
  begin: () => void;
  paint: (dot: Star) => void;
}

function follow(pointer: Pointer): void {
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.force = 1;
  });
  for (const type of ['pointercancel', 'pointerup'] as const) {
    window.addEventListener(type, (event) => {
      if (event.pointerType === 'touch') pointer.force = 0;
    });
  }
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.force = 0;
  });
}

export function mount(exposure: typeof expose): Surface | undefined {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.className = 'particle-stage';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const view = { width: 0, height: 0, time: 0 };
  const pointer = { x: 0, y: 0, force: 0 };
  let frame: ImageData;
  let paint: (dot: Star) => void;
  const resize = () => {
    view.width = canvas.clientWidth || window.innerWidth;
    view.height = canvas.clientHeight || window.innerHeight;
    const budget = Math.max(1, Math.sqrt(2500000 / (view.width * view.height)));
    const scale = Math.min(window.devicePixelRatio, 1.5, budget);
    canvas.width = Math.round(view.width * scale);
    canvas.height = Math.round(view.height * scale);
    frame = context.createImageData(canvas.width, canvas.height);
    paint = exposure(frame, scale);
  };
  resize();
  window.addEventListener('resize', resize);
  follow(pointer);
  return {
    view,
    pointer,
    context,
    frame: () => frame,
    begin: () => {
      frame.data.fill(0);
    },
    paint: (dot) => {
      paint(dot);
    },
  };
}
