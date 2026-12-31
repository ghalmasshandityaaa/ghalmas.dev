import { reducedMotion } from '@shared/dom/reduced-motion';
import { FrameLoop } from '@shared/dom/frame-loop';
import { requireElement } from '@shared/dom/require-element';
import { brush } from '@shared/particles/brush';
import { drawPlane, paperPlane } from '../lib/plane';
import { createTrail } from '../lib/trail';

const canvas = requireElement<HTMLCanvasElement>('#courier');
const form = requireElement<HTMLFormElement>('#inquiry');
const motion = reducedMotion();

let visible = false;
let pointer = 0;
let lastPulse = -1000;
let launch = -2000;

function animate(ctx: CanvasRenderingContext2D): void {
  const begin = brush(ctx);
  const plane = paperPlane();
  const trail = createTrail();
  let yaw = 0;

  const loop = new FrameLoop((now) => {
    if (!visible) return false;
    const moving = !motion.matches;
    const time = moving ? now / 1000 : 0;
    const pulse = moving ? (now - lastPulse) / 620 : -1;
    const flight = moving ? Math.min(1, (now - launch) / 1450) : 1;
    const focus = form.contains(document.activeElement) ? 0.22 : 0;
    yaw += (pointer + focus - yaw) * 0.055;
    const angle = moving ? yaw + Math.sin(time * 0.8) * 0.13 : 0;
    ctx.clearRect(0, 0, 720, 422);
    const plot = begin(now, moving, 720);
    trail(ctx, time, pulse, plot);
    const travel = flight < 0.58 ? (flight / 0.58) ** 3 : -(((1 - flight) / 0.42) ** 3);
    ctx.fillStyle = '#f3f2ef';
    drawPlane(plane, plot, {
      x: 390 + 700 * travel,
      y: 210 + 6 * Math.sin(time) - 340 * travel,
      yaw: angle,
      pitch: 0.14 * Math.cos(time * 0.6) + angle * 0.6,
    });
    return moving;
  });

  observe(ctx, loop);
}

function observe(ctx: CanvasRenderingContext2D, loop: FrameLoop): void {
  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    loop.request();
  }).observe(canvas);
  new ResizeObserver(() => {
    canvas.width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio));
    canvas.height = Math.round((canvas.width * 422) / 720);
    ctx.scale(canvas.width / 720, canvas.height / 422);
    loop.request();
  }).observe(canvas);
  motion.addEventListener('change', loop.request);
  window.addEventListener('pointermove', (event) => {
    pointer = (event.clientX / innerWidth - 0.5) * 0.68;
  });
  form.addEventListener('focusin', () => {
    lastPulse = performance.now();
  });
  form.addEventListener('input', () => {
    if (performance.now() - lastPulse > 430) lastPulse = performance.now();
  });
  new MutationObserver(() => {
    if (form.hasAttribute('aria-busy')) launch = performance.now();
  }).observe(form, { attributes: true, attributeFilter: ['aria-busy'] });
}

const context = canvas.getContext('2d');
if (context) animate(context);
