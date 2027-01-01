import { FrameLoop } from '@shared/dom/frame-loop';
import { opening } from './opening';
import { space } from './control/layout';
import { scene } from './control/scene';
import './flight.css';

async function start(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  fail: (error: unknown) => void,
) {
  await document.fonts.ready;
  signal.throwIfAborted();
  const count = innerWidth < 800 ? 32000 : 65000;
  const first = await opening(count);
  if (signal.aborted) return;
  const root = document.documentElement;
  let draw: ((now: number) => void) | undefined;
  const loop = new FrameLoop((now) => {
    if (signal.aborted || document.hidden) return false;
    try {
      if (!draw) {
        canvas.hidden = false;
        space(true);
        draw = scene(canvas, count, first, signal);
        draw(now);
        root.toggleAttribute('data-flight', true);
      } else draw(now);
      return true;
    } catch (error) {
      fail(error);
      return false;
    }
  });
  document.addEventListener('visibilitychange', loop.request, { signal });
  loop.request();
}

export function run(canvas: HTMLCanvasElement): void {
  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');
  let session: AbortController | undefined;
  function stop() {
    session?.abort();
    session = undefined;
    canvas.hidden = true;
    document.documentElement.removeAttribute('data-flight');
    space(false);
  }
  function update() {
    stop();
    if (!motion.matches) return;
    session = new AbortController();
    const { signal } = session;
    function fail(error: unknown) {
      if (signal.aborted) return;
      stop();
      console.error('Particle flight unavailable; showing static artwork.', error);
    }
    void start(canvas, signal, fail).catch(fail);
  }
  motion.addEventListener('change', update);
  canvas.addEventListener('contextlost', stop);
  canvas.addEventListener('contextrestored', update);
  update();
}
