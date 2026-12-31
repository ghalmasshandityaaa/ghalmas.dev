import { FrameLoop } from '@shared/dom/frame-loop';

export type Draw = (now: number) => void;
type Prepare = (host: HTMLElement, ctx: CanvasRenderingContext2D) => Draw | undefined;

// Native text or SVG stays in the layout, including during print and motion changes.
export function printParticles(host: HTMLElement, prepare: Prepare): void {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const enabled = matchMedia(
    'screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
  );
  canvas.className = 'particle-print';
  canvas.setAttribute('aria-hidden', 'true');
  host.classList.add('particle-source');
  host.append(canvas);
  let draw: Draw | undefined;
  let visible = false;
  let last = -Infinity;
  const loop = new FrameLoop((now) => {
    if (!visible || !enabled.matches || ctx.isContextLost()) return false;
    if (draw && now - last < 1000 / 36) return true;
    last = now;
    draw ??= prepare(host, ctx);
    if (!draw) return false;
    draw(now);
    host.toggleAttribute('data-printed', true);
    return true;
  });
  function resize() {
    draw = undefined;
    host.removeAttribute('data-printed');
    loop.request();
  }
  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    if (visible) loop.request();
  }).observe(host);
  new ResizeObserver(resize).observe(canvas);
  enabled.addEventListener('change', resize);
  canvas.addEventListener('contextlost', () => {
    host.removeAttribute('data-printed');
  });
  canvas.addEventListener('contextrestored', resize);
}
