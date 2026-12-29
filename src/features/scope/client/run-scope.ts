import { FrameLoop } from '@shared/dom/frame-loop';
import { reducedMotion } from '@shared/dom/reduced-motion';
import { ScopePainter } from './scope-painter';

/** Repaints the drawing on selection, scroll and layout changes, one frame at a time. */
export function runScope(root: HTMLElement): void {
  const painter = new ScopePainter(root);
  const reduced = reducedMotion();
  const loop = new FrameLoop((time) => painter.paint(time, reduced.matches));
  const measure = (): void => {
    painter.metrics.invalidate();
    loop.request();
  };
  const onScroll = (): void => {
    if (!reduced.matches) loop.request();
  };
  const pick = ({ target }: Event): void => {
    if (!(target instanceof HTMLInputElement)) return;
    painter.choice.pick();
    loop.request();
  };
  // `click` also covers picking the discipline that scrolling had already checked.
  root.addEventListener('click', pick);
  root.addEventListener('change', pick);
  const resize = new ResizeObserver(measure);
  resize.observe(document.body);
  resize.observe(root);
  window.addEventListener('pageshow', measure);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', onScroll, { passive: true });
  reduced.addEventListener('change', measure);
  void document.fonts.ready.then(measure);
  loop.request();
}
