import type { OvertureMotion } from './overture-motion';

export function trackViewport(
  resizable: readonly HTMLElement[],
  motion: OvertureMotion,
  reduced: MediaQueryList,
): void {
  const measure = (): void => {
    motion.measure();
  };
  const observer = new ResizeObserver(measure);
  for (const element of resizable) observer.observe(element);
  addEventListener(
    'scroll',
    () => {
      motion.scroll();
    },
    { passive: true },
  );
  addEventListener('pageshow', measure);
  reduced.addEventListener('change', measure);
}
