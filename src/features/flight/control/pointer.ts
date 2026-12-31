import type { Pointer } from '../types';

export function pointer(signal: AbortSignal): (seconds: number) => Pointer {
  const point = { x: 0, y: 0, force: 0 };
  let active = false;
  function move(event: PointerEvent) {
    if (!event.isPrimary) return;
    point.x = event.clientX;
    point.y = event.clientY;
    active = true;
  }
  function leave() {
    active = false;
  }
  const options = { signal, passive: true };
  window.addEventListener('pointermove', move, options);
  window.addEventListener('pointerdown', move, options);
  window.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerType !== 'mouse') leave();
    },
    options,
  );
  window.addEventListener('pointercancel', leave, options);
  window.addEventListener('blur', leave, options);
  document.documentElement.addEventListener('pointerleave', leave, options);
  document.addEventListener('visibilitychange', leave, options);
  return (seconds) => {
    const target = active ? 1 : 0;
    point.force += (target - point.force) * (1 - Math.exp(-seconds * (active ? 16 : 5)));
    return point;
  };
}
