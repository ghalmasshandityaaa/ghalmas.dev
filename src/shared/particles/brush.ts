import { pointer } from '@features/flight/control/pointer';
import { breeze, Star } from '@features/flight/render/star';
import type { Pointer } from '@features/flight/types';

export type Plot = (x: number, y: number, size: number, light: number) => void;

let sample: ((seconds: number) => Pointer) | undefined;
let last = 0;

// All visible canvases share one pointer. Advance its pressure just once per frame.
export function wind(now: number, box: DOMRect, elapsed: number): (dot: Star) => void {
  sample ??= pointer(new AbortController().signal);
  const point = sample(Math.min(0.1, (now - last) / 1000));
  last = now;
  return breeze(
    { x: point.x - box.left, y: point.y - box.top, force: point.force },
    { width: innerWidth, height: innerHeight, time: now / 1000 },
    elapsed,
  );
}

// Keep each dot's wake in screen pixels even when the artwork uses a different viewBox.
export function brush(
  ctx: CanvasRenderingContext2D,
): (now: number, moving: boolean, width?: number) => Plot {
  const dots: Star[] = [];
  let previous = 0;
  const paint: Plot = (x, y, size, light) => {
    ctx.globalAlpha = light;
    ctx.fillRect(x, y, size, size);
  };
  return (now, moving, width = ctx.canvas.width) => {
    if (!moving) {
      dots.length = 0;
      return paint;
    }
    const box = ctx.canvas.getBoundingClientRect();
    const scale = box.width / width;
    const push = wind(now, box, Math.min(0.1, (now - previous) / 1000));
    previous = now;
    let index = 0;
    return (x, y, size, light) => {
      const dot = (dots[index] ??= new Star(index));
      index++;
      dot.x = x * scale;
      dot.y = y * scale;
      dot.light = light;
      push(dot);
      paint(dot.x / scale, dot.y / scale, size, dot.light);
    };
  };
}
