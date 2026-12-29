import { isPullGesture } from './is-pull-gesture';
import type { OvertureMotion } from './overture-motion';

export function trackPointer(
  hero: HTMLElement,
  motion: OvertureMotion,
  reduced: MediaQueryList,
): void {
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const release = (): void => {
    motion.release();
  };
  const move = (event: PointerEvent): void => {
    if (fine.matches && !reduced.matches && isPullGesture(event)) {
      motion.aim(event.pageX, event.pageY);
    } else {
      motion.release();
    }
  };

  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointercancel', release);
  addEventListener('blur', release);
  fine.addEventListener('change', release);
}
