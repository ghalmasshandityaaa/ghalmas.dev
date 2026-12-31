import { order, sample } from '@features/flight/opening/ink';
import { expose } from '@features/flight/render/expose';
import { Star } from '@features/flight/render/star';
import { wind } from './brush';
import type { Draw } from './print';

// Use the browser's actual line breaks, including balanced headings and nested accents.
function ink(title: HTMLElement, ctx: CanvasRenderingContext2D, box: DOMRect) {
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const range = new Range();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement) continue;
    const style = getComputedStyle(node.parentElement);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.letterSpacing = style.letterSpacing;
    ctx.fontKerning = 'normal';
    ctx.fillStyle = style.color;
    for (const match of (node.textContent ?? '').matchAll(/\S+/gu)) {
      const word = match[0];
      range.setStart(node, match.index);
      range.setEnd(node, match.index + word.length);
      const rect = range.getBoundingClientRect();
      const metrics = ctx.measureText(word);
      const baseline =
        (rect.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      ctx.fillText(word, rect.left - box.left, rect.top - box.top + baseline);
    }
  }
}

export function lettering(title: HTMLElement, ctx: CanvasRenderingContext2D): Draw | undefined {
  const { canvas } = ctx;
  const box = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio, 1.5);
  canvas.width = Math.ceil(box.width * scale);
  canvas.height = Math.ceil(box.height * scale);
  ctx.scale(scale, scale);
  ink(title, ctx, box);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let mass = 0;
  for (let i = 3; i < frame.data.length; i += 4) mass += frame.data[i] ?? 0;
  const count = Math.min(64000, Math.round(mass / (255 * scale * scale * 1.22)));
  if (!count) return;
  const { dots } = sample(frame, order(count, 23));
  const stars = Array.from({ length: count }, (_, i) => new Star(i));
  const paint = expose(frame, scale);
  let previous = 0;
  return (now) => {
    const move = wind(now, canvas.getBoundingClientRect(), Math.min(0.1, (now - previous) / 1000));
    previous = now;
    frame.data.fill(0);
    let i = 0;
    for (const dot of stars) {
      const drift = Math.sin(now * 0.0016 + dot.phase);
      dot.x = (dots[i] ?? 0) * box.width + 0.12 * drift * dot.spread;
      dot.y = (dots[i + 1] ?? 0) * box.height + 0.12 * drift * dot.depth;
      dot.light = (dots[i + 2] ?? 0) * (1 + 0.07 * drift);
      dot.accent = dots[i + 3] ?? 0;
      move(dot);
      paint(dot);
      i += 4;
    }
    ctx.putImageData(frame, 0, 0);
  };
}
