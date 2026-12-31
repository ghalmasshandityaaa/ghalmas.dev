import { FrameLoop } from '@shared/dom/frame-loop';
import { reducedMotion } from '@shared/dom/reduced-motion';
import { requireElement } from '@shared/dom/require-element';
import { clamp } from '@shared/math/clamp';
import { brush } from '@shared/particles/brush';
import { drawTide } from './tide';

function startClock(): void {
  const time = requireElement<HTMLTimeElement>('.site-footer time');
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
  });
  let timer: number;
  function showTime(): void {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = Date.now();
    time.dateTime = clock.format(now);
    time.textContent = `${time.dateTime} WIB`;
    time.hidden = false;
    timer = window.setTimeout(showTime, 60000 - (now % 60000));
  }
  document.addEventListener('visibilitychange', showTime);
  showTime();
}

function animate(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): void {
  const motion = reducedMotion();
  const begin = brush(ctx);
  const still = { phase: 0, progress: 1, x: 0.5, y: 0 };
  const tide = { ...still };
  const target = { x: 0.5, y: 0 };
  let visible = false;
  const loop = new FrameLoop((now) => {
    if (!visible || document.hidden) return false;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio, 2);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    tide.phase = now / 2400;
    tide.progress = clamp((innerHeight - rect.top) / rect.height, 0, 1);
    tide.x += (target.x - tide.x) * 0.08;
    tide.y += (target.y - tide.y) * 0.08;
    drawTide(ctx, motion.matches ? still : tide, begin(now, !motion.matches));
    return !motion.matches;
  });
  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    if (visible) loop.request();
  }).observe(canvas);
  new ResizeObserver(loop.request).observe(canvas);
  document.addEventListener('visibilitychange', loop.request);
  motion.addEventListener('change', loop.request);
  window.addEventListener('pointermove', (event) => {
    if (!visible || event.pointerType === 'touch') return;
    target.x = event.clientX / innerWidth;
    target.y = event.clientY / innerHeight - 0.5;
  });
  document.documentElement.addEventListener('pointerleave', () => {
    target.y = 0;
  });
}

const canvas = document.querySelector<HTMLCanvasElement>('.tidal-field');
if (canvas) startClock();
if (canvas && !document.getElementById('flight')) {
  const ctx = canvas.getContext('2d');
  if (ctx) animate(canvas, ctx);
}
