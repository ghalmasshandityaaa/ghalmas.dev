import { expose } from '@features/flight/render/expose';
import { Star } from '@features/flight/render/star';
import type { Act } from '@shared/particles/stage';

// A settled moment with the letter written and the signals on their way.
const moment = 23;

function draw({ anchor, form }: Act, canvas: HTMLCanvasElement, stars: Star[]): void {
  const context = canvas.getContext('2d');
  const box = canvas.getBoundingClientRect();
  if (!context || !box.width || !box.height) return;
  const scale = Math.min(devicePixelRatio, 1.5);
  canvas.width = Math.round(box.width * scale);
  canvas.height = Math.round(box.height * scale);
  const frame = context.createImageData(canvas.width, canvas.height);
  const paint = expose(frame, scale);
  const path = form(anchor.getBoundingClientRect(), {
    width: innerWidth,
    height: innerHeight,
    time: moment,
  });
  const count = innerWidth < 760 ? 20000 : stars.length;
  for (let i = 0; i < count; i++) {
    const dot = stars[i];
    if (!dot) break;
    path(dot, i * 4);
    dot.x -= box.left;
    dot.y -= box.top;
    paint(dot);
  }
  context.putImageData(frame, 0, 0);
}

/** One motionless picture per section, for visitors who prefer reduced motion. */
export function stills(acts: Act[], count: number): () => void {
  let stars: Star[] | undefined;
  const canvases = acts.map(({ anchor }) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'still';
    canvas.setAttribute('aria-hidden', 'true');
    anchor.closest('[data-still]')?.prepend(canvas);
    return canvas;
  });
  return () => {
    const dots = (stars ??= Array.from({ length: count }, (_, i) => new Star(i)));
    canvases.forEach((canvas, i) => {
      const act = acts[i];
      if (act) draw(act, canvas, dots);
    });
  };
}
