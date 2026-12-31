import { brush } from '@shared/particles/brush';
import { cloud } from './cloud';
import { paint } from './paint';
import { surfaces, type Surface } from './surfaces';

export function field(ctx: CanvasRenderingContext2D, surface: Surface): (next: Surface) => void {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const dots = cloud(surface);
  const camera = { yaw: 0, pitch: 0, scale: 1, time: 0, wheel: surface === surfaces.payments };
  const begin = brush(ctx);
  let x = 0;
  let y = 0;
  let remaining = 0;
  let then = 0;
  window.addEventListener('pointermove', (event) => {
    x = (event.clientX / innerWidth - 0.5) * 0.42;
    y = (event.clientY / innerHeight - 0.5) * 0.38;
  });

  const draw = (now: number) => {
    const dt = Math.min(50, now - then);
    then = now;
    const travel = Math.min(1, scrollY / (innerHeight * 1.65));
    const amount = motion.matches ? 1 : 1 - Math.exp(-dt / 135);
    if (!motion.matches) camera.time += dt / 5000;
    const tilt = motion.matches ? 0 : camera.wheel ? 0.55 : 1;
    const yaw = (x + 0.16 * Math.sin(camera.time * 2) + travel * 0.65) * tilt;
    const pitch = (y + 0.13 * Math.cos(camera.time * 1.7) - travel * 0.26) * tilt;
    camera.yaw += (yaw - camera.yaw) * amount;
    camera.pitch += (pitch - camera.pitch) * amount;
    camera.scale += (1 + 0.24 * travel * tilt - camera.scale) * amount;
    const blend = remaining > dt ? amount : 1;
    paint(ctx, dots, camera, { blend: remaining ? blend : 0, plot: begin(now, !motion.matches) });
    remaining = motion.matches ? 0 : Math.max(0, remaining - dt);
  };
  const redraw = animate(ctx.canvas, motion, draw);
  return (next) => {
    for (const dot of dots) dot.goal = next(dot.u, dot.row);
    camera.wheel = next === surfaces.payments;
    remaining = 800;
    redraw();
  };
}

function animate(canvas: HTMLCanvasElement, motion: MediaQueryList, draw: FrameRequestCallback) {
  let frame = 0;
  let visible = false;
  function tick(now: number) {
    draw(now);
    canvas.dataset.ready ??= 'true';
    frame = motion.matches ? 0 : requestAnimationFrame(tick);
  }
  function redraw() {
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(tick);
  }

  motion.addEventListener('change', redraw);
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    redraw();
  }).observe(canvas);
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    redraw();
  }).observe(canvas);
  return redraw;
}
